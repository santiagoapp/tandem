import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { type Locale } from '@/i18n/routing';
import { loadDoc } from '@/lib/doc';
import DocPage from '@/components/DocPage';
import LocBar from '@/components/LocBar';

type Props = { params: Promise<{ locale: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> { const { locale } = await params; const t = await getTranslations({ locale, namespace: 'common' }); return { title: t('nav.compare') }; }

export default async function Page({ params }: Props) {
  const { locale } = await params; setRequestLocale(locale);
  return <><LocBar page="compare" /><DocPage doc={await loadDoc(locale as Locale, 'compare')} locale={locale as Locale} /></>;
}
