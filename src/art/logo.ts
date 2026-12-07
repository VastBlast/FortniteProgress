import { createCanvas, Image } from '@napi-rs/canvas';
import type { Season } from '../season.ts';
import { MARK } from './mark.ts';

/** Tonal light-to-shadow overlay, so the disc keeps a single hue. */
const SHADE =
  '<linearGradient id="shade" x1="0" y1="0" x2="1" y2="1">' +
  '<stop offset="0" stop-color="#fff" stop-opacity=".22"/>' +
  '<stop offset=".5" stop-color="#fff" stop-opacity="0"/>' +
  '<stop offset="1" stop-color="#000" stop-opacity=".28"/>' +
  '</linearGradient>';

/** Round badge: dark ring, shaded accent disc, mark. Colours can be any CSS value, var() included. */
export function logoSvg({ background, accent }: Pick<Season, 'background' | 'accent'>): string {
  return (
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000">' +
    `<defs>${SHADE}</defs>` +
    `<g style="color:${background}"><circle cx="500" cy="500" r="500" fill="currentColor"/></g>` +
    `<g style="color:${accent}">` +
    '<circle cx="500" cy="500" r="452" fill="none" stroke="currentColor" stroke-opacity=".35" stroke-width="8"/>' +
    '<circle cx="500" cy="500" r="432" fill="currentColor"/>' +
    '</g>' +
    '<circle cx="500" cy="500" r="432" fill="url(#shade)"/>' +
    `<g style="color:${background}">${MARK}</g>` +
    '</svg>'
  );
}

/** Square and opaque: X fills transparency with white, which would fringe its circular crop. */
export async function logoPng(season: Season, size = 1000): Promise<Buffer> {
  const image = new Image(size, size);
  image.src = Buffer.from(logoSvg(season));
  const canvas = createCanvas(size, size);
  const context = canvas.getContext('2d');
  context.fillStyle = season.background;
  context.fillRect(0, 0, size, size);
  context.drawImage(image, 0, 0);
  return canvas.encode('png');
}
