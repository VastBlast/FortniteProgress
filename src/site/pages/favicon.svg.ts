import type { APIRoute } from 'astro';
import { logoSvg } from '../../art/logo.ts';
import { season } from '../build.ts';

export const GET: APIRoute = () =>
  new Response(logoSvg(season), {
    headers: { 'Content-Type': 'image/svg+xml; charset=utf-8' },
  });
