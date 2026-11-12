"""
PakValuate Pro - Phase 2: Machine Learning & Preprocessing Pipeline
Reproducible pipeline with 15-panel body-condition feature engineering,
benchmarking 6 regression models, and serializing the final XGBoost pipeline.
"""

import os
import json
import numpy as np
import pandas as pd
from joblib import dump
from sklearn.model_selection import train_test_split
from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler
from sklearn.impute import SimpleImputer
from sklearn.linear_model import LinearRegression, Ridge
from sklearn.tree import DecisionTreeRegressor
from sklearn.ensemble import RandomForestRegressor, GradientBoostingRegressor
from xgboost import XGBRegressor
from sklearn.metrics import mean_absolute_error, root_mean_squared_error, r2_score

DATA_PATH = "pakistan_cars_cleaned.csv"
MODEL_OUTPUT = "pakvaluate_model_pipeline.joblib"
METADATA_OUTPUT = "model_metadata.json"

CONDITION_ORDINAL_MAP = {
    'genuine': 0,
    'touchup_no_putty': 1,
    'touchup_with_putty': 2,
    'replaced': 3
}

PANEL_COLS = [
    'bonnet', 'roof', 'trunk',
    'front_left_door', 'front_right_door', 'rear_left_door', 'rear_right_door',
    'front_left_fender', 'front_right_fender', 'rear_left_fender', 'rear_right_fender'
]

def load_and_engineer_features(csv_path: str):
    """Loads dataset and applies 15-panel condition audit feature engineering."""
    df = pd.read_csv(csv_path)

    # 1. Ordinal mapping for panel depreciation representation
    for p in PANEL_COLS:
        if p in df.columns:
            df[f"{p}_score"] = df[p].map(CONDITION_ORDINAL_MAP).fillna(0).astype(int)

    # 2. Cumulative damage & severity scores
    score_cols = [f"{p}_score" for p in PANEL_COLS if f"{p}_score" in df.columns]
    df['panel_damage_score'] = df[score_cols].sum(axis=1)
    
    # 3. Structural integrity calculation
    seals = df['seals_intact'].fillna(1).astype(int)
    acc = df['accidental'].fillna(0).astype(int)
    df['structural_risk_index'] = (1 - seals) * 5 + acc * 10

    # 4. Target variable: price_in_lacs (or price_pkr / 100,000)
    if 'price_in_lacs' not in df.columns and 'price_pkr' in df.columns:
        df['price_in_lacs'] = df['price_pkr'] / 100000.0

    return df

def build_preprocessing_pipeline(numeric_cols, categorical_cols):
    """Builds a scikit-learn ColumnTransformer."""
    num_pipeline = Pipeline([
        ('imputer', SimpleImputer(strategy='median')),
        ('scaler', StandardScaler())
    ])

    cat_pipeline = Pipeline([
        ('imputer', SimpleImputer(strategy='most_frequent')),
        ('encoder', OneHotEncoder(handle_unknown='ignore', sparse_output=False))
    ])

    preprocessor = ColumnTransformer(
        transformers=[
            ('num', num_pipeline, numeric_cols),
            ('cat', cat_pipeline, categorical_cols)
        ],
        sparse_threshold=0
    )
    return preprocessor

def main():
    print("=" * 60)
    print("PakValuate Pro - Machine Learning Pipeline Training")
    print("=" * 60)

    if not os.path.exists(DATA_PATH):
        raise FileNotFoundError(f"Dataset not found at {DATA_PATH}")

    df = load_and_engineer_features(DATA_PATH)
    print(f"Loaded {len(df):,} listings with {df.shape[1]} raw/engineered columns.")

    numeric_features = [
        'year', 'mileage_km', 'engine_cc', 
        'pieces_paint_no_putty', 'pieces_with_putty', 'pieces_replaced', 
        'total_pieces_damaged', 'seals_intact', 'accidental', 'is_total_genuine',
        'panel_damage_score', 'structural_risk_index'
    ]

    categorical_features = [
        'make', 'model', 'transmission', 'fuel_type', 'registered_city', 'assembly', 'body_type',
        'bonnet', 'roof', 'trunk', 'front_left_door', 'front_right_door', 
        'rear_left_door', 'rear_right_door', 'front_left_fender', 'front_right_fender', 
        'rear_left_fender', 'rear_right_fender'
    ]

    all_features = numeric_features + categorical_features
    X = df[all_features].copy()
    y = df['price_in_lacs'].values

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42
    )
    print(f"Split data into Train: {len(X_train):,} rows and Test: {len(X_test):,} rows.")

    preprocessor = build_preprocessing_pipeline(numeric_features, categorical_features)

    # 6 Algorithms Benchmark
    models = {
        "Linear Regression": LinearRegression(),
        "Ridge Regression": Ridge(alpha=10.0),
        "Decision Tree": DecisionTreeRegressor(max_depth=12, random_state=42),
        "Random Forest": RandomForestRegressor(n_estimators=150, max_depth=14, random_state=42, n_jobs=-1),
        "Gradient Boosting": GradientBoostingRegressor(n_estimators=200, max_depth=5, learning_rate=0.08, random_state=42),
        "XGBoost Regressor": XGBRegressor(
            n_estimators=350, max_depth=8, learning_rate=0.05, 
            subsample=0.85, colsample_bytree=0.85, random_state=42, n_jobs=-1
        )
    }

    benchmark_records = []
    print("\n--- Benchmarking 6 Regression Algorithms ---")

    for name, model in models.items():
        pipe = Pipeline([
            ('preprocessor', preprocessor),
            ('regressor', model)
        ])
        pipe.fit(X_train, y_train)
        y_pred = pipe.predict(X_test)

        mae = mean_absolute_error(y_test, y_pred)
        rmse = root_mean_squared_error(y_test, y_pred)
        r2 = r2_score(y_test, y_pred)

        benchmark_records.append({
            "Model": name,
            "MAE_Lacs": round(mae, 3),
            "MAE_PKR": int(round(mae * 100000)),
            "RMSE_Lacs": round(rmse, 3),
            "R2_Score": round(r2, 4)
        })
        print(f"[{name:<18}] MAE: {mae:.3f} lacs (Rs. {int(mae*100000):,}) | RMSE: {rmse:.3f} lacs | R2: {r2:.4f}")

    # Best Model: Full training & Export
    print(f"\nSerializing best pipeline (XGBoost Regressor) to '{MODEL_OUTPUT}'...")
    final_pipeline = Pipeline([
        ('preprocessor', preprocessor),
        ('regressor', XGBRegressor(
            n_estimators=350, max_depth=8, learning_rate=0.05, 
            subsample=0.85, colsample_bytree=0.85, random_state=42, n_jobs=-1
        ))
    ])
    final_pipeline.fit(X, y)
    dump(final_pipeline, MODEL_OUTPUT)
    print("Model serialized successfully.")

    # Save metadata
    metadata = {
        "makes": sorted(df['make'].dropna().unique().tolist()),
        "models_by_make": {m: sorted(df[df['make'] == m]['model'].dropna().unique().tolist()) for m in sorted(df['make'].dropna().unique().tolist())},
        "cities": sorted(df['registered_city'].dropna().unique().tolist()),
        "transmissions": sorted(df['transmission'].dropna().unique().tolist()),
        "fuel_types": sorted(df['fuel_type'].dropna().unique().tolist()),
        "assemblies": sorted(df['assembly'].dropna().unique().tolist()),
        "body_types": sorted(df['body_type'].dropna().unique().tolist()),
        "benchmark": benchmark_records
    }
    with open(METADATA_OUTPUT, "w") as f:
        json.dump(metadata, f, indent=2)
    print(f"Metadata exported to '{METADATA_OUTPUT}'.")

if __name__ == "__main__":
    main()

