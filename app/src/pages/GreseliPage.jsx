import { useState } from 'react';
import { items, itemKey, itemLabel, itemSource, subjectUrl, chapters, plural } from '../content.js';
import { useProgress } from '../progress.jsx';
import { href } from '../router.js';
import Text from '../Text.jsx';
import { ChapterLinks } from './SubiectePage.jsx';

export default function GreseliPage() {
  const { progress, setMistake } = useProgress();
  const [show, setShow] = useState('todo');
  const [chapter, setChapter] = useState('all');
  const [message, setMessage] = useState('');

  const all = items
    .map((it) => ({ it, key: itemKey(it), m: progress.mistakes[itemKey(it)] }))
    .filter((r) => r.m)
    .sort((a, b) => (Date.parse(b.m.at) || 0) - (Date.parse(a.m.at) || 0));
  const todo = all.filter((r) => !r.m.fixed);
  const fixed = all.filter((r) => r.m.fixed);
  const list = show === 'todo' ? todo : fixed;

  const byChapter = chapters
    .map((c) => ({ ...c, count: list.filter((r) => r.it.chapters.includes(c.id)).length }))
    .filter((c) => c.count > 0)
    .sort((a, b) => b.count - a.count);
  const picked = byChapter.some((c) => c.id === chapter) ? chapter : 'all';
  const visible = picked === 'all' ? list : list.filter((r) => r.it.chapters.includes(picked));

  function change(r, value, text) {
    setMistake(r.key, value);
    setMessage(`${itemSource(r.it)}, ${itemLabel(r.it)}: ${text}`);
  }

  return (
    <>
      <header className="page-header">
        <h1>Greșelile mele</h1>
        <p className="muted">Itemii pe care i-ai greșit, strânși într-un loc, ca să-i refaci mai târziu.</p>
      </header>

      {all.length === 0 ? (
        <div className="card empty">
          <p>Încă nu ai marcat nicio greșeală. Poți face asta în două locuri:</p>
          <ul>
            <li>
              când ai deschis subiectul și baremul, apasă <strong>Notează punctajul și greșelile</strong>;
            </li>
            <li>
              la <strong>Subiecte</strong>, deschide <strong>Ce conține</strong> și apasă <strong>Am greșit</strong> în
              dreptul itemului. Pentru 2009, apasă întâi <strong>Arată cele 100 de variante</strong> și alege varianta.
            </li>
          </ul>
          <a className="btn btn-primary" href={href('subiecte')}>
            Mergi la subiecte
          </a>
        </div>
      ) : (
        <>
          <div className="chip-row" role="group" aria-label="Stare">
            <button type="button" className="chip" aria-pressed={show === 'todo'} onClick={() => setShow('todo')}>
              De refăcut ({todo.length})
            </button>
            <button type="button" className="chip" aria-pressed={show === 'fixed'} onClick={() => setShow('fixed')}>
              Refăcute ({fixed.length})
            </button>
          </div>
          {byChapter.length > 1 && (
            <div className="chip-row" role="group" aria-label="Capitol">
              <button type="button" className="chip" aria-pressed={picked === 'all'} onClick={() => setChapter('all')}>
                Toate capitolele
              </button>
              {byChapter.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  className="chip"
                  aria-pressed={picked === c.id}
                  onClick={() => setChapter(c.id)}
                >
                  {c.title} ({c.count})
                </button>
              ))}
            </div>
          )}
          <p className="small muted mistake-status" role="status">
            {message}
          </p>

          {visible.length === 0 ? (
            <p className="card empty">
              {show === 'todo'
                ? `Nu mai ai nimic de refăcut. Ai refăcut ${plural(fixed.length, 'item', 'itemi')}.`
                : 'Încă nu ai refăcut niciun item. Când îl rezolvi corect, apasă „L-am refăcut corect”.'}
            </p>
          ) : (
            <ul className="rows">
              {visible.map((r) => (
                <li key={r.key} className={`card row ${r.m.fixed ? 'row-done' : ''}`}>
                  <h2 className="row-title">
                    {itemSource(r.it)} · {itemLabel(r.it)}
                  </h2>
                  <p className="mistake-topic">
                    <Text>{r.it.topic}</Text>
                  </p>
                  {r.it.chapters.length > 0 && (
                    <p className="small mistake-topic">
                      Recapitulează: <ChapterLinks ids={r.it.chapters} />
                    </p>
                  )}
                  <div className="row-extra">
                    {r.it.variant2009 ? (
                      <a
                        className="btn"
                        href={subjectUrl(r.it.sessionId, r.it.variant2009)}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Deschide subiectul
                      </a>
                    ) : (
                      <a className="btn" href={href('vezi', r.it.sessionId)}>
                        Deschide subiect + barem
                      </a>
                    )}
                    {r.m.fixed ? (
                      <button type="button" className="btn" onClick={() => change(r, 'todo', 'mutat la „De refăcut”.')}>
                        Am greșit din nou
                      </button>
                    ) : (
                      <button
                        type="button"
                        className="btn btn-done"
                        onClick={() => change(r, 'fixed', 'mutat la „Refăcute”.')}
                      >
                        L-am refăcut corect
                      </button>
                    )}
                    <button
                      type="button"
                      className="link-btn danger"
                      onClick={() => change(r, null, 'scos din listă.')}
                    >
                      Scoate din listă
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </>
  );
}
