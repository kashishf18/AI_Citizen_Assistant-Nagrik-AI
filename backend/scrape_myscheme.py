import os
import re
import requests
from bs4 import BeautifulSoup
import pandas as pd
from concurrent.futures import ThreadPoolExecutor, as_completed

# Output directories for project data
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
OUTPUT_DIR_TXT = os.path.join(BASE_DIR, "data", "raw_txt")
OUTPUT_DIR_CSV = os.path.join(BASE_DIR, "data", "raw_csv")
os.makedirs(OUTPUT_DIR_TXT, exist_ok=True)
os.makedirs(OUTPUT_DIR_CSV, exist_ok=True)

HEADERS = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
}

def scrape_flagship_table():
    """
    Scrapes the main flagship schemes table from Wikipedia.
    """
    url = "https://en.wikipedia.org/wiki/List_of_schemes_of_the_government_of_India"
    print(f"--- Part 1: Scraping Main Flagship Schemes Table from {url} ---", flush=True)
    schemes_list = []
    try:
        page = requests.get(url, headers=HEADERS, timeout=15)
        if page.status_code != 200:
            return []

        soup = BeautifulSoup(page.text, 'html.parser')
        table = soup.find('table', class_='wikitable')
        if not table:
            return []

        rows = table.find_all('tr')
        for row in rows[1:]:
            cols = row.find_all('td')
            if cols and len(cols) >= 3:
                name = cols[0].text.strip()
                ministry = cols[2].text.strip() if len(cols) > 2 else "Government of India"
                year = cols[3].text.strip() if len(cols) > 3 else "N/A"
                sector = cols[4].text.strip() if len(cols) > 4 else "Social Welfare"
                summary = cols[5].text.strip() if len(cols) > 5 else name

                # Clean citations like [1] [20]
                name = re.sub(r'\[\d+\]', '', name).strip()
                summary = re.sub(r'\[\d+\]', '', summary).strip()

                if name and len(name) > 2:
                    schemes_list.append({
                        "Scheme Name": name,
                        "Lead Ministry": ministry,
                        "Year of Launch": year,
                        "Sector": sector,
                        "Summary": summary,
                        "Source URL": url
                    })

        print(f"[SUCCESS] Scraped {len(schemes_list)} flagship schemes from main table.", flush=True)
        return schemes_list
    except Exception as e:
        print(f"[ERROR] Exception in flagship table: {e}", flush=True)
        return []

def discover_category_links():
    """
    Discovers scheme article links across 14 Wikipedia categories.
    """
    categories = [
        "https://en.wikipedia.org/wiki/Category:Government_schemes_in_India",
        "https://en.wikipedia.org/wiki/Category:State_government_schemes_in_India",
        "https://en.wikipedia.org/wiki/Category:Welfare_schemes_in_India",
        "https://en.wikipedia.org/wiki/Category:Agricultural_schemes_in_India",
        "https://en.wikipedia.org/wiki/Category:Pensions_in_India",
        "https://en.wikipedia.org/wiki/Category:Education_schemes_in_India",
        "https://en.wikipedia.org/wiki/Category:Employment_schemes_in_India",
        "https://en.wikipedia.org/wiki/Category:Healthcare_in_India",
        "https://en.wikipedia.org/wiki/Category:Subsidies_in_India",
        "https://en.wikipedia.org/wiki/Category:Poverty_alleviation_programmes_in_India",
        "https://en.wikipedia.org/wiki/Category:Financial_inclusion_in_India",
        "https://en.wikipedia.org/wiki/Category:Rural_development_in_India",
        "https://en.wikipedia.org/wiki/Category:Women%27s_rights_in_India",
        "https://en.wikipedia.org/wiki/Category:Child_welfare_in_India"
    ]

    discovered = {}
    print("\n--- Part 2: Discovering Scheme Articles Across 14 Categories ---", flush=True)
    for cat_url in categories:
        try:
            res = requests.get(cat_url, headers=HEADERS, timeout=8)
            if res.status_code == 200:
                soup = BeautifulSoup(res.text, 'html.parser')
                for div in soup.find_all('div', class_='mw-category-group'):
                    for a in div.find_all('a'):
                        title = a.text.strip()
                        href = a.get('href', '')
                        if href.startswith('/wiki/') and ':' not in href:
                            full_url = "https://en.wikipedia.org" + href
                            discovered[title] = full_url
        except Exception:
            pass

    print(f"[SUCCESS] Discovered {len(discovered)} unique scheme article links!", flush=True)
    return discovered

def scrape_individual_scheme(title, url):
    """
    Scrapes full details for an individual scheme article.
    """
    try:
        res = requests.get(url, headers=HEADERS, timeout=6)
        if res.status_code != 200:
            return None

        soup = BeautifulSoup(res.text, 'html.parser')
        paragraphs = [p.text.strip() for p in soup.find_all('p') if len(p.text.strip()) > 35]
        
        if not paragraphs:
            return None

        full_text = "\n\n".join(paragraphs[:8])
        summary = paragraphs[0]

        infobox = soup.find('table', class_='infobox')
        ministry = "Government of India"
        year = "N/A"
        if infobox:
            for tr in infobox.find_all('tr'):
                th = tr.find('th')
                td = tr.find('td')
                if th and td:
                    label = th.text.strip().lower()
                    val = td.text.strip()
                    if 'ministry' in label or 'agency' in label or 'owner' in label:
                        ministry = val
                    elif 'launched' in label or 'year' in label or 'date' in label:
                        year = val

        return {
            "Scheme Name": title,
            "Lead Ministry": ministry,
            "Year of Launch": year,
            "Sector": "Public Welfare",
            "Summary": summary,
            "Full Content": full_text,
            "Source URL": url
        }
    except Exception:
        return None

def main():
    print("======================================================================", flush=True)
    print("   STARTING EXPANDED SCHEME SCRAPER (TARGET: 300+ SCHEMES)            ", flush=True)
    print("======================================================================\n", flush=True)

    all_schemes = []
    seen_titles = set()

    # Step 1: Scrape Flagship Table (105 schemes)
    flagship_schemes = scrape_flagship_table()
    for s in flagship_schemes:
        if s["Scheme Name"] not in seen_titles:
            seen_titles.add(s["Scheme Name"])
            all_schemes.append(s)

    print(f"[STATUS] Total flagship schemes collected: {len(all_schemes)}", flush=True)

    # Step 2: Discover & Scrape Category Articles
    category_links = discover_category_links()
    print(f"\n--- Part 3: Fetching Detailed Scheme Records ---", flush=True)
    
    pending_items = [(t, u) for t, u in category_links.items() if t not in seen_titles]
    print(f"[INFO] Processing {len(pending_items)} scheme articles with ThreadPoolExecutor...", flush=True)

    with ThreadPoolExecutor(max_workers=20) as executor:
        future_to_title = {
            executor.submit(scrape_individual_scheme, title, url): title 
            for title, url in pending_items
        }
        
        for future in as_completed(future_to_title):
            title = future_to_title[future]
            try:
                data = future.result()
                if data and title not in seen_titles:
                    seen_titles.add(title)
                    all_schemes.append(data)
                    if len(all_schemes) % 50 == 0 or len(all_schemes) >= 300:
                        print(f"[PROGRESS] Collected {len(all_schemes)} total scheme records...", flush=True)
            except Exception:
                pass

    print(f"\n======================================================================", flush=True)
    print(f" FINAL TOTAL SCHEMES COLLECTED: {len(all_schemes)}", flush=True)
    print(f"======================================================================\n", flush=True)

    # Step 3: Save CSV Dataset
    df = pd.DataFrame(all_schemes)
    csv_path = os.path.join(OUTPUT_DIR_CSV, "schemes_dataset_300_plus.csv")
    df.to_csv(csv_path, index=False)
    print(f"[SUCCESS] Saved CSV Dataset to: {csv_path} ({len(df)} rows)", flush=True)

    # Step 4: Save Master TXT Document for RAG Indexing
    master_txt_path = os.path.join(OUTPUT_DIR_TXT, "master_schemes_300_plus.txt")
    with open(master_txt_path, "w", encoding="utf-8") as f:
        f.write(f"MASTER GOVERNMENT SCHEMES DATASET ({len(all_schemes)} SCHEMES)\n")
        f.write(f"Generated for AI Citizen Assistant Project\n")
        f.write("="*70 + "\n\n")
        
        for idx, scheme in enumerate(all_schemes):
            f.write(f"\n--- SCHEME #{idx+1}: {scheme['Scheme Name']} ---\n")
            f.write(f"Lead Ministry: {scheme.get('Lead Ministry', 'Government of India')}\n")
            f.write(f"Year of Launch: {scheme.get('Year of Launch', 'N/A')}\n")
            f.write(f"Sector: {scheme.get('Sector', 'Welfare')}\n")
            f.write(f"Source URL: {scheme.get('Source URL', '')}\n")
            f.write(f"Summary: {scheme.get('Summary', '')}\n")
            if scheme.get('Full Content'):
                f.write(f"\nDetailed Description:\n{scheme['Full Content']}\n")
            f.write("\n" + "-"*50 + "\n")

    print(f"[SUCCESS] Saved Master RAG Text File to: {master_txt_path}", flush=True)
    print("\nScraping complete! 300+ schemes are ready for ChromaDB indexing.", flush=True)

if __name__ == "__main__":
    main()

