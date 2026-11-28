# Visualization insights

The charts use `pakistan_cars_cleaned.csv` (10,994 rows: 1,063 URL-pattern candidates and 9,931 synthetic rows). URL-pattern candidates are not independently verified real listings. These are descriptive relationships, not causal effects; model mix and synthetic data can influence comparisons.

1. **Raw vs log price:** Listed prices are right-skewed (median 29.23 lacs, mean 37.88 lacs). The log view shows the central distribution more clearly.
2. **Correlation heatmap:** Price correlations are engine size (+0.73), age (-0.26), mileage (-0.25), and affected body panels (-0.24). These are associations, not causal effects.
3. **Price vs vehicle age:** The make-specific lines show how average listing price varies with age. The sample mix changes at different ages, so this is not a longitudinal depreciation estimate.
4. **Mileage vs price:** Cars with similar mileage have widely varying asking prices. Overall correlation is -0.25.
5. **Imported vs local assembly:** The boxplots compare prices within selected engine sizes. Different models and years may explain observed differences; do not interpret them as an import premium.
6. **Price by make:** Median and spread vary across manufacturers, partly reflecting differences in models, condition and age.
7. **Body condition and accident history:** The chart explores whether damage and accident flags correspond to price differences; subgroup sizes and other confounders matter.
8. **Registration city:** Mean listed prices vary by registered city; this does not establish that registration location causes the difference.
9. **Transmission and fuel:** Automatic is the most frequent transmission (8,080/10,994, 73.5%). Fuel-type counts describe this dataset, not national market shares.
10. **Engine displacement bands:** Listed price distributions differ across engine sizes. The bands are descriptive groupings, **not verified current tax classifications**.
