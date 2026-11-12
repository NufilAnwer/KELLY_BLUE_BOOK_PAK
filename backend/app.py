"""
PakValuate Pro - Phase 3: Flask REST API Backend
Serves ML model predictions, metadata options, and real-time similar live listings.
"""

import os
import sys
import json
from typing import Dict, Any
import pandas as pd
from flask import Flask, request, jsonify
from flask_cors import CORS
from joblib import load

# Ensure root is in python path to load scrapers and ml modules
CURRENT_DIR = os.path.dirname(os.path.abspath(__file__))
ROOT_DIR = os.path.abspath(os.path.join(CURRENT_DIR, ".."))
if ROOT_DIR not in sys.path:
    sys.path.insert(0, ROOT_DIR)

from scrapers.live_similar_listings import fetch_similar_listings

app = Flask(__name__)
CORS(app, resources={r"/api/*": {"origins": "*"}})

MODEL_PATH = os.path.join(ROOT_DIR, "pakvaluate_model_pipeline.joblib")
METADATA_PATH = os.path.join(ROOT_DIR, "model_metadata.json")

print("[Backend] Loading trained ML model pipeline...")
try:
    model_pipeline = load(MODEL_PATH)
    print("[Backend] ML Model pipeline loaded successfully.")
except Exception as e:
    print(f"[Backend] Warning: could not load model pipeline from {MODEL_PATH}: {e}")
    model_pipeline = None

try:
    with open(METADATA_PATH, "r") as f:
        metadata = json.load(f)
except Exception as e:
    print(f"[Backend] Warning: could not load metadata: {e}")
    metadata = {}

PANEL_NAMES = [
    'bonnet', 'roof', 'trunk',
    'front_left_door', 'front_right_door', 'rear_left_door', 'rear_right_door',
    'front_left_fender', 'front_right_fender', 'rear_left_fender', 'rear_right_fender'
]

CONDITION_ORDINAL_MAP = {
    'genuine': 0,
    'touchup_no_putty': 1,
    'touchup_with_putty': 2,
    'replaced': 3
}

@app.route("/api/health", methods=["GET"])
def health():
    return jsonify({
        "status": "online",
        "service": "PakValuate Pro REST API",
        "model_loaded": model_pipeline is not None
    })

@app.route("/api/options", methods=["GET"])
def get_options():
    """Returns dropdown options for vehicle specifications."""
    return jsonify(metadata)

@app.route("/api/predict", methods=["POST"])
def predict():
    """
    POST /api/predict
    Accepts vehicle specifications and 15-panel body condition array.
    Returns predicted vehicle price in PKR and condition depreciation impact.
    """
    if model_pipeline is None:
        return jsonify({"error": "Model pipeline is not loaded on server."}), 500

    try:
        data: Dict[str, Any] = request.get_json(force=True)
        if not data:
            return jsonify({"error": "Empty payload received."}), 400

        # 1. Parse Vehicle Specifications
        make = str(data.get("make", "Toyota")).strip()
        model = str(data.get("model", "Corolla")).strip()
        year = int(data.get("year", 2021))
        mileage_km = float(data.get("mileage_km", 45000))
        engine_cc = float(data.get("engine_cc", 1600))
        transmission = str(data.get("transmission", "Automatic")).strip()
        fuel_type = str(data.get("fuel_type", "Petrol")).strip()
        registered_city = str(data.get("registered_city", "Lahore")).strip()
        assembly = str(data.get("assembly", "Local")).strip()
        body_type = str(data.get("body_type", "Sedan")).strip()

        # 2. Parse 15-Panel Body Audit (supports dict or array)
        panels_input = data.get("panels", {})
        if isinstance(panels_input, list):
            # If provided as array of { id, condition }
            panels_dict = {p.get("id"): p.get("condition", "genuine") for p in panels_input if isinstance(p, dict)}
        else:
            # Fallback to direct top-level keys or panels object
            panels_dict = panels_input if isinstance(panels_input, dict) and panels_input else data

        panel_conditions = {}
        paint_count = 0
        putty_count = 0
        replaced_count = 0
        panel_damage_score = 0

        for p in PANEL_NAMES:
            cond = str(panels_dict.get(p, "genuine")).strip().lower()
            if cond not in CONDITION_ORDINAL_MAP:
                cond = "genuine"
            panel_conditions[p] = cond

            if cond == "touchup_no_putty":
                paint_count += 1
            elif cond == "touchup_with_putty":
                putty_count += 1
            elif cond == "replaced":
                replaced_count += 1

            panel_damage_score += CONDITION_ORDINAL_MAP[cond]

        # Additional panels from the 15-panel audit
        front_bumper = str(panels_dict.get("front_bumper", "genuine")).lower()
        rear_bumper = str(panels_dict.get("rear_bumper", "genuine")).lower()
        left_pillar = str(panels_dict.get("left_pillar", "genuine")).lower()
        right_pillar = str(panels_dict.get("right_pillar", "genuine")).lower()

        extra_damage = sum(1 for b in [front_bumper, rear_bumper, left_pillar, right_pillar] if b != "genuine")

        seals_intact = int(data.get("seals_intact", 1))
        accidental = int(data.get("accidental", 0))

        if left_pillar in ["touchup_with_putty", "replaced"] or right_pillar in ["touchup_with_putty", "replaced"]:
            accidental = 1
            seals_intact = 0

        total_pieces_damaged = paint_count + putty_count + replaced_count
        is_total_gen = 1 if (total_pieces_damaged == 0 and seals_intact == 1 and accidental == 0) else 0
        structural_risk_index = (1 - seals_intact) * 5 + accidental * 10

        # Construct input dataframe
        input_dict = {
            'year': [year],
            'mileage_km': [mileage_km],
            'engine_cc': [engine_cc],
            'pieces_paint_no_putty': [paint_count],
            'pieces_with_putty': [putty_count],
            'pieces_replaced': [replaced_count],
            'total_pieces_damaged': [total_pieces_damaged],
            'seals_intact': [seals_intact],
            'accidental': [accidental],
            'is_total_genuine': [is_total_gen],
            'panel_damage_score': [panel_damage_score],
            'structural_risk_index': [structural_risk_index],
            'make': [make],
            'model': [model],
            'transmission': [transmission],
            'fuel_type': [fuel_type],
            'registered_city': [registered_city],
            'assembly': [assembly],
            'body_type': [body_type]
        }
        for p in PANEL_NAMES:
            input_dict[p] = [panel_conditions[p]]

        df_input = pd.DataFrame(input_dict)

        # Predict Fair Price
        pred_lacs = float(model_pipeline.predict(df_input)[0])
        pred_lacs = max(1.5, pred_lacs)
        pred_pkr = int(round(pred_lacs * 100000))

        # Counterfactual Benchmark: Total Genuine Calculation
        gen_dict = dict(input_dict)
        gen_dict['pieces_paint_no_putty'] = [0]
        gen_dict['pieces_with_putty'] = [0]
        gen_dict['pieces_replaced'] = [0]
        gen_dict['total_pieces_damaged'] = [0]
        gen_dict['seals_intact'] = [1]
        gen_dict['accidental'] = [0]
        gen_dict['is_total_genuine'] = [1]
        gen_dict['panel_damage_score'] = [0]
        gen_dict['structural_risk_index'] = [0]
        for p in PANEL_NAMES:
            gen_dict[p] = ['genuine']

        df_gen = pd.DataFrame(gen_dict)
        gen_pred_lacs = float(model_pipeline.predict(df_gen)[0])
        gen_pred_lacs = max(pred_lacs, gen_pred_lacs)
        gen_pred_pkr = int(round(gen_pred_lacs * 100000))

        deprec_loss_lacs = round(max(0.0, gen_pred_lacs - pred_lacs), 2)
        deprec_loss_pkr = int(round(deprec_loss_lacs * 100000))
        deprec_loss_pct = round((deprec_loss_lacs / gen_pred_lacs) * 100, 1) if gen_pred_lacs > 0 else 0.0

        # Fair negotiation range (+/- 3.5%)
        half_window = max(0.8, round(pred_lacs * 0.035, 2))
        low_range_lacs = round(pred_lacs - half_window, 2)
        high_range_lacs = round(pred_lacs + half_window, 2)

        return jsonify({
            "predicted_price_pkr": pred_pkr,
            "predicted_price_lacs": round(pred_lacs, 2),
            "price_formatted": f"Rs. {pred_lacs:.2f} Lacs",
            "price_pkr_formatted": f"PKR {pred_pkr:,}",
            "range": {
                "low_pkr": int(low_range_lacs * 100000),
                "high_pkr": int(high_range_lacs * 100000),
                "formatted": f"PKR {int(low_range_lacs*100000):,} – {int(high_range_lacs*100000):,}",
                "lacs_formatted": f"Rs. {low_range_lacs:.2f} – {high_range_lacs:.2f} Lacs"
            },
            "benchmark_genuine": {
                "total_genuine_pkr": gen_pred_pkr,
                "total_genuine_lacs": round(gen_pred_lacs, 2),
                "formatted": f"Rs. {gen_pred_lacs:.2f} Lacs",
                "condition_loss_pkr": deprec_loss_pkr,
                "condition_loss_lacs": deprec_loss_lacs,
                "depreciation_percent": deprec_loss_pct
            },
            "audit_summary": {
                "is_total_genuine": bool(is_total_gen),
                "accidental": bool(accidental),
                "seals_intact": bool(seals_intact),
                "pieces_paint_no_putty": paint_count,
                "pieces_with_putty": putty_count,
                "pieces_replaced": replaced_count,
                "total_pieces_damaged": total_pieces_damaged + extra_damage,
                "panel_damage_score": panel_damage_score
            }
        })

    except Exception as e:
        import traceback
        traceback.print_exc()
        return jsonify({"error": str(e)}), 500

@app.route("/api/listings/similar", methods=["GET"])
def get_similar_listings():
    """
    GET /api/listings/similar
    Accepts make, model, year, and price query params.
    Returns 3-5 verified live/market listings from PakWheels and OLX.
    """
    make = request.args.get("make", "Toyota").strip()
    model = request.args.get("model", "Corolla").strip()
    year = int(request.args.get("year", 2021))
    price_arg = request.args.get("price")
    target_price = int(price_arg) if price_arg and price_arg.isdigit() else None

    listings = fetch_similar_listings(
        make=make,
        model=model,
        year=year,
        target_price_pkr=target_price,
        limit=5
    )

    return jsonify({
        "query": { "make": make, "model": model, "year": year, "target_price": target_price },
        "count": len(listings),
        "listings": listings
    })

if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5001))
    print(f"[Backend] Starting PakValuate Pro Flask API on port {port}...")
    app.run(host="0.0.0.0", port=port, debug=False)

