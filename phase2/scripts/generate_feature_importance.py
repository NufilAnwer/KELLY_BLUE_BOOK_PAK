"""
Generates high-resolution Global Feature Importance & Mean |TreeSHAP| Attribution plots
from the production PakValuate XGBoost pipeline (`pakvaluate_model_pipeline.joblib`).
"""

import os
import joblib
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd
import xgboost as xgb

ROOT = os.path.dirname(os.path.abspath(__file__))
while not os.path.exists(os.path.join(ROOT, "requirements.txt")) and os.path.dirname(ROOT) != ROOT:
    ROOT = os.path.dirname(ROOT)


def find_first(candidates):
    for rel in candidates:
        p = os.path.join(ROOT, rel)
        if os.path.exists(p):
            return p
    raise FileNotFoundError(f"Could not find any of: {candidates}")


def pretty_label(raw_name: str) -> str:
    mapping = {
        "year": "Model Year",
        "engine_cc": "Engine Displacement (cc)",
        "mileage_km": "Odometer Mileage (km)",
        "panel_damage_score": "15-Panel Damage Score",
        "structural_risk_index": "Structural Frame Risk Index",
        "total_pieces_damaged": "Total Damaged Panels",
        "pieces_with_putty": "Panels with Putty (Poteen)",
        "pieces_paint_no_putty": "Repainted Panels (Shower)",
        "pieces_replaced": "Replaced Body Panels",
        "seals_intact": "Factory Chassis Seals Intact",
        "accidental": "Major Accident History",
        "is_total_genuine": "100% Genuine Showroom Flag",
    }
    if raw_name in mapping:
        return mapping[raw_name]
    for prefix, title in [
        ("body_type_", "Body Type: "),
        ("make_", "Make: "),
        ("model_", "Model: "),
        ("transmission_", "Transmission: "),
        ("fuel_type_", "Fuel: "),
        ("assembly_", "Assembly: "),
        ("registered_city_", "City: "),
    ]:
        if raw_name.startswith(prefix):
            return title + raw_name[len(prefix):]
    return raw_name.replace("_", " ").title()


def main():
    model_path = find_first([
        "phase2/models/pakvaluate_model_pipeline.joblib",
        "pakvaluate_model_pipeline.joblib",
    ])
    data_path = find_first([
        "phase1/data/real_pakwheels_olx_combined.csv",
        "real_pakwheels_olx_combined.csv",
    ])

    pipe = joblib.load(model_path)
    df = pd.read_csv(data_path)

    preprocessor = pipe.named_steps["preprocessor"]
    regressor = pipe.named_steps["regressor"]

    num_cols = list(preprocessor.transformers_[0][2])
    cat_cols = list(preprocessor.transformers_[1][2])
    ohe = preprocessor.transformers_[1][1]
    cat_names = list(ohe.get_feature_names_out(cat_cols))
    feature_names = num_cols + cat_names

    sample_df = df.sample(n=min(1200, len(df)), random_state=42)[num_cols + cat_cols]
    X_trans = preprocessor.transform(sample_df)
    if hasattr(X_trans, "toarray"):
        X_trans = X_trans.toarray()

    booster = regressor.get_booster()
    contribs = booster.predict(xgb.DMatrix(X_trans), pred_contribs=True)[:, :-1]
    mean_abs_shap = np.mean(np.abs(contribs), axis=0)

    gain_imp = regressor.feature_importances_

    shap_df = (
        pd.DataFrame({"feature": feature_names, "mean_shap_lacs": mean_abs_shap, "gain": gain_imp})
        .sort_values("mean_shap_lacs", ascending=False)
        .head(15)
        .iloc[::-1]
    )
    gain_df = (
        pd.DataFrame({"feature": feature_names, "gain": gain_imp})
        .sort_values("gain", ascending=False)
        .head(15)
        .iloc[::-1]
    )

    plt.rcParams.update({"font.sans-serif": "DejaVu Sans", "axes.edgecolor": "#d2d2d7"})
    fig, axes = plt.subplots(1, 2, figsize=(15.5, 6.8), dpi=220)
    fig.patch.set_facecolor("#fbfbfd")

    # Left: Mean |TreeSHAP| Attribution in Lacs PKR
    ax1 = axes[0]
    ax1.set_facecolor("#ffffff")
    labels1 = [pretty_label(f) for f in shap_df["feature"]]
    bars1 = ax1.barh(labels1, shap_df["mean_shap_lacs"], color="#0071e3", edgecolor="none", height=0.68)
    ax1.set_title("Top 15 Features by Mean |TreeSHAP| Impact (PKR Lacs)", fontsize=12, fontweight="bold", color="#1d1d1f", pad=12)
    ax1.set_xlabel("Mean Absolute Price Attribution (Rs Lacs)", fontsize=10, color="#515154")
    ax1.grid(axis="x", linestyle="--", alpha=0.35, color="#86868b")
    ax1.spines["top"].set_visible(False)
    ax1.spines["right"].set_visible(False)
    for bar in bars1:
        w = bar.get_width()
        ax1.text(w + 0.12, bar.get_y() + bar.get_height() / 2, f"Rs {w:.2f}L", va="center", fontsize=8.5, color="#1d1d1f", fontweight="bold")
    ax1.set_xlim(0, float(shap_df["mean_shap_lacs"].max()) * 1.18)

    # Right: XGBoost Split Gain Importance
    ax2 = axes[1]
    ax2.set_facecolor("#ffffff")
    labels2 = [pretty_label(f) for f in gain_df["feature"]]
    bars2 = ax2.barh(labels2, gain_df["gain"] * 100.0, color="#10b981", edgecolor="none", height=0.68)
    ax2.set_title("Top 15 Features by XGBoost Relative Gain (%)", fontsize=12, fontweight="bold", color="#1d1d1f", pad=12)
    ax2.set_xlabel("Relative Split Gain Share (%)", fontsize=10, color="#515154")
    ax2.grid(axis="x", linestyle="--", alpha=0.35, color="#86868b")
    ax2.spines["top"].set_visible(False)
    ax2.spines["right"].set_visible(False)
    for bar in bars2:
        w = bar.get_width()
        ax2.text(w + 0.35, bar.get_y() + bar.get_height() / 2, f"{w:.1f}%", va="center", fontsize=8.5, color="#1d1d1f", fontweight="bold")
    ax2.set_xlim(0, float((gain_df["gain"] * 100.0).max()) * 1.18)

    fig.suptitle(
        "PakValuate Intelligence — XGBoost Production Pipeline Feature Importance & TreeSHAP Explainability",
        fontsize=13.5,
        fontweight="bold",
        color="#1d1d1f",
        y=0.98,
    )
    plt.tight_layout(rect=[0, 0, 1, 0.94])

    out_targets = [
        os.path.join(ROOT, "visualizations", "feature_importance.png"),
        os.path.join(ROOT, "phase2", "visualizations", "feature_importance.png"),
    ]
    for out_p in out_targets:
        os.makedirs(os.path.dirname(out_p), exist_ok=True)
        if os.path.exists(os.path.join(ROOT, "visualizations")) or "phase2" in out_p:
            fig.savefig(out_p, dpi=220, facecolor=fig.get_facecolor())
            print(f"[+] Saved {out_p}")
    plt.close(fig)


if __name__ == "__main__":
    main()
