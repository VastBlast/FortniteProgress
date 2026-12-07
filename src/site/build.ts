import seasons from '../../seasons.ts';
import { currentSeason } from '../season.ts';

/** The season when the site was built. The browser re-resolves it live, so a deploy is never stale for long. */
export const builtAt = Date.now();
export const season = currentSeason(seasons, builtAt);
