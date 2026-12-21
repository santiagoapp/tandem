import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { PAGES, type Page } from '@/i18n/routing';

// Where you are in the standard, with previous and next.
export default async function LocBar({ page }: { page: Page | 'home' }) {
  const t = await getTranslations('common');
  const order = ['home', ...PAGES] as const, n = order.indexOf(page), prev = order[n - 1], next = order[n + 1];
  const href = (p: string) => (p === 'home' ? '/' : `/${p}`);
  return <nav className="locbar" aria-label={t('whereYouAre')}>
    <div className="lb-where"><Link href="/">{t('groups.standard')}</Link><span aria-hidden="true">›</span><b>{t(`nav.${page}`)}</b></div>
    <span className="lb-pos">{t('part', { n: n + 1, m: order.length })}</span>
    {prev ? <Link className="lb-btn" href={href(prev)} title={t(`nav.${prev}`)} aria-label={`${t('previous')}: ${t(`nav.${prev}`)}`}>‹</Link> : <span className="lb-btn off" aria-hidden="true">‹</span>}
    {next ? <Link className="lb-btn fw" href={href(next)} title={t(`nav.${next}`)}>{t('next')} ›</Link> : <span className="lb-btn off fw" aria-hidden="true">{t('next')} ›</span>}
    <i className="lb-bar" style={{ width: `${Math.round(((n + 1) / order.length) * 100)}%` }} />
  </nav>;
}
