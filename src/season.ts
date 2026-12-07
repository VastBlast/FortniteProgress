interface SeasonConfig {
  /** Line above the season name, e.g. "Chapter 7" or "Infinite". */
  chapter: string;
  /** Short name used in posts, e.g. "Season 1". */
  name: string;
  /** ISO 8601 timestamps with a UTC offset, e.g. "2026-12-06T00:55Z". */
  start: string;
  end: string;
  /** Dark base as #rrggbb: backgrounds and the logo mark. */
  background: string;
  /** The season colour as #rrggbb: progress fill, frame, logo disc. */
  accent: string;
}

export interface Season extends Omit<SeasonConfig, 'start' | 'end'> {
  title: string;
  start: number;
  end: number;
}

export type Phase = 'upcoming' | 'live' | 'ended';

/** Without an offset, a date would be read in each visitor's own time zone. */
function parseTime(iso: string): number {
  const time = Date.parse(iso);
  if (!/(Z|[+-]\d\d:\d\d)$/.test(iso) || Number.isNaN(time)) {
    throw new Error(`seasons.ts: "${iso}" needs to be an ISO date with a UTC offset`);
  }
  return time;
}

function parseColor(color: string): string {
  if (!/^#[\da-f]{6}$/i.test(color)) throw new Error(`seasons.ts: "${color}" needs to be a #rrggbb colour`);
  return color;
}

export function defineSeasons(configs: SeasonConfig[]): Season[] {
  const seasons = configs.map((config) => ({
    ...config,
    title: `${config.chapter} ${config.name}`,
    start: parseTime(config.start),
    end: parseTime(config.end),
    background: parseColor(config.background),
    accent: parseColor(config.accent),
  }));
  if (seasons.length === 0) throw new Error('seasons.ts needs at least one season');
  seasons.forEach((season, i) => {
    if (season.start >= season.end) throw new Error(`${season.title} ends before it starts`);
    const previous = seasons[i - 1];
    if (previous && season.start < previous.end) {
      throw new Error(`${season.title} overlaps ${previous.title}; list seasons in order`);
    }
  });
  return seasons;
}

/** The live season, else the next one to start, else the last one. */
export function currentSeason(seasons: readonly Season[], now: number): Season {
  return seasons.find((season) => now < season.end) ?? seasons.at(-1)!;
}

export function phaseAt(season: Season, now: number): Phase {
  if (now < season.start) return 'upcoming';
  return now < season.end ? 'live' : 'ended';
}

/** Fraction of the season elapsed, 0–1. */
export function progressAt(season: Season, now: number): number {
  return Math.min(1, Math.max(0, (now - season.start) / (season.end - season.start)));
}
