import { useEffect, useState } from 'react';
import {
  sessions,
  years,
  itemsBySession,
  chapterById,
  docUrl,
  getDoc,
  itemKey,
  itemLabel,
  plural,
  YEAR_2009_ID,
} from '../content.js';
import { useProgress } from '../progress.jsx';
import { href } from '../router.js';
import Text from '../Text.jsx';

const STATUS = [
  { id: 'all', label: 'Toate' },
  { id: 'todo', label: 'Nerezolvate' },
  { id: 'done', label: 'Rezolvate' },
];

function ProgressBar({ value, max, label }) {
  const pct = max > 0 ? Math.round((value / max) * 100) : 0;
  return (
    <div
      className="bar"
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={value}
      aria-label={label}
    >
      <div className="bar-fill" style={{ width: `${pct}%` }} />
    </div>
  );
}

export function ChapterLinks({ ids }) {
  if (!ids || ids.length === 0) return null;
  return ids.map((id, i) => (
    <span key={id}>
      {i > 0 && ', '}
      <a href={href('recapitulare', id)}>{chapterById.get(id)?.title || id}</a>
    </span>
  ));
}

// Niciuna → de refăcut → scoasă. Dacă era refăcută, o apăsare o pune înapoi la „De refăcut”.
function MistakeButton({ item }) {
  const { progress, setMistake } = useProgress();
  const key = itemKey(item);
  const m = progress.mistakes[key];
  const wrong = !!m && !m.fixed;
  return (
    <button
      type="button"
      className={`mistake-btn ${wrong ? 'is-wrong' : ''}`}
      aria-pressed={wrong}
      aria-label={`${itemLabel(item)}: am greșit`}
      title={m?.fixed ? 'L-ai refăcut corect. Apasă dacă ai greșit din nou.' : undefined}
      onClick={() => setMistake(key, wrong ? null : 'todo')}
    >
      {wrong ? '✗ Greșit' : m ? '✓ Refăcut' : 'Am greșit'}
    </button>
  );
}

function SessionItems({ session, list }) {
  return (
    <div className="row-contents">
      {session.yearSummary && <p className="muted">{session.yearSummary}</p>}
      {list.length > 0 && (
        <ul className="item-list">
          {list.map((it) => (
            <li key={itemKey(it)}>
              <span className="item-label">{itemLabel(it)}</span>
              <span className="item-topic">
                <Text>{it.topic}</Text>
              </span>
              {it.chapters.length > 0 && (
                <span className="item-chapters">
                  <ChapterLinks ids={it.chapters} />
                </span>
              )}
              <MistakeButton item={it} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function ScoreInput({ sessionId }) {
  const { progress, setScore } = useProgress();
  const saved = progress.scores[sessionId];
  const [value, setValue] = useState(saved == null ? '' : String(saved));

  useEffect(() => {
    setValue(saved == null ? '' : String(saved));
  }, [saved]);

  function onChange(e) {
    const v = e.target.value;
    setValue(v);
    if (v === '') {
      setScore(sessionId, null);
      return;
    }
    const n = Number(v);
    if (Number.isFinite(n) && n >= 0 && n <= 100) setScore(sessionId, n);
  }

  const inputId = `score-${sessionId}`;
  return (
    <span className="score">
      <label htmlFor={inputId}>Punctaj (din 100)</label>
      <input
        id={inputId}
        type="number"
        inputMode="numeric"
        min={0}
        max={100}
        step={1}
        value={value}
        onChange={onChange}
        onBlur={() => setValue(saved == null ? '' : String(saved))}
      />
    </span>
  );
}

function SessionRow({ session, onOpen }) {
  const { progress, toggle } = useProgress();
  const [open, setOpen] = useState(false);
  const done = !!progress.done[session.id];
  const score = progress.scores[session.id];
  const subiect = getDoc(session, 'subiect');
  const barem = getDoc(session, 'barem');
  const others = session.docs.filter((d) => d.kind === 'subiect-pascal' || d.kind === 'alta-limba');
  const list = itemsBySession.get(session.id) || [];
  const hasContents = list.length > 0 || !!session.yearSummary;
  const checkId = `done-${session.id}`;
  const contentsId = `contents-${session.id}`;

  return (
    <li className={`card row ${done ? 'row-done' : ''}`} id={`s-${session.id}`}>
      <div className="row-main">
        <label className="check-big" htmlFor={checkId}>
          <input
            id={checkId}
            type="checkbox"
            checked={done}
            onChange={() => toggle('done', session.id)}
          />
          <span>Rezolvat</span>
        </label>
        <div className="row-info">
          <h3 className="row-title">
            {session.session}
            {score != null && <span className="badge">Punctaj: {score} / 100</span>}
          </h3>
          <p className="row-details">{session.details}</p>
        </div>
        <div className="row-actions">
          {subiect && (
            <a className="btn" href={docUrl(subiect.path)} target="_blank" rel="noopener noreferrer">
              Subiect
            </a>
          )}
          {barem && (
            <a className="btn" href={docUrl(barem.path)} target="_blank" rel="noopener noreferrer">
              Barem
            </a>
          )}
          {subiect && barem && (
            <a className="btn btn-primary" href={href('vezi', session.id)} onClick={() => onOpen(session.id)}>
              Deschide subiect + barem
            </a>
          )}
        </div>
      </div>
      <div className="row-extra">
        <ScoreInput sessionId={session.id} />
        {others.length > 0 && (
          <details className="mini">
            <summary>Alte versiuni ({others.length})</summary>
            <ul>
              {others.map((d) => (
                <li key={d.path}>
                  <a href={docUrl(d.path)} target="_blank" rel="noopener noreferrer">
                    {d.label}
                  </a>
                </li>
              ))}
            </ul>
          </details>
        )}
        {hasContents && (
          <button
            type="button"
            className="link-btn"
            aria-expanded={open}
            aria-controls={contentsId}
            onClick={() => setOpen((o) => !o)}
          >
            {open ? '▾' : '▸'} Ce conține{list.length > 0 ? ` (${plural(list.length, 'item', 'itemi')})` : ''}
          </button>
        )}
      </div>
      {open && (
        <div id={contentsId}>
          <SessionItems session={session} list={list} />
        </div>
      )}
    </li>
  );
}

function Row2009({ session }) {
  const { progress, toggle } = useProgress();
  const [open, setOpen] = useState(false);
  const subiect = getDoc(session, 'subiect');
  const pages = session.variantPages || {};
  const [picked, setPicked] = useState(1);
  const count = Object.keys(progress.variants2009).length;
  const variants = Array.from({ length: 100 }, (_, i) => i + 1);
  const all2009 = itemsBySession.get(session.id) || [];
  const pickedItems = all2009.filter((it) => Number(it.variant2009) === picked);

  return (
    <li className="card row" id={`s-${session.id}`}>
      <div className="row-main">
        <div className="row-info">
          <h3 className="row-title">{session.session}</h3>
          <p className="row-details">{session.details}</p>
          <p className="small">
            Rezolvate: <strong>{count} din 100</strong> variante. Nu există barem pentru 2009.
          </p>
        </div>
        <div className="row-actions">
          {subiect && (
            <a className="btn" href={docUrl(subiect.path)} target="_blank" rel="noopener noreferrer">
              Subiect (toate variantele)
            </a>
          )}
          <button
            type="button"
            className="btn btn-primary"
            aria-expanded={open}
            aria-controls="variants-2009"
            onClick={() => setOpen((o) => !o)}
          >
            {open ? 'Ascunde variantele' : 'Arată cele 100 de variante'}
          </button>
        </div>
      </div>
      {open && subiect && (
        <div id="variants-2009" className="row-contents">
          <p className="small muted">
            Bifează varianta după ce ai rezolvat-o. Numărul deschide PDF-ul la pagina variantei.
          </p>
          <ul className="variant-grid">
            {variants.map((n) => {
              const id = `v2009-${n}`;
              const page = pages[String(n)];
              const url = docUrl(subiect.path) + (page ? `#page=${page}` : '');
              return (
                <li key={n} className={progress.variants2009[n] ? 'variant done' : 'variant'}>
                  <input
                    id={id}
                    type="checkbox"
                    checked={!!progress.variants2009[n]}
                    onChange={() => toggle('variants2009', String(n))}
                    aria-label={`Varianta ${n} rezolvată`}
                  />
                  <a href={url} target="_blank" rel="noopener noreferrer" aria-label={`Deschide varianta ${n}`}>
                    {n}
                  </a>
                </li>
              );
            })}
          </ul>
          {all2009.length > 0 && (
            <div className="variant-contents">
              <div className="variant-picker">
                <label htmlFor="variant-picker">Ce conține varianta</label>
                <select
                  id="variant-picker"
                  value={picked}
                  onChange={(e) => setPicked(Number(e.target.value))}
                >
                  {variants.map((n) => (
                    <option key={n} value={n}>
                      {n}
                      {progress.variants2009[n] ? ' ✓' : ''}
                    </option>
                  ))}
                </select>
                {pages[String(picked)] && (
                  <a
                    href={`${docUrl(subiect.path)}#page=${pages[String(picked)]}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Deschide varianta {picked}
                  </a>
                )}
              </div>
              {pickedItems.length > 0 ? (
                <SessionItems session={{}} list={pickedItems} />
              ) : (
                <p className="small muted">Nu există itemi etichetați pentru această variantă.</p>
              )}
            </div>
          )}
        </div>
      )}
    </li>
  );
}

export default function SubiectePage({ filters, setFilters, lastOpened, onOpen }) {
  const { progress } = useProgress();

  // după „Înapoi” din vizualizator, derulează la rândul deschis
  useEffect(() => {
    if (!lastOpened) return;
    const el = document.getElementById(`s-${lastOpened}`);
    if (el) el.scrollIntoView({ block: 'center' });
    onOpen(null);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const main = sessions.filter((s) => s.id !== YEAR_2009_ID);
  const doneCount = main.filter((s) => progress.done[s.id]).length;
  const v2009 = Object.keys(progress.variants2009).length;
  const has2009 = sessions.some((s) => s.id === YEAR_2009_ID);

  const isDone = (s) =>
    s.id === YEAR_2009_ID ? Object.keys(progress.variants2009).length >= 100 : !!progress.done[s.id];

  const visible = sessions.filter((s) => {
    if (filters.year !== 'all' && s.year !== filters.year) return false;
    if (filters.status === 'done' && !isDone(s)) return false;
    if (filters.status === 'todo' && isDone(s)) return false;
    return true;
  });

  const groups = years
    .map((y) => ({ year: y, list: visible.filter((s) => s.year === y) }))
    .filter((g) => g.list.length > 0);

  return (
    <>
      <header className="page-header">
        <h1>Subiecte</h1>
        <p className="muted">
          Toate subiectele oficiale de BAC la Informatică, Mate-Info, din 2009 până în 2026. Bifează ce ai
          rezolvat.
        </p>
      </header>

      <section className="card summary" aria-label="Progres">
        <p className="summary-line">
          Ai rezolvat <strong>{doneCount}</strong> din <strong>{main.length}</strong> subiecte
        </p>
        <ProgressBar value={doneCount} max={main.length} label="Subiecte rezolvate" />
        {has2009 && (
          <p className="small summary-2009">
            2009: <strong>{v2009}</strong> din 100 variante
          </p>
        )}
      </section>

      <section className="filters" aria-label="Filtre">
        <div className="chip-row" role="group" aria-label="An">
          <button
            type="button"
            className="chip"
            aria-pressed={filters.year === 'all'}
            onClick={() => setFilters((f) => ({ ...f, year: 'all' }))}
          >
            Toți anii
          </button>
          {years.map((y) => (
            <button
              key={y}
              type="button"
              className="chip"
              aria-pressed={filters.year === y}
              onClick={() => setFilters((f) => ({ ...f, year: y }))}
            >
              {y}
            </button>
          ))}
        </div>
        <div className="chip-row" role="group" aria-label="Stare">
          {STATUS.map((st) => (
            <button
              key={st.id}
              type="button"
              className="chip"
              aria-pressed={filters.status === st.id}
              onClick={() => setFilters((f) => ({ ...f, status: st.id }))}
            >
              {st.label}
            </button>
          ))}
        </div>
      </section>

      {groups.length === 0 && <p className="card empty">Niciun subiect nu corespunde filtrelor alese.</p>}

      {groups.map((g) => {
        const counted = g.list.filter((s) => s.id !== YEAR_2009_ID);
        const doneInYear = counted.filter((s) => progress.done[s.id]).length;
        return (
          <section key={g.year} className="year-group" aria-labelledby={`y-${g.year}`}>
            <h2 id={`y-${g.year}`} className="year-title">
              {g.year}
              {counted.length > 0 && (
                <span className="year-count">
                  {doneInYear} din {counted.length} rezolvate
                </span>
              )}
            </h2>
            <ul className="rows">
              {g.list.map((s) =>
                s.id === YEAR_2009_ID ? (
                  <Row2009 key={s.id} session={s} />
                ) : (
                  <SessionRow key={s.id} session={s} onOpen={onOpen} />
                ),
              )}
            </ul>
          </section>
        );
      })}
    </>
  );
}
