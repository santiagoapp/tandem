'use client';
// Which methods define which parts, and what Tandem does about each.
import { useState } from 'react';

type Row = { name: string; v: number[]; s: 'C' | 'N' | 'P' | 'O'; t: string };
export type MatrixData = { heading: string; goal: string; methods: string[]; short: string[]; status: Record<string, string>; all: string; part: string; tandem: string; central: string; present: string; absent: string; count: string; definedBy: string; nobody: string; rows: Row[] };

export default function Matrix({ data }: { data: MatrixData }) {
  const [f, setF] = useState('all'), [sel, setSel] = useState(11);
  const rows = data.rows.map((r, k) => ({ r, k })).filter(x => f === 'all' || x.r.s === f), cur = data.rows[sel];
  const by = (n: number) => cur.v.map((v, j) => (v === n ? data.methods[j] : '')).filter(Boolean);
  return <figure className="demo">
    <div className="hd">{data.heading}</div><p className="goal">{data.goal}</p>
    <div className="ctl wrap"><button className={`btn${f === 'all' ? ' primary' : ''}`} aria-pressed={f === 'all'} onClick={() => setF('all')}>{data.all}</button>
      {Object.keys(data.status).map(s => <button key={s} className={`btn${f === s ? ' primary' : ''}`} aria-pressed={f === s} onClick={() => setF(s)}>{data.status[s]} · {data.rows.filter(r => r.s === s).length}</button>)}</div>
    <p className="legend"><span><i className="mx d2" />{data.central}</span><span><i className="mx d1" />{data.present}</span><span><i className="mx d0" />{data.absent}</span><span className="src">{data.count.replace('{n}', String(rows.length)).replace('{m}', String(data.rows.length))}</span></p>
    <div className="tablewrap"><table className="plan matrix"><thead><tr><th>{data.part}</th>{data.short.map((m, j) => <th key={j} title={data.methods[j]}><span>{m}</span></th>)}<th>{data.tandem}</th></tr></thead>
      <tbody>{rows.map(({ r, k }) => <tr key={k} className={k === sel ? 'on' : ''} onClick={() => setSel(k)}>
        <td><button className="rowbtn" aria-pressed={k === sel} onClick={() => setSel(k)}>{r.name}</button></td>
        {r.v.map((v, j) => <td key={j} className="dot"><i className={`mx d${v}`} role="img" aria-label={`${data.methods[j]}: ${[data.absent, data.present, data.central][v]}`} /></td>)}
        <td><span className={`vd st${r.s}`}>{data.status[r.s]}</span></td></tr>)}</tbody></table></div>
    <div className="cap" aria-live="polite"><b>{cur.name}</b><span dangerouslySetInnerHTML={{ __html: cur.t }} />
      <dl className="cyd"><dt>{data.central}</dt><dd>{by(2).join(', ') || data.nobody}</dd><dt>{data.present}</dt><dd>{by(1).join(', ') || data.nobody}</dd></dl></div>
  </figure>;
}
