# Fortnite Progress

The [@FNProgress](https://x.com/FNProgress) bot and [fortniteprogress.com](https://fortniteprogress.com).

- **Bot**: posts a progress image to X at every whole percent of the season.
- **Site**: shows the season's progress live.
- **Art**: the post image, avatar and favicon are all drawn from the season's two colours.

## New season

Add an entry to the end of [`seasons.ts`](seasons.ts) and deploy. The bot and the live page switch over at its `start`, so it can be added early; redeploy once it starts to refresh the favicon and link previews.

`pnpm render [percent]` draws the newest season's post image and avatar into `out/`: use it to preview a theme, and upload `out/avatar.png` as the X profile picture when the season starts.

If Epic moves the end date, update `end` and deploy; the remaining posts follow the new date.

## Layout

```
seasons.ts      the season list: names, dates, colours
src/season.ts   season model: validation, current season, progress
src/art/        post image and logo, shared by the bot and the site
src/bot/        posting schedule and X client
src/site/       Astro site
```

## Develop

Requires Node 26 and pnpm.

| Command                 |                                                                 |
| ----------------------- | --------------------------------------------------------------- |
| `pnpm dev`              | Site at http://localhost:4321                                   |
| `pnpm build`            | Build the static site to `dist/site`                            |
| `pnpm preview`          | Serve the built site                                            |
| `pnpm bot`              | Run the bot with `.env` (see `.env.example`); it posts for real |
| `pnpm build:bot`        | Bundle the bot to `dist/bot`                                    |
| `pnpm render [percent]` | Render the newest season's post image and avatar to `out/`      |
| `pnpm check`            | Typecheck, lint and check formatting                            |
| `pnpm format`           | Format                                                          |

## Deploy

- **Site**: static. Build with `pnpm build` and serve `dist/site`; the Node and pnpm versions are pinned in `.node-version` and `package.json`, and [`_headers`](src/site/public/_headers) sets caching and security headers on hosts that read it.
- **Bot**: build the [`Dockerfile`](Dockerfile) and run it with the variables from [`.env.example`](.env.example). It is a long-running process with no ports.
