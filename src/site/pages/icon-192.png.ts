import type { APIRoute } from 'astro';
import { logoPng } from '../../art/logo.ts';
import { season } from '../build.ts';

export const GET: APIRoute = async () =>
  new Response(new Uint8Array(await logoPng(season, 192)), {
    headers: { 'Content-Type': 'image/png' },
  });
