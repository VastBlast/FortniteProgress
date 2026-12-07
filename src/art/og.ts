import { resolve } from 'node:path';
import { createCanvas, GlobalFonts, Image, type SKRSContext2D } from '@napi-rs/canvas';
import { brand } from '../brand.ts';
import type { Phase, Season } from '../season.ts';
import { CARD } from './geometry.ts';
import { logoSvg } from './logo.ts';

const FONT = 'Burbank';
if (!GlobalFonts.has(FONT) && !GlobalFonts.registerFromPath(resolve(brand.font), FONT)) {
  throw new Error(`Missing font ${brand.font}`);
}

export const OG = { width: 1200, height: 630 } as const;

const WHITE = '#ffffff';
const BAND_SHADE = 'rgb(0 0 0 / 45%)';
const MUTED = 'rgb(255 255 255 / 55%)';
const FRAME = { left: 96, right: 1104, top: 184, bottom: 404, line: 6, inset: 28 } as const;

/** Deterministic PRNG (Mulberry32) so builds produce byte-identical OG images. */
function mulberry32(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hashSeed(input: string): number {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function formatDate(timestamp: number): string {
  return new Date(timestamp)
    .toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' })
    .toUpperCase();
}

function drawSand(ctx: SKRSContext2D, season: Season) {
  const rand = mulberry32(hashSeed(`${season.title}|${season.start}`));
  for (let i = 0; i < 110; i++) {
    const x = Math.floor(rand() * OG.width);
    const y = Math.floor(rand() * OG.height);
    const depth = 0.25 + 0.75 * rand();
    const size = depth > 0.8 ? 4 : depth > 0.5 ? 3 : 2;
    ctx.globalAlpha = (0.1 + 0.32 * rand() ** 2) * (0.5 + depth / 2);
    ctx.fillStyle = rand() < 0.35 ? season.accent : WHITE;
    ctx.fillRect(x, y, size, size);
  }
  ctx.globalAlpha = 1;
}

function fillBand(ctx: SKRSContext2D, season: Season, points: readonly [number, number][]) {
  ctx.beginPath();
  for (const [i, [x, y]] of points.entries()) {
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fillStyle = season.background;
  ctx.fill();
  ctx.fillStyle = BAND_SHADE;
  ctx.fill();
}

function drawCenteredText(ctx: SKRSContext2D, text: string, x: number, y: number, align: 'left' | 'right') {
  const { actualBoundingBoxAscent: ascent, actualBoundingBoxDescent: descent } = ctx.measureText(text);
  ctx.textAlign = align;
  ctx.fillText(text, x, y + (ascent - descent) / 2);
}

function drawBands(ctx: SKRSContext2D, season: Season) {
  // Top and bottom slanted bands, matching .band.top and .band.bottom on the live site.
  fillBand(ctx, season, [
    [0, 0],
    [OG.width, 0],
    [OG.width, 108],
    [0, 86],
  ]);
  fillBand(ctx, season, [
    [0, 566],
    [OG.width, 588],
    [OG.width, OG.height],
    [0, OG.height],
  ]);

  // Brand badge + name on top left, domain on top right.
  const logoSize = 44;
  const logoY = 24;
  const bandMidY = logoY + logoSize / 2;
  const logo = new Image(logoSize, logoSize);
  logo.src = Buffer.from(logoSvg(season));
  ctx.drawImage(logo, FRAME.left, logoY, logoSize, logoSize);

  ctx.font = `26px ${FONT}`;
  ctx.fillStyle = WHITE;
  drawCenteredText(ctx, brand.name.toUpperCase(), FRAME.left + logoSize + 14, bandMidY, 'left');

  const host = new URL(brand.url).host.toUpperCase();
  ctx.font = `20px ${FONT}`;
  ctx.fillStyle = MUTED;
  drawCenteredText(ctx, host, FRAME.right, bandMidY, 'right');
}

function fitFontSize(ctx: SKRSContext2D, text: string, preferred: number, maxWidth: number): number {
  let size = preferred;
  while (size > 20) {
    ctx.font = `${size}px ${FONT}`;
    if (ctx.measureText(text).width <= maxWidth) return size;
    size -= 2;
  }
  return size;
}

function drawEdgeLabel(ctx: SKRSContext2D, text: string, size: number, y: number, opacity: number): number {
  ctx.font = `${size}px ${FONT}`;
  const { width, actualBoundingBoxAscent: ascent, actualBoundingBoxDescent: descent } = ctx.measureText(text);
  ctx.fillStyle = WHITE;
  ctx.globalAlpha = opacity;
  ctx.textAlign = 'center';
  ctx.fillText(text, OG.width / 2, y + (ascent - descent) / 2);
  ctx.globalAlpha = 1;
  return (width + size) / 2;
}

function drawCard(ctx: SKRSContext2D, season: Season, phase: Phase) {
  const { left, right, top, bottom, line, inset } = FRAME;
  const center = OG.width / 2;
  const maxLabelWidth = right - left - 180;

  // Dark card backdrop so sand doesn't bleed inside the frame.
  ctx.fillStyle = season.background;
  ctx.fillRect(left, top, right - left, bottom - top);

  const titleText = season.title.toUpperCase();
  const titleSize = fitFontSize(ctx, titleText, 46, maxLabelWidth);
  const topGap = drawEdgeLabel(ctx, titleText, titleSize, top + line / 2, 1);
  const bottomGap = drawEdgeLabel(ctx, `@${brand.handle}`.toUpperCase(), 24, bottom - line / 2, 0.58);

  ctx.fillStyle = season.accent;
  ctx.fillRect(left, top, center - topGap - left, line);
  ctx.fillRect(center + topGap, top, right - center - topGap, line);
  ctx.fillRect(left, bottom - line, center - bottomGap - left, line);
  ctx.fillRect(center + bottomGap, bottom - line, right - center - bottomGap, line);
  ctx.fillRect(left, top, line, bottom - top);
  ctx.fillRect(right - line, top, line, bottom - top);

  // Inner bar track matching the live site card.
  const barX = left + inset;
  const barY = top + inset;
  const barW = right - left - inset * 2;
  const barH = bottom - top - inset * 2;
  ctx.fillStyle = phase === 'ended' ? season.accent : CARD.track;
  ctx.fillRect(barX, barY, barW, barH);
  if (phase === 'ended') {
    const bevel = 10;
    ctx.fillStyle = CARD.highlight;
    ctx.fillRect(barX, barY, barW, bevel);
    ctx.fillStyle = CARD.shadow;
    ctx.fillRect(barX, barY + barH - bevel, barW, bevel);
  }

  const headline =
    phase === 'upcoming'
      ? 'LIVE LAUNCH COUNTDOWN'
      : phase === 'ended'
        ? 'SEASON COMPLETE'
        : 'LIVE PROGRESS & COUNTDOWN';
  const headlineSize = fitFontSize(ctx, headline, 54, barW - 64);
  ctx.font = `${headlineSize}px ${FONT}`;
  const metrics = ctx.measureText(headline);
  ctx.fillStyle = phase === 'ended' ? season.background : WHITE;
  ctx.textAlign = 'center';
  ctx.fillText(
    headline,
    center,
    barY + barH / 2 + (metrics.actualBoundingBoxAscent - metrics.actualBoundingBoxDescent) / 2,
  );
}

function drawDateLine(ctx: SKRSContext2D, season: Season, phase: Phase) {
  const prefix = phase === 'upcoming' ? 'STARTS ' : phase === 'ended' ? 'ENDED ' : 'ENDS ';
  const dateText = formatDate(phase === 'upcoming' ? season.start : season.end);
  const suffix = ' (UTC)';

  ctx.font = `32px ${FONT}`;
  const prefixW = ctx.measureText(prefix).width;
  const dateW = ctx.measureText(dateText).width;
  const suffixW = ctx.measureText(suffix).width;
  const totalW = prefixW + dateW + suffixW;
  let x = (OG.width - totalW) / 2;
  const y = 486;

  ctx.textAlign = 'left';
  ctx.fillStyle = MUTED;
  ctx.fillText(prefix, x, y);
  x += prefixW;
  ctx.fillStyle = WHITE;
  ctx.fillText(dateText, x, y);
  x += dateW;
  ctx.fillStyle = MUTED;
  ctx.fillText(suffix, x, y);
}

/** 1200×630 Open Graph / X large-summary social preview card, drawn in the site's exact visual language. */
export async function renderOgCard(season: Season, phase: Phase): Promise<Buffer> {
  const canvas = createCanvas(OG.width, OG.height);
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = season.background;
  ctx.fillRect(0, 0, OG.width, OG.height);

  drawSand(ctx, season);
  drawBands(ctx, season);
  drawCard(ctx, season, phase);
  drawDateLine(ctx, season, phase);

  return canvas.encode('png');
}
