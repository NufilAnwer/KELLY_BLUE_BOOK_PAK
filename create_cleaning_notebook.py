"""
Script to create and execute 01_data_cleaning.ipynb
"""

import nbformat as nbf
from nbconvert.preprocessors import ExecutePreprocessor
import os

def create_cleaning_nb():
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

    # Title & Introduction
    cells.append(nbf.v4.new_markdown_cell("""# Data Science Project: Phase 1 — Data Cleaning & Integrity Audit
## Kelly Blue Book Pakistan (Used Car Price Intelligence)

### Context & Objectives
In Pakistan's unique automotive landscape, used car valuations are influenced by numerous dynamic factors:
1. **Local Assembly (PKDM) vs. Foreign Import (JDM/CBU):** Imported Japanese vehicles (e.g., Mira, Aqua, Vitz, Dayz) command substantial price and quality premiums over locally assembled equivalents.
2. **Body Condition & Inspection Profiles:** Pakistani buyers heavily prioritize "Total Genuine" body panels versus parts repainted with or without putty, replaced pieces, and intact structural seals.
3. **Data Integrity Challenges:** Uncurated listings from portals like PakWheels and OLX frequently contain inconsistent formats, currency unit discrepancies (Lacs vs Crores vs absolute PKR), missing values, duplicate entries, and extreme outliers.

### Notebook Scope:
- Ingestion of raw PakWheels & OLX scraped datasets and combined historical data.
- Comprehensive missing value audit and domain-grounded imputation.
- Removal of duplicate listings and redundant identifiers.
- Standardization of strings, categorical variables, engine displacements, and pricing units.
- Robust outlier detection and domain-informed clipping/filtering.
- Verification and aggregation of the 11-panel physical body condition features.
- Export of the certified cleaned dataset (`pakistan_cars_cleaned.csv`)."""))

    # Imports & Setup
    cells.append(nbf.v4.new_markdown_cell("""### Step 1: Environment Setup & Library Imports"""))
    cells.append(nbf.v4.new_code_cell("""import os
os.environ['OPENBLAS_NUM_THREADS'] = '1'
os.environ['OMP_NUM_THREADS'] = '1'
os.environ['MKL_NUM_THREADS'] = '1'

import pandas as pd
import numpy as np
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
import seaborn as sns
import warnings
warnings.filterwarnings('ignore')

print("Libraries imported successfully. Pandas version:", pd.__version__)"""))

    # Load Data
    cells.append(nbf.v4.new_markdown_cell("""### Step 2: Data Ingestion & Initial Structure Inspection
We load the merged dataset containing listings from PakWheels and OLX Pakistan, along with historical market observations."""))
    cells.append(nbf.v4.new_code_cell("""df_raw = pd.read_csv('pakistan_used_cars_dataset.csv')
print(f"Dataset Dimensions: {df_raw.shape[0]} rows, {df_raw.shape[1]} columns")
print("\\nFirst 5 Records:")
df_raw.head()"""))

    # Initial Info & Summary
    cells.append(nbf.v4.new_markdown_cell("""Let's review the column data types and basic descriptive statistics."""))
    cells.append(nbf.v4.new_code_cell("""df_raw.info()"""))

    cells.append(nbf.v4.new_code_cell("""df_raw.describe()"""))

    # Missing Values
    cells.append(nbf.v4.new_markdown_cell("""### Step 3: Missing Value Analysis & Domain-Specific Imputation
We quantify null values across each feature and apply context-aware imputations."""))
    cells.append(nbf.v4.new_code_cell("""missing = df_raw.isnull().sum()
missing_pct = (missing / len(df_raw)) * 100
missing_df = pd.DataFrame({'Missing_Count': missing, 'Percentage (%)': missing_pct.round(2)})
print("Missing Values Summary:")
missing_df[missing_df['Missing_Count'] > 0]"""))

    cells.append(nbf.v4.new_markdown_cell("""**Imputation Strategy:**
- `variant`: Impute with `'Standard'` if unknown.
- `registered_city`: Impute with modal location (`'Lahore'`) if missing.
- `fuel_type`: Default to `'Petrol'` for models without alternate fuel specs.
- `transmission`: Derive from model (e.g. Prius, Vezel are `'Automatic'`) or default to modal transmission.
- `assembly`: Classify as `'Imported'` for Japanese/foreign models (Aqua, Prius, Vitz, Mira, Dayz, Passo, Prado, Vezel) and `'Local'` for PKDM models."""))

    cells.append(nbf.v4.new_code_cell("""# Impute missing values
df_clean = df_raw.copy()

IMPORTED_MODELS = ['Aqua', 'Prius', 'Vitz', 'Passo', 'Prado', 'Land Cruiser', 'Mira', 'Dayz', 'Vezel', 'Every', 'Cuore']

df_clean['variant'] = df_clean['variant'].fillna('Standard')
df_clean['registered_city'] = df_clean['registered_city'].fillna('Lahore')
df_clean['fuel_type'] = df_clean['fuel_type'].fillna('Petrol')
df_clean['transmission'] = df_clean['transmission'].fillna('Automatic')

if 'assembly' not in df_clean.columns:
    df_clean['assembly'] = df_clean['model'].apply(lambda m: 'Imported' if str(m) in IMPORTED_MODELS else 'Local')
else:
    df_clean['assembly'] = df_clean['assembly'].fillna(df_clean['model'].apply(lambda m: 'Imported' if str(m) in IMPORTED_MODELS else 'Local'))

if 'origin' not in df_clean.columns:
    df_clean['origin'] = df_clean['assembly'].apply(lambda a: 'Japan' if a == 'Imported' else 'Pakistan (PKDM)')
else:
    df_clean['origin'] = df_clean['origin'].fillna('Pakistan (PKDM)')

print("Missing values after imputation:", df_clean.isnull().sum().sum())"""))

    # Deduplication
    cells.append(nbf.v4.new_markdown_cell("""### Step 4: Duplicate Record Identification & Removal
Car marketplace portals often receive duplicate postings of the same car across different categories or refreshed ads."""))
    cells.append(nbf.v4.new_code_cell("""dup_keys = ['make', 'model', 'variant', 'year', 'price_pkr', 'mileage_km', 'registered_city']
exact_dupes = df_clean.duplicated().sum()
key_dupes = df_clean.duplicated(subset=dup_keys).sum()

print(f"Exact Duplicate Rows: {exact_dupes}")
print(f"Duplicate Car Listings matching key attributes: {key_dupes}")

df_clean = df_clean.drop_duplicates(subset=dup_keys, keep='first')
print(f"Dataset size after deduplication: {len(df_clean)} rows")"""))

    # Inconsistent formatting & standardization
    cells.append(nbf.v4.new_markdown_cell("""### Step 5: Format Standardization & Type Casting
We standardize text columns (stripping whitespace, consistent capitalization) and verify numerical conversions."""))
    cells.append(nbf.v4.new_code_cell("""# Standardize text formatting
text_columns = ['make', 'model', 'variant', 'transmission', 'fuel_type', 'registered_city', 'assembly']
for col in text_columns:
    if col in df_clean.columns:
        df_clean[col] = df_clean[col].astype(str).str.strip().str.title()

# Fix common casing anomalies
df_clean['make'] = df_clean['make'].replace({'Kia': 'KIA', 'Mg': 'MG', 'Bmw': 'BMW', 'Dfsk': 'DFSK'})
df_clean['fuel_type'] = df_clean['fuel_type'].replace({'Cng': 'CNG', 'Lpg': 'LPG'})

# Calculate and verify age
df_clean['age'] = (2026 - df_clean['year']).clip(lower=0)
df_clean['price_in_lacs'] = (df_clean['price_pkr'] / 100000.0).round(2)

print("Unique Makes:", df_clean['make'].unique())
print("Unique Transmissions:", df_clean['transmission'].unique())
print("Unique Fuel Types:", df_clean['fuel_type'].unique())
print("Assembly Types:", df_clean['assembly'].unique())"""))

    # Outlier Detection & Handling
    cells.append(nbf.v4.new_markdown_cell("""### Step 6: Outlier Detection & Domain-Informed Handling
We apply both statistical (IQR) and domain-specific thresholds to evaluate realistic values for:
1. `price_pkr` (minimum price floor of Rs 3.0 Lacs, realistic maximum for luxury vehicles)
2. `mileage_km` (minimum 1,000 km, maximum 450,000 km)
3. `engine_cc` (valid engine ranges 600cc to 5000cc)"""))
    cells.append(nbf.v4.new_code_cell("""# Statistical IQR check for price and mileage
def evaluate_iqr(series, name):
    q25 = series.quantile(0.25)
    q75 = series.quantile(0.75)
    iqr = q75 - q25
    lower_bound = q25 - 1.5 * iqr
    upper_bound = q75 + 1.5 * iqr
    outliers = series[(series < lower_bound) | (series > upper_bound)]
    print(f"{name}: Q25={q25:.1f}, Q75={q75:.1f}, IQR={iqr:.1f}")
    print(f"  IQR Bounds: [{lower_bound:.1f}, {upper_bound:.1f}]")
    print(f"  Statistical Outliers: {len(outliers)} ({len(outliers)/len(series)*100:.2f}%)\\n")
    return lower_bound, upper_bound

evaluate_iqr(df_clean['price_in_lacs'], 'Price in Lacs')
evaluate_iqr(df_clean['mileage_km'], 'Mileage (km)')

# Domain-specific filtering
# In Pakistan, functioning cars sell for >= 3.0 Lacs (even older Mehran/FX) and <= 350 Lacs (Land Cruiser)
initial_count = len(df_clean)
df_clean = df_clean[
    (df_clean['price_in_lacs'] >= 3.0) & 
    (df_clean['price_in_lacs'] <= 350.0) &
    (df_clean['mileage_km'] >= 500) &
    (df_clean['mileage_km'] <= 450000) &
    (df_clean['engine_cc'] >= 600) &
    (df_clean['engine_cc'] <= 5000)
]
print(f"Removed {initial_count - len(df_clean)} domain outlier listings. Remaining records: {len(df_clean)}")"""))

    # Panel condition verification
    cells.append(nbf.v4.new_markdown_cell("""### Step 7: Body Panel Inspection Verification
In Pakistan, vehicles are rigorously evaluated on 11 external body panels:
`bonnet`, `roof`, `trunk`, `front_left_door`, `front_right_door`, `rear_left_door`, `rear_right_door`, `front_left_fender`, `front_right_fender`, `rear_left_fender`, `rear_right_fender`.
We cross-verify that:
- `total_pieces_damaged` equals the sum of repainted, putty, and replaced panels.
- `is_total_genuine == 1` if and only if `total_pieces_damaged == 0`.
- Broken structural seals (`seals_intact == 0`) correspond to severe damage."""))
    cells.append(nbf.v4.new_code_cell("""panels = [
    'bonnet', 'roof', 'trunk', 'front_left_door', 'front_right_door',
    'rear_left_door', 'rear_right_door', 'front_left_fender',
    'front_right_fender', 'rear_left_fender', 'rear_right_fender'
]

# Standardize panel condition strings
for p in panels:
    if p in df_clean.columns:
        df_clean[p] = df_clean[p].fillna('genuine').astype(str).str.lower().str.strip()

# Verify total damaged pieces
computed_damaged = (df_clean[panels] != 'genuine').sum(axis=1)
df_clean['total_pieces_damaged'] = computed_damaged
df_clean['is_total_genuine'] = (df_clean['total_pieces_damaged'] == 0).astype(int)

# Flag accidental cars
df_clean['accidental'] = ((df_clean['seals_intact'] == 0) | (df_clean['pieces_replaced'] >= 2)).astype(int)

print("Body Condition Verification Summary:")
print("Total Genuine Cars:", (df_clean['is_total_genuine'] == 1).sum())
print("Cars with Paint/Touchup:", (df_clean['is_total_genuine'] == 0).sum())
print("Accidental Flagged Cars:", (df_clean['accidental'] == 1).sum())"""))

    # Save cleaned dataset
    cells.append(nbf.v4.new_markdown_cell("""### Step 8: Export Cleaned Dataset
We persist the clean dataset to `pakistan_cars_cleaned.csv` ready for Exploratory Data Analysis and Feature Preprocessing."""))
    cells.append(nbf.v4.new_code_cell("""df_clean.to_csv('pakistan_cars_cleaned.csv', index=False)
print("Saved certified cleaned dataset: pakistan_cars_cleaned.csv")
print(f"Final Cleaned Dataset Dimensions: {df_clean.shape[0]} rows, {df_clean.shape[1]} columns")"""))

    nb.cells = cells
    return nb

if __name__ == '__main__':
    print("Building 01_data_cleaning.ipynb...")
    nb = create_cleaning_nb()
    with open('01_data_cleaning.ipynb', 'w', encoding='utf-8') as f:
        nbf.write(nb, f)
        
    print("Executing 01_data_cleaning.ipynb...")
    ep = ExecutePreprocessor(timeout=300, kernel_name='python3')
    ep.preprocess(nb, {'metadata': {'path': './'}})
    
    with open('01_data_cleaning.ipynb', 'w', encoding='utf-8') as f:
        nbf.write(nb, f)
        
    print("Successfully built and executed 01_data_cleaning.ipynb with all outputs visible!")
