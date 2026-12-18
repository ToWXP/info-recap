"""Scrape subiectebac.ro Informatica Mate-Info subjects 2009-2026 and download PDFs.

Usage: python -I scrape.py <out_dir>
Writes <out_dir>/pdf/<year>/<file>.pdf and <out_dir>/catalog.json
"""
import html
import json
import os
import re
import sys
import time
import urllib.request

BASE = "https://subiectebac.ro/info/"
UA = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)"}


def get(url):
    for attempt in range(4):
        try:
            req = urllib.request.Request(url, headers=UA)
            with urllib.request.urlopen(req, timeout=60) as r:
                return r.read()
        except Exception as e:  # noqa: BLE001
            if attempt == 3:
                raise
            print("  retry", url, e)
            time.sleep(2 + attempt * 3)


def strip_tags(s):
    s = re.sub(r'<span class="sr-only">.*?</span>', "", s, flags=re.S)
    s = re.sub(r"<[^>]+>", " ", s)
    return re.sub(r"\s+", " ", html.unescape(s)).strip()


def parse_year(year, page):
    m = re.search(r'<section class="profile-block" id="mate-info">(.*?)</section>', page, re.S)
    if not m:
        return [], ""
    block = m.group(1)
    sessions = []
    for li in re.findall(r'<li class="session-row"[^>]*>(.*?)</li>', block, re.S):
        name = re.search(r"<b>(.*?)</b>", li, re.S)
        small = re.search(r"<small>(.*?)</small>", li, re.S)
        docs = []
        for a in re.finditer(r'<a class="btn[^"]*" href="([^"]+\.pdf)"[^>]*>(.*?)</a>', li, re.S):
            label = strip_tags(a.group(2)).replace("📄", "").replace("✅", "").strip()
            docs.append({"label": label, "href": a.group(1)})
        sessions.append({
            "session": strip_tags(name.group(1)) if name else "",
            "details": strip_tags(small.group(1)) if small else "",
            "docs": docs,
        })
    picat = re.search(r'<section class="info-block prose" id="ce-a-picat".*?<p>(.*?)</p>', page, re.S)
    return sessions, strip_tags(picat.group(1)) if picat else ""


def main():
    out = sys.argv[1]
    os.makedirs(os.path.join(out, "pdf"), exist_ok=True)
    catalog = []
    for year in range(2009, 2027):
        page = get(f"{BASE}info_{year}.html").decode("utf-8", "replace")
        sessions, picat = parse_year(year, page)
        print(year, len(sessions), "sessions")
        for s in sessions:
            for d in s["docs"]:
                fname = os.path.basename(d["href"])
                rel = f"pdf/{year}/{fname}"
                dest = os.path.join(out, rel)
                os.makedirs(os.path.dirname(dest), exist_ok=True)
                if not os.path.exists(dest) or os.path.getsize(dest) == 0:
                    data = get(BASE + d["href"])
                    if not data.startswith(b"%PDF"):
                        print("  NOT A PDF:", d["href"])
                        d["error"] = "not pdf"
                        continue
                    with open(dest, "wb") as f:
                        f.write(data)
                    time.sleep(0.3)
                d["file"] = rel
                d["source"] = BASE + d["href"]
                del d["href"]
        catalog.append({"year": year, "summary": picat, "sessions": sessions})
    with open(os.path.join(out, "catalog.json"), "w", encoding="utf-8") as f:
        json.dump(catalog, f, ensure_ascii=False, indent=1)
    n = sum(len(d) for y in catalog for s in y["sessions"] for d in [s["docs"]])
    print("done,", n, "documents")


if __name__ == "__main__":
    main()
