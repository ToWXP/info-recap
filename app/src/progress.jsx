// Progresul elevului: salvat în localStorage, cu export/import ca fișier JSON.
import { createContext, useCallback, useContext, useEffect, useState } from 'react';

export const STORAGE_KEY = 'bac-info-progress-v1';

function obj(v) {
  return v && typeof v === 'object' && !Array.isArray(v) ? v : {};
}

export function normalize(raw) {
  const r = obj(raw);
  const bools = (o) => Object.fromEntries(Object.entries(obj(o)).filter(([, v]) => v === true));
  const scores = Object.fromEntries(
    Object.entries(obj(r.scores)).filter(([, v]) => typeof v === 'number' && Number.isFinite(v)),
  );
  // data la care a fost notat fiecare punctaj (lipsește la cele notate înainte de pagina Punctaje)
  const validDate = (v) => typeof v === 'string' && !Number.isNaN(Date.parse(v));
  const scoreDates = Object.fromEntries(
    Object.entries(obj(r.scoreDates)).filter(([k, v]) => k in scores && validDate(v)),
  );
  // itemii greșiți: { [itemKey]: { at, fixed } }
  const mistakes = Object.fromEntries(
    Object.entries(obj(r.mistakes))
      .filter(([, v]) => v && typeof v === 'object' && !Array.isArray(v))
      .map(([k, v]) => [k, { at: validDate(v.at) ? v.at : null, fixed: v.fixed === true }]),
  );
  return {
    done: bools(r.done),
    scores,
    scoreDates,
    mistakes,
    variants2009: bools(r.variants2009),
    chapters: bools(r.chapters),
    checklist: bools(r.checklist),
  };
}

function load() {
  try {
    const text = window.localStorage.getItem(STORAGE_KEY);
    return normalize(text ? JSON.parse(text) : {});
  } catch {
    return normalize({});
  }
}

function save(p) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(p));
  } catch {
    // stocarea nu e disponibilă (fereastră privată etc.) — progresul rămâne doar în pagină
  }
}

const ProgressContext = createContext(null);

export function ProgressProvider({ children }) {
  const [progress, setProgress] = useState(load);

  const update = useCallback((fn) => {
    setProgress((prev) => {
      const next = normalize(fn(prev));
      save(next);
      return next;
    });
  }, []);

  // sincronizare între file deschise
  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === STORAGE_KEY) setProgress(load());
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const toggle = useCallback(
    (group, key, value) =>
      update((p) => {
        const g = { ...p[group] };
        const v = value === undefined ? !g[key] : value;
        if (v) g[key] = true;
        else delete g[key];
        return { ...p, [group]: g };
      }),
    [update],
  );

  const setScore = useCallback(
    (sessionId, value) =>
      update((p) => {
        const scores = { ...p.scores };
        const scoreDates = { ...p.scoreDates };
        if (value === null || value === '' || Number.isNaN(value)) {
          delete scores[sessionId];
          delete scoreDates[sessionId];
        } else {
          const v = Math.max(0, Math.min(100, value));
          if (scores[sessionId] === v) return p;
          scores[sessionId] = v;
          scoreDates[sessionId] = new Date().toISOString();
        }
        return { ...p, scores, scoreDates };
      }),
    [update],
  );

  // state: 'todo' (de refăcut), 'fixed' (refăcut corect) sau null (scos din listă)
  const setMistake = useCallback(
    (key, state) =>
      update((p) => {
        const mistakes = { ...p.mistakes };
        if (!state) delete mistakes[key];
        else mistakes[key] = { at: new Date().toISOString(), fixed: state === 'fixed' };
        return { ...p, mistakes };
      }),
    [update],
  );

  const replaceAll = useCallback((raw) => update(() => raw), [update]);

  return (
    <ProgressContext.Provider value={{ progress, toggle, setScore, setMistake, replaceAll }}>
      {children}
    </ProgressContext.Provider>
  );
}

export function useProgress() {
  return useContext(ProgressContext);
}
