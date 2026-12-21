// Renders one chapter from its structured text.
import { type Doc, type Block } from '@/lib/doc';
import Lifecycle, { type LifecycleData } from './Lifecycle';
import Matrix, { type MatrixData } from './Matrix';
import SetToc from './SetToc';

const Html = ({ html, as: Tag = 'span' }: { html: string; as?: 'span' | 'p' | 'li' | 'td' | 'th' }) => <Tag dangerouslySetInnerHTML={{ __html: html }} />;

function Part({ b, doc }: { b: Block; doc: Doc }) {
  if ('p' in b) return <Html as="p" html={b.p} />;
  if ('ul' in b) return <ul>{b.ul.map((x, k) => <Html key={k} as="li" html={x} />)}</ul>;
  if ('table' in b) return <div className="tablewrap"><table className="plan"><thead><tr>{b.table.head.map((h, k) => <th key={k}>{h}</th>)}</tr></thead><tbody>{b.table.rows.map((r, k) => <tr key={k}>{r.map((c, j) => <Html key={j} as="td" html={c} />)}</tr>)}</tbody></table></div>;
  if ('link' in b) return <a className="next" href={b.link.href}><span className="eyebrow">{b.link.small}</span><b>{b.link.title}</b><span>{b.link.text}</span></a>;
  if (b.demo === 'lifecycle') return <Lifecycle data={doc.lifecycle as LifecycleData} />;
  if (b.demo === 'matrix') return <Matrix data={doc.matrix as MatrixData} />;
  return null;
}

export default function DocPage({ doc }: { doc: Doc }) {
  return <div className="col wide doc" style={{ ['--line' as string]: 'var(--signal)' }}>
    <SetToc items={doc.sections.map(s => ({ id: s.id, label: s.title }))} />
    <header className="st-head"><div className="meta">{doc.pills.map((p, k) => <span key={k} className={`pill${k ? '' : ' solid'}`}>{p}</span>)}</div><h1>{doc.title}</h1><p className="lede">{doc.lede}</p></header>
    {doc.sections.map(s => <section key={s.id} className="block" id={s.id}><h2><small>{s.small}</small>{s.title}</h2>
      <div className="prose docbody">{s.blocks.map((b, k) => <Part key={k} b={b} doc={doc} />)}</div></section>)}
  </div>;
}
