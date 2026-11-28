"""
PakValuate Pro - OLX Pakistan Web Scraper
Extracts structured used-car listings from OLX Pakistan using curl_cffi TLS impersonation.
"""

import time
import random
import re
from typing import List, Dict
from bs4 import BeautifulSoup
try:
    from curl_cffi import requests as cffi_requests
    _HAS_CFFI = True
except ImportError:
    import requests as cffi_requests
    _HAS_CFFI = False


class OLXScraper:
    BASE_URL = "https://www.olx.com.pk"
    SEARCH_ENDPOINT = "https://www.olx.com.pk/cars_c84"
    _cooldown_until: float = 0.0

    def __init__(self, timeout: int = 15, polite_delay: tuple = (0.1, 0.3)):
        self.timeout = timeout
        self.polite_delay = polite_delay

    def _build_url(self, query: str) -> str:
        clean_q = (query or "").strip().lower()
        if not clean_q or clean_q in ("used cars", "cars", "all"):
            return self.SEARCH_ENDPOINT
        slug = re.sub(r"[^a-z0-9]+", "-", clean_q).strip("-")
        return f"{self.SEARCH_ENDPOINT}/q-{slug}/"

    def scrape_search(self, query: str, limit: int = 12) -> List[Dict]:
        if time.time() < OLXScraper._cooldown_until:
            return []
        url = self._build_url(query)
        try:
            req_kwargs = {"timeout": min(self.timeout, 3.0)}
            if _HAS_CFFI:
                req_kwargs["impersonate"] = "chrome124"
            else:
                req_kwargs["headers"] = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/124.0.0.0 Safari/537.36"}
            resp = cffi_requests.get(url, **req_kwargs)
            if resp.status_code != 200:
                if resp.status_code in (403, 429, 503):
                    OLXScraper._cooldown_until = time.time() + 180.0
                print(f"[OLXScraper] Received status code {resp.status_code} from {url}")
                return []

            soup = BeautifulSoup(resp.content, "html.parser")
            time.sleep(random.uniform(*self.polite_delay))
            return self._parse_items(soup, limit)
        except Exception as e:
            OLXScraper._cooldown_until = time.time() + 180.0
            print(f"[OLXScraper] Error fetching {url}: {e}")
            return []

    def _parse_items(self, soup: BeautifulSoup, limit: int) -> List[Dict]:
        listings = []
        cards = soup.select("li[aria-label='Listing'], article[data-aut-id='itemBox']")

        for card in cards[:limit]:
            try:
                title_elem = (
                    card.select_one("h2")
                    or card.select_one("span[data-aut-id='itemTitle']")
                    or card.select_one("[aria-label='Title']")
                )
                price_elem = (
                    card.select_one("[aria-label='Price']")
                    or card.select_one("span[data-aut-id='itemPrice']")
                    or card.select_one(".price")
                )

                link_elem = card.find("a", href=True)
                raw_href = link_elem["href"] if link_elem else ""
                listing_url = f"{self.BASE_URL}{raw_href}" if raw_href.startswith("/") else raw_href

                if not title_elem or not listing_url:
                    continue

                title = title_elem.get_text(strip=True)
                price_raw = price_elem.get_text(strip=True) if price_elem else "0"
                price_pkr = self._parse_pkr(price_raw)

                # Lazy-load safe image extraction
                img_elem = card.find("img")
                img_url = ""
                if img_elem:
                    srcset = img_elem.get("srcset", "")
                    srcset_first = srcset.split(",")[0].strip().split(" ")[0] if srcset else ""
                    for candidate in (
                        img_elem.get("data-original"),
                        img_elem.get("data-src"),
                        srcset_first,
                        img_elem.get("src"),
                    ):
                        if candidate and candidate.startswith("http"):
                            img_url = candidate
                            break

                # Location / City
                loc_elem = (
                    card.select_one("span[aria-label='Location']")
                    or card.select_one("span[data-aut-id='item-location']")
                )
                raw_loc = loc_elem.get_text(strip=True) if loc_elem else "Pakistan"
                # OLX locations are often "DHA Phase 6, Lahore" -> extract the city
                city = raw_loc.split(",")[-1].strip() if "," in raw_loc else raw_loc

                # Subtitle / details for year & mileage
                card_text = card.get_text(" ", strip=True)
                year_match = re.search(r"\b(19\d{2}|20\d{2})\b", card_text)
                year_val = int(year_match.group(1)) if year_match else None

                mileage_match = re.search(r"([\d,]+)\s*km", card_text, re.IGNORECASE)
                mileage_val = int(mileage_match.group(1).replace(",", "")) if mileage_match else None

                listings.append({
                    "title": title,
                    "price_pkr": price_pkr,
                    "price_formatted": f"PKR {price_pkr:,}" if price_pkr else price_raw,
                    "year": year_val,
                    "mileage_km": mileage_val,
                    "transmission": "Automatic" if "auto" in title.lower() else "Manual",
                    "fuel_type": "Hybrid" if "hybrid" in title.lower() else "Petrol",
                    "city": city or "Pakistan",
                    "registered_city": city or "Pakistan",
                    "image_url": img_url or "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=800&q=80",
                    "listing_url": listing_url,
                    "url": listing_url,
                    "source": "OLX Pakistan",
                    "source_badge": "OLX",
                })
            except Exception:
                continue

        return listings

    def _parse_pkr(self, text: str) -> int:
        clean = text.replace("PKR", "").replace("Rs", "").replace(",", "").strip()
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