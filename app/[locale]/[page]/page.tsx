import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { BASE, ROUTE, type Locale } from '@/i18n/routing';
import { PAGES, type Page } from '@/lib/runtime';
import { renderPage, site } from '@/lib/legacy';
import LegacyView from '@/components/LegacyView';
import LocBar from '@/components/LocBar';

// The estimator. The curriculum's old addresses (chapters, the core path, the glossary) are kept and forward to its own site.
export async function generateStaticParams() { const s = await site('en'); return [...PAGES, 'tests', 'path', 'glossary', ...s.idx.chapters.map(c => c.id)].map(page => ({ page })); }
export const dynamicParams = false;

type Props = { params: Promise<{ locale: string; page: string }> };
const isPage = (p: string): p is Page => (PAGES as readonly string[]).includes(p);
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, page } = await params; const t = await getTranslations({ locale, namespace: 'common' });
  return { title: isPage(page) ? t(`nav.${page}`) : undefined };
}

export default async function Page({ params }: Props) {
  const { locale, page } = await params; setRequestLocale(locale);
  if (page === 'tests') { const to = `${BASE}/${locale}/`; return <><script dangerouslySetInnerHTML={{ __html: `location.replace(${JSON.stringify(to)})` }} /><p><a href={to}>{to}</a></p></>; }
  if (!isPage(page)) { const s = await site(locale as Locale); if (page !== 'path' && page !== 'glossary' && !s.idx.chapters.some(c => c.id === page)) notFound();
    const to = `${ROUTE}/${locale}/${page}/`; return <><script dangerouslySetInnerHTML={{ __html: `location.replace(${JSON.stringify(to)} + location.hash)` }} /><p><a href={to}>{to}</a></p></>; }
  return <><LocBar page={page} /><LegacyView key={page} html={await renderPage(locale as Locale, page)} locale={locale} /></>;
}
