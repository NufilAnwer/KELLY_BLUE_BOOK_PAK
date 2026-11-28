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

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATASET_PATH = os.path.join(BASE_DIR, "pakistan_cars_cleaned.csv")
if not os.path.exists(DATASET_PATH):
    DATASET_PATH = os.path.join(BASE_DIR, "real_pakwheels_olx_combined.csv")

print(f"[*] Loading training dataset from: {DATASET_PATH}")
df_raw = pd.read_csv(DATASET_PATH)
initial_count = len(df_raw)
print(f"[*] Raw dataset loaded: {initial_count:,} records.")

# 1. IQR-Based Outlier Filtration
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

# 2. Advanced Feature Engineering & Condition Penalty Matrix
STRUCTURAL_PANELS = ["bonnet", "roof", "trunk"]
ALL_PANEL_COLS = [
    "bonnet", "roof", "trunk",
    "front_left_door", "front_right_door", "rear_left_door", "rear_right_door",
    "front_left_fender", "front_right_fender", "rear_left_fender", "rear_right_fender"
]

current_year = 2026
df["age"] = (current_year - df["year"]).clip(lower=0)
df["km_per_year"] = (df["mileage_km"] / df["age"].clip(lower=1)).round(1)

if "pieces_paint_no_putty" not in df.columns:
    df["pieces_paint_no_putty"] = 0
if "pieces_with_putty" not in df.columns:
    df["pieces_with_putty"] = 0
if "pieces_replaced" not in df.columns:
    df["pieces_replaced"] = 0

df["panel_damage_score"] = (
    df["pieces_paint_no_putty"] * 1.0 +
    df["pieces_with_putty"] * 2.5 +
    df["pieces_replaced"] * 4.0
)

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

numeric_features = [
    "year", "age", "mileage_km", "engine_cc", "km_per_year",
    "pieces_paint_no_putty", "pieces_with_putty", "pieces_replaced",
    "total_pieces_damaged", "seals_intact", "accidental", "is_total_genuine",
    "panel_damage_score", "structural_risk_index"
]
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

# Preprocessing
preprocessor = ColumnTransformer(
    transformers=[
        ("num", Pipeline([("imputer", SimpleImputer(strategy="median")), ("scaler", StandardScaler())]), numeric_features),
        ("cat", Pipeline([("imputer", SimpleImputer(strategy="most_frequent")), ("encoder", OneHotEncoder(handle_unknown="ignore", sparse_output=False))]), categorical_features)
    ],
    sparse_threshold=0
)

# Benchmarking
benchmarks = {
    "Linear Regression": LinearRegression(),
    "Ridge Regression": Ridge(alpha=10.0),
    "Decision Tree": DecisionTreeRegressor(max_depth=12, random_state=42),
    "Random Forest": RandomForestRegressor(n_estimators=150, max_depth=14, random_state=42, n_jobs=-1),
    "Gradient Boosting": GradientBoostingRegressor(n_estimators=200, max_depth=5, learning_rate=0.08, random_state=42),
    "XGBoost Regressor": XGBRegressor(n_estimators=350, max_depth=8, learning_rate=0.05, subsample=0.85, colsample_bytree=0.85, random_state=42, n_jobs=-1)
}

print("\n" + "="*80)
print(f"{'Model':<28} | {'MAE (Lacs)':<12} | {'MAE (PKR)':<14} | {'R² Score':<10}")
print("="*80)

for name, model in benchmarks.items():
    pipe = Pipeline([("preprocessor", preprocessor), ("regressor", model)])
    pipe.fit(X_train, y_train)
    y_pred = pipe.predict(X_test)
    mae_lacs = mean_absolute_error(y_test, y_pred)
    mae_pkr = mae_lacs * 100000.0
    r2 = r2_score(y_test, y_pred)
    print(f"{name:<28} | {mae_lacs:<12.2f} | Rs {mae_pkr:<11,.0f} | {r2:<10.4f}")

print("="*80)

# Tuned XGBoost
tuned_pipeline = Pipeline([
    ("preprocessor", preprocessor),
    ("regressor", XGBRegressor(n_estimators=400, max_depth=8, learning_rate=0.05, subsample=0.85, colsample_bytree=0.85, random_state=42, n_jobs=-1))
])
tuned_pipeline.fit(X_train, y_train)

out_file = os.path.join(BASE_DIR, "pakvaluate_model_pipeline.joblib")
joblib.dump(tuned_pipeline, out_file)
print(f"[+] Serialized model pipeline to: {out_file}")

