import { resolve } from 'node:path';
import { createCanvas, GlobalFonts, type SKRSContext2D } from '@napi-rs/canvas';
import { brand } from '../brand.ts';
import type { Season } from '../season.ts';
import { CARD } from './geometry.ts';

const FONT = 'Burbank';
if (!GlobalFonts.registerFromPath(resolve(brand.font), FONT)) throw new Error(`Missing font ${brand.font}`);

const { width: WIDTH, height: HEIGHT, line: LINE } = CARD;
const BAR = { x: CARD.bar, y: CARD.bar, width: WIDTH - 2 * CARD.bar, height: HEIGHT - 2 * CARD.bar };
const WHITE = '#ffffff';

/** The image attached to each progress post. */
export async function renderProgressCard(season: Season, percent: number): Promise<Buffer> {
  const canvas = createCanvas(WIDTH, HEIGHT);
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = season.background;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  drawFrame(ctx, season);
  drawBar(ctx, season, percent);
  return canvas.encode('png');
}

/** Square frame with the title set into its top edge and the handle into its bottom. */
function drawFrame(ctx: SKRSContext2D, { title, accent }: Season) {
  const [left, top, right, bottom, center] = [
    CARD.frame,
    CARD.frame,
    WIDTH - CARD.frame,
    HEIGHT - CARD.frame,
    WIDTH / 2,
  ];
  const topGap = drawLabel(ctx, title.toUpperCase(), CARD.title, top + LINE / 2, 1);
  const bottomGap = drawLabel(ctx, `@${brand.handle}`.toUpperCase(), CARD.footer, bottom - LINE / 2, 0.6);

  ctx.fillStyle = accent;
  ctx.fillRect(left, top, center - topGap - left, LINE);
  ctx.fillRect(center + topGap, top, right - center - topGap, LINE);
  ctx.fillRect(left, bottom - LINE, center - bottomGap - left, LINE);
  ctx.fillRect(center + bottomGap, bottom - LINE, right - center - bottomGap, LINE);
  ctx.fillRect(left, top, LINE, bottom - top);
  ctx.fillRect(right - LINE, top, LINE, bottom - top);
}

/** Centres text on a frame edge. Returns the half-width of the gap it needs: half the text, plus half an em. */
function drawLabel(ctx: SKRSContext2D, text: string, size: number, y: number, opacity: number): number {
  ctx.font = `${size}px ${FONT}`;
  const { width, actualBoundingBoxAscent: ascent, actualBoundingBoxDescent: descent } = ctx.measureText(text);
  ctx.fillStyle = WHITE;
  ctx.globalAlpha = opacity;
  ctx.textAlign = 'center';
  ctx.fillText(text, WIDTH / 2, y + (ascent - descent) / 2);
  ctx.globalAlpha = 1;
  return (width + size) / 2;
}

/** Flat track and fill, with a pixel bevel on the fill. */
function drawBar(ctx: SKRSContext2D, { accent }: Season, percent: number) {
  const { x, y, width, height } = BAR;
  const filled = (width * percent) / 100;
  ctx.fillStyle = CARD.track;
  ctx.fillRect(x, y, width, height);
  ctx.fillStyle = accent;
  ctx.fillRect(x, y, filled, height);
  ctx.fillStyle = CARD.highlight;
  ctx.fillRect(x, y, filled, CARD.bevel);
  ctx.fillStyle = CARD.shadow;
  ctx.fillRect(x, y + height - CARD.bevel, filled, CARD.bevel);
}
