# PakValuate Pro: Data-Driven Used-Car Valuation for the Pakistani Market

[![Python](https://img.shields.io/badge/Python-3.10%2B-blue.svg)](https://www.python.org/)
[![Machine Learning](https://img.shields.io/badge/ML-Scikit--Learn%20%7C%20XGBoost-orange.svg)](https://scikit-learn.org/)
[![Backend](https://img.shields.io/badge/Backend-Flask%20REST%20API-green.svg)](https://flask.palletsprojects.com/)
[![Status](https://img.shields.io/badge/Status-Completed%20Phase%201%20%26%20Phase%202-brightgreen.svg)]()

### Group Members
- **Nufil Anwer** — 23L-0532
- **Ayesha Ghaznavi** — 23I-2025
- **Munhib Kashif** — 23L-2503

---

## 1. Project Overview & Motivation

In Pakistan, the used-car market predominantly relies on informal inspections, individual seller asking prices, and word-of-mouth comparisons. Asking prices fluctuate drastically across makes, variants, mileage, age, engine displacement, registration city, and physical condition. Prior repaint jobs, repaired panels with body filler (poteen/putty), replaced panels, and accident history carry severe market depreciation penalties.

**PakValuate Pro** is an end-to-end data-driven valuation system tailored specifically to the Pakistani automotive landscape. Inspired by international valuation standards such as Kelley Blue Book, PakValuate Pro is calibrated directly on real-world Pakistani marketplace listings from **PakWheels** and **OLX Pakistan**.

### Key Innovation: 15-Panel Body-Condition Audit
Rather than reducing condition to an arbitrary or subjective numeric score (e.g. "8/10"), PakValuate Pro introduces a granular **15-panel body-condition audit**:
- **Genuine Paint (Original)**: Factory finish, 0% depreciation benchmark.
- **Touch-up / Spray (No Putty)**: Minor paint respray without body filler (~2%–5% deduction).
- **Poteen / Putty Repaired**: Impact dent repair filled with putty before paint (~5%–10% deduction).
- **Replaced**: Panel replaced due to severe crush damage (~10%–18% deduction).

The audited zones cover: Bonnet/Hood, Roof, Trunk/Boot, 4 Fenders, 4 Doors, Front & Rear Bumpers, and Left & Right Structural Pillars/Aprons, alongside structural seal integrity and accident history flags.

---

## 2. System Architecture

PakValuate Pro is implemented across three production-grade layers:

```
┌─────────────────────────────────────────────────────────────┐
│                   Interactive Web Frontend                  │
│   (Responsive HTML5 / CSS3 / Vanilla JS + 15-Panel Audit)   │
└──────────────────────────────┬──────────────────────────────┘
                               │ JSON REST API
┌──────────────────────────────▼──────────────────────────────┐
│                    Flask REST API Backend                   │
│   • /api/predict (Inference + Counterfactual Valuation)     │
│   • /api/options (Dynamic Make/Model/City metadata)         │
│   • /api/benchmark (Model comparison metrics)               │
└──────────────────────────────┬──────────────────────────────┘
                               │ Serialized Scikit-Learn Pipeline
┌──────────────────────────────▼──────────────────────────────┐
│                   Machine Learning Layer                    │
│   • ColumnTransformer (StandardScaler + OneHotEncoder)      │
│   • Production Tuned XGBoost Regressor (pakvaluate_pipeline)│
└─────────────────────────────────────────────────────────────┘
```

---

## 3. Systematic Model Benchmark (6 Regression Algorithms)

In accordance with Section 3.4 of the Project Proposal, six regression algorithms were systematically benchmarked on an 80/20 train/test split of 10,994 Pakistani vehicle listings:

| Regression Algorithm | MAE (Lacs PKR) | MAE (PKR) | RMSE (Lacs PKR) | $R^2$ Score | Training Time | Deployment Status |
|---|:---:|:---:|:---:|:---:|:---:|:---:|
| **XGBoost Regressor** | **2.337** | **Rs. 233,699** | **5.833** | **0.9738** | 0.99s | ★ **Production Model** |
| Gradient Boosting | 2.730 | Rs. 273,021 | 6.600 | 0.9665 | 13.64s | Evaluated |
| Random Forest | 3.263 | Rs. 326,288 | 8.357 | 0.9463 | 2.41s | Evaluated |
| Decision Tree (CART) | 4.567 | Rs. 456,740 | 11.767 | 0.8935 | 0.19s | Evaluated |
| Linear Regression | 6.029 | Rs. 602,907 | 12.057 | 0.8882 | 0.24s | Evaluated |
| Ridge Regression ($\alpha=10$) | 6.183 | Rs. 618,348 | 11.438 | 0.8994 | 0.13s | Evaluated |

*Note: 1 Lac PKR = 100,000 Pakistani Rupees.*

---

## 4. Empirical Ablation Study: Condition Audit Impact

To empirically test the core research hypothesis (Proposal Objective 3 & 5), we compared performance between a baseline model trained strictly on mechanical/registration specifications versus the full PakValuate Pro model incorporating the 15-panel condition audit:

| Configuration | Features Used | MAE (Lacs PKR) | MAE (PKR) | $R^2$ Score | Error Reduction |
|---|---|:---:|:---:|:---:|:---:|
| **Baseline (Specs Only)** | Make, Model, Year, Mileage, Engine CC, Transmission, Fuel, City, Assembly, Body Type (10 features) | 4.491 | Rs. 449,109 | 0.9296 | Baseline |
| **PakValuate Pro (Full Audit)** | All Specs + 11 Panel States + Paint/Putty/Replaced Counts + Structural Seals + Accidental (28 features) | **2.337** | **Rs. 233,699** | **0.9738** | **47.9% Error Reduction** |

**Conclusion:** Capturing the physical condition through the 15-panel audit cut valuation error by nearly **48%**, confirming that cosmetic and structural repairs are first-order drivers of used vehicle pricing in Pakistan.

---

## 5. Repository Structure

```
kelly/
├── 01_data_cleaning.ipynb              # Raw data cleaning, standardization & outlier handling
├── 02_exploratory_data_analysis.ipynb  # Statistical exploration and 10 market distribution plots
├── 03_preprocessing_and_scaling.ipynb  # Baseline feature engineering & data splitting
├── 04_model_training_and_evaluation.ipynb # 6-model benchmark, ablation study, and serialization
├── train_final_model.py                # Standalone script to train, benchmark, and serialize models
├── app.py                              # Production Flask REST API & Web Server
├── requirements.txt                    # Project Python dependencies
├── model_metadata.json                 # Precomputed makes, models, cities, and benchmark metrics
├── benchmark_results.csv               # Comparative evaluation table (MAE, RMSE, R²)
├── ablation_results.csv                # Specs-only vs Specs+Condition ablation metrics
├── pakvaluate_model_pipeline.joblib    # Serialized production ColumnTransformer + XGBoost pipeline
├── static/
│   ├── css/style.css                   # Responsive dark automotive theme styling
│   └── js/app.js                       # Interactive frontend logic, 15-panel UI, REST integration
├── templates/
│   └── index.html                      # Interactive single-page web application
├── visualizations/                     # Evaluation charts & insights
│   ├── model_benchmark_comparison.png
│   ├── ablation_condition_impact.png
│   ├── actual_vs_predicted.png
│   ├── residual_distribution.png
│   └── VISUALIZATION_INSIGHTS.md
└── pakistan_cars_cleaned.csv           # 10,994 cleaned vehicle listing records
```

---

## 6. How to Run

### Step 1: Install Dependencies
```bash
python -m pip install -r requirements.txt
```

### Step 2: Run Model Training & Benchmarking (Optional)
To retrain the 6 regression models and regenerate all plots and metadata:
```bash
python train_final_model.py
```
Or explore interactively in Jupyter:
```bash
jupyter notebook 04_model_training_and_evaluation.ipynb
```

### Step 3: Launch the PakValuate Pro Web Application & API
```bash
python app.py
```
Open your browser and navigate to:
```
http://127.0.0.1:5000
```

---

## 7. REST API Documentation

### 1. `POST /api/predict`
Calculates fair market valuation and depreciation analysis.

**Sample Request:**
```json
{
  "make": "Toyota",
  "model": "Corolla",
  "year": 2021,
  "mileage_km": 35000,
  "engine_cc": 1600,
  "transmission": "Automatic",
  "fuel_type": "Petrol",
  "registered_city": "Lahore",
  "assembly": "Local",
  "body_type": "Sedan",
  "bonnet": "touchup_no_putty",
  "front_left_fender": "touchup_no_putty",
  "roof": "genuine",
  "trunk": "genuine",
  "front_left_door": "genuine",
  "front_right_door": "genuine",
  "rear_left_door": "genuine",
  "rear_right_door": "genuine",
  "front_right_fender": "genuine",
  "rear_left_fender": "genuine",
  "rear_right_fender": "genuine",
  "seals_intact": 1,
  "accidental": 0
}
```

**Sample Response:**
```json
{
  "valuation": {
    "price_lacs": 48.49,
    "price_pkr": 4848898,
    "price_formatted": "Rs. 48.49 Lacs",
    "range_formatted": "Rs. 46.79 – 50.19 Lacs",
    "total_genuine_formatted": "Rs. 52.08 Lacs",
    "condition_depreciation_lacs": 3.59,
    "condition_depreciation_pkr": 359000,
    "condition_depreciation_pct": 6.9
  },
  "audit_summary": {
    "is_total_genuine": false,
    "accidental": false,
    "seals_intact": true,
    "pieces_paint_no_putty": 2,
    "pieces_with_putty": 0,
    "pieces_replaced": 0,
    "total_pieces_damaged": 2
  }
}
```

### 2. `GET /api/options`
Returns available makes, models per make, cities, transmissions, and panel choices.

### 3. `GET /api/benchmark`
Returns the comparative benchmark of the 6 regression algorithms and ablation experiment data.

### 4. `GET /api/health`
Returns system health and model pipeline status.
