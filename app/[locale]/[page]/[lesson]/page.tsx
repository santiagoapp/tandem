import { notFound } from 'next/navigation';
import { setRequestLocale } from 'next-intl/server';
import { ROUTE, type Locale } from '@/i18n/routing';
import { site } from '@/lib/legacy';

// Lessons moved to the curriculum's own site. Their old addresses here forward to it.
export async function generateStaticParams() { const s = await site('en'); return [...s.idx.chapters.flatMap(c => c.lessons.map(l => ({ page: c.id, lesson: l.id }))), ...Object.keys(s.idx.aliases).map(k => ({ page: k.split('/')[0], lesson: k.split('/')[1] }))]; }
export const dynamicParams = false;

export default async function Moved({ params }: { params: Promise<{ locale: string; page: string; lesson: string }> }) {
  const { locale, page, lesson } = await params; setRequestLocale(locale);
  const s = await site(locale as Locale), ch = s.idx.chapters.find(c => c.id === page); if (!ch) notFound();
  const to = `${ROUTE}/${locale}/${page}/${lesson}/`;   // the curriculum's site forwards merged or removed lessons itself
  return <><script dangerouslySetInnerHTML={{ __html: `location.replace(${JSON.stringify(to)})` }} /><p><a href={to}>{to}</a></p></>;
}
