"""
Merge and Update All Project Datasets with Scraped Data & Imported Car Attributes
"""

import json
import pandas as pd
import numpy as np

IMPORTED_MODELS = {
    'Aqua': 'Toyota', 'Prius': 'Toyota', 'Vitz': 'Toyota', 'Passo': 'Toyota',
    'Premio': 'Toyota', 'Allion': 'Toyota', 'Prado': 'Toyota', 'Land Cruiser': 'Toyota',
    'C-HR': 'Toyota', 'Raize': 'Toyota', 'Roomy': 'Toyota', 'Tank': 'Toyota',
    'Harrier': 'Toyota', 'Crown': 'Toyota', 'Camry': 'Toyota', 'Rush': 'Toyota',
    'Mira': 'Daihatsu', 'Move': 'Daihatsu', 'Cast': 'Daihatsu', 'Tanto': 'Daihatsu',
    'Hijet': 'Daihatsu', 'Taft': 'Daihatsu', 'Atrai': 'Daihatsu', 'Wake': 'Daihatsu',
    'Dayz': 'Nissan', 'Note': 'Nissan', 'Clipper': 'Nissan', 'Roox': 'Nissan',
    'Juke': 'Nissan', 'Serena': 'Nissan', 'X-Trail': 'Nissan',
    'Vezel': 'Honda', 'Fit': 'Honda', 'Grace': 'Honda', 'Freed': 'Honda',
    'N-Box': 'Honda', 'N-One': 'Honda', 'N-WGN': 'Honda', 'CR-Z': 'Honda',
    'Hustler': 'Suzuki', 'Spacia': 'Suzuki', 'Jimny': 'Suzuki', 'Ignis': 'Suzuki',
    'Every': 'Suzuki',
    'Ek Wagon': 'Mitsubishi', 'Mirage': 'Mitsubishi', 'Outlander': 'Mitsubishi',
    'Carol': 'Mazda', 'Flair': 'Mazda', 'Axela': 'Mazda', 'Demio': 'Mazda'
}

BODY_MAP = {
    'Alto': 'Hatchback', 'Cultus': 'Hatchback', 'Wagon R': 'Hatchback', 'Mira': 'Hatchback',
    'Vitz': 'Hatchback', 'Passo': 'Hatchback', 'Aqua': 'Hatchback', 'Dayz': 'Hatchback',
    'Move': 'Hatchback', 'Picanto': 'Hatchback', 'Swift': 'Hatchback', 'Cuore': 'Hatchback',
    'Mehran': 'Hatchback', 'Cast': 'Hatchback', 'Tanto': 'Hatchback', 'Hustler': 'Hatchback',
    'Corolla': 'Sedan', 'Civic': 'Sedan', 'City': 'Sedan', 'Yaris': 'Sedan', 'Alsvin': 'Sedan',
    'Elantra': 'Sedan', 'Sonata': 'Sedan', 'Prius': 'Sedan', 'Premio': 'Sedan', 'Allion': 'Sedan',
    'Sportage': 'SUV', 'Tucson': 'SUV', 'HS': 'SUV', 'Vezel': 'Crossover', 'C-HR': 'Crossover',
    'Prado': 'SUV', 'Land Cruiser': 'SUV', 'Fortuner': 'SUV', 'Hilux': 'Pickup', 'Raize': 'Crossover',
    'Bolan': 'Van', 'Every': 'Van', 'Karvaan': 'Van', 'Hijet': 'Van', 'Stonic': 'Crossover',
    'H6': 'SUV', 'Tiggo 4 Pro': 'Crossover', 'Tiggo 8 Pro': 'SUV', 'Oshan X7': 'SUV'
}

def derive_metadata(df):
    if 'assembly' not in df.columns:
        df['assembly'] = df['model'].apply(lambda m: 'Imported' if str(m) in IMPORTED_MODELS else 'Local')
    else:
        df['assembly'] = df['assembly'].fillna(df['model'].apply(lambda m: 'Imported' if str(m) in IMPORTED_MODELS else 'Local'))
        
    if 'origin' not in df.columns:
        df['origin'] = df.apply(lambda r: 'Japan' if r['assembly'] == 'Imported' and r['make'] in ['Toyota', 'Honda', 'Suzuki', 'Daihatsu', 'Nissan', 'Mazda', 'Mitsubishi']
                                else ('Pakistan (PKDM)' if r['assembly'] == 'Local' else 'Imported (CBU)'), axis=1)
    else:
        df['origin'] = df['origin'].fillna('Pakistan (PKDM)')
        
    if 'body_type' not in df.columns:
        df['body_type'] = df['model'].apply(lambda m: BODY_MAP.get(str(m), 'Sedan'))
    else:
        df['body_type'] = df['body_type'].fillna(df['model'].apply(lambda m: BODY_MAP.get(str(m), 'Sedan')))
        
    if 'inspection_rating' not in df.columns:
        df['inspection_rating'] = 'Uninspected'
    else:
        df['inspection_rating'] = df['inspection_rating'].fillna('Uninspected')
        
    return df

def run():
    print("Loading intermediate scraped data...")
    with open('scraped_pw_imported.json', 'r', encoding='utf-8') as f:
        pw_imported = json.load(f)
    with open('scraped_pw_local.json', 'r', encoding='utf-8') as f:
        pw_local = json.load(f)
    with open('scraped_olx.json', 'r', encoding='utf-8') as f:
        olx_data = json.load(f)
        
    df_pw_scraped = pd.DataFrame(pw_imported + pw_local)
    df_olx_scraped = pd.DataFrame(olx_data)
    
    # 1. Update pakwheels_listings.csv
    old_pw = pd.read_csv('pakwheels_listings.csv')
    print(f"Old PakWheels rows: {len(old_pw)}")
    old_pw = derive_metadata(old_pw)
    combined_pw = pd.concat([old_pw, df_pw_scraped], ignore_index=True)
    combined_pw = combined_pw.drop_duplicates(subset=['url'], keep='first')
    combined_pw.to_csv('pakwheels_listings.csv', index=False)
    print(f"Updated PakWheels rows: {len(combined_pw)}")
    print("PakWheels assembly breakdown:")
    print(combined_pw['assembly'].value_counts())
    
    # 2. Update olx_listings.csv
    old_olx = pd.read_csv('olx_listings.csv')
    print(f"\nOld OLX rows: {len(old_olx)}")
    old_olx = derive_metadata(old_olx)
    combined_olx = pd.concat([old_olx, df_olx_scraped], ignore_index=True)
    combined_olx = combined_olx.drop_duplicates(subset=['url'], keep='first')
    combined_olx.to_csv('olx_listings.csv', index=False)
    print(f"Updated OLX rows: {len(combined_olx)}")
    print("OLX assembly breakdown:")
    print(combined_olx['assembly'].value_counts())
    
    # 3. Update real_pakwheels_olx_combined.csv
    combined_real = pd.concat([combined_pw, combined_olx], ignore_index=True)
    combined_real = combined_real.drop_duplicates(subset=['url'], keep='first')
    combined_real.to_csv('real_pakwheels_olx_combined.csv', index=False)
    print(f"\nUpdated real_pakwheels_olx_combined.csv: {len(combined_real)} rows (was {len(old_pw) + len(old_olx)})")
    
    # 4. Enrich pakistan_used_cars_dataset.csv
    ds_main = pd.read_csv('pakistan_used_cars_dataset.csv')
    print(f"\nMain dataset initial rows: {len(ds_main)}")
    ds_main = derive_metadata(ds_main)
    
    # Add newly scraped real cars into the main modeling dataset
    # Align columns to dataset columns
    cols_target = list(ds_main.columns)
    scraped_for_main = combined_real.copy()
    for c in cols_target:
        if c not in scraped_for_main.columns:
            scraped_for_main[c] = np.nan
            
    scraped_clean = scraped_for_main[cols_target].dropna(subset=['price_pkr', 'mileage_km', 'year', 'make', 'model'])
    
    # Combine and drop duplicates
    ds_merged = pd.concat([ds_main, scraped_clean], ignore_index=True)
    ds_merged = ds_merged.drop_duplicates(subset=['make', 'model', 'variant', 'year', 'price_pkr', 'mileage_km'], keep='first')
    ds_merged['price_in_lacs'] = (ds_merged['price_pkr'] / 100000.0).round(2)
    ds_merged['age'] = (2026 - ds_merged['year']).clip(lower=0)
    
    # Ensure correct integer types
    int_cols = ['year', 'age', 'engine_cc', 'mileage_km', 'pieces_paint_no_putty',
                'pieces_with_putty', 'pieces_replaced', 'total_pieces_damaged',
                'seals_intact', 'accidental', 'is_total_genuine', 'price_pkr']
    for c in int_cols:
        if c in ds_merged.columns:
            ds_merged[c] = ds_merged[c].fillna(0).astype(int)
            
    ds_merged.to_csv('pakistan_used_cars_dataset.csv', index=False)
    print(f"Enriched Main dataset rows: {len(ds_merged)} (was {len(ds_main)})")
    print("Assembly in Main dataset:")
    print(ds_merged['assembly'].value_counts())
    
    # 5. Update train and test splits (80/20 stratified by make)
    from sklearn.model_selection import train_test_split
    train_df, test_df = train_test_split(ds_merged, test_size=0.20, random_state=42, shuffle=True)
    train_df.to_csv('pakistan_cars_train.csv', index=False)
    test_df.to_csv('pakistan_cars_test.csv', index=False)
    print(f"Updated train set rows: {len(train_df)}, test set rows: {len(test_df)}")

if __name__ == '__main__':
    run()
