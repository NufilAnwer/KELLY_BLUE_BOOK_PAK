"""
Builds the exact Next.js localhost:3000 frontend into a self-contained
Streamlit Custom Component directory (`streamlit_frontend/`) with:
  1. Inline <base href="..."> + history.replaceState(..., "/") BEFORE Next.js boots
     so Next.js 14 App Router hydrates "/" cleanly instead of 404ing on Streamlit Cloud's
     `/~/+/component/streamlit_app.pakvaluate_pro/index.html` subpath!
  2. Relative asset paths (`./_next/...`) so Streamlit Cloud subpaths work 100%.
  3. Bidirectional `window.fetch` -> Streamlit -> Flask `test_client()` RPC bridge.
  4. Automatic `/api/proxy?url=...` image unwrapping with `referrerPolicy="no-referrer"`.
Leaves `frontend/` completely intact for normal `npm run dev` on localhost:3000.
"""

import glob
import os
import shutil
import subprocess

ROOT_DIR = os.path.dirname(os.path.abspath(__file__))
FRONTEND_DIR = os.path.join(ROOT_DIR, "frontend")
RAW_EXPORT_DIR = os.path.join(ROOT_DIR, "streamlit_frontend_raw")
OUT_DIR = os.path.join(ROOT_DIR, "streamlit_frontend")

API_ROUTE_DIR = os.path.join(FRONTEND_DIR, "app", "api")
API_BACKUP_DIR = os.path.join(ROOT_DIR, "_tmp_next_api_backup")

BRIDGE_JS = r"""(function () {
  if (window.__PAKVALUATE_STREAMLIT_BRIDGE__) return;
  window.__PAKVALUATE_STREAMLIT_BRIDGE__ = true;

  // -------------------------------------------------------------------------
  // 0. Anchor <base href> to component folder & normalize pathname to "/"
  //    BEFORE Next.js App Router boots (prevents subpath 404 on Streamlit Cloud!)
  // -------------------------------------------------------------------------
  try {
    var loc = window.location;
    var slashIdx = loc.pathname.lastIndexOf("/");
    var compDir = slashIdx >= 0 ? loc.pathname.slice(0, slashIdx + 1) : "/";
    var baseEl = document.createElement("base");
    baseEl.href = loc.origin + compDir;
    if (document.head) {
      document.head.insertBefore(baseEl, document.head.firstChild);
    }
    if (loc.pathname !== "/" || loc.search !== "") {
      window.history.replaceState(window.history.state, "", "/");
    }
  } catch (e) {}

  // -------------------------------------------------------------------------
  // 1. Unwrap /api/proxy?url=... images directly to remote CDN with no-referrer
  // -------------------------------------------------------------------------
  function unwrapProxyUrl(val) {
    if (typeof val !== "string") return val;
    var idx = val.indexOf("/api/proxy?");
    if (idx === -1) return val;
    try {
      var q = val.slice(idx + "/api/proxy?".length);
      var params = new URLSearchParams(q);
      var target = params.get("url");
      if (target && (target.indexOf("http://") === 0 || target.indexOf("https://") === 0)) {
        return target;
      }
    } catch (e) {}
    return val;
  }

  var origSetAttr = Element.prototype.setAttribute;
  Element.prototype.setAttribute = function (name, value) {
    if (this.tagName === "IMG" && typeof name === "string" && name.toLowerCase() === "src") {
      var clean = unwrapProxyUrl(value);
      if (clean !== value) {
        origSetAttr.call(this, "referrerpolicy", "no-referrer");
        return origSetAttr.call(this, name, clean);
      }
    }
    return origSetAttr.call(this, name, value);
  };

  var imgSrcDesc = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, "src");
  if (imgSrcDesc && imgSrcDesc.set && imgSrcDesc.get) {
    Object.defineProperty(HTMLImageElement.prototype, "src", {
      configurable: true,
      enumerable: true,
      get: function () {
        return imgSrcDesc.get.call(this);
      },
      set: function (val) {
        var clean = unwrapProxyUrl(val);
        if (clean !== val) {
          this.referrerPolicy = "no-referrer";
        }
        return imgSrcDesc.set.call(this, clean);
      },
    });
  }

  function scanImages(root) {
    if (!root || !root.querySelectorAll) return;
    var imgs = root.querySelectorAll('img[src*="/api/proxy"]');
    for (var i = 0; i < imgs.length; i++) {
      var raw = imgs[i].getAttribute("src") || "";
      var clean = unwrapProxyUrl(raw);
      if (clean !== raw) {
        imgs[i].referrerPolicy = "no-referrer";
        origSetAttr.call(imgs[i], "src", clean);
      }
    }
  }

  document.addEventListener("DOMContentLoaded", function () {
    scanImages(document);
    var obs = new MutationObserver(function (mutations) {
      for (var i = 0; i < mutations.length; i++) {
        var m = mutations[i];
        if (m.type === "attributes" && m.target && m.target.tagName === "IMG") {
          var raw = m.target.getAttribute("src") || "";
          var clean = unwrapProxyUrl(raw);
          if (clean !== raw) {
            m.target.referrerPolicy = "no-referrer";
            origSetAttr.call(m.target, "src", clean);
          }
        } else if (m.addedNodes && m.addedNodes.length) {
          for (var j = 0; j < m.addedNodes.length; j++) {
            var n = m.addedNodes[j];
            if (n && n.nodeType === 1) {
              if (n.tagName === "IMG") {
                var r2 = n.getAttribute("src") || "";
                var c2 = unwrapProxyUrl(r2);
                if (c2 !== r2) {
                  n.referrerPolicy = "no-referrer";
                  origSetAttr.call(n, "src", c2);
                }
              } else {
                scanImages(n);
              }
            }
          }
        }
      }
    });
    obs.observe(document.documentElement, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ["src"],
    });
  });

  // Smooth in-iframe hash navigation
  document.addEventListener("click", function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a[href^="#"]') : null;
    if (!a) return;
    var hash = a.getAttribute("href");
    if (hash && hash.length > 1) {
      var targetEl = document.querySelector(hash);
      if (targetEl) {
        e.preventDefault();
        targetEl.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }
  });

  // -------------------------------------------------------------------------
  // 2. Streamlit Bidirectional Custom Component Protocol
  // -------------------------------------------------------------------------
  function sendToStreamlit(type, payload) {
    var msg = Object.assign({ isStreamlitMessage: true, type: type }, payload || {});
    window.parent.postMessage(msg, "*");
  }

  function syncHeight() {
    var h = Math.max(window.innerHeight || 0, document.documentElement.clientHeight || 0, 920);
    sendToStreamlit("streamlit:setFrameHeight", { height: h });
  }

  var preloadCache = {};
  var isReady = false;
  var readyResolvers = [];
  var pendingMap = {};
  var rpcNonce = 0;
  var reqCounter = 0;
  var flushTimer = null;

  function flushPendingToPython() {
    flushTimer = null;
    var keys = Object.keys(pendingMap);
    if (!keys.length) return;
    var activeRequests = [];
    for (var i = 0; i < keys.length; i++) {
      activeRequests.push(pendingMap[keys[i]].payload);
    }
    rpcNonce += 1;
    sendToStreamlit("streamlit:setComponentValue", {
      value: {
        nonce: rpcNonce,
        requests: activeRequests,
      },
      dataType: "json",
    });
  }

  function scheduleFlush() {
    if (flushTimer !== null) return;
    flushTimer = setTimeout(flushPendingToPython, 20);
  }

  window.addEventListener("message", function (event) {
    var data = event.data;
    if (!data || data.type !== "streamlit:render") return;

    var args = data.args || {};
    if (args.preload && typeof args.preload === "object") {
      Object.assign(preloadCache, args.preload);
    }

    if (!isReady) {
      isReady = true;
      syncHeight();
      while (readyResolvers.length) {
        var r = readyResolvers.shift();
        r();
      }
    }

    var responses = args.responses || {};
    var respIds = Object.keys(responses);
    for (var i = 0; i < respIds.length; i++) {
      var id = respIds[i];
      if (pendingMap[id]) {
        var entry = pendingMap[id];
        delete pendingMap[id];
        clearTimeout(entry.timer);
        var resObj = responses[id] || { status: 200, body: {} };
        var bodyText = typeof resObj.body === "string" ? resObj.body : JSON.stringify(resObj.body);
        entry.resolve(
          new Response(bodyText, {
            status: resObj.status || 200,
            headers: { "Content-Type": "application/json" },
          })
        );
      }
    }

    if (Object.keys(pendingMap).length > 0) {
      scheduleFlush();
    }
  });

  sendToStreamlit("streamlit:componentReady", { apiVersion: 1 });
  syncHeight();
  var handshakeInterval = setInterval(function () {
    if (isReady) {
      clearInterval(handshakeInterval);
      return;
    }
    sendToStreamlit("streamlit:componentReady", { apiVersion: 1 });
  }, 200);

  window.addEventListener("resize", syncHeight);

  function waitForStreamlitReady() {
    if (isReady) return Promise.resolve();
    return new Promise(function (resolve) {
      readyResolvers.push(resolve);
      setTimeout(resolve, 2500);
    });
  }

  // -------------------------------------------------------------------------
  // 3. Intercept window.fetch for all /api/* routes
  // -------------------------------------------------------------------------
  var nativeFetch = window.fetch.bind(window);

  function normalizeApiPath(input) {
    var raw = typeof input === "string" ? input : (input && input.url ? input.url : String(input));
    if (raw.indexOf("/api/") === 0) return raw;
    try {
      var u = new URL(raw, window.location.origin);
      if (u.origin === window.location.origin && u.pathname.indexOf("/api/") === 0) {
        return u.pathname + u.search;
      }
    } catch (e) {}
    return null;
  }

  window.fetch = function (input, init) {
    var apiPath = normalizeApiPath(input);
    if (!apiPath) {
      return nativeFetch(input, init);
    }

    var method = ((init && init.method) || "GET").toUpperCase();
    var parsedBody = null;
    if (init && init.body) {
      try {
        parsedBody = typeof init.body === "string" ? JSON.parse(init.body) : init.body;
      } catch (e) {
        parsedBody = init.body;
      }
    }

    return waitForStreamlitReady().then(function () {
      if (method === "GET" && Object.prototype.hasOwnProperty.call(preloadCache, apiPath)) {
        var cached = preloadCache[apiPath];
        var cachedText = typeof cached === "string" ? cached : JSON.stringify(cached);
        return new Response(cachedText, {
          status: 200,
          headers: { "Content-Type": "application/json" },
        });
      }

      return new Promise(function (resolve, reject) {
        reqCounter += 1;
        var reqId = "req_" + Date.now() + "_" + reqCounter;
        var timer = setTimeout(function () {
          if (pendingMap[reqId]) {
            delete pendingMap[reqId];
            resolve(
              new Response(JSON.stringify({ error: "Request timed out" }), {
                status: 504,
                headers: { "Content-Type": "application/json" },
              })
            );
          }
        }, 30000);

        pendingMap[reqId] = {
          payload: {
            id: reqId,
            path: apiPath,
            method: method,
            body: parsedBody,
          },
          resolve: resolve,
          reject: reject,
          timer: timer,
        };

        scheduleFlush();
      });
    });
  };
})();
"""


def main():
    for d in (RAW_EXPORT_DIR, API_BACKUP_DIR):
        if os.path.exists(d):
            shutil.rmtree(d)

    moved_api = False
    try:
        if os.path.exists(API_ROUTE_DIR):
            shutil.move(API_ROUTE_DIR, API_BACKUP_DIR)
            moved_api = True

        env = os.environ.copy()
        env["STREAMLIT_EXPORT"] = "1"
        npm_cmd = "npm.cmd" if os.name == "nt" else "npm"
        print("[1/4] Running Next.js static export build...")
        subprocess.run([npm_cmd, "run", "build"], cwd=FRONTEND_DIR, env=env, check=True)
    finally:
        if moved_api and os.path.exists(API_BACKUP_DIR):
            if os.path.exists(API_ROUTE_DIR):
                shutil.rmtree(API_ROUTE_DIR)
            shutil.move(API_BACKUP_DIR, API_ROUTE_DIR)
            print("[+] Restored frontend/app/api route handler intact.")

    if not os.path.exists(RAW_EXPORT_DIR):
        raise RuntimeError(f"Expected static export output in {RAW_EXPORT_DIR}")

    print("[2/4] Preparing streamlit_frontend/ bundle...")
    if os.path.exists(OUT_DIR):
        shutil.rmtree(OUT_DIR)
    shutil.move(RAW_EXPORT_DIR, OUT_DIR)

    next_cache = os.path.join(FRONTEND_DIR, ".next", "cache")
    if os.path.exists(next_cache):
        shutil.rmtree(next_cache, ignore_errors=True)

    # Also keep standalone streamlit-bridge.js + inline it right at <head> start for zero-latency execution
    bridge_path = os.path.join(OUT_DIR, "streamlit-bridge.js")
    with open(bridge_path, "w", encoding="utf-8") as f:
        f.write(BRIDGE_JS)

    print("[3/4] Rewriting /_next/ asset paths & injecting inline Streamlit Router/RPC bridge...")
    for css_file in glob.glob(os.path.join(OUT_DIR, "_next", "static", "css", "*.css")):
        with open(css_file, "r", encoding="utf-8") as f:
            css_txt = f.read()
        css_txt = css_txt.replace("url(/_next/static/", "url(../")
        css_txt = css_txt.replace('url("/_next/static/', 'url("../')
        css_txt = css_txt.replace("url('/_next/static/", "url('../")
        css_txt += "\nhtml, body { height: 100%; overflow-y: auto; overflow-x: hidden; }\n"
        with open(css_file, "w", encoding="utf-8") as f:
            f.write(css_txt)

    for js_file in glob.glob(os.path.join(OUT_DIR, "_next", "**", "*.js"), recursive=True):
        with open(js_file, "r", encoding="utf-8") as f:
            js_txt = f.read()
        if "/_next/" in js_txt:
            js_txt = js_txt.replace('"/_next/"', '"./_next/"').replace("'/_next/'", "'./_next/'")
            js_txt = js_txt.replace('"/_next/static/', '"./_next/static/').replace("'/_next/static/", "'./_next/static/")
            with open(js_file, "w", encoding="utf-8") as f:
                f.write(js_txt)

    inline_tag = f"<head><script>{BRIDGE_JS}</script>"
    for html_file in glob.glob(os.path.join(OUT_DIR, "*.html")):
        with open(html_file, "r", encoding="utf-8") as f:
            html_txt = f.read()
        html_txt = html_txt.replace('"/_next/', '"./_next/')
        html_txt = html_txt.replace("'/_next/", "'./_next/")
        html_txt = html_txt.replace("\\\"/_next/", "\\\"./_next/")
        if os.path.basename(html_file) == "index.html" and "__PAKVALUATE_STREAMLIT_BRIDGE__" not in html_txt:
            html_txt = html_txt.replace("<head>", inline_tag, 1)
        with open(html_file, "w", encoding="utf-8") as f:
            f.write(html_txt)

    total_bytes = sum(
        os.path.getsize(os.path.join(dp, fn))
        for dp, _, fns in os.walk(OUT_DIR)
        for fn in fns
    )
    print(f"[4/4] Built streamlit_frontend/ successfully ({total_bytes / 1024:.1f} KB total)!")


if __name__ == "__main__":
    main()
