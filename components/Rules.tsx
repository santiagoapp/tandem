'use client';
// The standard as a checklist. Ticks are kept on the reader's device.
import { useEffect, useState } from 'react';

type Item = { t: string; lesson?: string; href?: string; title?: string };
export type RulesData = { kept: string; taught: string; groups: { title: string; note: string; items: Item[] }[] };
const KEY = 'engineer-route.v1';

export default function Rules({ data }: { data: RulesData }) {
  const [done, setDone] = useState<Record<string, boolean>>({});
  useEffect(() => { try { setDone((JSON.parse(localStorage.getItem(KEY) || '{}').done) || {}); } catch { /* storage unavailable */ } }, []);
  const toggle = (id: string, v: boolean) => { const next = { ...done, [id]: v }; setDone(next);
    try { localStorage.setItem(KEY, JSON.stringify({ ...JSON.parse(localStorage.getItem(KEY) || '{}'), done: next })); } catch { /* ignore */ } };
  const total = data.groups.reduce((a, g) => a + g.items.length, 0); let n = 0;
  const kept = data.groups.reduce((a, g, gi) => a + g.items.filter((_x, k) => done[`rules/${gi}.${k}`]).length, 0);
  return <div className="rulebook">
    {data.groups.map((g, gi) => <div key={gi} className="rgroup"><h3>{g.title}</h3><p className="src">{g.note}</p>
      <ol className="checks">{g.items.map((r, k) => { n++; const id = `rules/${gi}.${k}`;
        return <li key={k}><label><input type="checkbox" checked={!!done[id]} onChange={e => toggle(id, e.target.checked)} /><span className="rn">{n}</span><span>{r.t}{r.href ? <> <a className="taught" href={r.href}>{data.taught}: {r.title}</a></> : null}</span></label></li>; })}</ol></div>)}
    <p className="score" aria-live="polite"><b>{data.kept.replace('{n}', String(kept)).replace('{m}', String(total))}</b></p>
  </div>;
}
