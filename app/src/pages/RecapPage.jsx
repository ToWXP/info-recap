import { useState } from 'react';
import {
  chapters,
  chapterById,
  recaps,
  itemsByChapter,
  sessionById,
  subjectUrl,
  baremUrl,
  itemLabel,
  itemSource,
  timesLabel,
  RECENT_FROM,
  OVERVIEW_CHAPTERS,
} from '../content.js';
import { useProgress } from '../progress.jsx';
import { href } from '../router.js';
import Text from '../Text.jsx';

const arr = (v) => (Array.isArray(v) ? v : []);

function scrollToId(e, id) {
  e.preventDefault();
  const el = document.getElementById(id);
  if (el) {
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    el.focus({ preventScroll: true });
  }
}

// Text cu paragrafe (linie goală) și rânduri noi păstrate.
function Paragraphs({ text, className }) {
  return String(text || '')
    .split(/\n\s*\n/)
    .map((p, i) => (
      <p key={i} className={className}>
        <Text>{p}</Text>
      </p>
    ));
}

function ExampleBlock({ block }) {
  const s = sessionById.get(block.sessionId);
  const ref = {
    sessionId: block.sessionId,
    variant2009: block.variant2009,
    subiect: block.subiect,
    item: block.item,
    year: s ? s.year : '',
  };
  const subj = subjectUrl(block.sessionId, block.variant2009);
  const barem = baremUrl(block.sessionId);
  const label = [s ? itemSource(ref) : block.sessionId, itemLabel(ref)].filter(Boolean).join(' · ');

  return (
    <div className="example">
      <div className="example-head">
        <span>Exemplu din subiect: {label}</span>
        <span className="example-links">
          {subj && (
            <a href={subj} target="_blank" rel="noopener noreferrer">
              Deschide subiectul
            </a>
          )}
          {barem && (
            <a href={barem} target="_blank" rel="noopener noreferrer">
              Barem
            </a>
          )}
        </span>
      </div>
      <h4>Cerința</h4>
      <Paragraphs text={block.statement} className="pre-line" />
      <h4>Rezolvare</h4>
      <Paragraphs text={block.solution} className="pre-line" />
    </div>
  );
}

function Block({ block }) {
  if (!block || typeof block !== 'object') return null;
  switch (block.type) {
    case 'p':
      return (
        <p className="pre-line">
          <Text>{block.text}</Text>
        </p>
      );
    case 'list':
      return (
        <ul className="content-list">
          {arr(block.items).map((it, i) => (
            <li key={i}>
              <Text>{it}</Text>
            </li>
          ))}
        </ul>
      );
    case 'code':
      return (
        <pre className="code" tabIndex={0} aria-label="Cod">
          <code>{block.code}</code>
        </pre>
      );
    case 'table':
      return (
        <div className="table-wrap" tabIndex={0}>
          <table>
            {arr(block.headers).length > 0 && (
              <thead>
                <tr>
                  {arr(block.headers).map((h, i) => (
                    <th key={i} scope="col">
                      <Text>{h}</Text>
                    </th>
                  ))}
                </tr>
              </thead>
            )}
            <tbody>
              {arr(block.rows).map((row, i) => (
                <tr key={i}>
                  {arr(row).map((cell, j) => (
                    <td key={j}>
                      <Text>{cell}</Text>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    case 'note':
      return (
        <div className="note pre-line">
          <Text>{block.text}</Text>
        </div>
      );
    case 'example':
      return <ExampleBlock block={block} />;
    default:
      return null;
  }
}

function Occurrences({ chapterId }) {
  const [recentOnly, setRecentOnly] = useState(true);
  const [showAll, setShowAll] = useState(false);
  const all = itemsByChapter.get(chapterId) || [];
  const list = recentOnly ? all.filter((it) => it.year >= RECENT_FROM) : all;
  const LIMIT = 40;
  const shown = showAll ? list : list.slice(0, LIMIT);

  return (
    <section className="recap-section" aria-labelledby="sec-aparitii">
      <h2 id="sec-aparitii" tabIndex={-1}>
        A apărut în subiecte: {timesLabel(list.length)}
      </h2>
      <div className="chip-row" role="group" aria-label="Perioadă">
        <button type="button" className="chip" aria-pressed={recentOnly} onClick={() => setRecentOnly(true)}>
          Doar {RECENT_FROM}–2026
        </button>
        <button type="button" className="chip" aria-pressed={!recentOnly} onClick={() => setRecentOnly(false)}>
          Toți anii
        </button>
      </div>
      {recentOnly && (
        <p className="small muted">
          Din {RECENT_FROM} examenul are forma de acum. Alege „Toți anii” pentru a vedea și subiectele vechi.
        </p>
      )}
      {list.length === 0 ? (
        <p className="muted">Nu există itemi marcați cu acest capitol pentru perioada aleasă.</p>
      ) : (
        <ul className="occ-list">
          {shown.map((it, i) => {
            const url = subjectUrl(it.sessionId, it.variant2009);
            return (
              <li key={i}>
                <span className="occ-source">
                  {url ? (
                    <a href={url} target="_blank" rel="noopener noreferrer">
                      {itemSource(it)} · {itemLabel(it)}
                    </a>
                  ) : (
                    `${itemSource(it)} · ${itemLabel(it)}`
                  )}
                </span>
                <span className="occ-topic">
                  <Text>{it.topic}</Text>
                </span>
              </li>
            );
          })}
        </ul>
      )}
      {list.length > LIMIT && (
        <button type="button" className="btn" onClick={() => setShowAll((s) => !s)}>
          {showAll ? 'Arată mai puțini' : `Arată toți (${list.length})`}
        </button>
      )}
    </section>
  );
}

function Checklist({ chapterId, items }) {
  const { progress, toggle } = useProgress();
  const done = items.filter((_, i) => progress.checklist[`${chapterId}:${i}`]).length;
  return (
    <>
      <p className="small muted">
        Bifate: {done} din {items.length}
      </p>
      <ul className="checklist">
        {items.map((text, i) => {
          const key = `${chapterId}:${i}`;
          const id = `chk-${key}`;
          return (
            <li key={key}>
              <input
                id={id}
                type="checkbox"
                checked={!!progress.checklist[key]}
                onChange={() => toggle('checklist', key)}
              />
              <label htmlFor={id}>
                <Text>{text}</Text>
              </label>
            </li>
          );
        })}
      </ul>
    </>
  );
}

function ChapterContent({ chapter }) {
  const { progress, toggle } = useProgress();
  const recap = recaps[chapter.id];
  const done = !!progress.chapters[chapter.id];
  const sections = arr(recap?.sections);
  const checklist = arr(recap?.checklist);
  const mistakes = arr(recap?.mistakes);
  const tips = arr(recap?.examTips);

  const toc = [
    ...sections.map((s, i) => ({ id: `sec-${i}`, title: s.title })),
    checklist.length > 0 && { id: 'sec-verifica', title: 'Verifică-te' },
    mistakes.length > 0 && { id: 'sec-greseli', title: 'Greșeli frecvente' },
    tips.length > 0 && { id: 'sec-sfaturi', title: 'Sfaturi pentru examen' },
    !OVERVIEW_CHAPTERS.has(chapter.id) && { id: 'sec-aparitii', title: 'A apărut în subiecte' },
  ].filter(Boolean);

  return (
    <article className="card chapter" key={chapter.id}>
      <header className="chapter-head">
        <h1>{chapter.title}</h1>
        <p className="muted">{chapter.description}</p>
        <label className="check-big inline">
          <input type="checkbox" checked={done} onChange={() => toggle('chapters', chapter.id)} />
          <span>Recapitulat</span>
        </label>
      </header>

      {recap && (
        <nav className="toc" aria-label="Cuprins">
          <p className="toc-title">Cuprins</p>
          <ol>
            {toc.map((t) => (
              <li key={t.id}>
                <a href={href('recapitulare', chapter.id)} onClick={(e) => scrollToId(e, t.id)}>
                  {t.title}
                </a>
              </li>
            ))}
          </ol>
        </nav>
      )}

      {!recap && <p className="note">Rezumatul acestui capitol nu este gata încă.</p>}

      {recap && (
        <>
          {recap.summary && (
            <p className="lead pre-line">
              <Text>{recap.summary}</Text>
            </p>
          )}
          {recap.whereInExam && (
            <div className="where">
              <strong>Unde apare la examen</strong>
              <p className="pre-line">
                <Text>{recap.whereInExam}</Text>
              </p>
            </div>
          )}

          {sections.map((s, i) => (
            <section key={i} className="recap-section" aria-labelledby={`sec-${i}`}>
              <h2 id={`sec-${i}`} tabIndex={-1}>
                {s.title}
              </h2>
              {arr(s.blocks).map((b, j) => (
                <Block key={j} block={b} />
              ))}
            </section>
          ))}

          {checklist.length > 0 && (
            <section className="recap-section" aria-labelledby="sec-verifica">
              <h2 id="sec-verifica" tabIndex={-1}>
                Verifică-te
              </h2>
              <Checklist chapterId={chapter.id} items={checklist} />
            </section>
          )}

          {mistakes.length > 0 && (
            <section className="recap-section" aria-labelledby="sec-greseli">
              <h2 id="sec-greseli" tabIndex={-1}>
                Greșeli frecvente
              </h2>
              <ul className="content-list">
                {mistakes.map((m, i) => (
                  <li key={i}>
                    <Text>{m}</Text>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {tips.length > 0 && (
            <section className="recap-section" aria-labelledby="sec-sfaturi">
              <h2 id="sec-sfaturi" tabIndex={-1}>
                Sfaturi pentru examen
              </h2>
              <ul className="content-list">
                {tips.map((m, i) => (
                  <li key={i}>
                    <Text>{m}</Text>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </>
      )}

      {!OVERVIEW_CHAPTERS.has(chapter.id) && <Occurrences key={chapter.id} chapterId={chapter.id} />}
    </article>
  );
}

export default function RecapPage({ chapterId }) {
  const { progress, toggle } = useProgress();
  const chapter = chapterById.get(chapterId) || chapters[0];
  if (!chapter) return <p className="card empty">Nu există capitole.</p>;
  const doneCount = chapters.filter((c) => progress.chapters[c.id]).length;

  return (
    <>
      <header className="page-header">
        <h1 className="visually-hidden">Recapitulare</h1>
        <p className="muted">
          Recapitulat: <strong>{doneCount}</strong> din <strong>{chapters.length}</strong> capitole
        </p>
      </header>
      <div className="recap-layout">
        <nav className="card chapter-nav" aria-label="Capitole">
          <ul>
            {chapters.map((c, i) => {
              const active = c.id === chapter.id;
              return (
                <li key={c.id} className={active ? 'active' : ''}>
                  <input
                    type="checkbox"
                    checked={!!progress.chapters[c.id]}
                    onChange={() => toggle('chapters', c.id)}
                    aria-label={`Recapitulat: ${c.title}`}
                  />
                  <a href={href('recapitulare', c.id)} aria-current={active ? 'page' : undefined}>
                    {i + 1}. {c.title}
                    {!recaps[c.id] && <span className="tag">în pregătire</span>}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="chapter-select">
          <label htmlFor="chapter-select">Capitol</label>
          <select
            id="chapter-select"
            value={chapter.id}
            onChange={(e) => {
              window.location.hash = href('recapitulare', e.target.value);
            }}
          >
            {chapters.map((c, i) => (
              <option key={c.id} value={c.id}>
                {i + 1}. {c.title}
                {progress.chapters[c.id] ? ' ✓' : ''}
              </option>
            ))}
          </select>
        </div>

        <ChapterContent key={chapter.id} chapter={chapter} />
      </div>
    </>
  );
}
