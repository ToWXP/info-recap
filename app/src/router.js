// Router minim pe hash: #/subiecte, #/vezi/<id>, #/recapitulare/<id>, #/frecventa, #/greseli, #/punctaje
import { useEffect, useState } from 'react';

function parse() {
  const hash = window.location.hash.replace(/^#\/?/, '');
  const [page = 'subiecte', ...rest] = hash.split('/').map((s) => decodeURIComponent(s));
  return { page: page || 'subiecte', param: rest.join('/') || null };
}

export function useRoute() {
  const [route, setRoute] = useState(parse);
  useEffect(() => {
    const onChange = () => setRoute(parse());
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);
  return route;
}

export function href(page, param) {
  return param ? `#/${page}/${encodeURIComponent(param)}` : `#/${page}`;
}
