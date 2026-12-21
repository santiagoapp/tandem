import type { NextConfig } from 'next';
import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin('./i18n/request.ts');

// Served as a preview under the existing site until the switch: santiagoapp.github.io/tandem/next/
const config: NextConfig = { output: 'export', basePath: '/tandem/next', trailingSlash: true, images: { unoptimized: true } };

export default withNextIntl(config);
