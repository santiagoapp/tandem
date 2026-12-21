'use client';
// Shows a pre-rendered page of the standard, then starts its diagrams on the reader's device.
import { useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { install, hrefFor, type Catalogs, type Index, type State } from '@/lib/runtime';
import { harden } from '@/lib/harden.js';
import { BASE } from '@/i18n/routing';
import { setToc } from './toc';

const KEY = 'engineer-route.v1';   // saved progress, shared with the curriculum's site
type Booted = { w: Record<string, any>; idx: Index; state: State; save(): void };
let booted: Promise<Booted> | null = null, bootedLocale = '';

function boot(locale: string): Promise<Booted> {
  if (booted && bootedLocale === locale) return booted;
  bootedLocale = locale;
  booted = Promise.all([fetch(`${BASE}/catalogs/${locale}.json`).then(r => r.json()), import(`@/lib/curriculum/${locale}.json`)]).then(([catalogs, idx]) => {
    const w = install(window as unknown as Record<string, any>, catalogs as Catalogs);
    let state: State = { done: {}, skill: {}, quiz: {} };
    try { const s = JSON.parse(localStorage.getItem(KEY) || 'null'); if (s) state = { done: s.done || {}, skill: s.skill || {}, quiz: s.quiz || {} }; } catch { /* storage unavailable */ }
    const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ ...JSON.parse(localStorage.getItem(KEY) || '{}'), ...state })); } catch { /* ignore */ } };
    return { w, idx: (idx.default || idx) as Index, state, save };
  });
  return booted;
}

export default function LegacyView({ html, locale, rulesKept }: { html: string; locale: string; rulesKept?: string }) {
  const ref = useRef<HTMLDivElement>(null), router = useRouter();
  useEffect(() => {
    let alive = true; const root = ref.current; if (!root) return;
    let rt: Booted | null = null; const cleanups: (() => void)[] = [];
    // Links inside this site should not reload the page; links the diagrams create still use the old "#chapter/lesson" form.
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey) return;
      const a = (e.target as Element).closest?.('a'); if (!a) return; const h = a.getAttribute('href') || '';
      if (h.startsWith(BASE + '/' + locale + '/')) { e.preventDefault(); const u = new URL(h, location.href); router.push(u.pathname.slice(BASE.length) + u.hash); return; }
      if (h.startsWith('#') && h.includes('/') && rt) { const t = hrefFor(h.slice(1), locale, rt.idx); if (t) { e.preventDefault(); location.assign(t); } }
    };
    const score = () => { const boxes = [...root.querySelectorAll<HTMLInputElement>('input[data-ck]')], b = root.querySelector('#std-score b'); if (b && rulesKept) b.textContent = rulesKept.replace('{n}', String(boxes.filter(x => x.checked).length)).replace('{m}', String(boxes.length)); };
    const onChange = (e: Event) => { const t = e.target as HTMLInputElement; if (!rt || !t.dataset || !t.dataset.ck) return; rt.state.done[t.dataset.ck] = t.checked; rt.save(); score(); };
    document.addEventListener('click', onClick); root.addEventListener('change', onChange);
    boot(locale).then(r => { if (!alive) return; rt = r;
      root.querySelectorAll<HTMLElement>('[data-demo]').forEach(el => {
        const fn = r.w.PATH_DEMOS[el.dataset.demo || '']; if (!fn) { el.remove(); return; }
        try { const c = fn(el, { state: r.state, save: r.save, stages: r.idx.chapters, progress: () => [0, 1], axes: [] }); if (typeof c === 'function') cleanups.push(c); } catch { el.remove(); }
      });
      harden(root);
      root.querySelectorAll<HTMLInputElement>('input[data-ck]').forEach(b => { b.checked = !!r.state.done[b.dataset.ck || '']; }); score();
      setToc([...root.querySelectorAll('section.block[id]')].map(s => { const h = s.querySelector('h2'); return { id: s.id, label: h ? [...h.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent).join(' ').trim() : '' }; }).filter(x => x.label));
      if (location.hash) { const t = document.getElementById(decodeURIComponent(location.hash.slice(1))); if (t) t.scrollIntoView(); }
    });
    return () => { alive = false; cleanups.forEach(f => { try { f(); } catch { /* ignore */ } }); document.removeEventListener('click', onClick); root.removeEventListener('change', onChange); setToc([]); };
  }, [html, locale, rulesKept, router]);
  return <div ref={ref} style={{ display: "contents" }} dangerouslySetInnerHTML={{ __html: html }} />;
}
