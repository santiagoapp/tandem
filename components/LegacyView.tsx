'use client';
// Shows a pre-rendered page, then starts the legacy runtime on the reader's device: diagrams, ticks, quizzes, search.
import { useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { install, transform, hrefFor, type App, type Catalogs } from '@/lib/runtime';
import { BASE } from '@/i18n/routing';
import { setToc } from './toc';

const NAVBOX = '.pager, .locbar, a.next, .three, ol.path, .routemap, table.spine, .passes, .crumbs, .tutor, #peek';
let booted: Promise<App> | null = null, bootedLocale = '';
let rerender: (() => void) | null = null;

function boot(locale: string): Promise<App> {
  if (booted && bootedLocale === locale) return booted;
  bootedLocale = locale;
  booted = fetch(`${BASE}/catalogs/${locale}.json`).then(r => r.json()).then((catalogs: Catalogs) => {
    const w = window as unknown as Record<string, any>;
    w.__HOSTED = () => { if (rerender) rerender(); };
    const app = install(w, catalogs); app.load(); return app;
  });
  return booted;
}

export default function LegacyView({ html, locale, id, lesson }: { html: string; locale: string; id: string; lesson?: string }) {
  const ref = useRef<HTMLDivElement>(null), router = useRouter();
  useEffect(() => {
    let alive = true; const root = ref.current; if (!root) return;
    const go = (href: string) => { const u = new URL(href, location.href); router.push(u.pathname.slice(BASE.length) + u.hash); };
    // Links the diagrams create on the fly still use the old "#chapter/lesson" form, and plain links should not reload the page.
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey) return;
      const a = (e.target as Element).closest?.('a'); if (!a) return; const h = a.getAttribute('href') || '';
      if (h.startsWith(BASE + '/' + locale + '/')) { e.preventDefault();
        // a cross-reference in the text shows where it goes first; menus and Next go straight there
        const ref = a.dataset.ref || '', [pg, sub] = ref.split('/'), same = (pg || 'map') === id && (sub || '') === (lesson || '');
        if (appRef && ref && a.closest('#view') && !a.closest(NAVBOX) && !same && !(pg === id && !lesson && !appRef.stages.some(s => s.id === id))) { const app = appRef; setTimeout(() => { if (!app.peek(ref)) go(h); }, 0); return; }   // after the legacy handler, which closes any open preview
        go(h); return; }
      if (h.startsWith('#') && h.length > 1 && appRef && !a.closest('#view') ) { const t = hrefFor(h.slice(1), locale, appRef.stages); if (t && (h.includes('/') || !document.getElementById(h.slice(1)))) { e.preventDefault(); go(t); } }
    };
    let appRef: App | null = null;
    document.addEventListener('click', onClick);
    boot(locale).then(app => { if (!alive) return; appRef = app;
      const draw = () => { const y = window.scrollY; root.style.minHeight = root.offsetHeight + 'px';   // redrawing must not move the reader
        root.innerHTML = transform(app.render(id, lesson), locale, app.stages); app.mount(root); root.style.minHeight = ''; if (y) window.scrollTo({ top: y, behavior: 'instant' });
        setToc(lesson || app.stages.some(s => s.id === id) ? [] : [...root.querySelectorAll('section.block[id]')].map(s => { const h = s.querySelector('h2'); return { id: s.id, label: h ? [...h.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent).join(' ').trim() : '' }; }).filter(x => x.label)); };
      rerender = draw; draw();
      if (location.hash) { const t = document.getElementById(decodeURIComponent(location.hash.slice(1))); if (t) t.scrollIntoView(); }
    });
    return () => { alive = false; document.removeEventListener('click', onClick); setToc([]); };
  }, [html, locale, id, lesson, router]);
  return <div ref={ref} dangerouslySetInnerHTML={{ __html: html }} />;
}
