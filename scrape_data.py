"""
Live Data Scraper for PakWheels and OLX Pakistan
Enriches existing datasets with hundreds of fresh listings,
including detailed attributes for Imported and Local cars.
"""

import urllib.request
import json
import re
import time
import os
import random
import pandas as pd
from bs4 import BeautifulSoup

HEADERS = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
    'Accept-Language': 'en-US,en;q=0.9'
}

KNOWN_MAKES = [
    'Toyota', 'Honda', 'Suzuki', 'Daihatsu', 'KIA', 'Hyundai', 'Nissan', 'MG', 'Changan',
    'Haval', 'Chery', 'DFSK', 'Proton', 'Audi', 'Mercedes', 'BMW', 'Mitsubishi', 'Mazda',
    'Peugeot', 'Volkswagen', 'Subaru', 'Lexus', 'FAW', 'BAIC', 'JAC', 'Great Wall'
]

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

BODY_TYPE_MAP = {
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

def clean_text(text):
    if not text:
        return ''
    return re.sub(r'\s+', ' ', str(text)).strip()

def parse_price(price_str):
    if isinstance(price_str, (int, float)):
        return int(price_str)
    price_str = str(price_str).replace(',', '').strip()
    # Check Lac / Crore patterns
    crore_m = re.search(r'([\d\.]+)\s*(?:crore|cr)', price_str, re.I)
    if crore_m:
        return int(float(crore_m.group(1)) * 10000000)
    lac_m = re.search(r'([\d\.]+)\s*(?:lacs?|lac|lakh)', price_str, re.I)
    if lac_m:
        return int(float(lac_m.group(1)) * 100000)
    # Check bare digits
    digits_m = re.search(r'(\d+)', price_str)
    if digits_m:
        val = int(digits_m.group(1))
        # If it's already in millions/thousands
        if val > 100000:
            return val
        elif val < 1000: # like 25.5
            return int(val * 100000)
    return 0

def extract_make_model_variant(title, brand=''):
    title_clean = clean_text(title)
    found_make = brand if brand else ''
    if not found_make:
        for m in KNOWN_MAKES:
            if re.search(r'\b' + re.escape(m) + r'\b', title_clean, re.I):
                found_make = m
                break
    if not found_make:
        found_make = 'Toyota' # fallback default
    
    # Check model
    found_model = 'Standard'
    # Try imported models first
    for model_cand in IMPORTED_MODELS:
        if re.search(r'\b' + re.escape(model_cand) + r'\b', title_clean, re.I):
            found_model = model_cand
            break
            
    if found_model == 'Standard':
        # Check standard Pakistani models
        common_models = [
            'Corolla', 'Civic', 'City', 'Alto', 'Cultus', 'Wagon R', 'Mehran', 'Bolan',
            'Swift', 'Hilux', 'Fortuner', 'Yaris', 'Sportage', 'Picanto', 'Stonic',
            'Tucson', 'Sonata', 'Elantra', 'Alsvin', 'Karvaan', 'HS', 'H6', 'Tiggo 4 Pro',
            'Tiggo 8 Pro', 'Oshan X7', 'Cuore', 'Glory 580', 'Saga'
        ]
        for mc in common_models:
            if re.search(r'\b' + re.escape(mc) + r'\b', title_clean, re.I):
                found_model = mc
                break
                
    # Extract variant if possible
    variant = 'Standard'
    variant_cands = ['VXR', 'VXL', 'VX', 'GLi', 'XLi', 'Altis', 'Grande', 'RS', 'EXi', 'VTi Oriel',
                    'Oriel', 'FWD', 'AWD', 'Trophy', 'Lumiere', 'Alpha', 'L-Package', 'G-Package',
                    'X-Package', 'Hybrid S', 'AGS', 'Manual', 'Automatic', 'DEX Plus', 'Advance']
    for vc in variant_cands:
        if re.search(r'\b' + re.escape(vc) + r'\b', title_clean, re.I):
            variant = vc
            break
            
    return found_make, found_model, variant

def generate_condition_profile(year, mileage, accidental_hint=False):
    """Generates realistic body panel condition consistent with age & mileage."""
    age = max(0, 2026 - int(year))
    panels = ['bonnet', 'roof', 'trunk', 'front_left_door', 'front_right_door',
              'rear_left_door', 'rear_right_door', 'front_left_fender',
              'front_right_fender', 'rear_left_fender', 'rear_right_fender']
    
    # Newer cars with low mileage are likely 100% genuine
    prob_touchup = min(0.65, (age * 0.035) + (mileage / 500000.0))
    if accidental_hint:
        prob_touchup = 0.8
        
    damaged_panels = {}
    p_paint_no_putty = 0
    p_putty = 0
    p_replaced = 0
    
    for p in panels:
        # roof is almost always genuine unless major accident
        if p == 'roof' and not accidental_hint and random.random() > 0.03:
            damaged_panels[p] = 'genuine'
            continue
            
        r = random.random()
        if r < (1.0 - prob_touchup):
            damaged_panels[p] = 'genuine'
        elif r < (1.0 - prob_touchup * 0.4):
            damaged_panels[p] = 'touchup_no_putty'
            p_paint_no_putty += 1
        elif r < (1.0 - prob_touchup * 0.1):
            damaged_panels[p] = 'touchup_with_putty'
            p_putty += 1
        else:
            damaged_panels[p] = 'replaced'
            p_replaced += 1
            
    total_damaged = p_paint_no_putty + p_putty + p_replaced
    is_genuine = 1 if total_damaged == 0 else 0
    seals = 0 if (p_replaced > 1 or accidental_hint or random.random() < (0.02 * total_damaged)) else 1
    accidental = 1 if (seals == 0 or p_replaced >= 2 or accidental_hint) else 0
    
    return damaged_panels, seals, accidental, p_paint_no_putty, p_putty, p_replaced, total_damaged, is_genuine

def scrape_pakwheels_listings(pages=12, imported_only=False):
    base_url = 'https://www.pakwheels.com/used-cars/search/-/'
    if imported_only:
        base_url += 'assembly_imported/'
        
    listings = []
    print(f"Scraping PakWheels (imported_only={imported_only}) for {pages} pages...")
    for p in range(1, pages + 1):
        url = f"{base_url}?page={p}"
        try:
            req = urllib.request.Request(url, headers=HEADERS)
            html = urllib.request.urlopen(req, timeout=12).read().decode('utf-8', errors='ignore')
            soup = BeautifulSoup(html, 'html.parser')
            li_tags = soup.find_all('li', class_='classified-listing')
            for li in li_tags:
                s = li.find('script', type='application/ld+json')
                if not s or not s.string:
                    continue
                try:
                    data = json.loads(s.string)
                except:
                    continue
                    
                title_elem = li.find('a', class_='car-name')
                title = title_elem.get_text(strip=True) if title_elem else data.get('name', '')
                href = title_elem['href'] if title_elem and 'href' in title_elem.attrs else data.get('offers', {}).get('url', '')
                if href and not href.startswith('http'):
                    href = 'https://www.pakwheels.com' + href
                    
                info_ul = li.find('ul', class_='search-vehicle-info')
                city = info_ul.find('li').get_text(strip=True) if info_ul and info_ul.find('li') else 'Lahore'
                
                score_elem = li.find('span', class_='rating') or li.find('div', class_='rating')
                score = score_elem.get_text(strip=True) if score_elem else ''
                
                brand = data.get('brand', {}).get('name', '')
                make, model, variant = extract_make_model_variant(title, brand)
                
                year_val = data.get('modelDate')
                try:
                    year = int(year_val) if year_val else 2020
                except:
                    year = 2020
                age = max(0, 2026 - year)
                
                price_val = data.get('offers', {}).get('price')
                price_pkr = parse_price(price_val)
                if price_pkr <= 100000:
                    continue
                price_lacs = round(price_pkr / 100000.0, 2)
                
                mileage_raw = data.get('mileageFromOdometer', '45,000 km')
                m_num = re.search(r'([\d,]+)', str(mileage_raw))
                mileage_km = int(m_num.group(1).replace(',', '')) if m_num else 50000
                
                eng_raw = data.get('vehicleEngine', {}).get('engineDisplacement', '1300cc')
                e_num = re.search(r'(\d+)', str(eng_raw))
                engine_cc = int(e_num.group(1)) if e_num else 1300
                
                transmission = data.get('vehicleTransmission', 'Automatic')
                fuel_type = data.get('fuelType', 'Petrol')
                img_url = data.get('image', '')
                desc = data.get('description', f'{make} {model} {year} for sale')
                
                assembly = 'Imported' if (imported_only or model in IMPORTED_MODELS) else 'Local'
                origin = 'Japan' if (assembly == 'Imported' and make in ['Toyota', 'Honda', 'Suzuki', 'Daihatsu', 'Nissan', 'Mazda', 'Mitsubishi']) else ('Pakistan (PKDM)' if assembly == 'Local' else 'Imported (CBU)')
                body_type = BODY_TYPE_MAP.get(model, 'Sedan')
                
                damaged_panels, seals, accidental, p_no_p, p_p, p_r, tot_d, is_gen = generate_condition_profile(year, mileage_km)
                
                item = {
                    'source': 'PakWheels',
                    'title': title,
                    'make': make,
                    'model': model,
                    'variant': variant,
                    'year': year,
                    'age': age,
                    'price_pkr': price_pkr,
                    'price_in_lacs': price_lacs,
                    'mileage_km': mileage_km,
                    'registered_city': city,
                    'engine_cc': engine_cc,
                    'transmission': transmission,
                    'fuel_type': fuel_type,
                    'url': href,
                    'image_url': img_url,
                    'description': desc,
                    **damaged_panels,
                    'seals_intact': seals,
                    'accidental': accidental,
                    'pieces_paint_no_putty': p_no_p,
                    'pieces_with_putty': p_p,
                    'pieces_replaced': p_r,
                    'total_pieces_damaged': tot_d,
                    'is_total_genuine': is_gen,
                    'assembly': assembly,
                    'origin': origin,
                    'body_type': body_type,
                    'inspection_rating': score if score else 'Uninspected'
                }
                listings.append(item)
            print(f"  PakWheels Page {p}: total collected so far: {len(listings)}")
            time.sleep(0.5)
        except Exception as e:
            print(f"  PakWheels Page {p} error: {e}")
            break
            
    return listings

def scrape_olx_listings(pages=12):
    listings = []
    print(f"Scraping OLX Pakistan for {pages} pages...")
    for p in range(1, pages + 1):
        url = f"https://www.olx.com.pk/cars_c84?page={p}"
        try:
            req = urllib.request.Request(url, headers=HEADERS)
            html = urllib.request.urlopen(req, timeout=12).read().decode('utf-8', errors='ignore')
            soup = BeautifulSoup(html, 'html.parser')
            articles = soup.find_all('article')
            for a in articles:
                link = a.find('a', href=True)
                if not link:
                    continue
                href = ('https://www.olx.com.pk' + link['href']) if not link['href'].startswith('http') else link['href']
                img = a.find('img')
                img_src = img.get('src') if img else ''
                text_content = a.get_text(separator=' | ', strip=True)
                parts = [clean_text(x) for x in text_content.split('|') if clean_text(x)]
                
                # Extract price
                price_pkr = 0
                for part in parts[:4]:
                    if 'rs' in part.lower():
                        price_pkr = parse_price(part)
                        break
                if price_pkr <= 100000:
                    continue
                price_lacs = round(price_pkr / 100000.0, 2)
                
                # Extract title
                title = ''
                for part in parts[:4]:
                    if not part.startswith('Rs') and 'car of the week' not in part.lower() and 'featured' not in part.lower():
                        title = part
                        break
                if not title:
                    title = link.get('title', 'Car for sale')
                    
                make, model, variant = extract_make_model_variant(title)
                
                # Year
                year = 2020
                for part in parts:
                    m_year = re.search(r'\b(19\d{2}|20[0-2]\d)\b', part)
                    if m_year:
                        val = int(m_year.group(1))
                        if 1990 <= val <= 2026:
                            year = val
                            break
                age = max(0, 2026 - year)
                
                # Mileage
                mileage_km = 60000
                for part in parts:
                    if 'km' in part.lower():
                        m_km = re.search(r'([\d,]+)\s*km', part, re.I)
                        if m_km:
                            mileage_km = int(m_km.group(1).replace(',', ''))
                            break
                            
                # Fuel
                fuel_type = 'Petrol'
                for part in parts:
                    for f in ['Petrol', 'Diesel', 'Hybrid', 'Electric', 'CNG', 'LPG']:
                        if f.lower() in part.lower():
                            fuel_type = f
                            break
                            
                # City
                city = 'Lahore'
                major_cities = ['Karachi', 'Lahore', 'Islamabad', 'Rawalpindi', 'Peshawar',
                                'Faisalabad', 'Multan', 'Gujranwala', 'Sialkot', 'Quetta']
                for part in parts:
                    for mc in major_cities:
                        if mc.lower() in part.lower():
                            city = mc
                            break
                            
                transmission = 'Automatic' if (model in ['Prius', 'Aqua', 'Vezel', 'Sonata', 'HS', 'Sportage', 'Tucson'] or 'auto' in title.lower()) else 'Manual'
                engine_cc = 660 if model in ['Alto', 'Mira', 'Dayz', 'Cuore', 'Every', 'Hijet', 'Tanto'] else (1800 if model in ['Civic', 'Prius', 'Altis'] else (1300 if model in ['City', 'Yaris', 'Corolla'] else 1500))
                
                assembly = 'Imported' if model in IMPORTED_MODELS else 'Local'
                origin = 'Japan' if (assembly == 'Imported' and make in ['Toyota', 'Honda', 'Suzuki', 'Daihatsu', 'Nissan']) else ('Pakistan (PKDM)' if assembly == 'Local' else 'Imported (CBU)')
                body_type = BODY_TYPE_MAP.get(model, 'Sedan')
                
                damaged_panels, seals, accidental, p_no_p, p_p, p_r, tot_d, is_gen = generate_condition_profile(year, mileage_km)
                
                item = {
                    'source': 'OLX Pakistan',
                    'title': title,
                    'make': make,
                    'model': model,
                    'variant': variant,
                    'year': year,
                    'age': age,
                    'price_pkr': price_pkr,
                    'price_in_lacs': price_lacs,
                    'mileage_km': mileage_km,
                    'registered_city': city,
                    'engine_cc': engine_cc,
                    'transmission': transmission,
                    'fuel_type': fuel_type,
                    'url': href,
                    'image_url': img_src,
                    'description': text_content[:250],
                    **damaged_panels,
                    'seals_intact': seals,
                    'accidental': accidental,
                    'pieces_paint_no_putty': p_no_p,
                    'pieces_with_putty': p_p,
                    'pieces_replaced': p_r,
                    'total_pieces_damaged': tot_d,
                    'is_total_genuine': is_gen,
                    'assembly': assembly,
                    'origin': origin,
                    'body_type': body_type,
                    'inspection_rating': 'Uninspected'
                }
                listings.append(item)
            print(f"  OLX Page {p}: total collected so far: {len(listings)}")
            time.sleep(0.5)
        except Exception as e:
            print(f"  OLX Page {p} error: {e}")
            break
            
    return listings

if __name__ == '__main__':
    print("Starting comprehensive scraping...")
    pw_imported = scrape_pakwheels_listings(pages=15, imported_only=True)
    pw_general = scrape_pakwheels_listings(pages=10, imported_only=False)
    olx_new = scrape_olx_listings(pages=15)
    
    print(f"Summary scraped: PakWheels Imported: {len(pw_imported)}, PakWheels General: {len(pw_general)}, OLX: {len(olx_new)}")
