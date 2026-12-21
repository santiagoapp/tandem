import { BASE, routing } from '@/i18n/routing';

// The address without a language. Sends the reader to English and keeps any old "#chapter/lesson" link.
export default function Root() {
  const to = `${BASE}/${routing.defaultLocale}/`;
  return <html lang="en"><head><title>Tandem</title><script dangerouslySetInnerHTML={{ __html: `location.replace(${JSON.stringify(to)} + location.hash)` }} /><noscript><meta httpEquiv="refresh" content={`0;url=${to}`} /></noscript></head>
    <body><p><a href={to}>Tandem</a></p></body></html>;
}
