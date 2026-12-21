'use client';
// The phases of a project, drawn as a path, with what is running underneath the delivery.
import { useState } from 'react';

type Phase = { name: string; when: string; text: string; who: string; produces: string; exit: string; elsewhere: string };
export type LifecycleData = { heading: string; goal: string; labels: Record<string, string>; phases: Phase[] };
// x centre, y centre, width: Start, Foundations, Delivery and Ending in a row; Running underneath, alongside delivery.
const POS = [[86, 58, 124], [250, 58, 136], [420, 58, 124], [420, 132, 250], [668, 58, 124]];

export default function Lifecycle({ data }: { data: LifecycleData }) {
  const [i, setI] = useState(2), p = data.phases[i], H = 40;
  const box = (k: number) => { const [x, y, w] = POS[k], ph = data.phases[k];
    return <g key={k} className="nd" role="button" tabIndex={0} aria-pressed={k === i} aria-label={ph.name} onClick={() => setI(k)} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setI(k); } }}>
      <rect className={`box${k === i ? ' on' : ''}${k === 3 ? ' auto' : ''}`} x={x - w / 2} y={y - H / 2} width={w} height={H} rx={9} />
      <text textAnchor="middle" x={x} y={y - 2}>{k + 1} {ph.name}</text><text className="sub" textAnchor="middle" x={x} y={y + 13}>{data.labels[ph.when === 'continuous' ? 'always' : ph.when] || ph.when}</text></g>; };
  const arrow = (x1: number, x2: number, on: boolean) => <line className={`edge${on ? ' on' : ''}`} x1={x1} y1={58} x2={x2} y2={58} markerEnd="url(#lca)" />;
  return <figure className="demo">
    <div className="hd">{data.heading}</div><p className="goal">{data.goal}</p>
    <div className="scroll"><svg className="dg" viewBox="0 0 760 170" role="group" aria-label={data.heading}>
      <defs><marker id="lca" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path className="mk" d="M0 0L10 5L0 10z" /></marker></defs>
      {arrow(150, 180, i === 0 || i === 1)}{arrow(320, 356, i === 1 || i === 2)}{arrow(484, 604, i === 2 || i === 4)}
      <line className={`edge${i === 2 || i === 3 ? ' on' : ''}`} x1={420} y1={80} x2={420} y2={108} markerEnd="url(#lca)" /><line className={`edge${i === 3 || i === 4 ? ' on' : ''}`} x1={548} y1={132} x2={668} y2={84} markerEnd="url(#lca)" />
      {data.phases.map((_, k) => box(k))}
    </svg></div>
    <div className="cap" aria-live="polite"><b>{i + 1}. {p.name}</b>{p.text}
      <dl className="cyd"><dt>{data.labels.who}</dt><dd>{p.who}</dd><dt>{data.labels.produces}</dt><dd>{p.produces}</dd><dt>{data.labels.exit}</dt><dd>{p.exit}</dd><dt>{data.labels.elsewhere}</dt><dd>{p.elsewhere}</dd></dl></div>
    <div className="ctl wrap">{data.phases.map((ph, k) => <button key={k} className={`btn${k === i ? ' primary' : ''}`} aria-pressed={k === i} onClick={() => setI(k)}>{ph.name}</button>)}</div>
  </figure>;
}
