'use client';
// The sidebar. Its chapter rows keep the old markup, so the legacy runtime can paint progress into them.
import { useEffect, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Link, usePathname } from '@/i18n/navigation';
import { routing, BASE } from '@/i18n/routing';
import { useToc } from './toc';

const ICON: Record<string, React.ReactNode> = {
  map: <><circle cx="10" cy="10" r="6.5" /><circle cx="10" cy="10" r="2" fill="currentColor" stroke="none" /></>,
  method: <><circle cx="7.5" cy="10" r="4.5" /><circle cx="12.5" cy="10" r="4.5" /></>,
  agents: <><circle cx="10" cy="4.5" r="2" /><circle cx="4.5" cy="15" r="2" /><circle cx="15.5" cy="15" r="2" /><path d="M9 6.3L5.5 13.2M11 6.3l3.5 6.9M6.5 15h7" /></>,
  estimate: <><path d="M4 16V9M10 16V4M16 16v-5" /><path d="M3 16.5h14" /></>,
  tests: <path d="M4 10.5l4 4 8-9" />,
  path: <path d="M3.5 10h12M11 5.5l4.5 4.5-4.5 4.5" />,
  glossary: <><path d="M4 15l3.5-10L11 15M5.2 11.8h4.6" /><circle cx="14.5" cy="12.5" r="2.5" /><path d="M17 10v5" /></>
};
const COLOR: Record<string, string> = { map: '#1D1D1F', method: '#D93F24', agents: '#7B4BD6', estimate: '#A86200', tests: '#1E7F5C', path: '#1F5FBF', glossary: '#8E8E93' };
const NAMES: Record<string, string> = { en: 'English', es: 'Español', zh: '中文' };
type Chapter = { id: string; n: number; title: string; short: string; line: string; lessons: { id: string; title: string }[] };

export default function Sidebar({ chapters }: { chapters: Chapter[] }) {
  const t = useTranslations('common'), locale = useLocale(), pathname = usePathname(), toc = useToc();
  const [open, setOpen] = useState(false), [hash, setHash] = useState('');
  useEffect(() => { document.body.classList.toggle('nav-open', open); }, [open]);
  useEffect(() => { setOpen(false); }, [pathname]);
  useEffect(() => { const f = () => setHash(location.hash); f(); addEventListener('hashchange', f); return () => removeEventListener('hashchange', f); }, []);
  const seg = pathname.split('/').filter(Boolean), here = seg[0] || 'map', lesson = seg[1];
  const std = (id: string) => <li key={id}><Link className="stop" data-id={id} href={id === 'map' ? '/' : `/${id}`} aria-current={here === id ? 'page' : undefined}>
    <span className="ic" style={{ background: COLOR[id] }}><svg viewBox="0 0 20 20" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{ICON[id]}</svg></span><b>{t(`nav.${id}`)}</b><small /></Link>
    {here === id && toc.length > 1 ? <ol className="sub toc" aria-label={t("onThisPage")}>{toc.map(x => <li key={x.id}><a href={`#${x.id}`} title={x.label}><span>{x.label}</span></a></li>)}</ol> : null}</li>;
  return <>
    <header className="topbar"><button className="menu-btn" id="menu-btn" aria-label={t('menu')} aria-expanded={open} aria-controls="rail" onClick={() => setOpen(!open)}><svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true"><path d="M3 5.5h14M3 10h14M3 14.5h14" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" fill="none" /></svg></button><Link href="/"><b>Tandem</b></Link></header>
    <aside className="rail" id="rail">
      <div className="rail-top"><Link className="brand" href="/"><svg className="logo" viewBox="0 0 36 36" width="36" height="36" aria-hidden="true"><rect width="36" height="36" rx="9" fill="#1D1D1F" /><circle cx="14" cy="18" r="7" fill="none" stroke="#fff" strokeWidth="2.4" /><circle cx="22" cy="18" r="7" fill="none" stroke="#fff" strokeWidth="2.4" /></svg><span><b>Tandem</b><small>{t('tagline')}</small></span></Link><button className="rail-close" onClick={() => setOpen(false)}>{t('done')}</button></div>
      <div className="rail-search"><svg viewBox="0 0 20 20" width="15" height="15" aria-hidden="true"><circle cx="8.5" cy="8.5" r="5.5" fill="none" stroke="currentColor" strokeWidth="1.8" /><path d="M13 13l4.5 4.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg><input type="search" id="rail-q" placeholder={t('search')} aria-label={t('search')} autoComplete="off" /></div>
      {/* language links reload the page, because the runtime holds one language's text */}
      <div className="langs" role="group" aria-label={t('language')}>{routing.locales.map(l => <a key={l} href={`${BASE}/${l}${pathname === '/' ? '/' : pathname.replace(/\/?$/, '/')}${hash}`} lang={l} aria-current={l === locale ? 'true' : undefined}>{NAMES[l]}</a>)}</div>
      <ol className="rail-hits" id="rail-hits" aria-live="polite" />
      <nav aria-label={t('sections')}><ol className="stops" id="stops">
        <li className="rail-h">{t('groups.standard')}</li>
        {['map', 'method', 'agents', 'estimate', 'tests'].map(std)}
        <li className="rail-h">{t('groups.learn')}</li>
        {['path', 'glossary'].map(std)}
        <li className="rail-h">{t('groups.curriculum')}</li>
        {chapters.map(c => <li key={c.id}><Link className="stop" data-id={c.id} href={`/${c.id}`} style={{ ['--line' as string]: `var(--l-${c.line})` }} title={c.title} aria-current={here === c.id ? 'page' : undefined}><span className="roundel"><b>{c.n}</b></span><b>{c.short || c.title}</b><small /></Link>
          {here === c.id ? <ol className="sub">{c.lessons.map((l, k) => <li key={l.id}><Link href={`/${c.id}/${l.id}`} aria-current={lesson === l.id ? 'true' : undefined} title={l.title}><i>{c.n}.{k + 1}</i><span>{l.title}</span></Link></li>)}</ol> : null}</li>)}
      </ol></nav>
      <div className="overall"><div className="ov-head"><b>{t('progress')}</b><small id="sync">{t('saved')}</small></div><div className="bar"><i id="overall-bar" /></div><small id="overall-text" /><small id="labs-text" /></div>
    </aside>
    <div className="scrim" onClick={() => setOpen(false)} />
  </>;
}
