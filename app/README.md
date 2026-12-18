# BAC Informatică – subiecte și recapitulare

Pornire: în folderul `app` rulezi `npm install` (o singură dată), apoi `npm run dev` și deschizi adresa afișată (de obicei http://localhost:5173).
Versiunea finală: `npm run build` creează folderul `docs/` din rădăcina proiectului (publicat cu GitHub Pages); o poți vedea cu `npm run preview`.

Unde sunt datele:
- `public/subiecte/<an>/*.pdf` – PDF-urile subiectelor și baremelor.
- `src/data/catalog.json` – lista sesiunilor; `src/data/chapters.json` – lista capitolelor.
- `src/data/items.json` – itemii din subiecte, etichetați pe capitole (folosiți la „Ce conține”, „A apărut în subiecte” și „Ce apare des”).
- `src/data/recap/<idCapitol>.json` – recapitularea fiecărui capitol (formatul e în `_sample.json`; fișierele cu `_` la început sunt ignorate).

Progresul (subiecte rezolvate, punctaje și data lor, itemii greșiți, variante 2009, capitole recapitulate, bifele „Verifică-te”) se salvează automat în browser (`localStorage`, cheia `bac-info-progress-v1`). Din meniu îl poți exporta sau importa ca fișier JSON, ca să-l muți pe alt calculator.
