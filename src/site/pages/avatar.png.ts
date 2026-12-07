import type { APIRoute } from 'astro';
import { logoPng } from '../../art/logo.ts';
import { season } from '../build.ts';

/** Served for link previews and home-screen icons, and the image to upload as the X avatar. */
export const GET: APIRoute = async () => new Response(new Uint8Array(await logoPng(season)));
