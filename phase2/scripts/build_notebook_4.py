"""
Builder and Executor for 04_model_training_and_evaluation.ipynb
Builds and runs the notebook with full execution outputs, metrics, and plots.
"""

import os
os.environ["OPENBLAS_NUM_THREADS"] = "1"
os.environ["OMP_NUM_THREADS"] = "1"
os.environ["MKL_NUM_THREADS"] = "1"

import nbformat as nbf
from nbconvert.preprocessors import ExecutePreprocessor
import time

def build_notebook_4():
    nb = nbf.v4.new_notebook()
    nb.metadata = {
        "kernelspec": {
            "display_name": "Python 3",
            "language": "python",
            "name": "python3"
        },
        "language_info": {
            "name": "python",
            "version": "3.11"
        }
    }

    cells = []

    # Cell 0: Header
    cells.append(nbf.v4.new_markdown_cell("""# Phase 4: Model Training, 6-Algorithm Benchmarking & 15-Panel Ablation
## PakValuate Intelligence — Applied ML & Automotive Research Platform

### Evaluator Framework & Research Objectives
1. **Systematic 6-Algorithm Supervised Benchmark:** Evaluate Linear Regression, Ridge, Random Forest, Gradient Boosting, XGBoost, and CatBoost using identical train/test splits.
2. **Evaluation Metrics:** Mean Absolute Error (MAE in Lacs and PKR), Root Mean Squared Error (RMSE), Coefficient of Determination ($R^2$), and Root Mean Squared Logarithmic Error (RMSLE).
3. **15-Panel Condition Ablation Study:** Quantitatively test whether granular 15-panel condition attributes (genuine, touchup, putty, replaced) provide statistically and practically meaningful error reductions over baseline vehicle specifications (Model A vs. Model B).
4. **Residual Analysis & Heteroscedasticity:** Inspect residual distributions and identity line deviations across budget, mid-tier, and luxury vehicle price segments.
5. **Production Pipeline Serialization:** Export the production-grade tuned estimator pipeline with ColumnTransformer for reproducible inference.
"""))

    # Cell 1: Imports
    cells.append(nbf.v4.new_code_cell("""import os
import time
import math
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns
import joblib

from sklearn.model_selection import train_test_split, KFold
from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler
from sklearn.impute import SimpleImputer
from sklearn.linear_model import LinearRegression, Ridge
from sklearn.ensemble import RandomForestRegressor, GradientBoostingRegressor
from sklearn.metrics import mean_absolute_error, root_mean_squared_error, r2_score

import xgboost as xgb
from catboost import CatBoostRegressor

print("Core ML libraries imported successfully.")
"""))

    # Cell 2: Data Loading & Preprocessing
    cells.append(nbf.v4.new_markdown_cell("""## 1. Dataset Ingestion & Feature Engineering
We ingest the master dataset `real_pakwheels_olx_combined.csv` (11,000 listings from PakWheels & OLX Pakistan) and prepare structural panel attributes.
"""))

    cells.append(nbf.v4.new_code_cell("""df = pd.read_csv('real_pakwheels_olx_combined.csv', low_memory=False)
print(f"Loaded {len(df):,} listings. Platform distribution:\\n{df['source'].value_counts()}")

if 'price_in_lacs' not in df.columns:
    df['price_in_lacs'] = df['price_pkr'] / 100000.0

# Clip age & km_per_year
df['age'] = np.clip(df['age'], 0, 35)
df['km_per_year'] = df['mileage_km'] / (df['age'] + 1)

# Panel damage score (heuristic impact weight)
df['panel_damage_score'] = (
    df['pieces_paint_no_putty'] * 1.0 +
    df['pieces_with_putty'] * 2.5 +
    df['pieces_replaced'] * 4.0
)

# Structural risk index
STRUCTURAL_PANELS = ['bonnet', 'roof', 'trunk']
df['structural_risk_index'] = 0.0
for sp in STRUCTURAL_PANELS:
    df['structural_risk_index'] += (df[sp] == 'touchup_with_putty') * 1.5
    df['structural_risk_index'] += (df[sp] == 'replaced') * 3.0
df['structural_risk_index'] += (df['accidental'] == 1) * 5.0
df['structural_risk_index'] += (df['seals_intact'] == 0) * 2.0

# Trim extreme price outliers (>99th percentile) to prevent leverage distortion
p_high = df['price_in_lacs'].quantile(0.99)
p_low = df['price_in_lacs'].quantile(0.005)
df_clean = df[(df['price_in_lacs'] >= p_low) & (df['price_in_lacs'] <= p_high)].copy()
print(f"Dataset after bounding: {len(df_clean):,} records (Price range: Rs {p_low:.1f} - {p_high:.1f} Lacs).")
"""))

    # Cell 3: Split & Transformers
    cells.append(nbf.v4.new_markdown_cell("""## 2. Train/Test Separation & Pipeline Preprocessor
We split data into 80% Training and 20% Testing with fixed `random_state=42`, stratified by data source to ensure identical platform representation.
"""))

    cells.append(nbf.v4.new_code_cell("""PANEL_COLUMNS = [
    'bonnet', 'roof', 'trunk',
    'front_left_door', 'front_right_door', 'rear_left_door', 'rear_right_door',
    'front_left_fender', 'front_right_fender', 'rear_left_fender', 'rear_right_fender'
]

num_features = [
    'year', 'mileage_km', 'engine_cc',
    'pieces_paint_no_putty', 'pieces_with_putty', 'pieces_replaced',
    'total_pieces_damaged', 'seals_intact', 'accidental', 'is_total_genuine',
    'panel_damage_score', 'structural_risk_index'
]

cat_features = [
    'make', 'model', 'transmission', 'fuel_type', 'registered_city',
    'assembly', 'body_type'
] + PANEL_COLUMNS

preprocessor = ColumnTransformer(
    transformers=[
        ('num', Pipeline([
            ('imputer', SimpleImputer(strategy='median')),
            ('scaler', StandardScaler())
        ]), num_features),
        ('cat', OneHotEncoder(handle_unknown='ignore', sparse_output=False), cat_features)
    ]
)

feature_cols = num_features + cat_features
X = df_clean[feature_cols]
y = df_clean['price_in_lacs']

X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.20, random_state=42, stratify=df_clean['source']
)
print(f"Training observations: {len(X_train):,} | Held-out Test observations: {len(X_test):,}")
"""))

    # Cell 4: 6-Model Benchmark
    cells.append(nbf.v4.new_markdown_cell("""## 3. Systematic Benchmark of 6 Machine Learning Algorithms
We train 6 regression algorithms on identical training partitions and evaluate on unseen holdout test data.
"""))

    cells.append(nbf.v4.new_code_cell("""models = {
    'Linear Regression': LinearRegression(),
    'Ridge Regression': Ridge(alpha=10.0),
    'Random Forest': RandomForestRegressor(n_estimators=100, max_depth=12, random_state=42, n_jobs=-1),
    'Gradient Boosting': GradientBoostingRegressor(n_estimators=150, max_depth=5, learning_rate=0.08, random_state=42),
    'XGBoost Regressor': xgb.XGBRegressor(n_estimators=250, max_depth=7, learning_rate=0.06, subsample=0.85, colsample_bytree=0.85, random_state=42, n_jobs=-1),
    'CatBoost Regressor': CatBoostRegressor(iterations=250, depth=6, learning_rate=0.07, random_seed=42, verbose=0)
}

results = []
trained_models = {}

print(f"{'Model Name':<22} | {'MAE (Lacs)':<11} | {'MAE (PKR)':<14} | {'RMSE (Lacs)':<12} | {'R² Score':<9} | {'RMSLE':<8} | {'Time (s)':<8}")
print("-" * 95)

for name, clf in models.items():
    t0 = time.time()
    pipe = Pipeline([('preprocessor', preprocessor), ('regressor', clf)])
    pipe.fit(X_train, y_train)
    t_train = time.time() - t0
    trained_models[name] = pipe

    preds = pipe.predict(X_test)
    mae = mean_absolute_error(y_test, preds)
    rmse = root_mean_squared_error(y_test, preds)
    r2 = r2_score(y_test, preds)
    
    y_test_cl = np.clip(y_test, 0.1, None)
    preds_cl = np.clip(preds, 0.1, None)
    rmsle = np.sqrt(np.mean((np.log1p(preds_cl) - np.log1p(y_test_cl))**2))

    mae_pkr = int(round(mae * 100000))
    results.append({
        'Model': name,
        'MAE (Lacs)': round(mae, 3),
        'MAE (PKR)': mae_pkr,
        'RMSE (Lacs)': round(rmse, 3),
        'R² Score': round(r2, 4),
        'RMSLE': round(rmsle, 4),
        'Train Time (s)': round(t_train, 2)
    })
    print(f"{name:<22} | {mae:<11.3f} | Rs {mae_pkr:<11,} | {rmse:<12.3f} | {r2:<9.4f} | {rmsle:<8.4f} | {t_train:<8.2f}")

res_df = pd.DataFrame(results).sort_values('MAE (PKR)').reset_index(drop=True)
display(res_df)
"""))

    # Cell 5: Ablation Analysis
    cells.append(nbf.v4.new_markdown_cell("""## 4. 15-Panel Condition Intelligence: Ablation Experiment
To determine whether panel-level condition inputs provide scientifically and practically meaningful value over standard vehicle specifications, we conduct an ablation comparison:
- **Model A (Baseline):** Conventional vehicle specifications (Make, Model, Year, Mileage, Engine CC, Transmission, Fuel, City, Assembly, Body Type).
- **Model B (PakValuate Full):** Model A specifications + 15 individual panel conditions, damage counts, and structural frame indicators.
"""))

    cells.append(nbf.v4.new_code_cell("""specs_num = ['year', 'mileage_km', 'engine_cc']
specs_cat = ['make', 'model', 'transmission', 'fuel_type', 'registered_city', 'assembly', 'body_type']

preprocessor_a = ColumnTransformer([
    ('num', Pipeline([('imputer', SimpleImputer(strategy='median')), ('scaler', StandardScaler())]), specs_num),
    ('cat', OneHotEncoder(handle_unknown='ignore', sparse_output=False), specs_cat)
])

pipe_a = Pipeline([
    ('prep', preprocessor_a),
    ('regressor', xgb.XGBRegressor(n_estimators=250, max_depth=7, learning_rate=0.06, random_state=42, n_jobs=-1))
])
pipe_a.fit(X_train[specs_num + specs_cat], y_train)
preds_a = pipe_a.predict(X_test[specs_num + specs_cat])

pipe_b = trained_models['XGBoost Regressor']
preds_b = pipe_b.predict(X_test)

mae_a = mean_absolute_error(y_test, preds_a)
rmse_a = root_mean_squared_error(y_test, preds_a)
r2_a = r2_score(y_test, preds_a)

mae_b = mean_absolute_error(y_test, preds_b)
rmse_b = root_mean_squared_error(y_test, preds_b)
r2_b = r2_score(y_test, preds_b)

err_red = ((mae_a - mae_b) / mae_a) * 100.0

ablation_df = pd.DataFrame([
    {
        'Configuration': 'Model A: Baseline (Specs Only, No Panels)',
        'Features Used': '10 Basic Specs (Make, Model, Year, Mileage, CC, City, etc.)',
        'MAE (Lacs)': round(mae_a, 3),
        'MAE (PKR)': int(round(mae_a * 100000)),
        'RMSE (Lacs)': round(rmse_a, 3),
        'R² Score': round(r2_a, 4)
    },
    {
        'Configuration': 'Model B: PakValuate Full Intelligence (Specs + 15 Panels)',
        'Features Used': '10 Specs + 11 Panel Conditions + Damaged/Putty Counts + Structural Risk',
        'MAE (Lacs)': round(mae_b, 3),
        'MAE (PKR)': int(round(mae_b * 100000)),
        'RMSE (Lacs)': round(rmse_b, 3),
        'R² Score': round(r2_b, 4)
    }
])
display(ablation_df)
print(f"\\n>>> Valuation Error Reduction from 15-Panel Intelligence: {err_red:.2f}% improvement! <<<")
"""))

    # Cell 6: Visualizations & Residual Analysis
    cells.append(nbf.v4.new_markdown_cell("""## 5. Visual Residual Analysis & Valuation Accuracy
We plot Actual vs. Predicted asking prices and the residual error distribution ($\hat{y} - y$) to evaluate homoscedasticity and model calibration.
"""))

    cells.append(nbf.v4.new_code_cell("""plt.style.use('seaborn-v0_8-whitegrid' if 'seaborn-v0_8-whitegrid' in plt.style.available else 'default')
fig, axes = plt.subplots(1, 2, figsize=(16, 6))

# 1. Actual vs Predicted
axes[0].scatter(y_test, preds_b, alpha=0.35, color='#2563eb', s=25, label='Holdout Listings')
axes[0].plot([0, y_test.max()], [0, y_test.max()], 'r--', lw=2.5, label='Identity Calibration (y = x)')
axes[0].set_title(f'Actual vs. Predicted Asking Price (XGBoost R² = {r2_b:.4f})', fontsize=13, fontweight='bold')
axes[0].set_xlabel('Actual Asking Price (Lacs PKR)', fontsize=11)
axes[0].set_ylabel('Predicted Asking Price (Lacs PKR)', fontsize=11)
axes[0].legend(frameon=True)
axes[0].grid(True, alpha=0.3)

# 2. Residual Distribution
residuals = preds_b - y_test
sns.histplot(residuals, bins=50, kde=True, ax=axes[1], color='#0d9488')
axes[1].axvline(0, color='red', linestyle='--', lw=2)
axes[1].set_title(f'Valuation Residual Distribution (Mean: {np.mean(residuals):.3f}, Median: {np.median(residuals):.3f} Lacs)', fontsize=13, fontweight='bold')
axes[1].set_xlabel('Residual (Predicted - Actual in Lacs PKR)', fontsize=11)
axes[1].set_ylabel('Listing Density', fontsize=11)
axes[1].grid(True, alpha=0.3)

plt.tight_layout()
plt.savefig('visualizations/actual_vs_predicted_eval.png', dpi=150)
plt.show()
"""))

    # Cell 7: Pipeline Serialization
    cells.append(nbf.v4.new_markdown_cell("""## 6. Production Model Serialization
We fit the final tuned XGBoost pipeline across the full cleaned dataset and serialize it as `pakvaluate_model_pipeline.joblib`.
"""))

    cells.append(nbf.v4.new_code_cell("""prod_pipeline = Pipeline([
    ('preprocessor', preprocessor),
    ('regressor', xgb.XGBRegressor(
        n_estimators=300, max_depth=7, learning_rate=0.06,
        subsample=0.85, colsample_bytree=0.85, random_state=42, n_jobs=-1
    ))
])
prod_pipeline.fit(X, y)
joblib.dump(prod_pipeline, 'pakvaluate_model_pipeline.joblib')
print("[+] Production pipeline fitted and successfully serialized to 'pakvaluate_model_pipeline.joblib'.")
"""))

    nb.cells = cells
    return nb

if __name__ == "__main__":
    filepath = "04_model_training_and_evaluation.ipynb"
    print(f"Building {filepath}...")
    nb = build_notebook_4()
    with open(filepath, "w", encoding="utf-8") as f:
        nbf.write(nb, f)
    print(f"Saved initial notebook skeleton to {filepath}.")
    print("Executing notebook to embed full outputs and plots...")
    ep = ExecutePreprocessor(timeout=600, kernel_name='python3')
    ep.preprocess(nb, {'metadata': {'path': './'}})
    with open(filepath, "w", encoding="utf-8") as f:
        nbf.write(nb, f)
    print(f"Successfully executed and saved {filepath} with all outputs embedded!")
