import { useEffect, useRef, useState } from 'react';
import { useRoute, href } from './router.js';
import { useProgress, normalize } from './progress.jsx';
import SubiectePage from './pages/SubiectePage.jsx';
import ViewerPage from './pages/ViewerPage.jsx';
import RecapPage from './pages/RecapPage.jsx';
import FrecventaPage from './pages/FrecventaPage.jsx';
import GreseliPage from './pages/GreseliPage.jsx';
import PunctajePage from './pages/PunctajePage.jsx';

const NAV = [
  { page: 'subiecte', label: 'Subiecte' },
  { page: 'recapitulare', label: 'Recapitulare' },
  { page: 'frecventa', label: 'Ce apare des' },
  { page: 'greseli', label: 'Greșelile mele' },
  { page: 'punctaje', label: 'Punctaje' },
];

const TITLES = {
  subiecte: 'Subiecte',
  vezi: 'Subiect și barem',
  recapitulare: 'Recapitulare',
  frecventa: 'Ce apare des',
  greseli: 'Greșelile mele',
  punctaje: 'Punctaje',
};

function ProgressTools() {
  const { progress, replaceAll } = useProgress();
  const fileRef = useRef(null);
  const [message, setMessage] = useState('');

  function exportProgress() {
    const blob = new Blob([JSON.stringify(progress, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const date = new Date().toISOString().slice(0, 10);
    a.href = url;
    a.download = `progres-bac-info-${date}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setMessage('Fișierul a fost descărcat.');
  }

  function importProgress(e) {
    const file = e.target.files && e.target.files[0];
    e.target.value = '';
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(String(reader.result));
        if (!data || typeof data !== 'object' || Array.isArray(data)) throw new Error('format');
        replaceAll(normalize(data));
        setMessage('Progresul a fost importat.');
      } catch {
        setMessage('Fișierul nu este un progres valid.');
      }
    };
    reader.onerror = () => setMessage('Fișierul nu a putut fi citit.');
    reader.readAsText(file);
  }

  function clearProgress() {
    if (window.confirm('Sigur vrei să ștergi tot progresul? Acțiunea nu poate fi anulată.')) {
      replaceAll({});
      setMessage('Progresul a fost șters.');
    }
  }

  return (
    <div className="progress-tools">
      <p className="progress-tools-title">Progresul tău</p>
      <p className="muted small">Se salvează automat în acest browser.</p>
      <button type="button" className="btn btn-block" onClick={exportProgress}>
        Exportă progresul
      </button>
      <button type="button" className="btn btn-block" onClick={() => fileRef.current?.click()}>
        Importă progresul
      </button>
      <input
        ref={fileRef}
        type="file"
        accept="application/json,.json"
        className="visually-hidden"
        tabIndex={-1}
        aria-hidden="true"
        onChange={importProgress}
      />
      <button type="button" className="link-btn danger small" onClick={clearProgress}>
        Șterge progresul
      </button>
      {message && (
        <p className="small" role="status">
          {message}
        </p>
      )}
    </div>
  );
}

export default function App() {
  const route = useRoute();
  // filtrele paginii Subiecte rămân la fel când te întorci din vizualizator
  const [filters, setFilters] = useState({ year: 'all', status: 'all' });
  const [lastOpened, setLastOpened] = useState(null);

  const page = TITLES[route.page] ? route.page : 'subiecte';
  // „Înapoi” din vizualizator duce la pagina de unde ai venit
  const cameFrom = useRef({ page: 'subiecte', param: null });
  useEffect(() => {
    if (page !== 'vezi') cameFrom.current = { page, param: route.param };
  }, [page, route.param]);
  const activeNav = page === 'vezi' ? 'subiecte' : page;

  useEffect(() => {
    document.title = `${TITLES[page]} – BAC Informatică`;
  }, [page]);

  // La schimbarea paginii: sus. Excepție: întoarcerea la Subiecte după vizualizator
  // (pagina Subiecte derulează singură la rândul deschis).
  useEffect(() => {
    if (page !== 'subiecte' || !lastOpened) window.scrollTo(0, 0);
  }, [page, route.param]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className={`layout ${page === 'vezi' ? 'layout-viewer' : ''}`}>
      <aside className="sidebar">
        <div className="sidebar-top">
          <div className="brand">
            <span className="brand-title">BAC Informatică</span>
            <span className="brand-sub">Mate-Info · C/C++</span>
          </div>
          <nav aria-label="Meniu principal">
            <ul className="nav">
              {NAV.map((n) => (
                <li key={n.page}>
                  <a
                    href={href(n.page)}
                    className={activeNav === n.page ? 'nav-link active' : 'nav-link'}
                    aria-current={activeNav === n.page ? 'page' : undefined}
                  >
                    {n.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
        <ProgressTools />
      </aside>
      <main className="main">
        {page === 'subiecte' && (
          <SubiectePage
            filters={filters}
            setFilters={setFilters}
            lastOpened={lastOpened}
            onOpen={setLastOpened}
          />
        )}
        {page === 'vezi' && <ViewerPage sessionId={route.param} backHref={href(cameFrom.current.page, cameFrom.current.param)} />}
        {page === 'recapitulare' && <RecapPage chapterId={route.param} />}
        {page === 'frecventa' && <FrecventaPage />}
        {page === 'greseli' && <GreseliPage />}
        {page === 'punctaje' && <PunctajePage />}
      </main>
    </div>
  );
}
