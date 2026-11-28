
import urllib.request
import re
from bs4 import BeautifulSoup

headers = {'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'}

def check_pakwheels():
    url = 'https://www.pakwheels.com/used-cars/search/-/'
    req = urllib.request.Request(url, headers=headers)
    html = urllib.request.urlopen(req, timeout=10).read().decode('utf-8', errors='ignore')
    
    # check assembly filters
    imported_links = [m for m in re.findall(r'href=["\']([^"\']+)["\']', html) if 'imported' in m.lower() or 'assembly' in m.lower()]
    print("Imported/assembly links found:", imported_links[:10])
    
    soup = BeautifulSoup(html, 'html.parser')
    listings = soup.find_all('li', class_='classified-listing')
    print("Found classified-listing count:", len(listings))
    if listings:
        sample = listings[0]
        print("Sample title:", sample.find('a', class_='car-name'))
        print("Sample details:", sample.find('ul', class_='search-vehicle-info'))

if __name__ == '__main__':
    check_pakwheels()
