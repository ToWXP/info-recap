// Toate datele aplicației, încărcate o singură dată.
import catalogRaw from './data/catalog.json';
import chaptersRaw from './data/chapters.json';
import itemsRaw from './data/items.json';

// Fișierele de recapitulare: orice src/data/recap/<id>.json (fișierele care încep cu _ sunt ignorate).
const recapModules = import.meta.glob('./data/recap/[!_]*.json', { eager: true });

export const RECENT_FROM = 2015; // formatul actual al examenului
export const YEAR_2009_ID = '2009-100-de-variante-bac-2009';

export const sessions = Array.isArray(catalogRaw) ? catalogRaw : [];
export const sessionById = new Map(sessions.map((s, i) => [s.id, { ...s, order: i }]));

export const chapters = (Array.isArray(chaptersRaw) ? chaptersRaw : [])
  .slice()
  .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
export const chapterById = new Map(chapters.map((c) => [c.id, c]));

// Capitole de prezentare generală: nu primesc itemi, deci nu apar în statistici.
export const OVERVIEW_CHAPTERS = new Set(['structura-examen']);
export const statChapters = chapters.filter((c) => !OVERVIEW_CHAPTERS.has(c.id));

export const years = [...new Set(sessions.map((s) => s.year))].sort((a, b) => b - a);

export const recaps = {};
for (const [path, mod] of Object.entries(recapModules)) {
  const data = mod && mod.default ? mod.default : mod;
  const fileId = path.split('/').pop().replace(/\.json$/, '');
  if (data && typeof data === 'object') recaps[fileId] = data;
}
function sessionYear(sessionId) {
  const s = sessionById.get(sessionId);
  if (s) return s.year;
  const m = /^(\d{4})/.exec(sessionId || '');
  return m ? Number(m[1]) : null;
}

const SUBIECT_ORDER = { I: 1, II: 2, III: 3 };

export function compareItemsInSession(a, b) {
  if ((a.variant2009 || 0) !== (b.variant2009 || 0)) return (a.variant2009 || 0) - (b.variant2009 || 0);
  const sa = SUBIECT_ORDER[a.subiect] || 9;
  const sb = SUBIECT_ORDER[b.subiect] || 9;
  if (sa !== sb) return sa - sb;
  const na = parseInt(a.item, 10) || 0;
  const nb = parseInt(b.item, 10) || 0;
  if (na !== nb) return na - nb;
  return String(a.item).localeCompare(String(b.item));
}

// Cele mai noi primele: an descrescător, apoi ordinea sesiunilor din catalog.
export function compareItemsNewestFirst(a, b) {
  if (a.year !== b.year) return b.year - a.year;
  const oa = sessionById.get(a.sessionId)?.order ?? 999;
  const ob = sessionById.get(b.sessionId)?.order ?? 999;
  if (oa !== ob) return oa - ob;
  return compareItemsInSession(a, b);
}

export const items = (Array.isArray(itemsRaw) ? itemsRaw : [])
  .filter((it) => it && typeof it === 'object' && it.sessionId)
  .map((it) => ({
    ...it,
    year: sessionYear(it.sessionId),
    chapters: Array.isArray(it.chapters) ? it.chapters.filter((c) => chapterById.has(c)) : [],
  }))
  .filter((it) => it.year != null);

export const itemsBySession = new Map();
for (const it of items) {
  if (!itemsBySession.has(it.sessionId)) itemsBySession.set(it.sessionId, []);
  itemsBySession.get(it.sessionId).push(it);
}
for (const list of itemsBySession.values()) list.sort(compareItemsInSession);

export const itemsByChapter = new Map(chapters.map((c) => [c.id, []]));
for (const it of items) {
  for (const c of it.chapters) itemsByChapter.get(c).push(it);
}
for (const list of itemsByChapter.values()) list.sort(compareItemsNewestFirst);

export function docUrl(path) {
  return `${import.meta.env.BASE_URL}${path}`;
}

export function getDoc(session, kind) {
  return session?.docs?.find((d) => d.kind === kind) || null;
}

// Link spre PDF-ul subiectului; pentru 2009 deschide pagina variantei.
export function subjectUrl(sessionId, variant2009) {
  const s = sessionById.get(sessionId);
  const doc = getDoc(s, 'subiect');
  if (!doc) return null;
  let url = docUrl(doc.path);
  if (variant2009 && s.variantPages && s.variantPages[String(variant2009)]) {
    url += `#page=${s.variantPages[String(variant2009)]}`;
  }
  return url;
}

export function baremUrl(sessionId) {
  const doc = getDoc(sessionById.get(sessionId), 'barem');
  return doc ? docUrl(doc.path) : null;
}

// Cheie stabilă pentru un item (folosită în progres, la „Greșelile mele”).
export function itemKey(it) {
  return `${it.sessionId}|${it.variant2009 || ''}|${it.subiect}.${it.item}`;
}

// "Subiectul I.3"
export function itemLabel(it) {
  if (it.subiect && it.item) return `Subiectul ${it.subiect}.${it.item}`;
  if (it.subiect) return `Subiectul ${it.subiect}`;
  return it.item ? `Itemul ${it.item}` : '';
}

// "2024 · Sesiunea de vară" sau "2009 · Varianta 37"
export function itemSource(it) {
  const s = sessionById.get(it.sessionId);
  if (it.variant2009) return `${it.year} · Varianta ${it.variant2009}`;
  return `${it.year} · ${s ? s.session : it.sessionId}`;
}

// Număr + substantiv corect în română: „1 item”, „5 itemi”, „20 de itemi”.
export function plural(n, one, many) {
  if (n === 1) return `1 ${one}`;
  const r = n % 100;
  const de = n >= 20 && (r === 0 || r >= 20) ? 'de ' : '';
  return `${n} ${de}${many}`;
}

export function timesLabel(n) {
  return n === 1 ? 'o dată' : plural(n, 'dată', 'ori');
}

export const TASK_LABELS = {
  alegere: 'Alegere (grilă)',
  urmarire: 'Urmărire (ce se afișează / ce valori)',
  'scriere-cod': 'Scriere de cod (program, subprogram, secvență)',
  pseudocod: 'Pseudocod',
  'desen-calcul': 'Grafuri și arbori (număr, listă, desen)',
  'descriere-eficienta': 'Algoritm eficient (descriere + program)',
};

export function taskLabel(task) {
  return TASK_LABELS[task] || task || 'Nespecificat';
}
