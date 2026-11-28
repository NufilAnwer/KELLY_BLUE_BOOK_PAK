"""
PakValuate Pro - End-to-End Model Training, Benchmarking & Pipeline Serialization
Complies with Project Proposal Sections 2, 3, 4, 5, 6, 7 & 8.
"""

import os
import time
import json
import numpy as np
import pandas as pd
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
import seaborn as sns
from joblib import dump

from sklearn.model_selection import train_test_split, cross_val_score
from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler
from sklearn.impute import SimpleImputer
from sklearn.linear_model import LinearRegression, Ridge
from sklearn.tree import DecisionTreeRegressor
from sklearn.ensemble import RandomForestRegressor, GradientBoostingRegressor
from xgboost import XGBRegressor
from sklearn.metrics import mean_absolute_error, root_mean_squared_error, r2_score

# Ensure visualizations dir exists
os.makedirs('visualizations', exist_ok=True)

# 1. Load Cleaned Dataset
print("Loading cleaned dataset...")
df = pd.read_csv('pakistan_cars_cleaned.csv')
print(f"Loaded {len(df)} records across {df['make'].nunique()} makes and {df['model'].nunique()} models.")

# 2. Define Features
numeric_features = [
    'year', 'mileage_km', 'engine_cc', 
    'pieces_paint_no_putty', 'pieces_with_putty', 'pieces_replaced', 
    'total_pieces_damaged', 'seals_intact', 'accidental', 'is_total_genuine'
]

categorical_features = [
    'make', 'model', 'transmission', 'fuel_type', 'registered_city', 'assembly', 'body_type',
    'bonnet', 'roof', 'trunk', 'front_left_door', 'front_right_door', 
    'rear_left_door', 'rear_right_door', 'front_left_fender', 'front_right_fender', 
    'rear_left_fender', 'rear_right_fender'
]

all_features = numeric_features + categorical_features

# Target: price_in_lacs (1 lac = 100,000 PKR)
X = df[all_features].copy()
y = df['price_in_lacs'].values

# Split: 80% train, 20% test
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42
)
print(f"Train samples: {len(X_train)} | Test samples: {len(X_test)}")

# 3. Build Preprocessor
preprocessor = ColumnTransformer(
    transformers=[
        ('num', Pipeline([
            ('imputer', SimpleImputer(strategy='median')),
            ('scaler', StandardScaler())
        ]), numeric_features),
        ('cat', Pipeline([
            ('imputer', SimpleImputer(strategy='most_frequent')),
            ('onehot', OneHotEncoder(handle_unknown='ignore', sparse_output=False))
        ]), categorical_features)
    ],
    sparse_threshold=0
)

# 4. Systematic Benchmark of 6 Regression Algorithms (Proposal Section 3.4)
models = {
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

benchmark_results = []
predictions = {}

print("\n--- Training and Benchmarking 6 Regression Models ---")
for name, model in models.items():
    pipe = Pipeline([
        ('preprocessor', preprocessor),
        ('regressor', model)
    ])
    
    start_time = time.time()
    pipe.fit(X_train, y_train)
    train_time = time.time() - start_time
    
    y_pred = pipe.predict(X_test)
    predictions[name] = y_pred
    
    mae = mean_absolute_error(y_test, y_pred)
    rmse = root_mean_squared_error(y_test, y_pred)
    r2 = r2_score(y_test, y_pred)
    
    benchmark_results.append({
        "Model": name,
        "MAE_Lacs": round(mae, 3),
        "MAE_PKR": int(round(mae * 100000)),
        "RMSE_Lacs": round(rmse, 3),
        "R2_Score": round(r2, 4),
        "Train_Time_Sec": round(train_time, 2)
    })
    print(f"[{name}] MAE: {mae:.3f} lacs (Rs. {int(mae*100000):,}) | RMSE: {rmse:.3f} lacs | R2: {r2:.4f} | Time: {train_time:.2f}s")

benchmark_df = pd.DataFrame(benchmark_results)
benchmark_df.to_csv("benchmark_results.csv", index=False)
with open("benchmark_results.json", "w") as f:
    json.dump(benchmark_results, f, indent=2)

# 5. Ablation Study: Specifications Only vs. Specifications + 15-Panel Body Audit (Proposal Section 5)
print("\n--- Conducting Feature Ablation Study (Condition Impact) ---")
specs_num = ['year', 'mileage_km', 'engine_cc']
specs_cat = ['make', 'model', 'transmission', 'fuel_type', 'registered_city', 'assembly', 'body_type']

specs_preprocessor = ColumnTransformer(
    transformers=[
        ('num', Pipeline([('imputer', SimpleImputer(strategy='median')), ('scaler', StandardScaler())]), specs_num),
        ('cat', Pipeline([('imputer', SimpleImputer(strategy='most_frequent')), ('onehot', OneHotEncoder(handle_unknown='ignore', sparse_output=False))]), specs_cat)
    ]
)

pipe_specs_only = Pipeline([
    ('preprocessor', specs_preprocessor),
    ('regressor', XGBRegressor(n_estimators=350, max_depth=8, learning_rate=0.05, subsample=0.85, colsample_bytree=0.85, random_state=42, n_jobs=-1))
])

pipe_specs_only.fit(X_train[specs_num + specs_cat], y_train)
y_pred_specs = pipe_specs_only.predict(X_test[specs_num + specs_cat])
mae_specs = mean_absolute_error(y_test, y_pred_specs)
rmse_specs = root_mean_squared_error(y_test, y_pred_specs)
r2_specs = r2_score(y_test, y_pred_specs)

best_full = benchmark_results[-1] # XGBoost full
ablation_results = [
    {
        "Configuration": "Baseline (Vehicle Specs Only)",
        "Features_Used": "Make, Model, Year, Mileage, Engine CC, Transmission, Fuel, City, Assembly, Body Type (10 features)",
        "MAE_Lacs": round(mae_specs, 3),
        "MAE_PKR": int(round(mae_specs * 100000)),
        "RMSE_Lacs": round(rmse_specs, 3),
        "R2_Score": round(r2_specs, 4)
    },
    {
        "Configuration": "PakValuate Pro (Specs + 15-Panel Audit)",
        "Features_Used": "All Vehicle Specs + 11 Panel Conditions + Damaged/Putty/Replaced Counts + Seals + Accidental (28 features)",
        "MAE_Lacs": best_full["MAE_Lacs"],
        "MAE_PKR": best_full["MAE_PKR"],
        "RMSE_Lacs": best_full["RMSE_Lacs"],
        "R2_Score": best_full["R2_Score"]
    }
]
ablation_df = pd.DataFrame(ablation_results)
ablation_df.to_csv("ablation_results.csv", index=False)
with open("ablation_results.json", "w") as f:
    json.dump(ablation_results, f, indent=2)

print("\n--- Ablation Study Results ---")
print(ablation_df.to_string(index=False))

# 6. Fit and Save Final Production Pipeline
print("\n--- Serializing Final Production Model Pipeline ---")
best_pipeline = Pipeline([
    ('preprocessor', preprocessor),
    ('regressor', XGBRegressor(
        n_estimators=350, 
        max_depth=8, 
        learning_rate=0.05, 
        subsample=0.85, 
        colsample_bytree=0.85, 
        random_state=42, 
        n_jobs=-1
    ))
])
best_pipeline.fit(X, y)
dump(best_pipeline, 'pakvaluate_model_pipeline.joblib')
print("Saved final production pipeline to 'pakvaluate_model_pipeline.joblib' successfully.")

# Save Metadata for API and Frontend
metadata = {
    "makes": sorted(df['make'].dropna().unique().tolist()),
    "models_by_make": {m: sorted(df[df['make'] == m]['model'].dropna().unique().tolist()) for m in sorted(df['make'].dropna().unique().tolist())},
    "cities": sorted(df['registered_city'].dropna().unique().tolist()),
    "transmissions": sorted(df['transmission'].dropna().unique().tolist()),
    "fuel_types": sorted(df['fuel_type'].dropna().unique().tolist()),
    "assemblies": sorted(df['assembly'].dropna().unique().tolist()),
    "body_types": sorted(df['body_type'].dropna().unique().tolist()),
    "panel_options": ["genuine", "touchup_no_putty", "touchup_with_putty", "replaced"],
    "panels": [
        "bonnet", "roof", "trunk", 
        "front_left_door", "front_right_door", "rear_left_door", "rear_right_door",
        "front_left_fender", "front_right_fender", "rear_left_fender", "rear_right_fender"
    ],
    "benchmark": benchmark_results,
    "ablation": ablation_results
}
with open("model_metadata.json", "w") as f:
    json.dump(metadata, f, indent=2)

# 7. Generate Evaluation Visualizations
print("\n--- Generating Visualizations ---")
plt.style.use('seaborn-v0_8-whitegrid' if 'seaborn-v0_8-whitegrid' in plt.style.available else 'default')

# 7.1 Model Benchmark Comparison Chart
fig, ax1 = plt.subplots(figsize=(10, 5))
x = np.arange(len(benchmark_df))
width = 0.35
rects1 = ax1.bar(x - width/2, benchmark_df['MAE_Lacs'], width, label='MAE (Lacs PKR)', color='#1e88e5')
ax1.set_ylabel('Mean Absolute Error (Lacs PKR)', color='#1e88e5', fontsize=12)
ax1.set_title('Regression Algorithm Benchmark Comparison (PakValuate Pro)', fontsize=14, fontweight='bold', pad=15)
ax1.set_xticks(x)
ax1.set_xticklabels(benchmark_df['Model'], rotation=15, ha='right', fontsize=10)

ax2 = ax1.twinx()
rects2 = ax2.bar(x + width/2, benchmark_df['R2_Score'], width, label='R² Score', color='#43a047')
ax2.set_ylabel('R² Score', color='#43a047', fontsize=12)
ax2.set_ylim([0.85, 1.0])

plt.tight_layout()
plt.savefig('visualizations/model_benchmark_comparison.png', dpi=300)
plt.close()

# 7.2 Ablation Study Bar Chart
fig, ax = plt.subplots(figsize=(8, 5))
configs = ['Specs Only', 'Specs + 15-Panel Audit']
maes = [ablation_results[0]['MAE_Lacs'], ablation_results[1]['MAE_Lacs']]
bars = ax.bar(configs, maes, color=['#e53935', '#2e7d32'], width=0.5)
ax.set_ylabel('MAE in Lacs PKR (Lower is Better)', fontsize=12)
ax.set_title('Impact of 15-Panel Body Condition Audit on Prediction Error', fontsize=13, fontweight='bold')
for bar in bars:
    yval = bar.get_height()
    ax.text(bar.get_x() + bar.get_width()/2.0, yval + 0.1, f'Rs. {yval:.2f} Lacs\n(Rs. {int(yval*100000):,})', ha='center', va='bottom', fontweight='bold')
ax.set_ylim([0, 5.5])
plt.tight_layout()
plt.savefig('visualizations/ablation_condition_impact.png', dpi=300)
plt.close()

# 7.3 Actual vs Predicted Prices (XGBoost)
xgb_preds = predictions["XGBoost Regressor"]
plt.figure(figsize=(8, 6))
plt.scatter(y_test, xgb_preds, alpha=0.4, color='#1565c0', edgecolors='none', s=25)
plt.plot([0, y_test.max()], [0, y_test.max()], 'r--', lw=2, label='Perfect Prediction (y = x)')
plt.title('Actual vs. Predicted Used-Car Prices (XGBoost Regressor)', fontsize=13, fontweight='bold')
plt.xlabel('Actual Asking Price (Lacs PKR)', fontsize=12)
plt.ylabel('Predicted Price (Lacs PKR)', fontsize=12)
plt.legend(frameon=True)
plt.tight_layout()
plt.savefig('visualizations/actual_vs_predicted.png', dpi=300)
plt.close()

# 7.4 Residual Error Distribution
residuals = xgb_preds - y_test
plt.figure(figsize=(8, 5))
sns.histplot(residuals, bins=50, kde=True, color='#00897b')
plt.axvline(0, color='red', linestyle='--', label='Zero Error')
plt.title('Prediction Error (Residuals) Distribution in Lacs PKR', fontsize=13, fontweight='bold')
plt.xlabel('Residual = Predicted - Actual (Lacs PKR)', fontsize=12)
plt.ylabel('Listing Count', fontsize=12)
plt.legend()
plt.tight_layout()
plt.savefig('visualizations/residual_distribution.png', dpi=300)
plt.close()

print("All benchmark scripts, models, metadata, and visualizations generated successfully!")

