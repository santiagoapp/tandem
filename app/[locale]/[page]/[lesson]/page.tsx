import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { setRequestLocale } from 'next-intl/server';
import { type Locale } from '@/i18n/routing';
import { renderPage, site } from '@/lib/legacy';
import LegacyView from '@/components/LegacyView';

// One address per lesson: /en/algorithms/hash/
export async function generateStaticParams() { const s = await site('en'); return s.chapters.flatMap(c => c.lessons.map(l => ({ page: c.id, lesson: l.id }))); }
export const dynamicParams = false;

type Props = { params: Promise<{ locale: string; page: string; lesson: string }> };
const find = async (locale: string, page: string, lesson: string) => { const s = await site(locale as Locale), ch = s.chapters.find(c => c.id === page), l = ch && ch.lessons.find(x => x.id === lesson); return ch && l ? { ch, l } : null; };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, page, lesson } = await params; const x = await find(locale, page, lesson);
  return { title: x ? `${x.l.title} · ${x.ch.title}` : undefined };
}

export default async function LessonPage({ params }: Props) {
  const { locale, page, lesson } = await params; setRequestLocale(locale);
  if (!(await find(locale, page, lesson))) notFound();
  return <LegacyView key={page + '/' + lesson} html={await renderPage(locale as Locale, page, lesson)} locale={locale} id={page} lesson={lesson} />;
}
