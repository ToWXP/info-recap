import { useEffect, useRef, useState } from 'react';
import { sessionById, plural } from '../content.js';
import { useProgress } from '../progress.jsx';
import { href } from '../router.js';

const H = 280;
const PAD = { top: 26, right: 58, bottom: 30, left: 38 };
const TICKS = [0, 25, 50, 75, 100];
const NOTA5 = 50;

const fmt = (n) => n.toLocaleString('ro-RO', { maximumFractionDigits: 1 });
const fmtDate = (iso, opts) =>
  iso ? new Date(iso).toLocaleDateString('ro-RO', opts || { day: 'numeric', month: 'short', year: 'numeric' }) : 'fără dată';

// Punctajele în ordinea în care au fost notate. Cele vechi, fără dată, sunt primele.
function scoreList(progress) {
  return Object.entries(progress.scores)
    .filter(([id]) => sessionById.has(id))
    .map(([id, score]) => ({ id, score, at: progress.scoreDates[id] || null, session: sessionById.get(id) }))
    .sort((a, b) => {
      if (a.at && b.at) return Date.parse(a.at) - Date.parse(b.at);
      if (a.at || b.at) return a.at ? 1 : -1;
      return b.session.order - a.session.order;
    });
}

const nameOf = (p) => `${p.session.year} · ${p.session.session}`;

function ScoreChart({ points }) {
  const boxRef = useRef(null);
  const [width, setWidth] = useState(0);
  const [active, setActive] = useState(null);

  useEffect(() => {
    const el = boxRef.current;
    const ro = new ResizeObserver(() => setWidth(el.clientWidth));
    ro.observe(el);
    setWidth(el.clientWidth);
    return () => ro.disconnect();
  }, []);

  const n = points.length;
  const x0 = PAD.left + 12;
  const x1 = Math.max(x0 + 1, width - PAD.right);
  const x = (i) => (n === 1 ? (x0 + x1) / 2 : x0 + ((x1 - x0) * i) / (n - 1));
  const y = (v) => PAD.top + (H - PAD.top - PAD.bottom) * (1 - v / 100);
  const last = n - 1;
  const current = active != null && active < n ? active : null;

  function pick(e) {
    const px = e.clientX - e.currentTarget.getBoundingClientRect().left;
    let best = 0;
    for (let i = 1; i < n; i++) if (Math.abs(x(i) - px) < Math.abs(x(best) - px)) best = i;
    setActive(best);
  }

  function onKeyDown(e) {
    const from = current ?? last;
    const to = { ArrowLeft: from - 1, ArrowRight: from + 1, Home: 0, End: last }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    setActive(Math.max(0, Math.min(last, to)));
  }

  // etichete pe axă: doar câte încap, fără să repete aceeași zi
  const labels = [];
  for (let i = 0; i < n; i++) {
    const text = fmtDate(points[i].at, { day: 'numeric', month: 'short' });
    const prev = labels[labels.length - 1];
    if (!prev || (prev.text !== text && x(i) - x(prev.i) >= 76)) labels.push({ i, text });
  }

  const p = current != null ? points[current] : null;

  return (
    <div className="chart" ref={boxRef}>
      {width > 0 && (
        <svg
          width={width}
          height={H}
          role="img"
          tabIndex={0}
          aria-label={`Grafic cu ${plural(n, 'punctaj', 'punctaje')}, în ordinea în care le-ai notat. Ultimul: ${fmt(points[last].score)} din 100. Toate valorile sunt în tabelul de mai jos.`}
          onPointerMove={pick}
          onPointerDown={pick}
          onPointerLeave={() => setActive(null)}
          onFocus={(e) => e.currentTarget.matches(':focus-visible') && setActive((a) => a ?? last)}
          onBlur={() => setActive(null)}
          onKeyDown={onKeyDown}
        >
          {TICKS.map((t) => (
            <g key={t}>
              {t !== NOTA5 && <line className="chart-grid" x1={PAD.left} x2={width - PAD.right} y1={y(t)} y2={y(t)} />}
              <text className="chart-text chart-y" x={PAD.left - 8} y={y(t)} dy="0.35em" textAnchor="end">
                {t}
              </text>
            </g>
          ))}
          <line className="chart-ref" x1={PAD.left} x2={width - PAD.right} y1={y(NOTA5)} y2={y(NOTA5)} />
          <text className="chart-text" x={width - PAD.right + 8} y={y(NOTA5)} dy="0.35em">
            nota 5
          </text>
          {labels.map((l) => (
            <text key={l.i} className="chart-text" x={x(l.i)} y={H - 8} textAnchor="middle">
              {l.text}
            </text>
          ))}
          {p && <line className="chart-cross" x1={x(current)} x2={x(current)} y1={PAD.top} y2={H - PAD.bottom} />}
          {n > 1 && <polyline className="chart-line" points={points.map((q, i) => `${x(i)},${y(q.score)}`).join(' ')} />}
          {points.map((q, i) => (
            <circle key={q.id} className="chart-dot" cx={x(i)} cy={y(q.score)} r={i === current ? 6 : 4.5} />
          ))}
          {current == null && (
            <text className="chart-value" x={x(last)} y={y(points[last].score) - 11} textAnchor="middle">
              {fmt(points[last].score)}
            </text>
          )}
        </svg>
      )}
      {p && (
        <div
          className="chart-tip"
          style={{
            left: Math.max(0, Math.min(width - 210, x(current) - 105)),
            ...(y(p.score) > H / 2 ? { bottom: H - y(p.score) + 14 } : { top: y(p.score) + 14 }),
          }}
        >
          <strong>{fmt(p.score)} din 100</strong>
          <span>{nameOf(p)}</span>
          <span className="muted">{fmtDate(p.at)}</span>
        </div>
      )}
    </div>
  );
}

export default function PunctajePage() {
  const { progress } = useProgress();
  const points = scoreList(progress);
  const n = points.length;

  const header = (
    <header className="page-header">
      <h1>Punctaje</h1>
      <p className="muted">Punctajele pe care ți le-ai notat la subiecte, ca să vezi cum evoluezi.</p>
    </header>
  );

  if (n === 0) {
    return (
      <>
        {header}
        <div className="card empty">
          <p>
            Încă nu ai notat niciun punctaj. După ce rezolvi un subiect, scrie-l la „Punctaj (din 100)” și apare aici.
          </p>
          <a className="btn btn-primary" href={href('subiecte')}>
            Mergi la subiecte
          </a>
        </div>
      </>
    );
  }

  const last = points[n - 1];
  const best = points.reduce((a, b) => (b.score >= a.score ? b : a));
  const mean = points.reduce((s, p) => s + p.score, 0) / n;
  const diff = n > 1 ? Math.round((last.score - points[n - 2].score) * 10) / 10 : null;
  const undated = points.some((p) => !p.at);

  return (
    <>
      {header}
      <ul className="stats">
        <li className="card">
          <span className="stat-label">Ultimul punctaj</span>
          <span className="stat-value">{fmt(last.score)}</span>
          <span className="small muted">
            {diff === null
              ? nameOf(last)
              : diff === 0
                ? 'La fel ca precedentul'
                : `Cu ${fmt(Math.abs(diff))} mai ${diff > 0 ? 'mult' : 'puțin'} decât precedentul`}
          </span>
        </li>
        <li className="card">
          <span className="stat-label">Media</span>
          <span className="stat-value">{fmt(mean)}</span>
          <span className="small muted">din {plural(n, 'subiect', 'subiecte')}</span>
        </li>
        <li className="card">
          <span className="stat-label">Cel mai bun</span>
          <span className="stat-value">{fmt(best.score)}</span>
          <span className="small muted">{nameOf(best)}</span>
        </li>
      </ul>

      <section className="card block-section" aria-labelledby="h-evolutie">
        <h2 id="h-evolutie">Evoluția punctajelor</h2>
        <p className="small muted">
          În ordinea în care le-ai notat. Linia punctată arată 50 de puncte, adică nota 5.
          {n === 1 && ' Mai notează un punctaj ca să vezi evoluția.'}
        </p>
        <ScoreChart points={points} />
      </section>

      <section className="card block-section" aria-labelledby="h-toate">
        <h2 id="h-toate">Toate punctajele</h2>
        <div className="table-wrap" tabIndex={0}>
          <table className="data-table">
            <thead>
              <tr>
                <th scope="col">Subiect</th>
                <th scope="col">Notat la</th>
                <th scope="col" className="num">
                  Punctaj
                </th>
              </tr>
            </thead>
            <tbody>
              {[...points].reverse().map((p) => (
                <tr key={p.id}>
                  <th scope="row">
                    <a href={href('vezi', p.id)}>{nameOf(p)}</a>
                  </th>
                  <td>{fmtDate(p.at)}</td>
                  <td className="num">{fmt(p.score)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="small muted">
          Dacă refaci un subiect și schimbi punctajul, rămâne doar cel nou, cu data la care l-ai schimbat.
          {undated && ' „Fără dată” înseamnă că punctajul a fost notat înainte să existe această pagină.'}
        </p>
      </section>
    </>
  );
}
