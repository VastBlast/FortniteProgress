import type { Season } from '../season.ts';

export const cssVars = (values: Record<string, string | number>, prefix = '') =>
  Object.fromEntries(Object.entries(values).map(([name, value]) => [`--${prefix}${name}`, String(value)]));

const toLinear = (channel: number) => (channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4);
const toGamma = (channel: number) => (channel <= 0.0031308 ? 12.92 * channel : 1.055 * channel ** (1 / 2.4) - 0.055);

/**
 * The header and footer colour: the background as `color-mix(in oklab, background, black 45%)`. Black is OKLab's
 * origin, so the mix scales the colour's cube-rooted cone responses by 0.55, which is linear-light RGB by 0.55³. Worked
 * out here rather than in CSS because theme-color and the manifest need it as a plain colour.
 */
export function bandColor(background: string): string {
  const channels = [1, 3, 5].map((at) => {
    const linear = toLinear(Number.parseInt(background.slice(at, at + 2), 16) / 255) * 0.55 ** 3;
    return Math.round(toGamma(linear) * 255);
  });
  return `#${channels.map((channel) => channel.toString(16).padStart(2, '0')).join('')}`;
}

export const themeVars = ({ background, accent }: Season) =>
  cssVars({ bg: background, accent, band: bandColor(background) });
