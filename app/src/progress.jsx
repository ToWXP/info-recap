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
  return {
    done: bools(r.done),
    scores,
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
        if (value === null || value === '' || Number.isNaN(value)) delete scores[sessionId];
        else scores[sessionId] = Math.max(0, Math.min(100, value));
        return { ...p, scores };
      }),
    [update],
  );

  const replaceAll = useCallback((raw) => update(() => raw), [update]);

  return (
    <ProgressContext.Provider value={{ progress, toggle, setScore, replaceAll }}>
      {children}
    </ProgressContext.Provider>
  );
}

export function useProgress() {
  return useContext(ProgressContext);
}
