import cloudflare from '@astrojs/cloudflare';
import react from '@astrojs/react';
import { d1, r2 } from '@emdash-cms/cloudflare';
import { formsPlugin } from '@emdash-cms/plugin-forms';
import { defineConfig } from 'astro/config';
import emdash from 'emdash/astro';
import { studioPlugin } from './src/plugins/studio/index.mjs';
import { visibilityPlugin } from './src/plugins/visibility/index.mjs';

export default defineConfig({
  output: 'server',
  adapter: cloudflare(),
  image: { layout: 'constrained', responsiveStyles: true },
  integrations: [
    react(),
    emdash({
      database: d1({ binding: 'DB', session: 'auto' }),
      storage: r2({ binding: 'MEDIA' }),
      plugins: [studioPlugin(), visibilityPlugin(), formsPlugin()],
    }),
  ],
  // light-dark() must stay native, otherwise the theme's light/dark choice breaks.
  build: { inlineStylesheets: 'never' },
  vite: { build: { assetsInlineLimit: 0, cssMinify: 'esbuild' } },
  devToolbar: { enabled: false },
});
