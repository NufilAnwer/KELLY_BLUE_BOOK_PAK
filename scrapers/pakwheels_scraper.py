"""
PakValuate Pro - PakWheels Web Scraper
Scrapes used car listings and provides real-time search utilities.
"""

import time
import random
import re
import urllib.parse
from typing import List, Dict, Optional
import requests
from bs4 import BeautifulSoup

USER_AGENTS = [
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36",
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36",
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:123.0) Gecko/20100101 Firefox/123.0",
    "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
]

DEFAULT_HEADERS = {
    "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8",
    "Accept-Language": "en-US,en;q=0.9",
    "Accept-Encoding": "gzip, deflate, br",
    "Connection": "keep-alive",
    "Upgrade-Insecure-Requests": "1",
    "Sec-Fetch-Dest": "document",
    "Sec-Fetch-Mode": "navigate",
    "Sec-Fetch-Site": "none",
    "Sec-Fetch-User": "?1",
}

class PakWheelsScraper:
    BASE_URL = "https://www.pakwheels.com"
    SEARCH_URL = "https://www.pakwheels.com/used-cars/search/-/"

    def __init__(self, timeout: int = 10, polite_delay: tuple = (1.5, 3.0)):
        self.session = requests.Session()
        self.timeout = timeout
        self.polite_delay = polite_delay

    def _get_headers(self) -> Dict[str, str]:
        headers = DEFAULT_HEADERS.copy()
        headers["User-Agent"] = random.choice(USER_AGENTS)
        return headers

    def _polite_sleep(self):
        delay = random.uniform(*self.polite_delay)
        time.sleep(delay)

    def scrape_search_page(self, make: str, model: str, year: Optional[int] = None, page: int = 1) -> List[Dict]:
        """Scrapes search results for given Make/Model/Year."""
        # Clean inputs
        clean_make = make.lower().replace(" ", "-")
        clean_model = model.lower().replace(" ", "-")
        
        path_slug = f"mk_{clean_make}/md_{clean_model}/"
        if year:
            path_slug += f"yr_{year}_{year}/"
            
        url = f"{self.SEARCH_URL}{path_slug}?page={page}"
        
        try:
            resp = self.session.get(url, headers=self._get_headers(), timeout=self.timeout)
            if resp.status_code != 200:
                print(f"[PakWheelsScraper] Status code {resp.status_code} for URL: {url}")
                return []

            soup = BeautifulSoup(resp.content, "html.parser")
            return self._parse_listings_soup(soup)

        except Exception as e:
            print(f"[PakWheelsScraper] Error fetching {url}: {e}")
            return []
        finally:
            self._polite_sleep()

    def _parse_listings_soup(self, soup: BeautifulSoup) -> List[Dict]:
        listings = []
        cards = soup.select("ul.search-results li.classified-listing, li.search-listing")
        
        for card in cards:
            try:
                # Title & URL
                title_elem = card.select_one("a.car-name") or card.select_one("a.classified-title")
                if not title_elem:
                    continue
                title = title_elem.get_text(strip=True)
                href = title_elem.get("href", "")
                link = f"{self.BASE_URL}{href}" if href.startswith("/") else href

                # Price
                price_elem = card.select_one(".price-details") or card.select_one(".search-heading .price")
                price_text = price_elem.get_text(strip=True) if price_elem else "0"
                price_pkr = self._parse_pkr(price_text)

                # Thumbnail image — bypass lazy-loading
                # Priority: data-original > data-src > srcset first URL > src
                img_elem = card.select_one("img.lazy-car-slider") or card.select_one("img")
                img_url = ""
                if img_elem:
                    srcset = img_elem.get("srcset", "")
                    srcset_first = srcset.split(",")[0].strip().split(" ")[0] if srcset else ""
                    img_url = (
                        img_elem.get("data-original")
                        or img_elem.get("data-src")
                        or srcset_first
                        or img_elem.get("src", "")
                    )

                # Specs details (Year, Mileage, Fuel, Engine, Transmission, City)
                info_items = [li.get_text(strip=True) for li in card.select("ul.search-vehicle-info li")]
                
                # City location
                city_elem = card.select_one("ul.search-vehicle-info-2 li")
                city = city_elem.get_text(strip=True) if city_elem else "Pakistan"

                year_val = None
                mileage_val = None
                transmission_val = "Automatic"
                fuel_val = "Petrol"

                for it in info_items:
                    if re.match(r"^(19|20)\d{2}$", it):
                        year_val = int(it)
                    elif "km" in it.lower():
                        mileage_clean = re.sub(r"[^\d]", "", it)
                        mileage_val = int(mileage_clean) if mileage_clean else None
                    elif it.lower() in ["manual", "automatic"]:
                        transmission_val = it.capitalize()
                    elif it.lower() in ["petrol", "diesel", "hybrid", "cng"]:
                        fuel_val = it.capitalize()

                listings.append({
                    "title": title,
                    "price_pkr": price_pkr,
                    "price_formatted": f"PKR {price_pkr:,}" if price_pkr else price_text,
                    "year": year_val,
                    "mileage_km": mileage_val,
                    "transmission": transmission_val,
                    "fuel_type": fuel_val,
                    "city": city,
                    "registered_city": city,
                    "image_url": img_url or "https://images.unsplash.com/photo-1549399542-7e3f8b79c341?w=800&q=80",
                    # Both keys so the backend and TS interfaces always find the URL
                    "listing_url": link,
                    "url": link,
                    "source": "PakWheels",
                    "source_badge": "PW"
                })
            except Exception as item_err:
                continue

        return listings

    def _parse_pkr(self, text: str) -> int:
        clean = text.replace("PKR", "").replace("Rs", "").replace(",", "").strip()
        # Check for Lacs / Crores
        if "crore" in clean.lower():
            match = re.search(r"([\d\.]+)", clean)
            if match:
                return int(float(match.group(1)) * 10000000)
        elif "lacs" in clean.lower() or "lac" in clean.lower():
            match = re.search(r"([\d\.]+)", clean)
            if match:
                return int(float(match.group(1)) * 100000)
        digits = re.sub(r"[^\d]", "", clean)
        return int(digits) if digits else 0

