// Renders one chapter from its structured text.
import { type Doc, type Block } from '@/lib/doc';
import { ROUTE, type Locale } from '@/i18n/routing';
import { site } from '@/lib/legacy';
import LegacyDemo from './LegacyDemo';
import Rules, { type RulesData } from './Rules';
import Lifecycle, { type LifecycleData } from './Lifecycle';
import Matrix, { type MatrixData } from './Matrix';
import SetToc from './SetToc';

const Html = ({ html, as: Tag = 'span' }: { html: string; as?: 'span' | 'p' | 'li' | 'td' | 'th' }) => <Tag dangerouslySetInnerHTML={{ __html: html }} />;

function Part({ b, doc, locale, rules }: { b: Block; doc: Doc; locale: Locale; rules: RulesData | null }) {
  if ('p' in b) return <Html as="p" html={b.p} />;
  if ('ul' in b) return <ul>{b.ul.map((x, k) => <Html key={k} as="li" html={x} />)}</ul>;
  if ('table' in b) return <div className="tablewrap"><table className="plan"><thead><tr>{b.table.head.map((h, k) => <th key={k}>{h}</th>)}</tr></thead><tbody>{b.table.rows.map((r, k) => <tr key={k}>{r.map((c, j) => <Html key={j} as="td" html={c} />)}</tr>)}</tbody></table></div>;
  if ('link' in b) return <a className="next" href={b.link.href}><span className="eyebrow">{b.link.small}</span><b>{b.link.title}</b><span>{b.link.text}</span></a>;
  if ('pre' in b) return <figure className="copytext"><figcaption>{b.pre.title}</figcaption><pre>{b.pre.text}</pre></figure>;
  if ('rules' in b) return rules ? <Rules data={rules} /> : null;
  if (b.demo.startsWith('legacy:')) return <LegacyDemo name={b.demo.slice(7)} locale={locale} />;
  if (b.demo === 'lifecycle') return <Lifecycle data={doc.lifecycle as LifecycleData} />;
  if (b.demo === 'matrix') return <Matrix data={doc.matrix as MatrixData} />;
  return null;
}

export default async function DocPage({ doc, locale }: { doc: Doc; locale: Locale }) {
  // The checklist links each rule to the lesson that teaches it, on the curriculum's site.
  let rules: RulesData | null = null;
  if (doc.rules) { const { idx } = await site(locale), raw = doc.rules as RulesData;
    rules = { ...raw, groups: raw.groups.map(g => ({ ...g, items: g.items.map(r => { const [c, l] = (r.lesson || '').split('/'), les = idx.chapters.find(x => x.id === c)?.lessons.find(x => x.id === l); return les ? { ...r, href: `${ROUTE}/${locale}/${c}/${l}/`, title: les.title } : r; }) })) }; }
  return <div className="col wide doc" style={{ ['--line' as string]: 'var(--signal)' }}>
    <SetToc items={doc.sections.map(s => ({ id: s.id, label: s.title }))} />
    <header className="st-head"><div className="meta">{doc.pills.map((p, k) => <span key={k} className={`pill${k ? '' : ' solid'}`}>{p}</span>)}</div><h1>{doc.title}</h1><p className="lede">{doc.lede}</p></header>
    {doc.sections.map(s => <section key={s.id} className="block" id={s.id}><h2><small>{s.small}</small>{s.title}</h2>
      <div className="prose docbody">{s.blocks.map((b, k) => <Part key={k} b={b} doc={doc} locale={locale} rules={rules} />)}</div></section>)}
  </div>;
}
