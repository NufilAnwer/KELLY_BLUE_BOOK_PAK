"""
Generates high-resolution visualization charts for Exploratory Data Analysis
and saves them to the 'visualizations/' folder using the headless Agg backend.
"""

import os
os.environ['OPENBLAS_NUM_THREADS'] = '1'
os.environ['OMP_NUM_THREADS'] = '1'
os.environ['MKL_NUM_THREADS'] = '1'

import gc
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
import seaborn as sns
import pandas as pd
import numpy as np

os.makedirs('visualizations', exist_ok=True)
df = pd.read_csv('pakistan_used_cars_dataset.csv')
df['log_price'] = np.log1p(df['price_pkr'])
if 'assembly' not in df.columns:
    df['assembly'] = df['model'].apply(lambda m: 'Imported' if str(m) in ['Aqua', 'Prius', 'Vitz', 'Passo', 'Prado', 'Mira', 'Dayz', 'Vezel'] else 'Local')

def save_and_clear(fig, path):
    fig.savefig(path, dpi=120, bbox_inches='tight')
    plt.close(fig)
    plt.close('all')
    gc.collect()

print("Generating Chart 1: Raw vs Log-Transformed Price Distribution...", flush=True)
fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(13, 5))
sns.histplot(df['price_in_lacs'], kde=True, ax=ax1, color='#1f77b4', bins=35)
ax1.set_title('Raw Price Distribution (Heavy Positive Skew)', fontsize=13, fontweight='bold', pad=10)
ax1.set_xlabel('Price (in Lacs PKR)', fontsize=11)
ax1.set_ylabel('Number of Vehicles', fontsize=11)
median_p = df['price_in_lacs'].median()
mean_p = df['price_in_lacs'].mean()
ax1.axvline(median_p, color='red', linestyle='--', linewidth=2, label=f'Median: Rs {median_p:.1f} Lacs')
ax1.axvline(mean_p, color='green', linestyle=':', linewidth=2, label=f'Mean: Rs {mean_p:.1f} Lacs')
ax1.legend(frameon=True, facecolor='white', framealpha=0.9)
ax1.set_xlim(0, 220)

sns.histplot(df['log_price'], kde=True, ax=ax2, color='#2ca02c', bins=35)
ax2.set_title('Log-Transformed Price (Near Normal Distribution)', fontsize=13, fontweight='bold', pad=10)
ax2.set_xlabel(r'$\log(Price\ in\ PKR)$', fontsize=11)
ax2.set_ylabel('Number of Vehicles', fontsize=11)
ax2.axvline(df['log_price'].mean(), color='darkgreen', linestyle='--', linewidth=2, label=f'Mean: {df["log_price"].mean():.2f}')
ax2.legend(frameon=True, facecolor='white', framealpha=0.9)
save_and_clear(fig, 'visualizations/01_price_distribution_raw_vs_log.png')

print("Generating Chart 2: Correlation Heatmap...", flush=True)
fig, ax = plt.subplots(figsize=(10, 8))
num_cols = ['year', 'age', 'engine_cc', 'mileage_km', 'pieces_paint_no_putty',
            'pieces_with_putty', 'pieces_replaced', 'total_pieces_damaged',
            'seals_intact', 'accidental', 'is_total_genuine', 'price_in_lacs']
corr = df[num_cols].corr()
mask = np.triu(np.ones_like(corr, dtype=bool))
cmap = sns.diverging_palette(230, 20, as_cmap=True)
sns.heatmap(corr, mask=mask, cmap=cmap, vmin=-1.0, vmax=1.0, center=0,
            annot=True, fmt='.2f', square=True, linewidths=0.5, ax=ax, cbar_kws={"shrink": .8})
ax.set_title('Correlation Matrix of Pakistani Automotive Features', fontsize=13, fontweight='bold', pad=12)
save_and_clear(fig, 'visualizations/02_correlation_heatmap.png')

print("Generating Chart 3: Depreciation Curve (Age vs Price)...", flush=True)
fig, ax = plt.subplots(figsize=(11, 5))
top_makes = ['Toyota', 'Suzuki', 'Honda', 'KIA', 'Hyundai']
df_top = df[df['make'].isin(top_makes)]
sns.lineplot(data=df_top, x='age', y='price_in_lacs', hue='make',
             marker='o', markersize=5, linewidth=2, palette='tab10', errorbar=None, ax=ax)
ax.set_title('Vehicle Depreciation Profiles Across Major Manufacturers in Pakistan', fontsize=13, fontweight='bold', pad=12)
ax.set_xlabel('Vehicle Age (Years)', fontsize=11)
ax.set_ylabel('Average Price (Lacs PKR)', fontsize=11)
ax.legend(title='Make', frameon=True, facecolor='white')
ax.grid(True, linestyle='--', alpha=0.5)
save_and_clear(fig, 'visualizations/03_depreciation_price_vs_age.png')

print("Generating Chart 4: Mileage vs Price Scatter Plot...", flush=True)
fig, ax = plt.subplots(figsize=(11, 5))
sns.scatterplot(data=df[df['price_in_lacs'] <= 160], x='mileage_km', y='price_in_lacs',
                hue='fuel_type', alpha=0.4, s=20, palette='Set2', ax=ax)
ax.set_title('Mileage vs. Price Relationship Stratified by Fuel Type', fontsize=13, fontweight='bold', pad=12)
ax.set_xlabel('Odometer Reading (Kilometers)', fontsize=11)
ax.set_ylabel('Price (Lacs PKR)', fontsize=11)
ax.legend(title='Fuel Type', frameon=True, facecolor='white')
save_and_clear(fig, 'visualizations/04_mileage_vs_price_scatter.png')

print("Generating Chart 5: Imported vs Local Assembly Price Comparison...", flush=True)
fig, ax = plt.subplots(figsize=(11, 5))
df_compare = df[df['engine_cc'].isin([660, 1000, 1300, 1500, 1800])]
sns.boxplot(data=df_compare, x='engine_cc', y='price_in_lacs', hue='assembly',
            palette=['#3498db', '#e74c3c'], showfliers=False, ax=ax)
ax.set_title('Market Valuation: Imported (JDM/CBU) vs. Local (PKDM) Assembled Cars', fontsize=13, fontweight='bold', pad=12)
ax.set_xlabel('Engine Displacement (cc)', fontsize=11)
ax.set_ylabel('Price Distribution (Lacs PKR)', fontsize=11)
ax.legend(title='Assembly Origin', frameon=True, facecolor='white')
save_and_clear(fig, 'visualizations/05_imported_vs_local_price_comparison.png')

print("Generating Chart 6: Price Boxplot by Top Makes...", flush=True)
fig, ax = plt.subplots(figsize=(12, 5))
make_order = df.groupby('make')['price_in_lacs'].median().sort_values(ascending=False).index
sns.boxplot(data=df, x='make', y='price_in_lacs', order=make_order, palette='Spectral', showfliers=False, ax=ax)
ax.set_title('Price Distribution and Valuation Tiering Across Automobile Makes', fontsize=13, fontweight='bold', pad=12)
ax.set_xlabel('Manufacturer / Make', fontsize=11)
ax.set_ylabel('Price (Lacs PKR)', fontsize=11)
plt.xticks(rotation=20)
save_and_clear(fig, 'visualizations/06_price_by_top_makes_boxplot.png')

print("Generating Chart 7: Body Condition & Paint Touchup Penalty...", flush=True)
fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(13, 5))
sns.boxplot(data=df, x='total_pieces_damaged', y='price_in_lacs', ax=ax1, palette='magma_r', showfliers=False)
ax1.set_title('Price vs. Total Damaged/Repainted Panels', fontsize=12, fontweight='bold', pad=10)
ax1.set_xlabel('Number of Non-Genuine Body Panels (0 = Genuine)', fontsize=10)
ax1.set_ylabel('Price (Lacs PKR)', fontsize=10)

sns.barplot(data=df, x='accidental', y='price_in_lacs', hue='is_total_genuine', ax=ax2, palette='Blues_r', errorbar=None)
ax2.set_title('Severe Value Drop: Accidental vs Total Genuine', fontsize=12, fontweight='bold', pad=10)
ax2.set_xlabel('Accidental Flag (0 = Clean Title, 1 = Major Accident)', fontsize=10)
ax2.set_ylabel('Average Price (Lacs PKR)', fontsize=10)
ax2.legend(['Not Total Genuine', 'Total Genuine'], title='Condition', frameon=True, facecolor='white')
save_and_clear(fig, 'visualizations/07_body_condition_and_damage_penalty.png')

print("Generating Chart 8: Registered City Price Variations...", flush=True)
fig, ax = plt.subplots(figsize=(11, 5))
top_cities = ['Islamabad', 'Lahore', 'Karachi', 'Rawalpindi', 'Peshawar', 'Faisalabad', 'Multan', 'Gujranwala']
df_cities = df[df['registered_city'].isin(top_cities)]
city_order = df_cities.groupby('registered_city')['price_in_lacs'].median().sort_values(ascending=False).index
sns.barplot(data=df_cities, x='registered_city', y='price_in_lacs', order=city_order, palette='crest', errorbar=None, ax=ax)
ax.set_title('Average Used Car Valuation by Registration City (Islamabad Premium)', fontsize=13, fontweight='bold', pad=12)
ax.set_xlabel('Registration Authority / City', fontsize=11)
ax.set_ylabel('Mean Price (Lacs PKR)', fontsize=11)
plt.xticks(rotation=20)
save_and_clear(fig, 'visualizations/08_city_registration_price_variations.png')

print("Generating Chart 9: Transmission & Fuel Distribution...", flush=True)
fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(13, 5))
trans_counts = df['transmission'].value_counts()
ax1.pie(trans_counts, labels=trans_counts.index, autopct='%1.1f%%', colors=['#4a90e2', '#50e3c2'],
        startangle=140, explode=(0.04, 0), shadow=False, textprops={'fontsize': 11})
ax1.set_title('Transmission Breakdown (Manual vs Automatic)', fontsize=12, fontweight='bold')

fuel_counts = df['fuel_type'].value_counts()
sns.barplot(x=fuel_counts.index, y=fuel_counts.values, ax=ax2, palette='viridis')
ax2.set_title('Vehicle Distribution by Fuel Powertrain', fontsize=12, fontweight='bold')
ax2.set_xlabel('Fuel Type', fontsize=10)
ax2.set_ylabel('Number of Listings', fontsize=10)
save_and_clear(fig, 'visualizations/09_fuel_type_and_transmission_distribution.png')

print("Generating Chart 10: Engine Capacity Tax Brackets...", flush=True)
fig, ax = plt.subplots(figsize=(11, 5))
bins = [0, 999, 1300, 1800, 5000]
labels = ['Sub-1000cc (Budget)', '1000cc - 1300cc (Economy)', '1301cc - 1800cc (Mid-Executive)', 'Above 1800cc (Luxury/SUV)']
df['engine_bracket'] = pd.cut(df['engine_cc'], bins=bins, labels=labels)
sns.boxplot(data=df, x='engine_bracket', y='price_in_lacs', palette='coolwarm', showfliers=False, ax=ax)
ax.set_title('Vehicle Price Segmentation Across Pakistan Token Tax & Displacement Brackets', fontsize=13, fontweight='bold', pad=12)
ax.set_xlabel('Engine Displacement Tax Tier', fontsize=11)
ax.set_ylabel('Price Distribution (Lacs PKR)', fontsize=11)
save_and_clear(fig, 'visualizations/10_engine_capacity_vs_price_tax_brackets.png')

print("SUCCESS: All 10 visualizations generated and saved in 'visualizations/'!", flush=True)
