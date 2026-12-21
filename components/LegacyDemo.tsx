'use client';
// One of the original interactive diagrams, placed inside a structured page.
import { useEffect, useRef } from 'react';
import { boot } from './LegacyView';
import { harden } from '@/lib/harden.js';
import { hrefFor, type Index } from '@/lib/runtime';

export default function LegacyDemo({ name, locale }: { name: string; locale: string }) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    let alive = true, stop: unknown, idx: Index | null = null; const el = ref.current; if (!el) return;
    // Links the diagrams create use the old "#page/section" form.
    const onClick = (e: MouseEvent) => { const a = (e.target as Element).closest?.('a'), h = a?.getAttribute('href') || ''; if (!idx || !h.startsWith('#') || !h.includes('/')) return; const t = hrefFor(h.slice(1), locale, idx); if (t) { e.preventDefault(); location.assign(t); } };
    el.addEventListener('click', onClick);
    boot(locale).then(r => { if (!alive) return; idx = r.idx; const fn = r.w.PATH_DEMOS[name]; if (!fn) return;
      try { stop = fn(el, { state: r.state, save: r.save, stages: r.idx.chapters, progress: () => [0, 1], axes: [] }); harden(el); } catch { /* the page still reads without the diagram */ } });
    return () => { alive = false; el.removeEventListener('click', onClick); if (typeof stop === 'function') { try { stop(); } catch { /* ignore */ } } el.innerHTML = ''; };
  }, [name, locale]);
  return <figure className="demo" ref={ref} data-demo={name} />;
}
