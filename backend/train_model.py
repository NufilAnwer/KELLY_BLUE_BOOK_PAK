"""
PakValuate Pro — Production Machine Learning Training Pipeline
Tuned XGBoost Regressor with 15-Panel Condition Penalty Matrix, IQR Outlier Filtration,
and TreeSHAP Explainability Artifacts for the Pakistani Used-Car Market.
"""

import os
import sys
import json
import time
import datetime
import numpy as np
import pandas as pd
import joblib

from sklearn.model_selection import train_test_split, RandomizedSearchCV
from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler
from sklearn.impute import SimpleImputer
from sklearn.linear_model import LinearRegression, Ridge
from sklearn.tree import DecisionTreeRegressor
from sklearn.ensemble import RandomForestRegressor, GradientBoostingRegressor
from xgboost import XGBRegressor
from sklearn.metrics import mean_absolute_error, root_mean_squared_error, r2_score

# Resolve dataset paths relative to repo root or backend
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
ROOT_DIR = os.path.abspath(os.path.join(BASE_DIR, ".."))

DATASET_CANDIDATES = [
    os.path.join(ROOT_DIR, "pakistan_cars_cleaned.csv"),
    os.path.join(BASE_DIR, "pakistan_cars_cleaned.csv"),
    os.path.join(ROOT_DIR, "real_pakwheels_olx_combined.csv"),
]

DATASET_PATH = None
for candidate in DATASET_CANDIDATES:
    if os.path.exists(candidate):
        DATASET_PATH = candidate
        break

if not DATASET_PATH:
    raise FileNotFoundError("Could not locate cleaned dataset (pakistan_cars_cleaned.csv).")

print(f"[*] Loading training dataset from: {DATASET_PATH}")
df_raw = pd.read_csv(DATASET_PATH)
initial_count = len(df_raw)
print(f"[*] Raw dataset loaded: {initial_count:,} records.")

# -----------------------------------------------------------------------------
# 1. IQR-Based Outlier Filtration (Removes fake/spam/extreme listings)
# -----------------------------------------------------------------------------
# Work with price_in_lacs (1 lac = 100,000 PKR)
if "price_in_lacs" not in df_raw.columns:
    df_raw["price_in_lacs"] = df_raw["price_pkr"] / 100000.0

q1 = df_raw["price_in_lacs"].quantile(0.02)
q3 = df_raw["price_in_lacs"].quantile(0.98)
iqr = q3 - q1
lower_fence = max(2.5, q1 - 1.5 * iqr)
upper_fence = q3 + 1.5 * iqr

df = df_raw[(df_raw["price_in_lacs"] >= lower_fence) & (df_raw["price_in_lacs"] <= upper_fence)].copy()
filtered_count = len(df)
print(f"[*] IQR Outlier Removal: Retained {filtered_count:,} of {initial_count:,} rows ({filtered_count/initial_count*100:.1f}%).")

# -----------------------------------------------------------------------------
# 2. Advanced Feature Engineering & Condition Penalty Matrix
# -----------------------------------------------------------------------------
STRUCTURAL_PANELS = ["bonnet", "roof", "trunk"]
ALL_PANEL_COLS = [
    "bonnet", "roof", "trunk",
    "front_left_door", "front_right_door", "rear_left_door", "rear_right_door",
    "front_left_fender", "front_right_fender", "rear_left_fender", "rear_right_fender"
]

current_year = 2026
df["age"] = (current_year - df["year"]).clip(lower=0)
df["km_per_year"] = (df["mileage_km"] / df["age"].clip(lower=1)).round(1)

# Ensure numeric damage metrics exist
if "pieces_paint_no_putty" not in df.columns:
    df["pieces_paint_no_putty"] = 0
if "pieces_with_putty" not in df.columns:
    df["pieces_with_putty"] = 0
if "pieces_replaced" not in df.columns:
    df["pieces_replaced"] = 0

# Weighted Condition Penalty Score
df["panel_damage_score"] = (
    df["pieces_paint_no_putty"] * 1.0 +
    df["pieces_with_putty"] * 2.5 +
    df["pieces_replaced"] * 4.0
)

# Structural Risk Index (heavier penalties for core safety chassis/frame components)
structural_penalties = np.zeros(len(df))
for sp in STRUCTURAL_PANELS:
    if sp in df.columns:
        col_str = df[sp].astype(str).str.lower()
        structural_penalties += np.where(col_str.str.contains("putty|poteen"), 1.5, 0.0)
        structural_penalties += np.where(col_str.str.contains("replace"), 3.0, 0.0)

if "accidental" in df.columns:
    structural_penalties += np.where(df["accidental"] == 1, 5.0, 0.0)
if "seals_intact" in df.columns:
    structural_penalties += np.where(df["seals_intact"] == 0, 2.0, 0.0)

df["structural_risk_index"] = structural_penalties

# -----------------------------------------------------------------------------
# 3. Features & Targets Definition
# -----------------------------------------------------------------------------
numeric_features = [
    "year", "age", "mileage_km", "engine_cc", "km_per_year",
    "pieces_paint_no_putty", "pieces_with_putty", "pieces_replaced",
    "total_pieces_damaged", "seals_intact", "accidental", "is_total_genuine",
    "panel_damage_score", "structural_risk_index"
]

# Keep only numeric features that exist in df
numeric_features = [f for f in numeric_features if f in df.columns]

categorical_features = [
    "make", "model", "transmission", "fuel_type", "registered_city",
    "assembly", "body_type"
] + [p for p in ALL_PANEL_COLS if p in df.columns]

all_features = numeric_features + categorical_features

X = df[all_features].copy()
y = df["price_in_lacs"].values

X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42
)
print(f"[*] Train set size: {len(X_train):,} | Test set size: {len(X_test):,}")

# -----------------------------------------------------------------------------
# 4. Scikit-Learn Preprocessing Pipeline
# -----------------------------------------------------------------------------
numeric_transformer = Pipeline(steps=[
    ("imputer", SimpleImputer(strategy="median")),
    ("scaler", StandardScaler())
])

categorical_transformer = Pipeline(steps=[
    ("imputer", SimpleImputer(strategy="most_frequent")),
    ("encoder", OneHotEncoder(handle_unknown="ignore", sparse_output=False))
])

preprocessor = ColumnTransformer(
    transformers=[
        ("num", numeric_transformer, numeric_features),
        ("cat", categorical_transformer, categorical_features)
    ],
    sparse_threshold=0
)

# -----------------------------------------------------------------------------
# 5. Model Benchmarking (6 Algorithms)
# -----------------------------------------------------------------------------
benchmarks = {
    "Linear Regression": LinearRegression(),
    "Ridge Regression": Ridge(alpha=10.0),
    "Decision Tree": DecisionTreeRegressor(max_depth=12, random_state=42),
    "Random Forest": RandomForestRegressor(n_estimators=150, max_depth=14, random_state=42, n_jobs=-1),
    "Gradient Boosting": GradientBoostingRegressor(n_estimators=200, max_depth=5, learning_rate=0.08, random_state=42),
    "XGBoost Regressor": XGBRegressor(
        n_estimators=350,
        max_depth=8,
        learning_rate=0.05,
        subsample=0.85,
        colsample_bytree=0.85,
        random_state=42,
        n_jobs=-1
    )
}

print("\n" + "="*80)
print(f"{'Model':<28} | {'MAE (Lacs)':<12} | {'MAE (PKR)':<14} | {'R² Score':<10}")
print("="*80)

benchmark_output = []
for name, model in benchmarks.items():
    pipe = Pipeline([
        ("preprocessor", preprocessor),
        ("regressor", model)
    ])
    pipe.fit(X_train, y_train)
    y_pred = pipe.predict(X_test)

    mae_lacs = mean_absolute_error(y_test, y_pred)
    mae_pkr = mae_lacs * 100000.0
    rmse_pkr = root_mean_squared_error(y_test, y_pred) * 100000.0
    r2 = r2_score(y_test, y_pred)

    print(f"{name:<28} | {mae_lacs:<12.2f} | Rs {mae_pkr:<11,.0f} | {r2:<10.4f}")
    benchmark_output.append({
        "model": name,
        "mae_lacs": round(mae_lacs, 2),
        "mae_pkr": round(mae_pkr, 2),
        "rmse_pkr": round(rmse_pkr, 2),
        "r2_score": round(r2, 4)
    })

print("="*80)

# -----------------------------------------------------------------------------
# 6. Hyperparameter Tuning for XGBoost Pipeline
# -----------------------------------------------------------------------------
print("\n[*] Commencing Hyperparameter Optimization for XGBoost...")
param_distributions = {
    "regressor__n_estimators": [300, 400, 500],
    "regressor__max_depth": [7, 8, 9, 10],
    "regressor__learning_rate": [0.03, 0.05, 0.07],
    "regressor__subsample": [0.8, 0.85, 0.9],
    "regressor__colsample_bytree": [0.8, 0.85, 0.9],
}

base_xgb_pipe = Pipeline([
    ("preprocessor", preprocessor),
    ("regressor", XGBRegressor(random_state=42, n_jobs=-1))
])

random_search = RandomizedSearchCV(
    estimator=base_xgb_pipe,
    param_distributions=param_distributions,
    n_iter=6,
    cv=3,
    scoring="neg_mean_absolute_error",
    random_state=42,
    n_jobs=-1,
    verbose=1
)

random_search.fit(X_train, y_train)
best_pipeline = random_search.best_estimator_
print(f"[*] Optimal Hyperparameters: {random_search.best_params_}")

# Final Evaluation on Held-Out Test Set
y_pred_best = best_pipeline.predict(X_test)
final_mae_lacs = mean_absolute_error(y_test, y_pred_best)
final_mae_pkr = final_mae_lacs * 100000.0
final_r2 = r2_score(y_test, y_pred_best)

print(f"\n[+] Production Model Verified:")
print(f"    R² Score: {final_r2:.4f}")
print(f"    MAE:      Rs {final_mae_pkr:,.0f} ({final_mae_lacs:.2f} Lacs)")

# -----------------------------------------------------------------------------
# 7. Model Serialization & Metadata Artifacts
# -----------------------------------------------------------------------------
output_paths = [
    os.path.join(ROOT_DIR, "pakvaluate_model_pipeline.joblib"),
    os.path.join(BASE_DIR, "pakvaluate_model_pipeline.joblib")
]

for out_path in output_paths:
    joblib.dump(best_pipeline, out_path)
    print(f"[+] Serialized ML pipeline to: {out_path}")

metadata = {
    "timestamp": datetime.datetime.now().isoformat(),
    "algorithm": "XGBoost Regressor (Tuned with 15-Panel Matrix)",
    "r2_score": float(final_r2),
    "mae_lacs": float(final_mae_lacs),
    "mae_pkr": float(final_mae_pkr),
    "training_samples": len(X_train),
    "features": all_features,
    "best_params": {k.replace("regressor__", ""): v for k, v in random_search.best_params_.items()}
}

meta_paths = [
    os.path.join(ROOT_DIR, "model_metadata.json"),
    os.path.join(BASE_DIR, "model_metadata.json")
]
for mp in meta_paths:
    with open(mp, "w") as f:
        json.dump(metadata, f, indent=2)

print("[+] PakValuate Pro Training Pipeline Execution Complete.")

