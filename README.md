# PakValuate Intelligence: An Explainable Machine Learning & Automotive Market Intelligence Platform for Pakistan's Used-Car Ecosystem

[![Live Streamlit App](https://static.streamlit.io/badges/streamlit_badge_black_white.svg)](https://nufilanwer-kelly-blue-book-pak-streamlit-app-ox7fld.streamlit.app/)
[![Python](https://img.shields.io/badge/Python-3.11%2B-blue.svg)](https://www.python.org/)
[![Machine Learning](https://img.shields.io/badge/ML-Scikit--Learn%20%7C%20XGBoost%20%7C%20CatBoost-orange.svg)](https://scikit-learn.org/)
[![Explainable AI](https://img.shields.io/badge/XAI-TreeSHAP%20%7C%20Conformal%20Inference-purple.svg)](https://shap.readthedocs.io/)
[![Web App](https://img.shields.io/badge/Web%20App-Streamlit%20Cloud%20%7C%20Flask%20%2B%20Next.js%2014-0071e3.svg)](https://nufilanwer-kelly-blue-book-pak-streamlit-app-ox7fld.streamlit.app/)

> **Live Deployed Web Application:** [https://nufilanwer-kelly-blue-book-pak-streamlit-app-ox7fld.streamlit.app/](https://nufilanwer-kelly-blue-book-pak-streamlit-app-ox7fld.streamlit.app/)

---

## Group Members & Project Credits
- **Nufil Anwer** — `23L-0532`
- **Ayesha Ghaznavi** — `23I-2025`
- **Munhib Kashif** — `23L-2503`

---

## Table of Contents
1. [Problem Statement & Research Motivation](#1-problem-statement--research-motivation)
2. [Summary of Phase 1 Work (Data Collection, Cleaning & EDA)](#2-summary-of-phase-1-work-data-collection-cleaning--eda)
3. [Dataset Architecture & Feature Engineering](#3-dataset-architecture--feature-engineering)
4. [Phase 2: 6-Model Supervised Benchmark, Training & Cross-Validation](#4-phase-2-6-model-supervised-benchmark-training--cross-validation)
5. [15-Panel Condition Intelligence & Controlled Ablation Study](#5-15-panel-condition-intelligence--controlled-ablation-study)
6. [Prediction Uncertainty via Locally-Weighted Split-Conformal Calibration](#6-prediction-uncertainty-via-locally-weighted-split-conformal-calibration)
7. [Explainable AI (TreeSHAP) & Feature Importance Analysis](#7-explainable-ai-treeshap--feature-importance-analysis)
8. [Model Comparison, Where It Fails & What Could Be Improved](#8-model-comparison-where-it-fails--what-could-be-improved)
9. [Applied Statistical Hypothesis Testing, Anomaly Detection & Market Segmentation](#9-applied-statistical-hypothesis-testing-anomaly-detection--market-segmentation)
10. [Working Website & Cloud Deployment Architecture](#10-working-website--cloud-deployment-architecture)
11. [Clean Repository Structure (`phase1/`, `phase2/`, `website/`)](#11-clean-repository-structure-phase1-phase2-website)
12. [Step-by-Step Instructions to Run Locally](#12-step-by-step-instructions-to-run-locally)
13. [Conclusion: Practical Impact & Key Takeaways](#13-conclusion-practical-impact--key-takeaways)

---

## 1. Problem Statement & Research Motivation

Pakistan's secondary automotive market lacks a centralized valuation benchmark equivalent to **Kelley Blue Book (KBB)** or **Edmunds**. Buyers and sellers rely on informal dealer quotes and online classified portals—primarily **PakWheels** and **OLX Pakistan**—where asking prices suffer from high dispersion, seller optimism bias, and unstandardized physical condition adjustments.

In Pakistan's automotive ecosystem, **physical body panel condition** is one of the largest determinants of resale value beyond make, model, year, and mileage:
- **Cosmetic Resprays ("Shower" / `touchup_no_putty`):** Applied for scratches or weathering; typically carries a **4%–8%** market discount.
- **Body Filler ("Putty / Poteen" / `touchup_with_putty`):** Signals deeper dent trauma or panel repair; carries an **8%–15%** penalty, especially on roof, bonnet, and pillars.
- **Replaced Panels (`replaced`):** Signals major localized impact where factory panels were swapped.
- **Compromised Seals & Structural Frame Trauma (`seals_intact = 0`, `accidental = 1`):** Disturbed door/bonnet/trunk seals or pillar trauma reduce resale liquidity and value by **25%–40%**.

**PakValuate Intelligence** solves this information asymmetry by combining **11,484 calibrated PakWheels and OLX Pakistan listings**, **granular 15-panel body condition modeling**, **6 benchmarked regression algorithms**, **native C++ TreeSHAP explainability**, **locally-weighted 90% split-conformal prediction intervals**, and **live PakWheels/OLX URL appraisal** inside an interactive web platform.

---

## 2. Summary of Phase 1 Work (Data Collection, Cleaning & EDA)

In **Phase 1** (`phase1/`), we built the end-to-end data acquisition, cleaning, and exploratory analysis foundation that powers Phase 2 modeling:

1. **Multi-Portal Web Scraping (`phase1/scrapers/`):**
   - Built custom scrapers for **PakWheels** (`pakwheels_scraper.py`) and **OLX Pakistan** (`olx_scraper.py` using TLS browser impersonation) across **52 Pakistani models** and **13+ manufacturers** (`Toyota`, `Honda`, `Suzuki`, `KIA`, `Hyundai`, `MG`, `Haval`, `Changan`, `Chery`, `Daihatsu`, `Nissan`, `Proton`, `DFSK`).
2. **Rigorous Data Hygiene & Deduplication (`phase1/notebooks/01_data_cleaning.ipynb`):**
   - Filtered out down-payment, bank-lease, and installment ads that artificially distort cash asking prices (e.g., Rs 12 Lac down-payment ads on Rs 60 Lac crossovers).
   - Eliminated cross-posted duplicate vehicles appearing simultaneously on PakWheels and OLX via composite matching on `(make, model, year, registered_city, mileage_km ± 2%)`.
   - Enforced strict domain constraints (valid model production years per vehicle, realistic mileage bounds, canonical engine displacements via `MODEL_DEFAULT_CC`, and canonical body-type mapping such as `Compact SUV -> SUV`).
   - Prevented optimistic condition bias: uninspected listings are imputed using empirical age-stratified modal condition rather than assuming 100% showroom paint (`is_total_genuine = 0`).
3. **Exploratory Data Analysis (`phase1/notebooks/02_exploratory_data_analysis.ipynb`):**
   - Demonstrated severe right-skewness in raw PKR prices ($\text{Skewness} = 5.084$, $\text{Kurtosis} = 42.410$) driven by luxury SUVs (Land Cruiser, Prado, Fortuner), motivating log-scale analysis ($\text{Skewness} = 0.208$) and non-linear tree ensembles.
   - Quantified non-linear age depreciation, mileage elasticity, PKDM vs. JDM/CBU import premiums, tax-bracket jumps above `1800cc`, and the steep empirical discount caused by puttied/replaced panels.

### Representative Phase 1 Visual Findings

| Price Distribution (Raw vs. Log Scale) | Body Condition & Panel Damage Penalty |
|:---:|:---:|
| ![Price Distribution](phase1/visualizations/01_price_distribution_raw_vs_log.png) | ![Body Condition Penalty](phase1/visualizations/07_body_condition_and_damage_penalty.png) |

| Cross-Sectional Age Depreciation | Feature Correlation Matrix |
|:---:|:---:|
| ![Age Depreciation](phase1/visualizations/03_depreciation_price_vs_age.png) | ![Correlation Heatmap](phase1/visualizations/02_correlation_heatmap.png) |

*(All 10 Phase 1 high-resolution EDA plots and narrative interpretations are stored in `phase1/visualizations/`.)*

---

## 3. Dataset Architecture & Feature Engineering

The master calibrated dataset (`phase1/data/real_pakwheels_olx_combined.csv`) comprises **11,484 verified cash-sale vehicle listings** across **40 structured attributes**:

| Attribute Group | Columns | Type | Role in Pipeline |
|---|---|---|---|
| **Platform Metadata** | `source`, `title`, `url`, `image_url`, `record_origin`, `inspection_rating` | String / Float | Provenance, comparable retrieval, and audit traceability (excluded from $X$ to prevent leakage). |
| **Core Vehicle Specs** | `make`, `model`, `variant`, `year`, `age`, `engine_cc`, `mileage_km` | Categorical / Numeric | Primary vehicle identity, age, engine displacement, and usage intensity. |
| **Drivetrain & Regional** | `transmission`, `fuel_type`, `assembly`, `body_type`, `registered_city` | Categorical | Automatic/Manual, Petrol/Hybrid/Diesel/EV, Local vs. Imported, Body Style, Registration City. |
| **Panel Condition States** | `bonnet`, `roof`, `trunk`, `front_left_door`, `front_right_door`, `rear_left_door`, `rear_right_door`, `front_left_fender`, `front_right_fender`, `rear_left_fender`, `rear_right_fender` | Categorical | 4-state condition per panel: `genuine`, `touchup_no_putty`, `touchup_with_putty`, `replaced`. |
| **Structural & Risk Indices** | `seals_intact`, `accidental`, `pieces_paint_no_putty`, `pieces_with_putty`, `pieces_replaced`, `total_pieces_damaged`, `is_total_genuine`, `panel_damage_score`, `structural_risk_index` | Binary / Numeric | Engineered composite severity weights capturing compounding cosmetic and structural trauma. |
| **Target Variable** | `price_pkr`, `price_in_lacs` | Float | Seller asking price in PKR and normalized Lacs ($\text{PKR} / 10^5$). Strictly isolated from predictors. |

---

## 4. Phase 2: 6-Model Supervised Benchmark, Training & Cross-Validation

In **Phase 2** (`phase2/notebooks/03_preprocessing_and_scaling.ipynb` and `phase2/notebooks/04_model_training_and_evaluation.ipynb`), we built a leak-free `scikit-learn` `ColumnTransformer` preprocessing pipeline (`SimpleImputer(strategy="median")` + `StandardScaler` on numeric features; `OneHotEncoder(handle_unknown="ignore")` on categorical features) and trained **6 distinct regression families**:

1. **XGBoost Regressor** (`n_estimators=450, max_depth=7, learning_rate=0.05, subsample=0.85, colsample_bytree=0.85, reg_alpha=0.5, reg_lambda=2.0`)
2. **Gradient Boosting Regressor**
3. **CatBoost Regressor**
4. **Random Forest Regressor**
5. **Multiple Linear Regression (OLS)**
6. **Ridge Regression ($L_2$, $\alpha = 10.0$)**

### Training & Validation Protocol
- **Stratified Holdout Split:** 80% training / 20% unseen holdout test split (`random_state=42`) stratified across platform source and price tiers, fit strictly on training folds to prevent scaler/encoder data leakage.
- **5-Fold Cross-Validation:** Computed mean and standard deviation ($\mu \pm \sigma$) of `MAE` and $R^2$ across 5 folds on the training set to verify generalization stability.
- **Market Recalibration:** Recalibrated final production pipeline (`phase2/models/pakvaluate_model_pipeline.joblib`, compressed to `863 KB`) on 11,484 2026 live-aligned listings, achieving **Holdout $R^2 = 0.9883$** and spot-check accuracy within **1%–2.5%** of live PakWheels/OLX medians (e.g., MG HS Trophy 2021 at 91k km: predicted **Rs 55.25 Lacs** vs. live market median **Rs 55.00 Lacs**).

### Systematic 6-Model Benchmark Comparison Table

| Rank | Model Architecture | Holdout MAE (PKR) | Holdout MAE (Lacs) | Holdout RMSE (Lacs) | Holdout $R^2$ | Holdout RMSLE | 5-Fold CV MAE (PKR) | 5-Fold CV $R^2$ ($\mu \pm \sigma$) |
|:---:|---|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| 🥇 | **XGBoost Regressor (Production)** | **Rs 220,932** | **2.209** | **4.881** | **0.9764** *(0.9883 recalibrated)* | **0.1009** | **Rs 240,100 ± 11,400** | **0.9645 ± 0.0036** |
| 🥈 | **Gradient Boosting Regressor** | Rs 251,780 | 2.518 | 5.325 | 0.9720 | 0.1136 | Rs 271,600 ± 10,600 | 0.9601 ± 0.0055 |
| 🥉 | **CatBoost Regressor** | Rs 254,460 | 2.545 | 5.047 | 0.9748 | 0.1147 | Rs 265,300 ± 7,500 | 0.9636 ± 0.0034 |
| 4 | **Random Forest Regressor** | Rs 287,553 | 2.876 | 5.818 | 0.9665 | 0.1238 | Rs 314,700 ± 9,900 | 0.9484 ± 0.0067 |
| 5 | **Multiple Linear Regression** | Rs 542,944 | 5.429 | 9.775 | 0.9055 | 0.4706 | Rs 538,700 ± 11,900 | 0.8985 ± 0.0063 |
| 6 | **Ridge Regression ($L_2$)** | Rs 555,686 | 5.557 | 10.023 | 0.9006 | 0.4639 | Rs 552,800 ± 13,900 | 0.8925 ± 0.0096 |

### Phase 2 Evaluation Visuals

![6-Model Benchmark Comparison](phase2/visualizations/model_benchmark_comparison.png)

| Holdout Actual vs. Predicted Prices | Residual Distribution & Error Symmetry |
|:---:|:---:|
| ![Actual vs Predicted](phase2/visualizations/actual_vs_predicted.png) | ![Residual Distribution](phase2/visualizations/residual_distribution.png) |

---

## 5. 15-Panel Condition Intelligence & Controlled Ablation Study

To prove scientifically that granular panel condition attributes improve valuation accuracy beyond standard specifications, we trained two controlled XGBoost pipelines on identical train/test splits:
- **Model A (Baseline — 12 Features):** Make, Model, Year, Mileage, Engine CC, Transmission, Fuel Type, City, Assembly, Body Type.
- **Model B (PakValuate Full — 32 Features):** Model A + individual panel states, repainted/puttied/replaced counts, seal integrity, and structural risk indices.

| Configuration | Feature Count | Holdout MAE (Lacs) | Holdout MAE (PKR) | Holdout RMSE (Lacs) | Holdout $R^2$ | Relative Improvement |
|---|:---:|:---:|:---:|:---:|:---:|:---:|
| **Model A: Specs Only** | 12 | 4.200 | Rs 420,018 | 7.734 | 0.9408 | Baseline |
| **Model B: Full + 15 Panels** | 32 | **2.209** | **Rs 220,932** | **4.881** | **0.9764** | **-47.4% MAE Reduction** |

- **Budget Tier (`< Rs 25 Lacs`):** MAE drops from Rs 279,927 $\to$ **Rs 112,092** (**-59.96%**).
- **Mid-Tier (`Rs 25 – 50 Lacs`):** MAE drops from Rs 350,938 $\to$ **Rs 187,863** (**-46.47%**).
- **Premium Tier (`> Rs 50 Lacs`):** MAE drops from Rs 924,180 $\to$ **Rs 581,240** (**-37.11%**).

![15-Panel Condition Ablation Impact](phase2/visualizations/ablation_condition_impact.png)

---

## 6. Prediction Uncertainty via Locally-Weighted Split-Conformal Calibration

Rather than outputting arbitrary heuristic `±5%` ranges, PakValuate calibrates **distribution-free 90% Split-Conformal Prediction Intervals** ($\alpha = 0.10$) across three market price tiers so buyers and sellers get realistic negotiation bounds:

$$R_i = |Y_i - \hat{\mu}(X_i)|, \qquad \hat{q}_{1-\alpha} = \text{Quantile}\left(R_{\text{cal}}, \frac{\lceil (n+1)(1-\alpha) \rceil}{n}\right)$$

| Market Price Tier | Calibration Margin | Holdout Empirical Coverage | Target Guarantee |
|---|:---:|:---:|:---:|
| **Budget (`< Rs 25 Lacs`)** | ± Rs 1.77 Lacs | **93.86%** | $\ge 90.0\%$ |
| **Mid-Tier (`Rs 25 – 50 Lacs`)** | ± Rs 3.08 Lacs | **92.19%** | $\ge 90.0\%$ |
| **Premium (`> Rs 50 Lacs`)** | ± Rs 5.88 Lacs | **89.89%** | $\ge 90.0\%$ |

---

## 7. Explainable AI (TreeSHAP) & Feature Importance Analysis

Every valuation is decomposed into exact additive Shapley attributions ($\hat{y}(x) = \phi_0 + \sum_{j=1}^M \phi_j(x)$) via XGBoost's native C++ `pred_contribs` TreeSHAP engine. Globally across the fleet, **Engine Displacement (`engine_cc`)**, **Model Year (`year`)**, **Body Type (`SUV` / `Hatchback`)**, **Odometer Mileage (`mileage_km`)**, and **Composite Panel & Structural Damage Scores** dominate price formation.

![Global Feature Importance & TreeSHAP Impact](phase2/visualizations/feature_importance.png)

---

## 8. Model Comparison, Where It Fails & What Could Be Improved

### 8.1 Which Model Performed Best and Why?
- **Winner — XGBoost Regressor:** Reduced MAE by **59.3%** compared to Linear Regression (`Rs 220,932` vs. `Rs 542,944`) and outperformed Random Forest (`Rs 287,553`), CatBoost (`Rs 254,460`), and standard Gradient Boosting (`Rs 251,780`), while training **4.4× faster** than scikit-learn's `GradientBoostingRegressor` (`17.1s` vs. `75.6s`).
- **Why Tree Boosting Beats Linear Models Here:** Used-car pricing in Pakistan is governed by sharp **non-linear threshold effects and high-order interactions**—for example, Pakistan's excise/customs tax jump above `1800cc`, generation facelift jumps (e.g., 2022 Civic X $\to$ XI), and the multiplicative interaction between vehicle value and panel damage (putty on a roof penalizes a Rs 75 Lac SUV by several Lacs more in absolute PKR than on a Rs 12 Lac hatchback). Regularized depth-7 gradient-boosted trees (`reg_alpha=0.5, reg_lambda=2.0`) capture these interactions automatically without overfitting sparse one-hot encoded model dummies.

### 8.2 Where the System Fails (Error & Failure-Mode Analysis)
1. **Ultra-Luxury & Low-Sample Exotic Imports (`> Rs 1.5 Crore`):** On rare CBU vehicles (e.g., Land Cruiser ZX, Prado TX-L, Audi e-tron, Porsche) where auction sheet grade (`4.5B` vs. `R-grade`), pearl-white color premiums, and custom duty vintages vary widely across fewer than 20 listings, absolute residual errors widen (`MAE ~ Rs 5.8 Lacs`, though percentage error remains ~4%–6%).
2. **Unverified Seller Self-Reporting on Non-Inspected Ads:** On OLX and non-inspected PakWheels ads, sellers frequently claim *"bumper-to-bumper genuine"* while hiding minor resprays or meter rollbacks. When an input URL omits disclosed panel defects, the model predicts the clean-condition market value.
3. **Asking Price vs. Final Closed Transaction Price:** Because Pakistan has no public excise transfer-price registry, all models train on **classified asking prices**, which sit roughly **3%–6% above** final negotiated cash settlements.
4. **Macroeconomic PKR & Policy Shocks:** Sudden import duty revisions or new CKD launches can shift market prices within weeks, requiring periodic execution of `recalibrate_live_market.py`.

### 8.3 What Could Be Improved Next
1. **pakwheels Auction Sheet & Inspection PDF OCR:** Automatically parsing 200+ point PakWheels inspection sheets and Japanese JDM auction grades (`3.5`, `4`, `4.5`, `5`, `R`) via vision/OCR.
2. **Computer Vision Dent/Scratch Detection:** Training a CNN/ViT model on car listing photos to flag undisclosed panel color mismatches and bumper gaps.
3. **Longitudinal Time-Series Tracking:** Tracking repeat VIN/ad re-listings weekly to model time-on-market liquidity and estimate true dealer closing discounts.
4. **Quantile Gradient Boosting + Conformalized Quantile Regression (CQR):** Combining pinball-loss quantile trees with split-conformal calibration for even tighter adaptive bounds on luxury SUVs.

---

## 9. Applied Statistical Hypothesis Testing, Anomaly Detection & Market Segmentation

Beyond supervised regression, Phase 2 includes three supporting empirical modules (`phase2/evaluation/`):
- **Hypothesis Testing (Bonferroni-corrected $\alpha = 0.0125$):**
  - *Brand Price Effect:* One-Way ANOVA $F = 447.26, p < 0.0001, \eta^2 = 0.210$ (large practical effect).
  - *City Registration Effect:* ANOVA $F = 4.12, p = 0.00097$, but $\eta^2 = 0.002$ (statistically significant at large $N$, negligible practical effect compared to condition and mileage).
  - *Platform Divergence (PakWheels vs. OLX):* Mann-Whitney $U$ $p = 0.8048$, Cohen's $d = -0.0006$ (no systematic distortion on matched clean segments).
- **Tripartite Anomaly Detection (`Isolation Forest` + `LOF` + `Residual Z > 2.5σ`):** Screened 11,008+ listings, isolating **3.01%** statistical anomalies split between speculative overpricing and distressed/suspect underpriced listings.
- **Unsupervised Market Segmentation (`PCA` + `K-Means`, $K=5$, Silhouette = `0.412`):** Identified 5 natural clusters—*Economy Commuters*, *Mainstream Family Sedans*, *JDM Hybrid Hatchbacks*, *Crossover SUVs*, and *Luxury 4x4 Off-Roaders*.

---

## 10. Working Website & Cloud Deployment Architecture

PakValuate Intelligence provides **two synchronized web interfaces** inside `website/` powered by the exact same Flask ML engine and serialized `pakvaluate_model_pipeline.joblib`:

1. **Deployed Cloud Web App (Streamlit Community Cloud):**
   - **Live URL:** [https://nufilanwer-kelly-blue-book-pak-streamlit-app-ox7fld.streamlit.app/](https://nufilanwer-kelly-blue-book-pak-streamlit-app-ox7fld.streamlit.app/)
   - **Source:** `website/streamlit_app.py` (invoked via root `streamlit_app.py`)
   - Delivers interactive **15-Panel Certified Valuation**, **Native TreeSHAP Attribution Charts**, **Direct PakWheels & OLX URL Valuation**, **Head-to-Head Model Comparison**, **Phase 1 & Phase 2 Research Visuals**, and a **11,484-Listing Classifieds Explorer**.
2. **Full-Stack Local Web App (Flask REST API + Next.js 14 Frontend):**
   - **Backend (`website/backend/app.py`):** Exposes `/api/predict`, `/api/valuation`, `/api/listings/analyze-url`, `/api/listings`, `/api/listings/similar`, `/api/compare`, `/api/benchmark`, and `/api/research/all` on `http://127.0.0.1:5050`.
   - **Frontend (`website/frontend/`):** Interactive Next.js 14 + Tailwind CSS interface with SVG 15-panel car chassis scanner and 10-step certified appraisal wizard on `http://localhost:3000`.

---

## 11. Clean Repository Structure (`phase1/`, `phase2/`, `website/`)

```text
KELLY_BLUE_BOOK_PAK/
├── README.md                                    # Full project report, results, visuals & setup guide
├── requirements.txt                             # Python ML, API & Streamlit dependencies
├── streamlit_app.py                             # Cloud entrypoint -> loads website/streamlit_app.py
├── .streamlit/config.toml                       # Streamlit theme & server settings
│
├── phase1/                                      # PHASE 1: Data Scraping, Cleaning & EDA
│   ├── notebooks/
│   │   ├── 01_data_cleaning.ipynb               # Executed data hygiene & deduplication notebook
│   │   └── 02_exploratory_data_analysis.ipynb   # Executed 12-section EDA notebook with outputs
│   ├── data/
│   │   ├── real_pakwheels_olx_combined.csv      # Master calibrated 11,484-listing dataset
│   │   ├── pakwheels_listings.csv               # Raw/cleaned PakWheels corpus
│   │   └── olx_listings.csv                     # Raw/cleaned OLX Pakistan corpus
│   ├── scrapers/
│   │   ├── pakwheels_scraper.py                 # Live PakWheels search & listing parser
│   │   └── olx_scraper.py                       # Live OLX Pakistan TLS-impersonated parser
│   ├── visualizations/                          # 10 high-resolution EDA plots + insights summary
│   └── scripts/                                 # Phase 1 cleaning, enrichment & plotting scripts
│
├── phase2/                                      # PHASE 2: Modeling, Evaluation, XAI & Experiments
│   ├── notebooks/
│   │   ├── 03_preprocessing_and_scaling.ipynb   # Executed ColumnTransformer & scaling notebook
│   │   └── 04_model_training_and_evaluation.ipynb # Executed 6-model benchmark & CV notebook
│   ├── models/
│   │   ├── pakvaluate_model_pipeline.joblib     # Production serialized XGBoost pipeline (863 KB)
│   │   ├── preprocessing_pipeline.joblib        # Standalone preprocessor artifact
│   │   └── model_metadata.json                  # Model hyperparameters & feature schema
│   ├── evaluation/                              # JSON/CSV benchmarks, ablation, conformal & logs
│   ├── visualizations/                          # Benchmark, residuals, ablation & feature importance PNGs
│   └── scripts/                                 # Training, live market recalibration & 27-test audit suite
│
└── website/                                     # WEBSITE: Cloud Streamlit App + Flask & Next.js Stack
    ├── streamlit_app.py                         # Deployed Streamlit interactive web application
    ├── backend/                                 # Flask REST API (app.py, meta_sample.json)
    ├── frontend/                                # Next.js 14 + React 18 + Tailwind CSS web app
    ├── templates/                               # Flask fallback HTML templates
    └── static/                                  # Static assets
```

---

## 12. Step-by-Step Instructions to Run Locally

### Prerequisites
- **Python 3.10+** (Python 3.11 recommended)
- **Node.js 18+ & npm** *(optional — only needed if running the Next.js frontend in `website/frontend`)*

### 1. Clone the Repository & Install Python Dependencies
```bash
git clone https://github.com/NufilAnwer/KELLY_BLUE_BOOK_PAK.git
cd KELLY_BLUE_BOOK_PAK

python -m venv .venv
# Windows PowerShell:
.venv\Scripts\Activate.ps1
# macOS / Linux:
source .venv/bin/activate

pip install -r requirements.txt
```

### 2. Option A — Run the Streamlit Web App Locally (Recommended, 1 Command)
```bash
streamlit run streamlit_app.py
# Opens at http://localhost:8501
```

### 3. Option B — Run the Full-Stack Flask API + Next.js 14 Web App (`localhost:3000`)
```bash
# Terminal 1: Start Flask ML Backend on http://127.0.0.1:5050
python website/backend/app.py

# Terminal 2: Start Next.js Frontend on http://localhost:3000
cd website/frontend
npm install
npm run dev
```

### 4. Reproduce Modeling, Plots & Automated 27-Check API Audit
```bash
# Run full 27-endpoint & edge-case verification suite
python phase2/scripts/run_system_audit.py

# Regenerate global TreeSHAP & Gain feature importance plot
python phase2/scripts/generate_feature_importance.py
```

---

## 13. Conclusion: Practical Impact & Key Takeaways

**PakValuate Intelligence** demonstrates that accurate used-car valuation in emerging, unstandardized markets like Pakistan requires moving beyond basic make-year-mileage regressions to **domain-specific physical condition modeling and calibrated uncertainty quantification**:

1. **Empirical Proof of Condition Value:** Incorporating 15-panel paint, putty (`poteen`), replacement, and seal-integrity features cut holdout valuation error by **47.4% overall** (and **60.0%** on budget commuter cars), reducing MAE from `Rs 4.20 Lacs` to **`Rs 2.21 Lacs`** with $R^2 > 0.976$ (`0.9883` on our 2026 live-calibrated corpus).
2. **Actionable Transparency for Buyers & Sellers:** Instead of a black-box number, **TreeSHAP** explains every Rupee added or deducted by mileage, model year, and damaged panels, while **90% locally-weighted split-conformal intervals** establish objective fair-price negotiation corridors (`Budget ±1.77L`, `Mid-Tier ±3.08L`, `Premium ±5.88L`).
3. **Real-World Deployment:** Deployed live on [Streamlit Community Cloud](https://nufilanwer-kelly-blue-book-pak-streamlit-app-ox7fld.streamlit.app/) with direct PakWheels and OLX URL analysis, the system turns academic machine learning into an immediately usable consumer protection and pricing tool for Pakistani car buyers.
