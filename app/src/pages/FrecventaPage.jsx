import { useState } from 'react';
import { statChapters as chapters, items, years, RECENT_FROM, YEAR_2009_ID, TASK_LABELS, taskLabel } from '../content.js';
import { href } from '../router.js';

const SUBIECTE = ['I', 'II', 'III'];

// fundal albastru deschis, proporțional cu valoarea (textul rămâne închis la culoare)
function shade(value, max) {
  if (!value || !max) return undefined;
  const a = 0.08 + 0.42 * (value / max);
  return { background: `rgba(37, 99, 235, ${a.toFixed(3)})` };
}

export default function FrecventaPage() {
  const [sortBy, setSortBy] = useState('recent');
  const [taskPeriod, setTaskPeriod] = useState('recent');

  if (items.length === 0) {
    return (
      <>
        <header className="page-header">
          <h1>Ce apare des</h1>
        </header>
        <p className="card empty">Datele despre itemii din subiecte nu sunt încă disponibile.</p>
      </>
    );
  }

  const modern = items.filter((it) => it.sessionId !== YEAR_2009_ID); // 2010–2026
  const recent = modern.filter((it) => it.year >= RECENT_FROM);
  const old2009 = items.filter((it) => it.sessionId === YEAR_2009_ID);

  const recentSessions = new Set(recent.map((it) => it.sessionId));
  const variants2009 = new Set(old2009.map((it) => it.variant2009).filter(Boolean));
  const minModernYear = Math.min(...modern.map((it) => it.year).filter(Boolean), RECENT_FROM);

  const rows = chapters.map((c) => {
    const has = (it) => it.chapters.includes(c.id);
    const r = recent.filter(has);
    return {
      chapter: c,
      recent: r.length,
      recentSessions: new Set(r.map((it) => it.sessionId)).size,
      all: modern.filter(has).length,
      v2009: new Set(old2009.filter(has).map((it) => it.variant2009)).size,
    };
  });
  rows.sort((a, b) =>
    sortBy === 'recent' ? b.recent - a.recent || b.all - a.all : b.all - a.all || b.recent - a.recent,
  );

  // grila capitol × an
  const grid = new Map(chapters.map((c) => [c.id, new Map()]));
  for (const it of items) {
    for (const c of it.chapters) {
      const m = grid.get(c);
      if (!m) continue;
      m.set(it.year, (m.get(it.year) || 0) + 1);
    }
  }
  let maxModern = 0;
  let max2009 = 0;
  for (const m of grid.values()) {
    for (const [y, n] of m) {
      if (y === 2009) max2009 = Math.max(max2009, n);
      else maxModern = Math.max(maxModern, n);
    }
  }
  const sessionsPerYear = new Map();
  for (const y of years) {
    if (y === 2009) sessionsPerYear.set(y, variants2009.size);
    else sessionsPerYear.set(y, new Set(modern.filter((it) => it.year === y).map((it) => it.sessionId)).size);
  }

  // tipuri de cerințe
  const taskSource = taskPeriod === 'recent' ? recent : modern;
  const taskIds = [...new Set([...Object.keys(TASK_LABELS), ...taskSource.map((it) => it.task || '')])];
  const taskRows = taskIds
    .map((t) => {
      const list = taskSource.filter((it) => (it.task || '') === t);
      return {
        task: t,
        total: list.length,
        bySub: SUBIECTE.map((s) => list.filter((it) => it.subiect === s).length),
      };
    })
    .filter((r) => r.total > 0)
    .sort((a, b) => b.total - a.total);

  return (
    <>
      <header className="page-header">
        <h1>Ce apare des</h1>
        <p className="muted">
          Câți itemi din subiectele trecute țin de fiecare capitol. Un item poate ține de mai multe capitole.
          Culegerea din 2009 (100 de variante) e numărată separat, ca să nu încline rezultatele.
        </p>
      </header>

      <section className="card block-section" aria-labelledby="h-capitole">
        <h2 id="h-capitole">Capitole, după numărul de apariții</h2>
        <div className="chip-row" role="group" aria-label="Sortează după">
          <span className="small muted">Sortează după:</span>
          <button type="button" className="chip" aria-pressed={sortBy === 'recent'} onClick={() => setSortBy('recent')}>
            {RECENT_FROM}–2026
          </button>
          <button type="button" className="chip" aria-pressed={sortBy === 'all'} onClick={() => setSortBy('all')}>
            Toți anii
          </button>
        </div>
        <div className="table-wrap" tabIndex={0}>
          <table className="data-table">
            <thead>
              <tr>
                <th scope="col">Capitol</th>
                <th scope="col" className="num">
                  Itemi {RECENT_FROM}–2026
                </th>
                <th scope="col" className="num">
                  În câte subiecte {RECENT_FROM}–2026
                </th>
                <th scope="col" className="num">
                  Itemi {minModernYear}–2026
                </th>
                <th scope="col" className="num">
                  2009: în câte variante
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.chapter.id}>
                  <th scope="row">
                    <a href={href('recapitulare', r.chapter.id)}>{r.chapter.title}</a>
                  </th>
                  <td className="num">{r.recent}</td>
                  <td className="num">
                    {r.recentSessions} din {recentSessions.size}
                  </td>
                  <td className="num">{r.all}</td>
                  <td className="num">
                    {r.v2009} din {variants2009.size}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="card block-section" aria-labelledby="h-grila">
        <h2 id="h-grila">Număr de itemi pe ani</h2>
        <p className="small muted">
          Fiecare celulă: câți itemi din acel an țin de capitol. Cu cât e mai închisă culoarea, cu atât mai mulți.
          Numărul de subiecte diferă de la an la an (rândul de jos). Coloana 2009 are scara ei.
        </p>
        <div className="table-wrap" tabIndex={0}>
          <table className="grid-table">
            <thead>
              <tr>
                <th scope="col">Capitol</th>
                {years.map((y) => (
                  <th key={y} scope="col" className="num">
                    {y}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {chapters.map((c) => (
                <tr key={c.id}>
                  <th scope="row">
                    <a href={href('recapitulare', c.id)}>{c.title}</a>
                  </th>
                  {years.map((y) => {
                    const n = grid.get(c.id).get(y) || 0;
                    return (
                      <td key={y} className="num" style={shade(n, y === 2009 ? max2009 : maxModern)}>
                        {n || <span className="zero">0</span>}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <th scope="row">Subiecte analizate</th>
                {years.map((y) => (
                  <td key={y} className="num">
                    {sessionsPerYear.get(y)}
                  </td>
                ))}
              </tr>
            </tfoot>
          </table>
        </div>
      </section>

      <section className="card block-section" aria-labelledby="h-tipuri">
        <h2 id="h-tipuri">Tipuri de cerințe</h2>
        <div className="chip-row" role="group" aria-label="Perioadă">
          <button
            type="button"
            className="chip"
            aria-pressed={taskPeriod === 'recent'}
            onClick={() => setTaskPeriod('recent')}
          >
            {RECENT_FROM}–2026
          </button>
          <button type="button" className="chip" aria-pressed={taskPeriod === 'all'} onClick={() => setTaskPeriod('all')}>
            {minModernYear}–2026
          </button>
        </div>
        <div className="table-wrap" tabIndex={0}>
          <table className="data-table">
            <thead>
              <tr>
                <th scope="col">Tip de cerință</th>
                {SUBIECTE.map((s) => (
                  <th key={s} scope="col" className="num">
                    Subiectul {s}
                  </th>
                ))}
                <th scope="col" className="num">
                  Total
                </th>
              </tr>
            </thead>
            <tbody>
              {taskRows.map((r) => (
                <tr key={r.task}>
                  <th scope="row">{taskLabel(r.task)}</th>
                  {r.bySub.map((n, i) => (
                    <td key={i} className="num">
                      {n}
                    </td>
                  ))}
                  <td className="num">
                    <strong>{r.total}</strong>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
