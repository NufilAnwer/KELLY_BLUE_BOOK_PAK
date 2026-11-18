"""
PakValuate Pro - OLX Pakistan Web Scraper
Extracts structured used-car listings from OLX Pakistan.
"""

import time
import random
import re
from typing import List, Dict, Optional
import requests
from bs4 import BeautifulSoup

USER_AGENTS = [
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36",
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36",
    "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
]

class OLXScraper:
    BASE_URL = "https://www.olx.com.pk"
    SEARCH_ENDPOINT = "https://www.olx.com.pk/cars_c84"

    def __init__(self, timeout: int = 10, polite_delay: tuple = (1.5, 3.0)):
        self.session = requests.Session()
        self.timeout = timeout
        self.polite_delay = polite_delay

    def _get_headers(self) -> Dict[str, str]:
        return {
            "User-Agent": random.choice(USER_AGENTS),
            "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
            "Accept-Language": "en-US,en;q=0.9",
            "Referer": "https://www.olx.com.pk/"
        }

    def scrape_search(self, query: str, limit: int = 10) -> List[Dict]:
        """Scrapes OLX search results using query string."""
        url = f"{self.SEARCH_ENDPOINT}?q={requests.utils.quote(query)}"
        try:
            resp = self.session.get(url, headers=self._get_headers(), timeout=self.timeout)
            if resp.status_code != 200:
                print(f"[OLXScraper] Received status code {resp.status_code} from {url}")
                return []

            soup = BeautifulSoup(resp.content, "html.parser")
            return self._parse_items(soup, limit)
        except Exception as e:
            print(f"[OLXScraper] Error fetching {url}: {e}")
            return []
        finally:
            time.sleep(random.uniform(*self.polite_delay))

    def _parse_items(self, soup: BeautifulSoup, limit: int) -> List[Dict]:
        listings = []
        cards = soup.select("article[data-aut-id='itemBox'], li[aria-label='Listing']")

        for card in cards[:limit]:
            try:
                title_elem = card.select_one("span[data-aut-id='itemTitle']") or card.select_one("h2") or card.select_one("a")
                link_elem = card.select_one("a[href]")
                price_elem = card.select_one("span[data-aut-id='itemPrice']") or card.select_one(".price")
                # Select the widest img candidate — do NOT restrict to [src] so
                # that lazy-loaded elements (which omit src) are also captured.
                img_elem = card.select_one("img")

                if not title_elem or not price_elem:
                    continue

                title = title_elem.get_text(strip=True)
                raw_href = link_elem.get("href", "") if link_elem else ""
                listing_url = f"{self.BASE_URL}{raw_href}" if raw_href.startswith("/") else raw_href

                price_raw = price_elem.get_text(strip=True)
                digits = re.sub(r"[^\d]", "", price_raw)
                price_pkr = int(digits) if digits else 0

                # Bypass lazy-loading: prefer data-original / data-src / srcset
                # before falling back to src (which is often a 1×1 placeholder).
                img_url = ""
                if img_elem:
                    # srcset: take the first (smallest-listed) URL as the thumbnail
                    srcset = img_elem.get("srcset", "")
                    if srcset:
                        img_url = srcset.split(",")[0].strip().split(" ")[0]
                    img_url = (
                        img_elem.get("data-original")
                        or img_elem.get("data-src")
                        or img_url
                        or img_elem.get("src", "")
                    )

                # Extract subtitle details (e.g. "2018 - 65,000 km")
                sub_elem = card.select_one("span[data-aut-id='itemDetails']") or card.select_one(".sub-title")
                subtitle = sub_elem.get_text(strip=True) if sub_elem else ""

                year_match = re.search(r"\b(19\d{2}|20\d{2})\b", subtitle + " " + title)
                year_val = int(year_match.group(1)) if year_match else None

                mileage_match = re.search(r"([\d,]+)\s*km", subtitle + " " + title, re.IGNORECASE)
                mileage_val = int(mileage_match.group(1).replace(",", "")) if mileage_match else None

                listings.append({
                    "title": title,
                    "price_pkr": price_pkr,
                    "price_formatted": f"PKR {price_pkr:,}" if price_pkr else price_raw,
                    "year": year_val,
                    "mileage_km": mileage_val,
                    "transmission": "Automatic" if "auto" in title.lower() else "Manual",
                    "fuel_type": "Hybrid" if "hybrid" in title.lower() else "Petrol",
                    "city": "Pakistan",
                    "registered_city": "Pakistan",
                    "image_url": img_url or "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=800&q=80",
                    # Both keys so the backend and TS interfaces always find the URL
                    "listing_url": listing_url,
                    "url": listing_url,
                    "source": "OLX Pakistan",
                    "source_badge": "OLX"
                })
            except Exception:
                continue

        return listings

