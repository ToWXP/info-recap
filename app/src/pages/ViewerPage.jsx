import { useState } from 'react';
import { sessionById, getDoc, docUrl } from '../content.js';
import { useProgress } from '../progress.jsx';
import { href } from '../router.js';

export default function ViewerPage({ sessionId }) {
  const { progress, toggle } = useProgress();
  const [tab, setTab] = useState('subiect');
  const session = sessionById.get(sessionId);

  if (!session) {
    return (
      <div className="card empty">
        <p>Subiectul nu a fost găsit.</p>
        <a href={href('subiecte')}>Înapoi la subiecte</a>
      </div>
    );
  }

  const subiect = getDoc(session, 'subiect');
  const barem = getDoc(session, 'barem');
  const done = !!progress.done[session.id];

  return (
    <div className="viewer">
      <div className="viewer-bar">
        <a href={href('subiecte')} className="back-link">
          ← Înapoi
        </a>
        <div className="viewer-title">
          <strong>
            {session.year} · {session.session}
          </strong>
          <span className="muted small"> {session.details}</span>
        </div>
        <button
          type="button"
          className={done ? 'btn btn-done' : 'btn btn-primary'}
          aria-pressed={done}
          onClick={() => toggle('done', session.id)}
        >
          {done ? '✓ Rezolvat (apasă pentru a anula)' : 'Marchează ca rezolvat'}
        </button>
      </div>

      <div className="viewer-tabs" role="tablist" aria-label="Document">
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'subiect'}
          className="chip"
          onClick={() => setTab('subiect')}
        >
          Subiect
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'barem'}
          className="chip"
          onClick={() => setTab('barem')}
        >
          Barem
        </button>
      </div>

      <div className="viewer-panes">
        {[
          { key: 'subiect', label: 'Subiect', doc: subiect },
          { key: 'barem', label: 'Barem', doc: barem },
        ].map(({ key, label, doc }) => (
          <section key={key} className={`pane ${tab === key ? 'pane-active' : ''}`} aria-label={label}>
            <div className="pane-head">
              <span>{label}</span>
              {doc && (
                <a href={docUrl(doc.path)} target="_blank" rel="noopener noreferrer" className="small">
                  Deschide în filă nouă
                </a>
              )}
            </div>
            {doc ? (
              <iframe title={`${label} – ${session.year} ${session.session}`} src={docUrl(doc.path)} />
            ) : (
              <p className="empty">Nu există {label.toLowerCase()} pentru această sesiune.</p>
            )}
          </section>
        ))}
      </div>
      <p className="small muted viewer-note">
        Dacă PDF-ul nu se afișează (de exemplu pe telefon), folosește „Deschide în filă nouă”.
      </p>
    </div>
  );
}
