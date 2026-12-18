"""Copy PDFs into the app and build app/src/data/catalog.json + chapters.json.

Usage: python -I -X utf8 prep.py E:/bac-info
"""
import json
import os
import re
import shutil
import sys
import unicodedata

root = sys.argv[1]
dl = os.path.join(root, "downloads")
app = os.path.join(root, "app")
data_dir = os.path.join(app, "src", "data")
os.makedirs(os.path.join(data_dir, "recap"), exist_ok=True)


def slug(s):
    s = unicodedata.normalize("NFKD", s).encode("ascii", "ignore").decode()
    return re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-")


def kind(label):
    l = label.lower()
    if "barem" in l:
        return "barem"
    if "maghiar" in l or "german" in l:
        return "alta-limba"
    if "pascal" in l:
        return "subiect-pascal"
    return "subiect"


src = json.load(open(os.path.join(dl, "catalog.json"), encoding="utf-8"))
catalog = []
for y in src:
    year = y["year"]
    for s in y["sessions"]:
        docs = []
        for d in s["docs"]:
            rel = d["file"]  # pdf/<year>/<name>
            dest_rel = "subiecte/" + rel.split("/", 1)[1]
            dest = os.path.join(app, "public", dest_rel)
            os.makedirs(os.path.dirname(dest), exist_ok=True)
            shutil.copyfile(os.path.join(dl, rel), dest)
            label = d["label"].replace("🌐", "").strip()
            docs.append({
                "label": label,
                "kind": kind(label),
                "path": dest_rel,
                "text": "downloads/text/" + rel.split("/", 1)[1][:-4] + ".txt",
                "source": d["source"],
            })
        variant = re.search(r"Varianta extrasă: (\d+)", s["details"])
        catalog.append({
            "id": f"{year}-{slug(s['session'])}",
            "year": year,
            "session": s["session"],
            "details": s["details"],
            "variant": int(variant.group(1)) if variant else None,
            "docs": docs,
        })
    # per-year "what came up" text from the site (useful context)
    for c in catalog:
        if c["year"] == year:
            c.setdefault("yearSummary", None)
    if y["summary"]:
        for c in catalog:
            if c["year"] == year and c["session"] == "Sesiunea de vară":
                c["yearSummary"] = y["summary"]

json.dump(catalog, open(os.path.join(data_dir, "catalog.json"), "w", encoding="utf-8"),
          ensure_ascii=False, indent=1)

chapters = [
    ("structura-examen", "Structura examenului", "Cum arată proba, punctaj, timp, ce tipuri de cerințe apar la fiecare subiect."),
    ("c-baza", "Elemente de bază C/C++", "Tipuri de date, operatori, expresii logice și aritmetice, instrucțiuni (if, while, for, do-while)."),
    ("pseudocod", "Algoritmi în pseudocod", "Urmărirea unui algoritm, valori pentru care se obține un rezultat, echivalarea structurilor repetitive, scrierea în C/C++."),
    ("algoritmi-numere", "Algoritmi pe numere", "Cifrele unui număr, divizori, numere prime, cmmdc/cmmmc, oglindit, palindrom, baze de numerație, șiruri recurente."),
    ("tablouri-1d", "Tablouri unidimensionale (vectori)", "Parcurgere, inserare/ștergere, sortare, căutare secvențială și binară, interclasare, vector de frecvență."),
    ("tablouri-2d", "Tablouri bidimensionale (matrice)", "Matrice pătratice, diagonale, zone, parcurgeri pe linii/coloane, construirea unei matrice după o regulă."),
    ("siruri-caractere", "Șiruri de caractere", "Funcții din cstring, cuvinte, vocale/consoane, transformări de text, prefix/sufix."),
    ("structuri", "Structuri (struct)", "Declararea și accesarea câmpurilor unei structuri, structuri imbricate, tablouri de structuri."),
    ("subprograme", "Subprograme", "Definire, parametri transmiși prin valoare și prin referință, antet, apel, subprograme cerute la Subiectul III.1."),
    ("recursivitate", "Recursivitate", "Urmărirea apelurilor recursive, ce se afișează/returnează, număr de apeluri."),
    ("backtracking", "Backtracking și combinatorică", "Generarea permutărilor, aranjamentelor, combinărilor, submulțimilor, produsului cartezian; a k-a soluție, numărul de soluții."),
    ("grafuri-neorientate", "Grafuri neorientate", "Grad, lanț, ciclu, conexitate, componente conexe, graf complet, graf parțial/subgraf, arbore (ca graf), hamiltonian/eulerian."),
    ("grafuri-orientate", "Grafuri orientate", "Grad intern/extern, drum, circuit, tare conexitate, componente tare conexe, matrice de adiacență."),
    ("arbori", "Arbori cu rădăcină", "Vector de tați, rădăcină, frunze, descendenți, niveluri, înălțime, lanț elementar."),
    ("fisiere-eficienta", "Fișiere text și algoritmi eficienți", "Citirea din fișier (până la sfârșit), Subiectul III.3: algoritm eficient ca timp și memorie, descriere + program."),
    ("liste-stive-cozi", "Liste, stive, cozi", "Apar doar în subiectele vechi: liste alocate dinamic, stivă, coadă."),
]
json.dump([{"id": i, "title": t, "description": d, "order": n} for n, (i, t, d) in enumerate(chapters)],
          open(os.path.join(data_dir, "chapters.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print(len(catalog), "sessions written")
