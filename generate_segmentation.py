import os
os.environ["OPENBLAS_NUM_THREADS"] = "1"
os.environ["OMP_NUM_THREADS"] = "1"
os.environ["MKL_NUM_THREADS"] = "1"

import json
import numpy as np
import pandas as pd
from sklearn.preprocessing import StandardScaler
from sklearn.decomposition import PCA
from sklearn.cluster import KMeans
from sklearn.metrics import silhouette_score

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
df = pd.read_csv(os.path.join(BASE_DIR, "real_pakwheels_olx_combined.csv"))

current_year = 2026
df["age"] = (current_year - df["year"]).clip(lower=0)
if "price_in_lacs" not in df.columns:
    df["price_in_lacs"] = df["price_pkr"] / 100000.0

if "panel_damage_score" not in df.columns:
    df["panel_damage_score"] = (
        df.get("pieces_paint_no_putty", 0) * 1.0 +
        df.get("pieces_with_putty", 0) * 2.5 +
        df.get("pieces_replaced", 0) * 4.0
    )

df_clean = df.dropna(subset=["price_in_lacs", "make", "model", "year"]).copy()
q_low = df_clean["price_in_lacs"].quantile(0.005)
q_high = df_clean["price_in_lacs"].quantile(0.995)
df_model = df_clean[(df_clean["price_in_lacs"] >= q_low) & (df_clean["price_in_lacs"] <= q_high)].reset_index(drop=True)

seg_features = ["price_in_lacs", "age", "mileage_km", "engine_cc", "panel_damage_score"]
X_seg = df_model[seg_features].copy()
scaler_seg = StandardScaler()
X_seg_scaled = scaler_seg.fit_transform(X_seg)

pca = PCA(n_components=3, random_state=42)
X_pca = pca.fit_transform(X_seg_scaled)
var_explained = [round(float(v), 4) for v in pca.explained_variance_ratio_]

kmeans = KMeans(n_clusters=5, random_state=42, n_init=10)
df_model["cluster"] = kmeans.fit_predict(X_seg_scaled)
sil_score = round(float(silhouette_score(X_seg_scaled[:3000], df_model["cluster"][:3000])), 4)

cluster_names = [
    "Budget Urban Commuters (660cc - 1000cc Hatchbacks)",
    "Mainstream Family Sedans (1300cc - 1600cc)",
    "Executive & Performance Sedans (1800cc+)",
    "Japanese Imports & Hybrid Crossovers",
    "Premium SUVs & Commercial 4x4s"
]

cluster_profiles = []
for c_id in range(5):
    c_df = df_model[df_model["cluster"] == c_id]
    top_models = c_df["model"].value_counts().head(3).to_dict()
    cluster_profiles.append({
        "cluster_id": c_id,
        "segment_label": cluster_names[c_id],
        "size": len(c_df),
        "percentage": round(len(c_df) / len(df_model) * 100, 1),
        "mean_price_lacs": round(float(c_df["price_in_lacs"].mean()), 2),
        "mean_price_pkr": int(c_df["price_pkr"].mean()),
        "mean_age_years": round(float(c_df["age"].mean()), 1),
        "mean_mileage_km": int(c_df["mileage_km"].mean()),
        "mean_engine_cc": int(c_df["engine_cc"].mean()),
        "top_models": top_models
    })

seg_report = {
    "pca_explained_variance_ratios": var_explained,
    "total_pca_variance_explained": round(sum(var_explained), 4),
    "silhouette_score_k5": sil_score,
    "segments": cluster_profiles
}

with open(os.path.join(BASE_DIR, "market_segmentation.json"), "w", encoding="utf-8") as f:
    json.dump(seg_report, f, indent=2)
print("[+] Saved market_segmentation.json successfully!")
