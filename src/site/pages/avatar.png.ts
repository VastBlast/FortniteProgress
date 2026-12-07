import type { APIRoute } from 'astro';
import { logoPng } from '../../art/logo.ts';
import { season } from '../build.ts';

/** Served for X profile uploads and direct avatar links. */
export const GET: APIRoute = async () =>
  new Response(new Uint8Array(await logoPng(season)), {
    headers: { 'Content-Type': 'image/png' },
  });
