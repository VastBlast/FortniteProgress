import { defineSeasons } from './src/season.ts';

// Add each new season to the end; the post image, avatar, favicon and site are all
// drawn from these entries. The bot and the live page switch over at a season's
// start, so it can be added early. Redeploy once it starts to refresh the favicon
// and link previews.
export default defineSeasons([
  {
    chapter: 'Infinite',
    name: 'Season 1',
    start: '2026-12-06T00:55:00Z',
    end: '2027-03-03T07:00:00Z',
    background: '#0e0b1f',
    accent: '#8b5cf6',
  },
]);
