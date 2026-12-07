import { createHash } from 'node:crypto';
import seasons from '../../seasons.ts';
import { brand } from '../brand.ts';
import { currentSeason, phaseAt } from '../season.ts';

/** The season when the site was built. The browser re-resolves it live, so a deploy is never stale for long. */
export const builtAt = Date.now();
export const season = currentSeason(seasons, builtAt);
export const phase = phaseAt(season, builtAt);

/** Short deterministic token so social crawlers refresh /og.png whenever the season, phase or theme changes. */
export const ogVersion = createHash('sha256')
  .update([season.title, season.start, season.end, season.background, season.accent, phase].join('|'))
  .digest('hex')
  .slice(0, 8);

export const ogImageUrl = new URL(`/og.png?v=${ogVersion}`, brand.url).href;
