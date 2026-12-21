'use client';
import { useEffect, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Link, usePathname } from '@/i18n/navigation';
import { routing, BASE, ROUTE } from '@/i18n/routing';
import { PAGES } from '@/lib/runtime';
import { useToc } from './toc';

const ICON: Record<string, React.ReactNode> = {
  home: <><circle cx="10" cy="10" r="6.5" /><circle cx="10" cy="10" r="2" fill="currentColor" stroke="none" /></>,
  method: <><circle cx="7.5" cy="10" r="4.5" /><circle cx="12.5" cy="10" r="4.5" /></>,
  agents: <><circle cx="10" cy="4.5" r="2" /><circle cx="4.5" cy="15" r="2" /><circle cx="15.5" cy="15" r="2" /><path d="M9 6.3L5.5 13.2M11 6.3l3.5 6.9M6.5 15h7" /></>,
  estimate: <><path d="M4 16V9M10 16V4M16 16v-5" /><path d="M3 16.5h14" /></>,
  tests: <path d="M4 10.5l4 4 8-9" />,
  route: <><path d="M5 15c0-6 10-4 10-10" /><circle cx="5" cy="15" r="1.6" fill="currentColor" /><circle cx="15" cy="5" r="1.6" fill="currentColor" /></>,
  path: <path d="M3.5 10h12M11 5.5l4.5 4.5-4.5 4.5" />,
  glossary: <><path d="M4 15l3.5-10L11 15M5.2 11.8h4.6" /><circle cx="14.5" cy="12.5" r="2.5" /><path d="M17 10v5" /></>
};
const COLOR: Record<string, string> = { home: '#1D1D1F', method: '#D93F24', agents: '#7B4BD6', estimate: '#A86200', tests: '#1E7F5C', route: '#1D1D1F', path: '#1F5FBF', glossary: '#8E8E93' };
const NAMES: Record<string, string> = { en: 'English', es: 'Español', zh: '中文' };
const Icon = ({ id }: { id: string }) => <span className="ic" style={{ background: COLOR[id] }}><svg viewBox="0 0 20 20" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{ICON[id]}</svg></span>;

export default function Sidebar() {
  const t = useTranslations('common'), locale = useLocale(), pathname = usePathname(), toc = useToc();
  const [open, setOpen] = useState(false), [hash, setHash] = useState('');
  useEffect(() => { document.body.classList.toggle('nav-open', open); }, [open]);
  useEffect(() => { setOpen(false); }, [pathname]);
  useEffect(() => { const f = () => setHash(location.hash); f(); addEventListener('hashchange', f); return () => removeEventListener('hashchange', f); }, []);
  const here = pathname.split('/').filter(Boolean)[0] || 'home';
  const row = (id: string) => <li key={id}><Link className="stop" href={id === 'home' ? '/' : `/${id}`} aria-current={here === id ? 'page' : undefined}><Icon id={id} /><b>{t(`nav.${id}`)}</b><small /></Link>
    {here === id && toc.length > 1 ? <ol className="sub toc" aria-label={t('onThisPage')}>{toc.map(x => <li key={x.id}><a href={`#${x.id}`} title={x.label}><span>{x.label}</span></a></li>)}</ol> : null}</li>;
  const out = (id: string, path: string) => <li key={id}><a className="stop" href={`${ROUTE}/${locale}/${path}`}><Icon id={id} /><b>{t(`nav.${id}`)}</b><small>↗</small></a></li>;
  return <>
    <header className="topbar"><button className="menu-btn" aria-label={t('menu')} aria-expanded={open} aria-controls="rail" onClick={() => setOpen(!open)}><svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true"><path d="M3 5.5h14M3 10h14M3 14.5h14" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" fill="none" /></svg></button><Link href="/"><b>Tandem</b></Link></header>
    <aside className="rail" id="rail">
      <div className="rail-top"><Link className="brand" href="/"><svg className="logo" viewBox="0 0 36 36" width="36" height="36" aria-hidden="true"><rect width="36" height="36" rx="9" fill="#1D1D1F" /><circle cx="14" cy="18" r="7" fill="none" stroke="#fff" strokeWidth="2.4" /><circle cx="22" cy="18" r="7" fill="none" stroke="#fff" strokeWidth="2.4" /></svg><span><b>Tandem</b><small>{t('tagline')}</small></span></Link><button className="rail-close" onClick={() => setOpen(false)}>{t('done')}</button></div>
      {/* language links reload the page, because the runtime holds one language's text */}
      <div className="langs" role="group" aria-label={t('language')}>{routing.locales.map(l => <a key={l} href={`${BASE}/${l}${pathname === '/' ? '/' : pathname.replace(/\/?$/, '/')}${hash}`} lang={l} aria-current={l === locale ? 'true' : undefined}>{NAMES[l]}</a>)}</div>
      <nav aria-label={t('sections')}><ol className="stops">
        <li className="rail-h">{t('groups.standard')}</li>
        {['home', ...PAGES].map(row)}
        <li className="rail-h">{t('groups.learn')}</li>
        {/* the curriculum lives on its own site */}
        {out('route', '')}{out('path', 'path/')}{out('glossary', 'glossary/')}
      </ol></nav>
    </aside>
    <div className="scrim" onClick={() => setOpen(false)} />
  </>;
}
