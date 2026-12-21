import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { PAGES, type Locale, type Page } from '@/i18n/routing';
import { NEEDS, catalogs, renderPage } from '@/lib/legacy';
import LegacyPage from '@/components/LegacyPage';
import LocBar from '@/components/LocBar';

export function generateStaticParams() { return PAGES.map(page => ({ page })); }
export const dynamicParams = false;

type Props = { params: Promise<{ locale: string; page: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, page } = await params; const t = await getTranslations({ locale, namespace: 'common' });
  return { title: (PAGES as readonly string[]).includes(page) ? t(`nav.${page}`) : undefined };
}

export default async function StandardPage({ params }: Props) {
  const { locale, page } = await params; if (!(PAGES as readonly string[]).includes(page)) notFound();
  setRequestLocale(locale);
  const t = await getTranslations('common');
  const { html, toc } = await renderPage(locale as Locale, page as Page);
  return <><LocBar page={page as Page} /><LegacyPage html={html} toc={toc} catalogs={await catalogs(locale as Locale, NEEDS[page as Page])} rulesKept={t.raw('rulesKept')} /></>;
}
