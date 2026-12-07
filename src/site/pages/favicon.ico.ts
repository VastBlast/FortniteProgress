import type { APIRoute } from 'astro';
import { logoIco } from '../../art/logo.ts';
import { season } from '../build.ts';

export const GET: APIRoute = async () =>
  new Response(new Uint8Array(await logoIco(season, 48)), {
    headers: { 'Content-Type': 'image/x-icon' },
  });
