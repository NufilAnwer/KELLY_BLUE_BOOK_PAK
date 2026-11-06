# Kelly Blue Book Pakistan — Used Car Price Analysis

## Overview

This project prepares Pakistani used-car listing data for future price prediction. The current phase covers data cleaning, exploratory data analysis, and preprocessing; it does not train a price prediction model.

## Dataset

The dataset contains marketplace-style records associated with PakWheels and OLX Pakistan, including generated examples. Most records are synthetic, and URL patterns alone do not establish that a listing was scraped or verified. The source websites are [PakWheels](https://www.pakwheels.com/) and [OLX Pakistan](https://www.olx.com.pk/). The bundled data is included in this repository; no separate download is needed.

- Combined input: `real_pakwheels_olx_combined.csv` — 11,000 rows and 40 columns.
- Modeling input: `pakistan_used_cars_dataset.csv` — 11,000 rows and 34 columns.
- Cleaned data: `pakistan_cars_cleaned.csv` — 10,994 rows and 34 columns.
- Source labels in the cleaned data: 1,063 `real_url_candidate` and 9,931 `synthetic_generated`.
- Target: `price_pkr` (listed asking price). `price_in_lacs` represents the same target in lacs.
- Features include manufacturer, model, model year, mileage, engine size, fuel type, transmission, registration city, assembly, and body/condition indicators.

`real_url_candidate` means a listing URL did not match the generator pattern. It **does not** mean that the listing was independently verified. Inspection and condition fields may also be generated or inferred, so these are not treated as validated physical assessments.

The cleaned dataset contains 9,931 synthetic records (90.3%) and 1,063 URL-pattern candidates (9.7%). The dataset should not be presented as a representative sample of verified marketplace listings.

## Data cleaning

`01_data_cleaning.ipynb` examines missing values and duplicates, standardizes text and numeric formats, excludes invalid numeric records, recalculates age and price units, and flags statistical outliers for review. Valid high-price observations are not removed solely for being outliers. It writes `pakistan_cars_cleaned.csv`.

## Exploratory analysis

`02_exploratory_data_analysis.ipynb` includes all ten plots from `visualizations/` with explanations. The plots cover price distribution and log transformation, numeric correlations, price versus age and mileage, assembly, manufacturer, vehicle condition, registration city, fuel and transmission, and engine capacity. `visualizations/VISUALIZATION_INSIGHTS.md` summarizes their interpretation.

In this sample, median asking price is about 29.23 lacs PKR. Prices have a long upper tail, and vehicle age and mileage show negative correlations with asking price. Engine capacity shows a positive correlation. Differences across vehicle groups are descriptive and do not establish causal price effects. The target is continuous, so classification class imbalance does not apply; category frequencies are inspected instead.

## Preprocessing

`03_preprocessing_and_scaling.ipynb` creates the train and test datasets. It uses a reproducible 80/20 train/test split, stratified by record origin to preserve the candidate-real and synthetic proportions in both sets. The test set therefore also includes synthetic records and is not an independent real-marketplace evaluation. Numeric variables are median-imputed and standardized; categorical variables are mode-imputed and one-hot encoded, grouping infrequent categories and limiting each categorical feature to at most eight output columns. All transformations are fitted on the training data only. Target-derived fields, source labels, and unverified condition indicators are excluded from the input feature matrix. The transformed files and fitted pipeline are saved as CSV files and `preprocessing_pipeline.joblib`.

## Files

- `01_data_cleaning.ipynb`, `02_exploratory_data_analysis.ipynb`, `03_preprocessing_and_scaling.ipynb`: reproducible analysis notebooks with saved outputs.
- `generate_visualizations.py`: creates the ten PNG charts from `pakistan_cars_cleaned.csv`.
- `visualizations/`: graphs and interpretations.
- `pakistan_cars_train.csv`, `pakistan_cars_test.csv`: unencoded splits.
- `pakistan_cars_preprocessed_train.csv`, `pakistan_cars_preprocessed_test.csv`: transformed splits including the `target_log_price` column.
- `pakwheels_listings.csv`, `olx_listings.csv`, `pakwheels_scraped.csv`: source-labelled subsets. Source-labelled does not imply independently authenticated marketplace records.

## Run

```bash
python -m pip install -r requirements.txt
jupyter notebook
```

Run `01_data_cleaning.ipynb`, `02_exploratory_data_analysis.ipynb`, and `03_preprocessing_and_scaling.ipynb` in that order from the project root. To regenerate saved figures after cleaning, run `python generate_visualizations.py` before opening notebook 02.
