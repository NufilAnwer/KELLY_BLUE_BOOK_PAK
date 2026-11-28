"""
PakValuate Pro — Full-Screen Streamlit Host for the Next.js (localhost:3000) Experience.
Serves the compiled Next.js UI edge-to-edge via a Streamlit Custom Component and
routes all /api/* calls directly to the production Flask backend (`app.py`) in-memory.
"""

import math
import os
from collections import OrderedDict
import numpy as np
import streamlit as st
import streamlit.components.v1 as components

st.set_page_config(
    page_title="PakValuate Pro | Down to the exact panel.",
    page_icon="🚗",
    layout="wide",
    initial_sidebar_state="collapsed",
)

# Edge-to-edge full-viewport styling so the localhost:3000 Next.js UI fills 100vw x 100vh cleanly
st.markdown(
    """
    <style>
      html, body, [data-testid="stAppViewContainer"], [data-testid="stMain"] {
        margin: 0 !important;
        padding: 0 !important;
        overflow: hidden !important;
        background: #fbfbfd !important;
      }
      [data-testid="stHeader"],
      [data-testid="stToolbar"],
      [data-testid="stDecoration"],
      #MainMenu,
      footer {
        display: none !important;
        height: 0 !important;
        visibility: hidden !important;
      }
      .block-container, [data-testid="stMainBlockContainer"] {
        padding: 0 !important;
        margin: 0 !important;
        max-width: 100vw !important;
        width: 100vw !important;
      }
      [data-testid="stCustomComponentV1"],
      iframe[title*="pakvaluate_pro"] {
        position: fixed !important;
        inset: 0 !important;
        top: 0 !important;
        left: 0 !important;
        width: 100vw !important;
        height: 100vh !important;
        border: none !important;
        margin: 0 !important;
        padding: 0 !important;
        z-index: 9999 !important;
        display: block !important;
      }
    </style>
    """,
    unsafe_allow_html=True,
)

ROOT_DIR = os.path.dirname(os.path.abspath(__file__))
FRONTEND_BUILD_DIR = os.path.join(ROOT_DIR, "streamlit_frontend")

_pakvaluate_component = components.declare_component(
    "pakvaluate_pro",
    path=FRONTEND_BUILD_DIR,
)


def _sanitize_json(obj):
    """Guarantees strict JSON compliance (no NaN/Inf or numpy scalar types) for Streamlit marshalling."""
    if obj is None or isinstance(obj, (str, bool, int)):
        return obj
    if isinstance(obj, float):
        return 0.0 if (math.isnan(obj) or math.isinf(obj)) else obj
    if isinstance(obj, np.integer):
        return int(obj)
    if isinstance(obj, np.floating):
        v = float(obj)
        return 0.0 if (math.isnan(v) or math.isinf(v)) else v
    if isinstance(obj, np.bool_):
        return bool(obj)
    if isinstance(obj, dict):
        return {str(k): _sanitize_json(v) for k, v in obj.items()}
    if isinstance(obj, (list, tuple)):
        return [_sanitize_json(v) for v in obj]
    return str(obj)


@st.cache_resource(show_spinner=False)
def get_backend_and_preload():
    import app as backend_module

    flask_app = backend_module.app
    preload_paths = [
        "/api/research/all",
        "/api/listings?source=all&city=all&make=all&q=&sort=default&limit=12&offset=0",
        "/api/compare?m1=Toyota%20Corolla&m2=Honda%20Civic",
    ]
    preload_data = {}
    with flask_app.test_client() as client:
        for path in preload_paths:
            try:
                resp = client.get(path)
                if resp.status_code == 200:
                    preload_data[path] = _sanitize_json(resp.get_json(silent=True) or {})
            except Exception as exc:
                print(f"[Preload warning] {path}: {exc}")
    return flask_app, preload_data


def dispatch_api_request(flask_app, method: str, path: str, body):
    method = (method or "GET").upper()
    try:
        with flask_app.test_client() as client:
            if method in ("POST", "PUT", "PATCH"):
                resp = client.open(path, method=method, json=body if body is not None else {})
            else:
                resp = client.open(path, method=method)
            payload = resp.get_json(silent=True)
            if payload is None:
                payload = {"raw": resp.get_data(as_text=True)}
            return {"status": int(resp.status_code), "body": _sanitize_json(payload)}
    except Exception as exc:
        return {"status": 500, "body": {"error": str(exc)}}


def main():
    flask_app, preload_data = get_backend_and_preload()

    if "rpc_cache" not in st.session_state:
        st.session_state["rpc_cache"] = OrderedDict()
    if "active_responses" not in st.session_state:
        st.session_state["active_responses"] = {}

    rpc_cache: OrderedDict = st.session_state["rpc_cache"]

    incoming = _pakvaluate_component(
        preload=preload_data,
        responses=st.session_state["active_responses"],
        key="pakvaluate_app",
        default=None,
    )

    if isinstance(incoming, dict) and isinstance(incoming.get("requests"), list):
        requests_list = incoming["requests"]
        current_responses = {}
        needs_emit = False

        for req in requests_list:
            if not isinstance(req, dict):
                continue
            req_id = req.get("id")
            path = req.get("path", "")
            method = req.get("method", "GET")
            body = req.get("body")
            if not req_id or not isinstance(path, str) or not path.startswith("/api/"):
                continue

            if req_id not in rpc_cache:
                rpc_cache[req_id] = dispatch_api_request(flask_app, method, path, body)
                while len(rpc_cache) > 80:
                    rpc_cache.popitem(last=False)
                needs_emit = True
            elif req_id not in st.session_state["active_responses"]:
                needs_emit = True

            current_responses[req_id] = rpc_cache[req_id]

        if needs_emit and current_responses != st.session_state["active_responses"]:
            st.session_state["active_responses"] = current_responses
            st.rerun()


if __name__ == "__main__":
    main()
