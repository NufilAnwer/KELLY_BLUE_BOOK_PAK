# Exploratory Data Analysis: Visualizations & Market Insights

This document provides a detailed breakdown of the visualizations generated for **Kelly Blue Book Pakistan (Phase 1)**, analyzing used car pricing dynamics across PakWheels and OLX listings.

---

## 1. Raw vs. Log-Transformed Price Distribution (`01_price_distribution_raw_vs_log.png`)
- **What the visualization shows:** 
  - Left panel: Histogram and KDE of raw price in Lacs PKR. Median price is ~Rs 29.9 Lacs while the mean is ~Rs 40.4 Lacs, showing extreme positive skewness ($> 2.1$) with a long right tail extending past Rs 200 Lacs (due to premium SUVs like Fortuner, Prado, and Land Cruiser).
  - Right panel: $\log_{1p}(\text{Price in PKR})$ transform, converting the distribution into a near-symmetric, bell-shaped Gaussian distribution centered at $\mu \approx 15.02$.
- **Key Takeaways & Modeling Implications:**
  - Raw linear models (OLS) trained on raw prices will suffer severe heteroscedasticity and bias toward ultra-luxury outliers.
  - Training models on $\log(\text{Price})$ or applying Box-Cox/PowerTransform is mathematically required for linear models and neural networks, yielding stable gradients and lower RMSE.

---

## 2. Feature Correlation Matrix (`02_correlation_heatmap.png`)
- **What the visualization shows:**
  - Correlation heatmap covering numerical features including `year`, `age`, `engine_cc`, `mileage_km`, individual damaged panel counts, `seals_intact`, `accidental`, `is_total_genuine`, and `price_in_lacs`.
- **Key Takeaways & Modeling Implications:**
  - **Vehicle Age & Year:** Strongest linear relationship with price ($r \approx -0.52$ for age, $+0.52$ for year).
  - **Engine Displacement (`engine_cc`):** Strong positive correlation with price ($r \approx +0.58$), as higher displacement in Pakistan correlates directly with larger vehicle chassis and higher import taxes.
  - **Total Pieces Damaged & Putty:** Negative correlation with price ($r \approx -0.28$). Replaced panels and putty touchups penalize price significantly more than simple paint touchups without putty.
  - **Multicollinearity Caution:** `year` and `age` have a trivial perfect inverse collinearity ($r = -1.0$). One must be dropped during modeling.

---

## 3. Vehicle Depreciation Curves by Make (`03_depreciation_price_vs_age.png`)
- **What the visualization shows:**
  - Average resale price across vehicle age (0 to 20 years) stratified across the top 5 brands: Toyota, Suzuki, Honda, KIA, and Hyundai.
- **Key Takeaways & Modeling Implications:**
  - **Suzuki:** Experiences minimal absolute depreciation due to strong budget-tier demand and ubiquitous spare parts availability ("liquid cash" status in Pakistan).
  - **Toyota & Honda:** Retain value exceptionally well up to Year 7, after which depreciation stabilizes. Toyota retains higher residual value than Honda in equivalent years.
  - **KIA & Hyundai:** Korean newcomers exhibit higher initial 3-year depreciation before stabilizing, reflecting consumer brand trust development.

---

## 4. Mileage vs. Price Stratified by Fuel Type (`04_mileage_vs_price_scatter.png`)
- **What the visualization shows:**
  - Scatter plot of vehicle odometer readings against selling price, color-coded by fuel type (Petrol, Hybrid, Diesel).
- **Key Takeaways & Modeling Implications:**
  - General negative trend: vehicles above 100,000 km experience steep price discounting.
  - **Hybrid vehicles (mostly Japanese imports):** Cluster at higher price bands even at moderate mileage (50,000–80,000 km) because buyers prioritize fuel efficiency during periods of elevated petrol prices.
  - **Diesel vehicles:** Dominate the ultra-high price segment (large Land Cruisers, Prados, and Hilux Revo trucks).

---

## 5. Market Valuation: Imported (JDM) vs. Local (PKDM) (`05_imported_vs_local_price_comparison.png`)
- **What the visualization shows:**
  - Boxplot comparing pricing distributions of Imported vs. Locally Assembled cars across identical engine displacement brackets (660cc, 1000cc, 1300cc, 1500cc, 1800cc).
- **Key Takeaways & Modeling Implications:**
  - **660cc Segment:** Japanese imported kei-cars (Mira, Dayz, Alto JDM, Move) command a **35% to 50% price premium** over locally assembled 660cc cars due to automatic CVT transmissions, superior build quality, radar braking, and safety airbags.
  - **1500cc–1800cc Segment:** Imported hybrids (Prius, Aqua, Vezel) maintain substantially higher median prices than locally assembled sedans of similar vintage.
  - `assembly` ('Imported' vs 'Local') is an indispensable feature for accurate price prediction in Pakistan.

---

## 6. Price Distribution Across Automobile Makes (`06_price_by_top_makes_boxplot.png`)
- **What the visualization shows:**
  - Boxplots displaying median prices, interquartile ranges, and variance across manufacturers.
- **Key Takeaways & Modeling Implications:**
  - **Tier 1 (Luxury / CBU):** Audi, Mercedes, BMW, and MG/Haval CBU variants display median prices $> 65$ Lacs.
  - **Tier 2 (Mid-Market & Premium Local):** Toyota, Honda, Hyundai, KIA cluster between Rs 35–55 Lacs.
  - **Tier 3 (Mass-Market Economy):** Suzuki, Daihatsu, Changan median prices cluster between Rs 15–28 Lacs.
  - Demonstrates strong justification for target encoding or entity embeddings for `make` and `model`.

---

## 7. Body Condition & Structural Damage Penalty (`07_body_condition_and_damage_penalty.png`)
- **What the visualization shows:**
  - Left panel: Step-by-step price decline as non-genuine body panels increase from 0 to 8+.
  - Right panel: Comparison of average prices for "Total Genuine" vs. "Accidental" vehicles with broken seals.
- **Key Takeaways & Modeling Implications:**
  - In Pakistan, "Total Genuine" cars command an immediate 15% to 25% premium.
  - Broken chassis/door pillar seals (`seals_intact = 0`) or major accident status causes a drastic price reduction ($> 30\%$).
  - Weighting panel damage types (Replaced > Putty > Paint without Putty) provides strong predictive signals.

---

## 8. Registration City Valuation Variances (`08_city_registration_price_variations.png`)
- **What the visualization shows:**
  - Bar chart of average used car valuations ordered by vehicle registration authority.
- **Key Takeaways & Modeling Implications:**
  - **Islamabad Registered Cars:** Command the highest resale prices in Pakistan due to automated computerized verification, smooth road infrastructure, and high buyer preference across provinces.
  - **Lahore & Karachi:** Form the largest volume bases; Karachi cars often face minor discounts due to coastal rust perceptions and older suspension wear.
  - City registration is a statistically significant categorical predictor.

---

## 9. Powertrain & Transmission Distribution (`09_fuel_type_and_transmission_distribution.png`)
- **What the visualization shows:**
  - Left panel: Transmission ratio (Manual vs. Automatic).
  - Right panel: Count distribution across Petrol, Hybrid, Diesel, and Electric.
- **Key Takeaways & Modeling Implications:**
  - Over 60% of modern used car listings are Automatic (driven by city traffic congestion and Japanese imports).
  - Petrol remains the dominant fuel source ($> 80\%$), followed by Hybrid ($~12\%$) and Diesel ($~6\%$). Electric cars represent an emerging niche.

---

## 10. Engine Displacement & Token Tax Segmentation (`10_engine_capacity_vs_price_tax_brackets.png`)
- **What the visualization shows:**
  - Price distributions grouped by official Pakistani annual token tax brackets:
    - Sub-1000cc (Budget)
    - 1000cc–1300cc (Economy)
    - 1301cc–1800cc (Mid-Executive)
    - Above 1800cc (Luxury / SUV)
- **Key Takeaways & Modeling Implications:**
  - Distinct valuation jumps occur at the 1300cc and 1800cc tax thresholds due to steep progressive token taxes, withholding tax on transfer, and luxury taxation slabs in Pakistan tax policy.
  - Binned displacement tiers serve as powerful interaction features for tree-based models.
