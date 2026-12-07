/**
 * Pixel sand drifting down behind the page, as through the hourglass. Each grain falls along its own path and is held
 * to it by a spring: a moving pointer pushes grains aside and they settle back, and nearer grains slide further as the
 * pointer moves, so the field has depth. When a season ends, `burst` throws sparks over the page from the finish line
 * and sends a ring out through the sand.
 */

const DENSITY = 1 / 6500;
const MOST = 400;
/** Fall speed of the nearest grains, in px a second. */
const FALL = 16;
/** How far the nearest grains slide as the pointer crosses the page. */
const PARALLAX = 14;
/** The spring holding a grain to its path, and its damping. */
const HOLD = 18;
const DAMPING = 5;
/** How far a moving pointer pushes grains, and how hard at its fastest. */
const WAKE_REACH = 80;
const WAKE = 2400;
const FASTEST = 1600;
/** The finish: how fast its ring runs through the sand, how hard and how far it throws grains, and its sparks. */
const RING_SPEED = 1400;
const RING_THROW = 520;
const RING_CARRY = 260;
const SPARKS = 140;
const GRAVITY = 1100;

interface Grain {
  /** Across the page as a fraction of its width, so a resize keeps the spread. */
  across: number;
  y: number;
  depth: number;
  size: number;
  light: number;
  accent: boolean;
  sway: number;
  dx: number;
  dy: number;
  vx: number;
  vy: number;
  /** When the finish ring reaches it; 0 when none is on its way. */
  hitAt: number;
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  fade: number;
  size: number;
  accent: boolean;
}

const canvas = document.querySelector<HTMLCanvasElement>('canvas.sand')!;
const context = canvas.getContext('2d')!;
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const pointer = { x: 0, y: 0, speed: 0, at: 0 };
const slide = { x: 0, y: 0, toX: 0, toY: 0 };
let width = 0;
let height = 0;
let accent = '';
let grains: Grain[] = [];
let sparks: Spark[] = [];
/** The layer sparks fly on, over the page; it exists only while they do. */
let air: CanvasRenderingContext2D | undefined;
const ring = { x: 0, y: 0 };

function grain(y: number): Grain {
  const depth = 0.25 + 0.75 * Math.random();
  return {
    across: Math.random(),
    y,
    depth,
    size: depth > 0.8 ? 3 : depth > 0.5 ? 2 : 1.5,
    light: (0.12 + 0.4 * Math.random() ** 2) * (0.5 + depth / 2),
    accent: Math.random() < 0.35,
    sway: Math.random() * Math.PI * 2,
    dx: 0,
    dy: 0,
    vx: 0,
    vy: 0,
    hitAt: 0,
  };
}

function fit(layer: CanvasRenderingContext2D) {
  const scale = Math.min(devicePixelRatio, 2);
  layer.canvas.width = Math.round(width * scale);
  layer.canvas.height = Math.round(height * scale);
  layer.setTransform(scale, 0, 0, scale, 0, 0);
}

function resize() {
  width = innerWidth;
  height = innerHeight;
  fit(context);
  if (air) fit(air);
  const count = Math.min(MOST, Math.round(width * height * DENSITY));
  grains = grains.slice(0, count);
  while (grains.length < count) grains.push(grain(Math.random() * height));
}

function readAccent() {
  accent = getComputedStyle(document.documentElement).getPropertyValue('--accent');
}

function follow(event: PointerEvent) {
  const elapsed = Math.max(1, event.timeStamp - pointer.at) / 1000;
  const distance = Math.hypot(event.clientX - pointer.x, event.clientY - pointer.y);
  if (pointer.at) pointer.speed += (Math.min(FASTEST, distance / elapsed) - pointer.speed) * 0.4;
  Object.assign(pointer, { x: event.clientX, y: event.clientY, at: event.timeStamp });
  slide.toX = (event.clientX / width) * 2 - 1;
  slide.toY = (event.clientY / height) * 2 - 1;
}

export function burst(x: number, y: number) {
  if (reducedMotion) return;
  const now = performance.now();
  Object.assign(ring, { x, y });
  for (const g of grains) g.hitAt = now + (Math.hypot(g.across * width + g.dx - x, g.y + g.dy - y) / RING_SPEED) * 1000;
  if (!air) {
    const layer = document.createElement('canvas');
    layer.className = 'sparks';
    layer.setAttribute('aria-hidden', 'true');
    document.body.append(layer);
    air = layer.getContext('2d')!;
    fit(air);
  }
  for (let i = 0; i < SPARKS; i++) {
    const angle = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.5;
    const speed = 200 + 700 * Math.random();
    sparks.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 1,
      fade: 0.4 + 0.4 * Math.random(),
      size: Math.random() < 0.3 ? 4 : 3,
      accent: Math.random() < 0.6,
    });
  }
}

function step(now: number, elapsed: number) {
  if (now - pointer.at > 90) pointer.speed *= Math.max(0, 1 - elapsed * 9);
  slide.x += (slide.toX - slide.x) * Math.min(1, elapsed * 4);
  slide.y += (slide.toY - slide.y) * Math.min(1, elapsed * 4);
  const push = WAKE * (pointer.speed / FASTEST);

  for (const g of grains) {
    g.y += FALL * g.depth * elapsed;
    if (g.y > height + 8) Object.assign(g, grain(-8));

    if (g.hitAt && now >= g.hitAt) {
      g.hitAt = 0;
      const outX = g.across * width + g.dx - ring.x;
      const outY = g.y + g.dy - ring.y;
      const out = Math.hypot(outX, outY) || 1;
      const thrown = RING_THROW * Math.exp(-out / RING_CARRY);
      g.vx += (outX / out) * thrown;
      g.vy += (outY / out) * thrown;
    }

    let ax = -HOLD * g.dx - DAMPING * g.vx;
    let ay = -HOLD * g.dy - DAMPING * g.vy;
    const fromX = g.across * width + g.dx - pointer.x;
    const fromY = g.y + g.dy - pointer.y;
    const from = Math.hypot(fromX, fromY);
    if (push > 1 && from < WAKE_REACH * 3 && from > 0.01) {
      const felt = (push * Math.exp(-(from * from) / (2 * WAKE_REACH * WAKE_REACH))) / from;
      ax += fromX * felt;
      ay += fromY * felt;
    }
    g.vx += ax * elapsed;
    g.vy += ay * elapsed;
    g.dx += g.vx * elapsed;
    g.dy += g.vy * elapsed;
  }

  for (const s of sparks) {
    s.vy += GRAVITY * elapsed;
    s.vx *= 1 - elapsed;
    s.x += s.vx * elapsed;
    s.y += s.vy * elapsed;
    s.life -= s.fade * elapsed;
  }
  sparks = sparks.filter((s) => s.life > 0 && s.y < height + 8);
}

function draw(seconds: number) {
  context.clearRect(0, 0, width, height);
  for (const tint of [false, true]) {
    context.fillStyle = tint ? accent : '#fff';
    for (const g of grains) {
      if (g.accent !== tint) continue;
      const x = g.across * width + g.dx + Math.sin(seconds * 0.6 + g.sway) * 4 * g.depth - slide.x * PARALLAX * g.depth;
      const y = g.y + g.dy - slide.y * PARALLAX * g.depth;
      context.globalAlpha = g.light;
      context.fillRect(x, y, g.size, g.size);
    }
  }

  if (!air) return;
  air.clearRect(0, 0, width, height);
  for (const s of sparks) {
    air.globalAlpha = s.life;
    air.fillStyle = s.accent ? accent : '#fff';
    air.fillRect(s.x, s.y, s.size, s.size);
  }
  if (sparks.length === 0) {
    air.canvas.remove();
    air = undefined;
  }
}

readAccent();
new MutationObserver(readAccent).observe(document.documentElement, { attributeFilter: ['style'] });
resize();
addEventListener('resize', () => {
  resize();
  if (reducedMotion) draw(0);
});

if (reducedMotion) {
  draw(0);
} else {
  addEventListener('pointermove', follow, { passive: true });
  let last = performance.now();
  const frame = (now: number) => {
    // Capped, so a tab coming back does not throw the grains.
    step(now, Math.min(0.05, (now - last) / 1000));
    draw(now / 1000);
    last = now;
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
