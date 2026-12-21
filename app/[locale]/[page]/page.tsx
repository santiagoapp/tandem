import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { type Locale } from '@/i18n/routing';
import { STD } from '@/lib/runtime';
import { renderPage, site } from '@/lib/legacy';
import LegacyView from '@/components/LegacyView';

// The standard's pages and the ten chapters share this address level: /en/method/, /en/algorithms/
export async function generateStaticParams() { const s = await site('en'); return [...STD, ...s.chapters.map(c => c.id)].map(page => ({ page })); }
export const dynamicParams = false;

type Props = { params: Promise<{ locale: string; page: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, page } = await params; const s = await site(locale as Locale), ch = s.chapters.find(c => c.id === page);
  if (ch) return { title: ch.title };
  const t = await getTranslations({ locale, namespace: 'common' });
  return { title: STD.includes(page) ? t(`nav.${page}`) : undefined };
}

export default async function Page({ params }: Props) {
  const { locale, page } = await params; setRequestLocale(locale);
  const s = await site(locale as Locale); if (!STD.includes(page) && !s.chapters.some(c => c.id === page)) notFound();
  return <LegacyView key={page} html={await renderPage(locale as Locale, page)} locale={locale} id={page} />;
}
