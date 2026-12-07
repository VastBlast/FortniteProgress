import { defineConfig, fontProviders } from 'astro/config';
import { brand } from './src/brand.ts';

export default defineConfig({
  site: brand.url,
  srcDir: 'src/site',
  outDir: 'dist/site',
  publicDir: 'src/site/public',
  build: { inlineStylesheets: 'always' },
  fonts: [
    {
      provider: fontProviders.local(),
      name: 'Burbank',
      cssVariable: '--font-burbank',
      weights: [900],
      styles: ['normal'],
      fallbacks: ['Impact', 'sans-serif'],
      options: { variants: [{ src: [brand.font], weight: 900, style: 'normal' }] },
    },
  ],
});
