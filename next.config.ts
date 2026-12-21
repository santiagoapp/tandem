import type { NextConfig } from 'next';
import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin('./i18n/request.ts');

// Served by GitHub Pages at santiagoapp.github.io/tandem/
const config: NextConfig = { output: 'export', basePath: '/tandem', trailingSlash: true, images: { unoptimized: true } };

export default withNextIntl(config);
