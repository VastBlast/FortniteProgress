import type { APIRoute } from 'astro';
import { renderOgCard } from '../../art/og.ts';
import { phase, season } from '../build.ts';

export const GET: APIRoute = async () =>
  new Response(new Uint8Array(await renderOgCard(season, phase)), {
    headers: { 'Content-Type': 'image/png' },
  });
