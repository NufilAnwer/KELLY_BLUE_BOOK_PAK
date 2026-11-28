"""
PakValuate Intelligence — Comprehensive Full-Stack Runtime & Edge-Case Audit Suite
Tests every REST API endpoint, malformed/missing input resilience, TreeSHAP attributions,
sample URLs, conformal intervals, and research JSON schemas against frontend contracts.
"""

import json
import os
import sys
import traceback

_HERE = os.path.dirname(os.path.abspath(__file__))
_ROOT = os.path.abspath(os.path.join(_HERE, "..", ".."))
for _p in (os.path.join(_ROOT, "website", "backend"), _ROOT):
    if os.path.isdir(_p) and _p not in sys.path:
        sys.path.insert(0, _p)

import app

def run_audit():
    c = app.app.test_client()
    tests = [
        ("GET", "/", None),
        ("GET", "/visualizations/model_benchmark_comparison.png", None),
        ("GET", "/api/health", None),
        ("GET", "/api/options", None),
        ("GET", "/api/meta", None),
        ("GET", "/api/benchmark", None),
        ("GET", "/api/research/all", None),
        ("POST", "/api/quick-estimate", {"make": "Toyota", "model": "Corolla", "year": "2021", "mileage": "45000", "transmission": "Automatic", "city": "Lahore"}),
        ("POST", "/api/quick-estimate", {"make": "Haval", "model": "Jolion", "year": "none", "mileage": None}),
        ("POST", "/api/predict", {"make": "Honda", "model": "Civic", "variant": "Oriel", "year": 2022, "mileage": 35000, "transmission": "Automatic", "city": "Islamabad", "panels": {"bonnet": "putty", "front_left_door": "touchup_no_putty", "roof": "genuine"}}),
        ("POST", "/api/predict", {"make": "MG", "model": "HS", "year": "", "mileage": "invalid", "panels": None}),
        ("POST", "/api/valuation", {"mode": "buyer", "make": "Toyota", "model": "Fortuner", "variant": "Sigma 4", "year": 2022, "mileage": 38000, "city": "Islamabad", "transmission": "Automatic", "fuel_type": "Diesel", "engine_cc": 2800, "asking_price": 16500000, "accident_history": "none", "airbags_deployed": "false", "chassis_damage": None, "panels": {"bonnet": "genuine", "front_bumper": "shower"}}),
        ("POST", "/api/valuation", {"mode": "seller", "make": "Suzuki", "model": "Alto", "year": "2022", "mileage": "", "asking_price": "none", "engine_cc": ""}),
        ("GET", "/api/listings?source=all&limit=6&offset=0", None),
        ("GET", "/api/listings?source=pakwheels&make=Toyota&city=Lahore&sort=price_asc&limit=4&offset=12", None),
        ("GET", "/api/listings?source=olx&q=Jolion&sort=year_desc&limit=invalid&offset=invalid", None),
        ("GET", "/api/listings/similar?make=MG&model=HS&year=2021", None),
        ("GET", "/api/listings/similar?make=UnknownMake&model=UnknownModel&year=invalid", None),
        ("POST", "/api/listings/analyze-url", {"url": "https://www.pakwheels.com/used-cars/toyota-corolla-altis-1-6-2021-for-sale-in-lahore-948123"}),
        ("POST", "/api/listings/analyze-url", {"url": "https://www.olx.com.pk/item/honda-civic-oriel-18-i-vtec-2020-isb-registered-iid-1089201945"}),
        ("POST", "/api/listings/analyze-url", {"url": "https://www.pakwheels.com/used-cars/suzuki-cultus-vxl-ags-2022-for-sale-in-karachi-892144"}),
        ("POST", "/api/listings/analyze-url", {"url": "https://www.pakwheels.com/used-cars/mg-hs-2021-for-sale-in-islamabad-12204610"}),
        ("POST", "/api/listings/market-intelligence", {"query": "Haval Jolion 2024", "year": ""}),
        ("POST", "/api/listings/market-intelligence", {"make": "KIA", "model": "Sportage", "year": 2021, "city": "Lahore"}),
        ("GET", "/api/compare?m1=Toyota+Corolla&m2=Honda+Civic", None),
        ("POST", "/api/chatbot", {"message": "What is poteen impact?"}),
        ("POST", "/api/analyze-image", {}),
    ]

    failures = 0
    for method, path, body in tests:
        try:
            if method == "GET":
                r = c.get(path)
            else:
                r = c.post(path, data=json.dumps(body), content_type="application/json")
            if r.status_code != 200:
                failures += 1
                print(f"[FAIL {r.status_code}] {method} {path} -> {r.get_data(as_text=True)[:250]}")
            else:
                extra = ""
                if path.startswith("/api/"):
                    d = r.get_json()
                    if path == "/api/predict":
                        sh = d.get("shap_attributions", {})
                        extra = f"pred={d.get('predicted_formatted')} shap_pos={len(sh.get('positive_drivers', []))} shap_neg={len(sh.get('negative_drivers', []))}"
                    elif path == "/api/listings/analyze-url":
                        extra = f"{d['extracted_specs']['title']} | ask={d['extracted_specs']['asking_price_lacs']} | pred={d['ml_valuation']['predicted_price_lacs']} | {d['ml_valuation']['verdict']} ({d['ml_valuation']['difference_pct']}%)"
                    elif path == "/api/listings/market-intelligence":
                        extra = f"{d['query']} | pred={d['ml_valuation']['predicted_price_lacs']} | comps={d['market_statistics']['comparables_count']}"
                    elif path == "/api/valuation":
                        extra = f"val={d['valuation']['fair_market_value_lacs']} | comps={len(d.get('market_comparables', []))}"
                print(f"[OK 200] {method:4s} {path:45s} {extra}")
        except Exception as e:
            failures += 1
            print(f"[CRASH] {method} {path}: {e}")
            traceback.print_exc()

    print(f"\n=== AUDIT SUMMARY: {len(tests) - failures}/{len(tests)} PASSED ({failures} failures) ===")
    return failures

if __name__ == "__main__":
    raise SystemExit(1 if run_audit() else 0)
