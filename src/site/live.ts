import seasons from '../../seasons.ts';
import { currentSeason, type Phase, phaseAt, progressAt, type Season } from '../season.ts';
import { playIntro } from './intro.ts';
import { burst } from './sand.ts';
import { themeVars } from './theme.ts';

const INTRO_MS = 1200;
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const localDate = new Intl.DateTimeFormat(undefined, {
  month: 'short',
  day: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
});
const easeOut = (t: number) => 1 - (1 - t) ** 4;

const main = document.querySelector('main')!;
const field = (name: string) => main.querySelector<HTMLElement>(`[data-${name}]`)!;
const chapter = field('chapter');
const name = field('name');
const percent = field('percent');
const bar = field('bar');
const date = field('date');
const units = [...main.querySelectorAll<HTMLElement>('[data-unit]')];

/** One fixed-width cell per character, since Burbank's digits differ in width. */
function setDigits(element: HTMLElement, text: string) {
  if (element.childElementCount === 0) element.textContent = '';
  const cells = element.children;
  for (const [i, char] of text.split('').entries()) {
    const cell = cells[i] ?? element.appendChild(document.createElement('span'));
    if (cell.textContent === char) continue;
    cell.textContent = char;
    cell.className = char === '.' ? 'dot' : '';
  }
  while (cells.length > text.length) element.lastElementChild!.remove();
}

/** The bar flashes and sparks fly from its end. */
function finish() {
  const { right, top, height } = bar.getBoundingClientRect();
  burst(right, top + height / 2);
  if (!reducedMotion) bar.animate({ filter: ['brightness(2.2)', 'none'] }, { duration: 900, easing: 'ease-out' });
}

/** Runs when the season or its phase changes, including on the first frame. */
function show(season: Season, phase: Phase, target: number) {
  for (const [property, value] of Object.entries(themeVars(season))) {
    document.documentElement.style.setProperty(property, value);
  }
  main.dataset.phase = phase;
  chapter.textContent = season.chapter;
  name.textContent = season.name;
  date.setAttribute('datetime', new Date(target).toISOString());
  date.textContent = localDate.format(target);
}

let shown: { season: Season; phase: Phase } | undefined;
/** When the bar starts filling: once the intro hands the card over. */
let introStart = Number.POSITIVE_INFINITY;

function frame(time: number) {
  const now = Date.now();
  const season = currentSeason(seasons, now);
  const phase = phaseAt(season, now);
  const target = phase === 'upcoming' ? season.start : season.end;
  if (season !== shown?.season || phase !== shown.phase) {
    // Only for a season ending while the page is open, not for one that already had.
    if (shown?.phase === 'live') finish();
    shown = { season, phase };
    show(season, phase, target);
  }

  const intro = reducedMotion ? 1 : easeOut(Math.min(1, Math.max(0, time - introStart) / INTRO_MS));
  const progress = progressAt(season, now) * intro;
  bar.style.setProperty('--progress', String(progress));
  setDigits(percent, (progress * 100).toFixed(6));

  const seconds = Math.floor(Math.max(0, target - now) / 1000);
  const parts = [
    Math.floor(seconds / 86_400),
    Math.floor(seconds / 3600) % 24,
    Math.floor(seconds / 60) % 60,
    seconds % 60,
  ];
  parts.forEach((part, i) => setDigits(units[i]!, String(part).padStart(2, '0')));

  requestAnimationFrame(frame);
}

function reveal() {
  main.classList.add('ready');
  introStart = performance.now();
}

requestAnimationFrame(frame);
if (reducedMotion) reveal();
else void playIntro(main.querySelector('.card')!).then(reveal);
