import { mkdir, writeFile } from 'node:fs/promises';
import seasons from '../seasons.ts';
import { renderProgressCard } from '../src/art/card.ts';
import { logoPng } from '../src/art/logo.ts';

// The newest season, so a season added ahead of time can be previewed before it starts.
const season = seasons.at(-1)!;
const percent = Number(process.argv[2] ?? 50);
if (!Number.isInteger(percent) || percent < 0 || percent > 100) throw new Error('Usage: pnpm render [0-100]');

await mkdir('out', { recursive: true });
await writeFile('out/progress.png', await renderProgressCard(season, percent));
await writeFile('out/avatar.png', await logoPng(season));
console.log(`Rendered ${season.title} at ${percent}% to out/`);
