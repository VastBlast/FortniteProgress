import type { Season } from '../season.ts';

export const cssVars = (values: Record<string, string | number>, prefix = '') =>
  Object.fromEntries(Object.entries(values).map(([name, value]) => [`--${prefix}${name}`, String(value)]));

export const themeVars = ({ background, accent }: Season) => cssVars({ bg: background, accent });
