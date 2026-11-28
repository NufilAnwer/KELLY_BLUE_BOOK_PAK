"""
Deep Project and Dataset Audit Script for PakValuate Intelligence
Examines real_pakwheels_olx_combined.csv, pakistan_used_cars_dataset.csv,
and frontend/backend panel mappings and data distributions.
"""

import os
os.environ['OPENBLAS_NUM_THREADS'] = '1'
import pandas as pd
import numpy as np
import json
import re

def audit():
    print("="*70)
    print("1. DATASET FILES & RECORD COUNTS")
    print("="*70)
    
    files = [
        'real_pakwheels_olx_combined.csv',
        'pakwheels_listings.csv',
        'olx_listings.csv',
        'pakistan_used_cars_dataset.csv',
        'pakistan_cars_cleaned.csv'
    ]
    
    dfs = {}
    for f in files:
        if os.path.exists(f):
            dfs[f] = pd.read_csv(f, low_memory=False)
            print(f"{f}: {len(dfs[f])} rows, {dfs[f].shape[1]} columns")
            if 'source' in dfs[f].columns:
                print(f"  Source distribution: {dfs[f]['source'].value_counts().to_dict()}")
                
    df_main = dfs['real_pakwheels_olx_combined.csv']
    
    print("\n" + "="*70)
    print("2. SCHEMA & COLUMN DATA TYPES (real_pakwheels_olx_combined.csv)")
    print("="*70)
    for col in df_main.columns:
        null_c = df_main[col].isnull().sum()
        null_p = null_c / len(df_main) * 100
        n_unique = df_main[col].nunique()
        sample_vals = df_main[col].dropna().unique()[:3].tolist()
        print(f"  {col:25} | {str(df_main[col].dtype):8} | Nulls: {null_c:5} ({null_p:4.1f}%) | Unique: {n_unique:5} | Samples: {sample_vals}")

    print("\n" + "="*70)
    print("3. BODY PANEL CONDITION FIELDS IN DATASET VS CODE")
    print("="*70)
    dataset_panels = [c for c in df_main.columns if c in [
        'bonnet', 'roof', 'trunk', 'front_left_door', 'front_right_door',
        'rear_left_door', 'rear_right_door', 'front_left_fender', 'front_right_fender',
        'rear_left_fender', 'rear_right_fender', 'front_bumper', 'rear_bumper',
        'left_side_quarter_panel', 'right_side_quarter_panel', 'left_pillar', 'right_pillar'
    ]]
    print(f"Dataset has {len(dataset_panels)} panel columns:")
    for p in dataset_panels:
        print(f"  {p:25}: {df_main[p].value_counts().to_dict()}")
        
    # Check frontend panel IDs
    scanner_path = 'frontend/components/CarBodyScanner.tsx'
    if os.path.exists(scanner_path):
        with open(scanner_path, encoding='utf-8') as f:
            scanner_txt = f.read()
        fe_panel_ids = re.findall(r'id:\s*["\']([^"\']+)["\']', scanner_txt)
        print(f"\nFrontend CarBodyScanner.tsx defines {len(fe_panel_ids)} panel IDs:")
        print(" ", fe_panel_ids)
        
    wizard_path = 'frontend/components/TenStepWizard.tsx'
    if os.path.exists(wizard_path):
        with open(wizard_path, encoding='utf-8') as f:
            wiz_txt = f.read()
        wiz_panels = re.findall(r'id:\s*["\']([^"\']+)["\']', wiz_txt)
        # Filter for body parts
        body_wiz = [p for p in wiz_panels if any(k in p for k in ['door', 'fender', 'bumper', 'roof', 'hood', 'bonnet', 'trunk', 'pillar', 'quarter'])]
        print(f"\nFrontend TenStepWizard.tsx body panel IDs: {len(body_wiz)}")
        print(" ", body_wiz[:15])

    print("\n" + "="*70)
    print("4. DUPLICATE LISTINGS & CROSS-PLATFORM OVERLAP")
    print("="*70)
    exact_dupes = df_main.duplicated().sum()
    print(f"Exact Duplicate Rows across all 40 columns: {exact_dupes}")
    
    # Check core attributes duplicates
    core_keys = ['make', 'model', 'year', 'mileage_km', 'engine_cc', 'price_pkr', 'registered_city']
    attr_dupes = df_main.duplicated(subset=core_keys, keep=False)
    print(f"Duplicate rows on core vehicle attributes: {attr_dupes.sum()} ({attr_dupes.sum()/len(df_main)*100:.2f}%)")
    
    # Check cross-platform duplicates (same car posted on both PakWheels and OLX)
    df_pw = df_main[df_main['source'] == 'PakWheels']
    df_olx = df_main[df_main['source'] == 'OLX Pakistan']
    
    overlap = pd.merge(df_pw, df_olx, on=['make', 'model', 'year', 'mileage_km', 'registered_city'], suffixes=('_pw', '_olx'))
    print(f"Cross-Platform Near-Duplicate Matches (PakWheels & OLX): {len(overlap)} pairs")
    if len(overlap) > 0:
        print("  Sample cross-platform match:")
        print(overlap[['make', 'model', 'year', 'price_pkr_pw', 'price_pkr_olx', 'mileage_km', 'registered_city']].head(2))

    print("\n" + "="*70)
    print("5. TARGET VARIABLE (PRICE) DISTRIBUTION & ANOMALIES")
    print("="*70)
    price = df_main['price_pkr']
    price_lacs = df_main['price_in_lacs']
    
    print("Price (PKR):")
    print(f"  Min:    PKR {price.min():,}")
    print(f"  Q25:    PKR {price.quantile(0.25):,}")
    print(f"  Median: PKR {price.median():,}")
    print(f"  Mean:   PKR {price.mean():,.0f}")
    print(f"  Q75:    PKR {price.quantile(0.75):,}")
    print(f"  Max:    PKR {price.max():,}")
    print(f"  Std:    PKR {price.std():,.0f}")
    print(f"  Skewness: {price.skew():.3f} | Kurtosis: {price.kurtosis():.3f}")
    
    log_p = np.log1p(price)
    print(f"Log(Price) Skewness: {log_p.skew():.3f} | Kurtosis: {log_p.kurtosis():.3f}")
    
    # Potential pricing anomalies
    zero_prices = (price <= 0).sum()
    suspicious_cheap = (price < 300000).sum() # Less than 3 Lacs
    suspicious_high = (price > 100000000).sum() # Greater than 10 Crore
    print(f"Zero or negative prices: {zero_prices}")
    print(f"Prices < PKR 300,000 (3 Lacs): {suspicious_cheap}")
    print(f"Prices > PKR 100,000,000 (10 Crore): {suspicious_high}")

    print("\n" + "="*70)
    print("6. CATEGORICAL INCONSISTENCIES & DISTRIBUTIONS")
    print("="*70)
    for col in ['make', 'transmission', 'fuel_type', 'assembly', 'origin', 'registered_city']:
        if col in df_main.columns:
            vc = df_main[col].value_counts()
            print(f"\n{col} (top 8 of {len(vc)}):")
            print(vc.head(8).to_dict())

    print("\n" + "="*70)
    print("7. FEATURE CORRELATIONS & POTENTIAL DATA LEAKAGE RISKS")
    print("="*70)
    # Check perfect collinearities
    print("Checking Collinear Pairs:")
    if 'year' in df_main.columns and 'age' in df_main.columns:
        corr_year_age = df_main[['year', 'age']].corr().iloc[0, 1]
        print(f"  Correlation(year, age): {corr_year_age:.4f} (Perfect inverse collinearity!)")
        
    if 'price_pkr' in df_main.columns and 'price_in_lacs' in df_main.columns:
        corr_prices = df_main[['price_pkr', 'price_in_lacs']].corr().iloc[0, 1]
        print(f"  Correlation(price_pkr, price_in_lacs): {corr_prices:.4f} (Deterministic scale transform!)")
        
    if 'total_pieces_damaged' in df_main.columns and 'is_total_genuine' in df_main.columns:
        corr_genuine = df_main[['total_pieces_damaged', 'is_total_genuine']].corr().iloc[0, 1]
        print(f"  Correlation(total_pieces_damaged, is_total_genuine): {corr_genuine:.4f}")
        
    print("\nLeakage flags to document:")
    print("  - 'price_in_lacs' must NEVER be an input feature when predicting 'price_pkr' (and vice versa).")
    print("  - 'age' is 2026 - year (strictly redundant with year).")
    print("  - 'is_total_genuine' is a deterministic indicator of total_pieces_damaged == 0.")
    print("  - 'record_origin' / 'source' should be studied for distribution shift, not used as an uncalibrated proxy.")

if __name__ == '__main__':
    audit()
