import type { Season } from '../season.ts';

const DAY = 86_400_000;

export interface Milestone {
  season: Season;
  percent: number;
  at: number;
}

/** Every whole percent of every season that is still ahead of `now`, in order. */
export function upcomingMilestones(seasons: readonly Season[], now: number): Milestone[] {
  return seasons
    .flatMap((season) =>
      Array.from({ length: 101 }, (_, percent) => ({
        season,
        percent,
        at: Math.round(season.start + ((season.end - season.start) * percent) / 100),
      })),
    )
    .filter(({ at }) => at > now);
}

export function postText({ season, percent, at }: Milestone): string {
  const days = Math.round((season.end - at) / DAY);
  const remaining = days > 0 ? ` [${days} ${days === 1 ? 'day' : 'days'} remaining]` : '';
  return `${season.name} is ${percent}% complete.${remaining}`;
}
