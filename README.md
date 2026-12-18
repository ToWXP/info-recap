# BAC Informatică Mate-Info: subiecte și recapitulare

Aplicație pentru pregătirea examenului de Bacalaureat la Informatică, profilul Mate-Info, limbajul C/C++. Conține subiectele oficiale din 2009–2026 și o recapitulare pe capitole, făcută pornind de la ce s-a cerut în ele.

**Deschide aplicația: https://towxp.github.io/info-recap/**

![Pagina Subiecte](screenshots/subiecte.png)

## Ce poți face

- **Subiecte**: 78 de subiecte din 2010–2026, plus cele 100 de variante din 2009. Bifezi ce ai rezolvat, îți notezi punctajul și vezi ce conține fiecare subiect.
- **Subiect + barem**: le deschizi unul lângă altul. Pentru 2009 nu există bareme.
- **Recapitulare**: 16 capitole cu explicații, cod C++, exemple din subiecte reale, greșeli frecvente, sfaturi și o listă „Verifică-te”.
- **Ce apare des**: câți itemi a avut fiecare capitol, pe ani (2.636 de itemi etichetați).
- **Greșelile mele**: marchezi itemii greșiți, îi filtrezi pe capitole și îi refaci mai târziu.
- **Punctaje**: un grafic cu punctajele tale, ca să vezi cum evoluezi.
- **Progres**: se salvează în browser și se poate exporta sau importa ca fișier JSON.

![O pagină de recapitulare](screenshots/recapitulare.png)

## Pornire pe calculatorul tău

Ai nevoie de [Node.js](https://nodejs.org/) 20.19 sau mai nou (din seria 22, cel puțin 22.12).

```bash
git clone https://github.com/ToWXP/info-recap.git
cd info-recap/app
npm install
npm run dev
```

Apoi deschizi adresa afișată în terminal, de obicei http://localhost:5173.

Pentru versiunea finală: `npm run build`, apoi `npm run preview`. Build-ul ajunge în `docs/`, folderul publicat cu GitHub Pages, deci site-ul se actualizează după ce faci build, commit și push.

## Structura proiectului

| Folder | Conținut |
| --- | --- |
| `app/` | aplicația (React + Vite); detalii în [app/README.md](app/README.md) |
| `app/public/subiecte/` | PDF-urile afișate în aplicație |
| `app/src/data/` | lista sesiunilor, itemii etichetați și capitolele de recapitulare |
| `docs/` | versiunea publicată a aplicației, generată de `npm run build` (nu se editează de mână) |
| `downloads/` | PDF-urile originale și textul extras din ele |
| `analysis/` | formatul datelor și itemii etichetați, pe ani |
| `tools/` | scripturile Python de descărcare și pregătire a datelor |

## Sursa subiectelor

Subiectele și baremele sunt documente oficiale de examen, descărcate de pe [subiectebac.ro](https://subiectebac.ro/info/info.html). Recapitulările nu sunt materiale oficiale. Dacă observi o diferență față de barem, baremul are dreptate.
