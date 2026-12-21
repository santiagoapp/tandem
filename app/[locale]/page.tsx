import { setRequestLocale } from 'next-intl/server';
import { type Locale } from '@/i18n/routing';
import { renderPage, site } from '@/lib/legacy';
import { STD } from '@/lib/runtime';
import LegacyView from '@/components/LegacyView';

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params; setRequestLocale(locale);
  const s = await site(locale as Locale), lessons = Object.fromEntries(s.chapters.map(c => [c.id, c.lessons.map(l => l.id)]));
  // Links to the old site looked like "#chapter/lesson" on this page. Send them to the new address.
  const old = `(function(){var h=location.hash.slice(1);if(!h)return;var A=${JSON.stringify(s.aliases)},m=A[h.split('/').slice(0,2).join('/')];if(m!=null){var q=m.split('/');h=q[0]+(q[1]?'/'+q[1]:'')+(q[2]?'/'+q[2]:'')}var p=h.split('/'),a=p[0],b=p[1],L=${JSON.stringify(lessons)},S=${JSON.stringify(STD)},base=location.pathname.replace(/[^/]*$/,'');if(a==='map'){if(b)location.replace(base+'#'+b);return}if(S.indexOf(a)>=0){location.replace(base+a+'/'+(b?'#'+b:''));return}if(L[a]){location.replace(base+a+'/'+(b&&L[a].indexOf(b)>=0?b+'/'+(p[2]?'#'+p[2]:''):b?'#'+b:''))}})()`;
  return <><script dangerouslySetInnerHTML={{ __html: old }} /><LegacyView key="map" html={await renderPage(locale as Locale, 'map')} locale={locale} id="map" /></>;
}
