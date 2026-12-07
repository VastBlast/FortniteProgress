import type { Season } from '../season.ts';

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

export function postText({ season, percent }: Milestone): string {
  return `Fortnite ${season.name} is ${percent}% complete.`;
}
