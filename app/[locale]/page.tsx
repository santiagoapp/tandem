import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { PAGES, type Locale } from '@/i18n/routing';
import { NEEDS, catalogs, version } from '@/lib/legacy';
import LegacyPage from '@/components/LegacyPage';
import LocBar from '@/components/LocBar';

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params; setRequestLocale(locale);
  const t = await getTranslations('common'), v = await version(locale as Locale);
  const oldSite = `https://santiagoapp.github.io/tandem/${locale === 'en' ? '' : locale + '/'}`;
  return <><LocBar page="home" />
    <div className="col wide" style={{ ['--line' as string]: 'var(--signal)' }}>
      <header className="hero"><span className="eyebrow">{t('home.eyebrow', { version: v.version, date: v.date })}</span>
        <h1>{t.rich('home.title', { em: c => <em>{c}</em> })}</h1>
        <p className="lede">{t('home.lede')}</p>
        <div className="three four4">{PAGES.map((p, k) => <Link key={p} href={`/${p}`}><span className="eyebrow">{k + 1} · {t(`nav.${p}`)}</span><b>{t(`home.cards.${p}.title`)}</b><span>{t(`home.cards.${p}.text`)}</span></Link>)}</div></header>
      <section className="block"><h2><small>{t('home.cycle.small')}</small>{t('home.cycle.title')}</h2>
        <p style={{ maxWidth: 760 }}>{t('home.cycle.text')}</p>
        <LegacyPage html={'<figure class="demo" data-demo="aiCycle"></figure><figure class="demo" data-demo="cycleTime"></figure>'} catalogs={await catalogs(locale as Locale, NEEDS.home)} /></section>
      <section className="block"><a className="next alt" href={oldSite}><span className="eyebrow">{t('home.curriculum.small')}</span><b>{t('home.curriculum.title')}</b><span>{t('home.curriculum.text')}</span></a></section>
    </div></>;
}
