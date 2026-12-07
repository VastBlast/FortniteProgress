import type { APIRoute } from 'astro';
import { brand } from '../../brand.ts';
import { builtAt } from '../build.ts';

export const GET: APIRoute = () => {
  const url = new URL('/', brand.url).href;
  const lastmod = new Date(builtAt).toISOString();
  const xml =
    '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    `  <url>\n    <loc>${url}</loc>\n    <lastmod>${lastmod}</lastmod>\n  </url>\n` +
    '</urlset>\n';
  return new Response(xml, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
};
