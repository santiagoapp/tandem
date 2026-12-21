import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { NextIntlClientProvider, hasLocale } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { routing, type Locale } from '@/i18n/routing';
import { version } from '@/lib/legacy';
import Sidebar from '@/components/Sidebar';

export function generateStaticParams() { return routing.locales.map(locale => ({ locale })); }
export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params; const t = await getTranslations({ locale, namespace: 'common' });
  return { title: { default: 'Tandem', template: '%s · Tandem' }, description: t('description') };
}

export default async function LocaleLayout({ children, params }: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params; if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const t = await getTranslations('common'), v = await version(locale as Locale);
  const oldSite = `https://santiagoapp.github.io/tandem/${locale === 'en' ? '' : locale + '/'}`;
  return <html lang={locale === 'zh' ? 'zh-CN' : locale}>
    <head><link rel="preconnect" href="https://fonts.googleapis.com" /><link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" /><link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet" /></head>
    <body><NextIntlClientProvider>
      <div className="shell"><Sidebar oldSite={oldSite} />
        <main id="view">{children}</main>
        <footer className="site-foot"><span className="ded">{t('dedication')}</span><span>© 2026 Santiago Pereira · {t('versionLine', { version: v.version })}</span>
          <span>{t('content')} <a href="https://creativecommons.org/licenses/by/4.0/" rel="license">CC BY 4.0</a> · {t('code')} <a href="https://github.com/santiagoapp/tandem/blob/main/LICENSE">MIT</a> · <a href="https://github.com/santiagoapp/tandem/blob/main/CONTRIBUTING.md">{t('contribute')}</a> · <a href="https://github.com/santiagoapp/tandem">{t('source')}</a></span></footer>
      </div>
    </NextIntlClientProvider></body></html>;
}
