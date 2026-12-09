import type { APIRoute } from 'astro';
import { brand } from '../../brand.ts';
import { phase, season } from '../build.ts';
import { pageDescription } from '../seo.ts';
import { bandColor } from '../theme.ts';

export const GET: APIRoute = () => {
  const manifest = {
    name: brand.name,
    short_name: brand.handle,
    description: pageDescription(season, phase),
    start_url: '/',
    scope: '/',
    display: 'standalone',
    background_color: season.background,
    theme_color: bandColor(season.background),
    icons: [
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
    ],
  };
  return new Response(JSON.stringify(manifest, null, 2) + '\n', {
    headers: { 'Content-Type': 'application/manifest+json; charset=utf-8' },
  });
};
