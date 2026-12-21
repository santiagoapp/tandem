'use client';
// A new page opens at the top. Back and Forward return to where the reader was, which the browser handles itself.
import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';

export default function ScrollManager() {
  const pathname = usePathname(), viaHistory = useRef(false), first = useRef(true);
  useEffect(() => { const f = () => { viaHistory.current = true; }; window.addEventListener('popstate', f); return () => window.removeEventListener('popstate', f); }, []);
  useEffect(() => {
    if (first.current) { first.current = false; return; }                 // the first load keeps whatever the browser restored
    if (viaHistory.current) { viaHistory.current = false; return; }       // Back or Forward
    if (location.hash) { const t = document.getElementById(decodeURIComponent(location.hash.slice(1))); if (t) { t.scrollIntoView({ behavior: 'instant' as ScrollBehavior }); return; } }
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
  }, [pathname]);
  return null;
}
