import { useEffect, useState } from 'react';

// Hook media query sinkron dengan window.matchMedia (dipakai untuk memilih layout mobile/desktop).
export function useMediaQuery(query) {
  const [matches, setMatches] = useState(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
    return window.matchMedia(query).matches;
  });

  useEffect(() => {
    const mql = window.matchMedia(query);
    const onChange = (e) => setMatches(e.matches);
    setMatches(mql.matches);
    if (mql.addEventListener) mql.addEventListener('change', onChange);
    else mql.addListener(onChange);
    return () => {
      if (mql.removeEventListener) mql.removeEventListener('change', onChange);
      else mql.removeListener(onChange);
    };
  }, [query]);

  return matches;
}

// Layout desktop mulai breakpoint lg Tailwind (1024px); di bawahnya memakai layout mobile.
export function useIsDesktop() {
  return useMediaQuery('(min-width: 1024px)');
}
