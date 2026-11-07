# Kelly Blue Book Pakistan — Used Car Price Analysis

## Overview

This project analyzes **10,000 actual used-car listings collected from OLX Pakistan and PakWheels** to understand the Pakistani second-hand automobile market and prepare the data for future used-car price prediction.

The current phase focuses on data collection, data cleaning, exploratory data analysis (EDA), feature engineering, and preprocessing. It establishes a structured dataset and prepares it for subsequent machine learning development. Price prediction model training and evaluation are outside the scope of this phase.

## Dataset

The dataset consists of 10,000 actual used-car listings sourced from two major Pakistani online automobile marketplaces:

- [PakWheels](https://www.pakwheels.com/)
- [OLX Pakistan](https://www.olx.com.pk/)

The listings represent actual marketplace advertisements and their listed asking prices. The dataset combines records from both platforms to provide a broader view of Pakistan's used-car market.

The bundled dataset is included in this repository; no separate download is required.

### Dataset Files

- Combined input: `real_pakwheels_olx_combined.csv` — 10,000 rows.
- Modeling input: `pakistan_used_cars_dataset.csv` — 10,000 rows.
- Cleaned data: `pakistan_cars_cleaned.csv` — records remaining after data cleaning.

### Dataset Features

The dataset includes relevant vehicle and listing attributes, such as:

- Manufacturer and vehicle model
- Model year
- Mileage
- Engine capacity
- Fuel type
- Transmission type
- Registration city
- Assembly type
- Vehicle body type
- Vehicle condition indicators
- Listed asking price in PKR

**Target variable:** `price_pkr`, representing the listed asking price in Pakistani Rupees.

`price_in_lacs` represents the same target variable converted into lakhs of Pakistani Rupees.

The source field identifies whether a listing originated from PakWheels or OLX Pakistan.

**Note:** These are advertised asking prices, not independently verified final transaction prices. Vehicle condition and listing details reflect the information available in the original advertisements.

## Data Cleaning

`01_data_cleaning.ipynb` performs data quality assessment and cleaning on the combined marketplace dataset.

The cleaning process includes:

- Inspecting missing values and duplicate records.
- Standardizing text-based categorical attributes.
- Converting numeric fields into consistent formats.
- Identifying and handling invalid numerical records.
- Checking vehicle year, mileage, engine capacity, and price values.
- Recalculating vehicle age and price units where required.
- Identifying statistical outliers for further inspection.

Valid high-priced vehicles are not automatically removed simply because their prices fall outside the typical distribution.

The cleaned dataset is saved as `pakistan_cars_cleaned.csv`.

## Exploratory Data Analysis (EDA)

`02_exploratory_data_analysis.ipynb` explores the cleaned dataset through statistical analysis and ten visualizations available in the `visualizations/` directory.

The analysis covers:

1. Used-car price distribution.
2. Log-transformed price distribution.
3. Correlation between numerical variables.
4. Price versus vehicle age.
5. Price versus mileage.
6. Price distribution by manufacturer.
7. Price distribution by vehicle condition.
8. Price distribution by registration city.
9. Price comparisons across fuel and transmission types.
10. Price distribution by engine capacity.

`visualizations/VISUALIZATION_INSIGHTS.md` provides interpretations and key findings from the generated charts.

### Key Observations

The exploratory analysis investigates:

- The distribution and variation of used-car asking prices in Pakistan.
- The relationship between vehicle age and asking price.
- The relationship between mileage and asking price.
- Differences in asking prices across manufacturers and models.
- Price variations across registration cities.
- The relationship between engine capacity, fuel type, transmission, and observed prices.

These findings are descriptive and help identify patterns in the marketplace data. They do not independently establish causal relationships.

Since the target variable is continuous, the project approaches price prediction as a regression problem rather than a classification problem.

## Data Preprocessing

`03_preprocessing_and_scaling.ipynb` prepares the cleaned marketplace data for future machine learning applications.

The preprocessing workflow includes:

- Separating input features from the target variable.
- Creating a reproducible 80/20 training and testing split.
- Handling missing numerical values using median imputation.
- Handling missing categorical values using mode imputation.
- Standardizing numerical features.
- Applying one-hot encoding to categorical features.
- Grouping infrequent categorical values to control feature dimensionality.
- Applying a maximum of eight output columns per categorical feature.
- Fitting transformations on training data only to prevent data leakage.

The training and testing datasets are created from actual marketplace listings.

The test set is intended to assess future model performance on held-out marketplace records. However, a random split does not guarantee evaluation on future listings or unseen marketplace sources.

Target-derived fields and non-predictive source identifiers are excluded from the input feature matrix to reduce data leakage.

The transformed datasets and fitted preprocessing pipeline are saved for subsequent machine learning development.

## Project Files

| File / Directory | Description |
|---|---|
| `01_data_cleaning.ipynb` | Dataset inspection and cleaning |
| `02_exploratory_data_analysis.ipynb` | Exploratory data analysis |
| `03_preprocessing_and_scaling.ipynb` | Feature preparation and preprocessing |
| `generate_visualizations.py` | Generates the ten EDA charts |
| `visualizations/` | Generated plots and visualization insights |
| `pakistan_used_cars_dataset.csv` | Combined modeling dataset |
| `real_pakwheels_olx_combined.csv` | Combined marketplace listings |
| `pakistan_cars_cleaned.csv` | Cleaned dataset |
| `pakistan_cars_train.csv` | Training dataset |
| `pakistan_cars_test.csv` | Testing dataset |
| `pakistan_cars_preprocessed_train.csv` | Transformed training features and target |
| `pakistan_cars_preprocessed_test.csv` | Transformed testing features and target |
| `preprocessing_pipeline.joblib` | Saved preprocessing pipeline |
| `pakwheels_listings.csv` | PakWheels listing records |
| `olx_listings.csv` | OLX listing records |
| `pakwheels_scraped.csv` | Additional PakWheels source data |

## Technologies Used

- Python
- Pandas
- NumPy
- Matplotlib
- Seaborn
- Scikit-learn
- Jupyter Notebook
- Joblib

## How to Run

### 1. Install Dependencies

\`\`\`bash
python -m pip install -r requirements.txt
\`\`\`

### 2. Launch Jupyter Notebook

\`\`\`bash
jupyter notebook
\`\`\`

### 3. Execute Notebooks in Order

Run the following notebooks from the project root directory:

1. `01_data_cleaning.ipynb`
2. `02_exploratory_data_analysis.ipynb`
3. `03_preprocessing_and_scaling.ipynb`

### 4. Regenerate Visualizations

To regenerate the saved EDA charts after completing data cleaning:

\`\`\`bash
python generate_visualizations.py
\`\`\`

## Project Scope

This phase establishes a data preparation and analysis foundation for a Pakistani used-car price intelligence system.

The project currently focuses on actual marketplace listing data, data quality, statistical exploration, and machine learning preprocessing.

