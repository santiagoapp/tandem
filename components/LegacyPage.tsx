'use client';
// Shows a page that was rendered from the legacy code, and starts its interactive diagrams.
import { useEffect, useRef } from 'react';
import method from '@/legacy/method.js';
import agents from '@/legacy/agents.js';
import estimate from '@/legacy/estimate.js';
import fieldtests from '@/legacy/fieldtests.js';
import live from '@/legacy/live.js';
import { setToc, type TocItem } from './toc';

const MODULES = { method, agents, estimate, fieldtests, live } as const;
type Catalogs = Partial<Record<keyof typeof MODULES, Record<string, string>>>;
const KEY = 'engineer-route.v1';   // the same saved progress as the current site

export default function LegacyPage({ html, catalogs, toc = [], rulesKept }: { html: string; catalogs: Catalogs; toc?: TocItem[]; rulesKept?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = ref.current; if (!root) return;
    const w = window as unknown as Record<string, any>; w.PATH_DEMOS = {};
    (Object.keys(MODULES) as (keyof typeof MODULES)[]).forEach(f => { const cat = catalogs[f]; if (cat) MODULES[f](w, (k: number) => cat[String(k)]); });
    let state: { done: Record<string, boolean>; skill: Record<string, number>; quiz: Record<string, number> } = { done: {}, skill: {}, quiz: {} };
    try { const s = JSON.parse(localStorage.getItem(KEY) || 'null'); if (s) state = { done: s.done || {}, skill: s.skill || {}, quiz: s.quiz || {} }; } catch { /* storage unavailable */ }
    const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ ...JSON.parse(localStorage.getItem(KEY) || '{}'), ...state })); } catch { /* ignore */ } };
    const cleanups: (() => void)[] = [];
    root.querySelectorAll<HTMLElement>('[data-demo]').forEach(el => {
      const fn = w.PATH_DEMOS[el.dataset.demo || '']; if (!fn) { el.remove(); return; }
      try { const c = fn(el, { state, save, stages: [], progress: () => [0, 1], axes: [] }); if (typeof c === 'function') cleanups.push(c); } catch { el.remove(); }
    });
    // the self-check of the rules keeps its ticks
    const boxes = [...root.querySelectorAll<HTMLInputElement>('input[data-ck]')];
    const score = () => { const b = root.querySelector('#std-score b'); if (b && rulesKept) b.textContent = rulesKept.replace('{n}', String(boxes.filter(x => x.checked).length)).replace('{m}', String(boxes.length)); };
    boxes.forEach(b => { b.checked = !!state.done[b.dataset.ck || '']; }); score();
    const onChange = (e: Event) => { const t = e.target as HTMLInputElement; if (!t.dataset || !t.dataset.ck) return; state.done[t.dataset.ck] = t.checked; save(); score(); };
    root.addEventListener('change', onChange);
    setToc(toc);
    if (location.hash) { const t = document.getElementById(decodeURIComponent(location.hash.slice(1))); if (t) t.scrollIntoView(); }
    return () => { cleanups.forEach(f => { try { f(); } catch { /* ignore */ } }); root.removeEventListener('change', onChange); setToc([]); };
  }, [html, catalogs, toc, rulesKept]);
  return <div ref={ref} dangerouslySetInnerHTML={{ __html: html }} />;
}
