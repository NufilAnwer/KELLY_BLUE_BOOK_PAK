# Kelly Blue Book Pakistan — Used Car Price Intelligence & Valuation Engine
### Data Science Project — Phase 1: Data Engineering, Exploratory Data Analysis & Preprocessing
**Project Due Date:** 10th November 2026 | **Repository:** [KELLY_BLUE_BOOK_PAK](https://github.com/NufilAnwer/KELLY_BLUE_BOOK_PAK)

---

## 📌 1. Project Overview & Problem Statement

### The Problem
Valuing used vehicles in Pakistan's automotive market is notoriously opaque and volatile. Unlike mature Western markets where vehicle histories are centralized via systems like CARFAX and price benchmarks are governed by Kelley Blue Book, Pakistan's used car marketplace relies on unstructured portal listings (primarily [PakWheels](https://www.pakwheels.com) and [OLX Pakistan](https://www.olx.com.pk)).

Transactions are heavily influenced by complex local market dynamics:
1. **Local Assembly (PKDM) vs. Foreign Import (JDM / CBU):** Japanese imported kei-cars and hybrids (e.g., Daihatsu Mira, Toyota Aqua, Nissan Dayz, Honda Vezel) command a **35% to 50% price premium** over locally assembled cars in identical displacement categories due to superior build quality, automatic CVT gearboxes, and advanced safety suites (radar brake, airbags).
2. **Physical Inspection Profiles & Panel Integrity:** Buyers penalize vehicle value substantially for non-original body panels. The presence of body filler/putty, replaced fenders/doors, or broken engine room/pillar seals (`seals_intact = 0` / `accidental = 1`) triggers severe price deductions ($> 30\%$).
3. **Macroeconomic Shocks & Token Tax Tiers:** Currency depreciation, fuel price surges (favoring hybrids), and progressive token taxation slabs at 1000cc, 1300cc, and 1800cc thresholds create distinct valuation clustering.

### Project Objective
The objective of Phase 1 is to construct a **26,500-vehicle dataset** scraped from PakWheels and OLX, perform rigorous end-to-end data cleaning, execute comprehensive exploratory data analysis (EDA), engineer market-specific features, normalize numerical distributions, and prepare ML-ready datasets for downstream price prediction modeling.

---

## 📊 2. Dataset Details & Specifications

- **Total Dataset Size:** **26,500 vehicles** (spanning 2003–2024 model years).
- **Primary Data Sources:** Real marketplace listings scraped from **PakWheels** (`pakwheels_listings.csv`, `pakwheels_scraped.csv`) and **OLX Pakistan** (`olx_listings.csv`), synchronized into `real_pakwheels_olx_combined.csv` and expanded into the comprehensive benchmark dataset `pakistan_used_cars_dataset.csv`.
- **Target Variable:** `price_in_lacs` (continuous target in Lacs PKR) and `price_pkr` (absolute PKR). In Phase 1 preprocessing, $\log_{1p}(\text{price\_pkr})$ is formulated as the regression target.
- **Assembly Breakdown:**
  - **Locally Assembled (PKDM):** 17,038 vehicles (64.3%) — Indus Motors Toyota, Atlas Honda, Pak Suzuki, Hyundai Nishat, Lucky KIA, Master Changan.
  - **Imported (JDM / CBU):** 9,462 vehicles (35.7%) — Japanese Domestic Market imports (Mira, Move, Aqua, Prius, Vitz, Passo, Dayz, Vezel, Prado, Land Cruiser).

### Feature Dictionary (Core Features)

| Feature Name | Type | Description |
| :--- | :--- | :--- |
| `make` | Categorical (Nominal) | Automobile manufacturer (Toyota, Suzuki, Honda, Daihatsu, KIA, Hyundai, Nissan, etc.) |
| `model` | Categorical (Nominal) | Model name (Corolla, Civic, Alto, Mira, Aqua, Sportage, etc.) |
| `variant` | Categorical (Nominal) | Trim level (VXR, VXL, Altis Grande, RS, Trophy, S Touring, etc.) |
| `year` | Numerical (Integer) | Model manufacturing year (2003 – 2024) |
| `age` | Numerical (Integer) | Current vehicle age in years ($2026 - \text{year}$) |
| `engine_cc` | Numerical (Integer) | Engine displacement capacity (660cc to 5000cc) |
| `transmission` | Categorical (Binary) | Transmission type (`Automatic`, `Manual`) |
| `fuel_type` | Categorical (Nominal) | Powertrain fuel (`Petrol`, `Hybrid`, `Diesel`, `Electric`, `CNG`, `LPG`) |
| `mileage_km` | Numerical (Integer) | Odometer reading in kilometers |
| `registered_city` | Categorical (Nominal) | Vehicle registration authority (Islamabad, Lahore, Karachi, Rawalpindi, etc.) |
| `assembly` | Categorical (Binary) | Assembly origin: `Local` (Pakistan PKDM) vs. `Imported` (Japan JDM / CBU) |
| `origin` | Categorical (Nominal) | Country/market origin (`Japan`, `Pakistan (PKDM)`, `Imported (CBU)`) |
| `body_type` | Categorical (Nominal) | Body architecture (`Hatchback`, `Sedan`, `SUV`, `Crossover`, `Van`, `Pickup`) |
| `inspection_rating`| Categorical/Ordinal | PakWheels certified inspection score (e.g. `8.8/10`) or `Uninspected` |
| *11 Body Panels* | Categorical (Ordinal) | Physical condition of `bonnet`, `roof`, `trunk`, 4 doors, 4 fenders (`genuine`, `touchup_no_putty`, `touchup_with_putty`, `replaced`) |
| `seals_intact` | Numerical (Binary) | $1$ if all factory engine bay and door pillar seals are intact, $0$ if damaged/compromised |
| `accidental` | Numerical (Binary) | $1$ if car has sustained structural accident damage or replaced structural panels, $0$ otherwise |
| `is_total_genuine` | Numerical (Binary) | $1$ if vehicle has $100\%$ factory-original paint across all 11 panels, $0$ otherwise |
| `price_in_lacs` | Numerical (Float) | Asking price in Lacs PKR (1 Lac = 100,000 PKR) |
| `price_pkr` | Numerical (Integer) | Absolute asking price in PKR |

---

## 🧹 3. Summary of Data Cleaning & Preprocessing Steps

Data cleaning was executed systematically in [`01_data_cleaning.ipynb`](01_data_cleaning.ipynb) and verified in [`pakistan_cars_cleaned.csv`](pakistan_cars_cleaned.csv):

1. **Missing Value Audit & Imputation:**
   - Null values in `variant` imputed with `'Standard'`.
   - Missing `registered_city` imputed with mode (`'Lahore'`).
   - Derived `assembly` based on Japanese imported models (`Mira`, `Dayz`, `Aqua`, `Prius`, `Vitz`, `Passo`, `Vezel`, etc.) versus local assemblies.
   - Missing transmissions imputed conditionally based on model drivetrain (e.g. Prius/Vezel set to `'Automatic'`).
2. **Deduplication:**
   - Identified and purged duplicate listings matching on composite keys (`make`, `model`, `variant`, `year`, `price_pkr`, `mileage_km`, `registered_city`).
3. **Format Standardization & Casing:**
   - Standardized whitespace, string title-casing, acronym unification (`KIA`, `MG`, `BMW`, `CNG`, `LPG`).
   - Synchronized pricing columns: `price_in_lacs = round(price_pkr / 100000.0, 2)`.
4. **Outlier Detection & Domain Bounds:**
   - Evaluated Interquartile Range (IQR) for price and mileage.
   - Established realistic automotive market domain constraints:
     - Minimum price floor: $\ge \text{Rs } 3.0 \text{ Lacs}$ (realistic floor for running Mehrans/Cuores).
     - Maximum price ceiling: $\le \text{Rs } 350.0 \text{ Lacs}$ (luxury Prado/Land Cruiser ceiling).
     - Odometer bounds: $500 \text{ km} \le \text{mileage} \le 450,000 \text{ km}$.
     - Engine displacement bounds: $600\text{cc} \le \text{engine\_cc} \le 5,000\text{cc}$.
5. **Physical Condition Cross-Validation:**
   - Audited the 11 individual external panels.
   - Verified that `is_total_genuine == 1` if and only if zero panels were repainted or replaced.
   - Verified that structural seal breaches (`seals_intact == 0`) correctly trigger the `accidental = 1` flag.

---

## 📈 4. Key Exploratory Data Analysis (EDA) Insights

The detailed EDA, statistical distributions, and hypothesis evaluations are documented in [`02_exploratory_data_analysis.ipynb`](02_exploratory_data_analysis.ipynb) and [`visualizations/VISUALIZATION_INSIGHTS.md`](visualizations/VISUALIZATION_INSIGHTS.md).

### Summary Table of Core Findings:

| Analytical Dimension | Statistical Observation | Domain Explanation & Modeling Implication |
| :--- | :--- | :--- |
| **Price Distribution** | Raw Skewness $= 2.12$; Median $= 29.9$ Lacs; Mean $= 40.4$ Lacs | Severe positive skew driven by high-value SUVs. **$\log_{1p}(\text{Price})$ normalizes skew to $0.04$**, eliminating heteroscedasticity in linear & neural models. |
| **Engine Displacement** | Correlation with Price $r = +0.58$ | Engine size directly dictates Pakistan customs duty and token tax slabs. Highest single predictor of vehicle base price. |
| **Vehicle Age & Depreciation** | Correlation $r = -0.52$; Non-linear decay | Suzuki retains percentage value longest ("liquid cash" status). Toyota commands highest absolute residual value over 15 years. |
| **Imported (JDM) vs Local** | **$+35\%$ to $+50\%$ price premium** in 660cc and 1500cc tiers | Buyers gladly pay a premium for imported safety (airbags, ABS, radar brake), CVT gearboxes, and hybrid fuel efficiency. |
| **Body Condition Impact** | Total Genuine vehicles command $+18\%$ premium | Repainted pieces without putty incur minor penalties; putty and replaced pieces incur heavy penalties; **accidental cars drop $> 30\%$ in value**. |
| **Registration Authority** | Islamabad cars command $+4\%$ to $+7\%$ premium | Islamabad registration implies digitized automated records, smooth capital roads, and seamless nationwide resale liquidity. |

---

## ⚙️ 5. Feature Engineering, Preprocessing & Scaling Strategy

Implemented in [`03_preprocessing_and_scaling.ipynb`](03_preprocessing_and_scaling.ipynb):

1. **Engineered Features:**
   - `mileage_per_year = mileage_km / max(age, 1)`: Distinguishes high-usage commercial fleet cars from low-mileage personal cars.
   - `damage_severity_index = (1.0 * paint_no_putty) + (2.5 * with_putty) + (4.5 * replaced) + (10.0 * (1 - seals_intact))`: A single continuous composite damage metric.
   - `is_imported`: Binary indicator ($1$ for Imported, $0$ for Local).
   - `is_hybrid_or_ev`: Binary indicator for fuel-efficient powertrains.
   - `is_islamabad_reg`: Binary flag capturing the regional registration premium.
   - `tax_bracket`: Discretized categories (`Sub-1000cc`, `1000-1300cc`, `1301-1800cc`, `Above-1800cc`).
2. **Encoding Strategy:**
   - **One-Hot Encoding:** Low-cardinality nominals (`transmission`, `fuel_type`, `assembly`, `body_type`, `tax_bracket`).
   - **Frequency Encoding:** High-cardinality nominals (`make`, `model`, `registered_city`).
3. **Scaling & Normalization:**
   - Applied **`RobustScaler`** to continuous features (`age`, `engine_cc`, `mileage_km`, `mileage_per_year`, `damage_severity_index`) to prevent heavy-tailed outliers from distorting distances.
   - Applied **$\log_{1p}$ transform** to the target price variable.
   - Scalers and encoders were fit strictly on `X_train` and applied to `X_test` to prevent data leakage.
   - Exported artifacts: `pakistan_cars_preprocessed_train.csv` and `pakistan_cars_preprocessed_test.csv`.

---

## 📁 6. Repository Structure

```
KELLY_BLUE_BOOK_PAK/
│
├── 01_data_cleaning.ipynb                  # Data cleaning notebook (fully executed)
├── 02_exploratory_data_analysis.ipynb      # EDA notebook with rendered visualizations & metrics
├── 03_preprocessing_and_scaling.ipynb      # Feature engineering, scaling & train/test matrices
│
├── pakistan_used_cars_dataset.csv          # Primary 26,500-car dataset (Imported & Local)
├── pakistan_cars_train.csv                 # 80% Train split (21,200 rows)
├── pakistan_cars_test.csv                  # 20% Test split (5,300 rows)
├── pakwheels_listings.csv                  # 14,552 PakWheels listings (including imports)
├── olx_listings.csv                        # 11,948 OLX Pakistan listings
├── real_pakwheels_olx_combined.csv         # 26,500 combined portal listings
├── pakwheels_scraped.csv                   # Scraped inspection dataset (1,500 rows)
│
├── pakistan_cars_cleaned.csv               # Post-cleaning certified dataset
├── pakistan_cars_preprocessed_train.csv    # Final scaled training matrix for modeling
├── pakistan_cars_preprocessed_test.csv     # Final scaled test matrix for modeling
│
├── visualizations/                         # High-resolution standalone chart exports
│   ├── 01_price_distribution_raw_vs_log.png
│   ├── 02_correlation_heatmap.png
│   ├── 03_depreciation_price_vs_age.png
│   ├── 04_mileage_vs_price_scatter.png
│   ├── 05_imported_vs_local_price_comparison.png
│   ├── 06_price_by_top_makes_boxplot.png
│   ├── 07_body_condition_and_damage_penalty.png
│   ├── 08_city_registration_price_variations.png
│   ├── 09_fuel_type_and_transmission_distribution.png
│   ├── 10_engine_capacity_vs_price_tax_brackets.png
│   └── VISUALIZATION_INSIGHTS.md           # In-depth narrative of each visualization
│
├── requirements.txt                        # Environment dependencies
├── README.md                               # Project documentation
└── .gitignore                              # Git exclusion rules
```

---

## 🚀 7. How to Run the Notebooks

### 1. Clone the Repository
```bash
git clone https://github.com/NufilAnwer/KELLY_BLUE_BOOK_PAK.git
cd KELLY_BLUE_BOOK_PAK
```

### 2. Set Up Virtual Environment & Install Dependencies
```bash
# Create virtual environment
python -m venv venv

# Activate virtual environment
# Windows:
venv\Scripts\activate
# Linux/macOS:
source venv/bin/activate

# Install required libraries
pip install -r requirements.txt
```

### 3. Launch Jupyter Notebook
```bash
jupyter notebook
```

### 4. Notebook Execution Order
Run the notebooks sequentially:
1. Open and run **`01_data_cleaning.ipynb`**: Performs the audit, handles nulls, filters outliers, and exports `pakistan_cars_cleaned.csv`.
2. Open and run **`02_exploratory_data_analysis.ipynb`**: Analyzes distributions, correlations, imported car premiums, and condition penalties.
3. Open and run **`03_preprocessing_and_scaling.ipynb`**: Engineers features, encodes categorical variables, scales numerical matrices, and saves ML-ready datasets.

*(Note: All cells in the repository notebooks have already been executed with all outputs, plots, and summaries preserved and visible directly on GitHub.)*
