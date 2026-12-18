"""Merge analysis/items-*.json into app/src/data/items.json and validate.

Usage: python -I -X utf8 merge_items.py E:/bac-info
"""
import collections
import glob
import json
import os
import sys

root = sys.argv[1]
catalog = json.load(open(os.path.join(root, "app/src/data/catalog.json"), encoding="utf-8"))
chapters = {c["id"] for c in json.load(open(os.path.join(root, "app/src/data/chapters.json"), encoding="utf-8"))}
sessions = {s["id"]: s for s in catalog}
tasks = {"alegere", "urmarire", "scriere-cod", "pseudocod", "desen-calcul", "descriere-eficienta"}

items, problems = [], []
for f in sorted(glob.glob(os.path.join(root, "analysis/items-*.json"))):
    for it in json.load(open(f, encoding="utf-8")):
        where = f"{os.path.basename(f)}: {it.get('sessionId')} {it.get('variant2009')} {it.get('subiect')}.{it.get('item')}"
        if it.get("sessionId") not in sessions:
            problems.append(f"unknown session {where}")
            continue
        bad = [c for c in it.get("chapters", []) if c not in chapters]
        if bad:
            problems.append(f"unknown chapters {bad} {where}")
            it["chapters"] = [c for c in it["chapters"] if c in chapters]
        if not it.get("chapters"):
            problems.append(f"no chapters {where}")
            continue
        if it.get("task") not in tasks:
            problems.append(f"bad task {it.get('task')} {where}")
        items.append(it)

order = {s["id"]: i for i, s in enumerate(catalog)}
roman = {"I": 0, "II": 1, "III": 2}
items.sort(key=lambda i: (order[i["sessionId"]], i.get("variant2009") or 0,
                          roman.get(i["subiect"], 9), i["item"]))
json.dump(items, open(os.path.join(root, "app/src/data/items.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)

per_session = collections.Counter(i["sessionId"] for i in items)
missing = [s for s in sessions if per_session[s] == 0]
print(len(items), "items;", len(problems), "problems")
for p in problems[:40]:
    print(" ", p)
print("sessions with no items:", missing)
cnt = collections.Counter(c for i in items for c in i["chapters"])
print(cnt.most_common())
