import { getTranslations, setRequestLocale } from 'next-intl/server';
import { ROUTE, type Locale } from '@/i18n/routing';
import { LOCAL } from '@/lib/runtime';
import { homeHtml, site } from '@/lib/legacy';
import LegacyView from '@/components/LegacyView';
import LocBar from '@/components/LocBar';

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params; setRequestLocale(locale);
  const t = await getTranslations('common'), s = await site(locale as Locale);
  const lessons = Object.fromEntries(s.idx.chapters.map(c => [c.id, c.lessons.map(l => l.id)]));
  // Links to the old combined site looked like "#chapter/lesson" on this page. Send them to the right place, here or on the curriculum's site.
  const old = `(function(){var h=location.hash.slice(1);if(!h)return;var A=${JSON.stringify(s.idx.aliases)},m=A[h.split('/').slice(0,2).join('/')];if(m!=null)h=m;var p=h.split('/'),a=p[0],b=p[1],L=${JSON.stringify(lessons)},S=${JSON.stringify(LOCAL)},base=location.pathname.replace(/[^/]*$/,''),loc=base.split('/').filter(Boolean).pop(),there=${JSON.stringify(ROUTE)}+'/'+loc+'/';if(a==='tests'){location.replace(base);return}if(a==='map'){if(b==='s-route')location.replace(there);else if(b)location.replace(base+'#'+b);return}if(S.indexOf(a)>=0){location.replace(base+a+'/'+(b?'#'+b:''));return}if(a==='path'||a==='glossary'){location.replace(there+a+'/');return}if(L[a]){location.replace(there+a+'/'+(b&&L[a].indexOf(b)>=0?b+'/'+(p[2]?'#'+p[2]:''):b?'#'+b:''))}})()`;
  return <><script dangerouslySetInnerHTML={{ __html: old }} /><LocBar page="home" />
    <div className="col wide" style={{ ['--line' as string]: 'var(--signal)' }}>
      <LegacyView html={await homeHtml(locale as Locale)} locale={locale} />
      <section className="block" id="s-learn"><h2><small>{t('learn.small')}</small>{t('learn.title')}</h2>
        <p style={{ maxWidth: 760 }}>{t('learn.text', { chapters: s.idx.chapters.length, lessons: s.idx.chapters.reduce((a, c) => a + c.lessons.length, 0) })}</p>
        <a className="next" href={`${ROUTE}/${locale}/`}><span className="eyebrow">{t('learn.cardSmall')}</span><b>{t('learn.cardTitle')}</b><span>{t('learn.cardText')}</span></a></section>
    </div></>;
}
