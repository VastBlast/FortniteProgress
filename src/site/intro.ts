import { HOURGLASS } from '../art/mark.ts';

/** When the hourglass starts to turn over, and when its pixels leave for the frame, in seconds. */
const TURN_AT = 0.25;
const SCATTER_AT = 0.75;
/** The hourglass's height as a share of the frame's. */
const SCALE = 0.85;

type Rect = [x: number, y: number, width: number, height: number];

/** A damped spring from 0 to 1, released at `at` seconds. */
interface Spring {
  at: number;
  stiffness: number;
  damping: number;
  value: number;
  velocity: number;
}

const spring = (at: number, stiffness: number, damping: number): Spring => ({
  at,
  stiffness,
  damping,
  value: 0,
  velocity: 0,
});

function advance(s: Spring, time: number, elapsed: number) {
  if (time < s.at) return;
  s.velocity += (s.stiffness * (1 - s.value) - s.damping * s.velocity) * elapsed;
  s.value += s.velocity * elapsed;
}

const settled = (s: Spring) => Math.abs(1 - s.value) < 0.01 && Math.abs(s.velocity) < 0.15;

/** The frame's outline cut into `count` pieces, each edge getting its share by length. */
function outline([x, y, width, height]: Rect, line: number, count: number): Rect[] {
  const edges = [width, height, width, height];
  const total = 2 * (width + height);
  const shares = edges.map((length) => Math.max(1, Math.round((count * length) / total)));
  shares[0]! += count - shares.reduce((sum, n) => sum + n, 0);
  return shares.flatMap((n, edge) =>
    Array.from({ length: n }, (_, i): Rect => {
      const along = (edges[edge]! * i) / n;
      const size = edges[edge]! / n;
      if (edge === 0) return [x + along, y, size, line];
      if (edge === 1) return [x + width - line, y + along, line, size];
      if (edge === 2) return [x + width - along - size, y + height - line, size, line];
      return [x, y + height - along - size, line, size];
    }),
  );
}

/**
 * The hourglass appears where the card will be, turns over, and its pixels spring out to become the card's frame.
 * Resolves once they have settled, for the card itself to take over.
 */
export function playIntro(card: HTMLElement): Promise<void> {
  const frameStyle = getComputedStyle(card, '::before');
  const { width, height } = card.getBoundingClientRect();
  const inset: [number, number] = [parseFloat(frameStyle.left), parseFloat(frameStyle.top)];
  const frame: Rect = [inset[0], inset[1], width - 2 * inset[0], height - 2 * inset[1]];
  const line = parseFloat(frameStyle.borderLeftWidth);
  const size = Math.max(2, (frame[3] * SCALE) / HOURGLASS.length);
  const [cx, cy] = [width / 2, height / 2];

  // Turned over, each pixel's offset from the middle is mirrored; it heads for the piece of outline at its angle.
  const pixels = HOURGLASS.flatMap((row, r) =>
    row
      .split('')
      .flatMap((cell, c) =>
        cell === '#' ? [{ x: (c - row.length / 2) * size, y: (r - HOURGLASS.length / 2) * size }] : [],
      ),
  );
  const byAngle = (a: Rect, b: Rect) =>
    Math.atan2(a[1] + a[3] / 2 - cy, a[0] + a[2] / 2 - cx) - Math.atan2(b[1] + b[3] / 2 - cy, b[0] + b[2] / 2 - cx);
  const sources = pixels.map(({ x, y }): Rect => [cx - x - size, cy - y - size, size, size]).sort(byAngle);
  const targets = outline(frame, line, sources.length).sort(byAngle);
  const moves = sources.map((from, i) => ({
    from,
    to: targets[i]!,
    spring: spring(SCATTER_AT + Math.random() * 0.12, 150 + Math.random() * 60, 20),
  }));

  const canvas = card.appendChild(document.createElement('canvas'));
  canvas.className = 'intro';
  const scale = Math.min(devicePixelRatio, 2);
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  const context = canvas.getContext('2d')!;
  context.setTransform(scale, 0, 0, scale, 0, 0);
  context.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--accent');

  const appear = spring(0, 260, 17);
  const turn = spring(TURN_AT, 160, 19);
  let start = 0;
  let last = 0;

  return new Promise((resolve) => {
    const frameTick = (now: number) => {
      start ||= now;
      const time = (now - start) / 1000;
      const elapsed = Math.min(1 / 30, (now - (last || now)) / 1000);
      last = now;
      for (const s of [appear, turn, ...moves.map((m) => m.spring)]) advance(s, time, elapsed);

      context.clearRect(0, 0, width, height);
      if (time < SCATTER_AT) {
        context.save();
        context.translate(cx, cy);
        context.rotate(turn.value * Math.PI);
        context.scale(appear.value, appear.value);
        for (const { x, y } of pixels) context.fillRect(x, y, size, size);
        context.restore();
      } else {
        for (const { from, to, spring: s } of moves) {
          const at = (i: 0 | 1 | 2 | 3) => from[i] + (to[i] - from[i]) * s.value;
          context.fillRect(at(0), at(1), at(2), at(3));
        }
      }

      if (time > SCATTER_AT && moves.every((m) => settled(m.spring))) {
        resolve();
        canvas.addEventListener('transitionend', () => canvas.remove(), { once: true });
        canvas.style.opacity = '0';
        return;
      }
      requestAnimationFrame(frameTick);
    };
    requestAnimationFrame(frameTick);
  });
}
