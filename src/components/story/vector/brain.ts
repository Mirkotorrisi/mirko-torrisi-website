import { BRAIN } from './brain-data';

export type Curve = [number, number][];

const S = 0.1115; // the plate's 1024 units -> the board's 100
const lines = BRAIN.map((s) => ({
  kind: s[0],
  pts: s
    .slice(1)
    .split(' ')
    .map((p) => {
      const [x, y] = p.split(',').map(Number);
      return [(x - 514) * S + 50, (y - 398) * S + 40];
    }) as Curve,
}));
export const brainLines = lines;

const outline = lines.find((l) => l.kind === 'O')!.pts;

// The bowl of chapter 3 already has the brain's shape: f(p) = (r / R(angle))², where R is the brain's
// outline seen from the minimum, smoothed to its first harmonics. Every level line is that outline, smaller.
export const MIN: [number, number] = [51, 34];
const HARMONICS = 7;
const samples = Array.from({ length: 256 }, (_, i) => {
  const a = (i / 256) * 2 * Math.PI,
    [dx, dy] = [Math.cos(a), Math.sin(a)];
  let far = 0;
  outline.forEach((p, k) => {
    const q = outline[(k + 1) % outline.length];
    const [ax, ay, ex, ey] = [
      p[0] - MIN[0],
      p[1] - MIN[1],
      q[0] - p[0],
      q[1] - p[1],
    ];
    const det = ex * dy - ey * dx;
    if (Math.abs(det) < 1e-9) return;
    const r = (ex * ay - ey * ax) / det,
      u = (dx * ay - dy * ax) / det;
    if (u >= 0 && u <= 1 && r > far) far = r;
  });
  return far;
});
const waves = Array.from({ length: HARMONICS + 1 }, (_, h) => {
  let c = 0,
    s = 0;
  samples.forEach((r, i) => {
    const a = (i / 256) * 2 * Math.PI * h;
    c += (r * Math.cos(a) * (h ? 2 : 1)) / 256;
    s += (r * Math.sin(a) * 2) / 256;
  });
  return [c, s];
});
const radius = (a: number) =>
  waves.reduce(
    (r, [c, s], h) => r + c * Math.cos(a * h) + s * Math.sin(a * h),
    0
  );

const loss = (x: number, y: number) => {
  const [dx, dy] = [x - MIN[0], y - MIN[1]];
  return (Math.hypot(dx, dy) / radius(Math.atan2(dy, dx))) ** 2;
};

export const levelLine = (level: number): Curve =>
  Array.from({ length: 121 }, (_, i) => {
    const a = (i / 120) * 2 * Math.PI,
      r = radius(a) * level;
    return [MIN[0] + r * Math.cos(a), MIN[1] + r * Math.sin(a)];
  });

// Plain gradient descent on that bowl, with a rate high enough to overshoot across the narrow side.
export function descent(
  start: [number, number],
  rate: number,
  steps: number
): Curve {
  const path: Curve = [start];
  let [x, y] = start;
  const e = 1e-3;
  for (let i = 0; i < steps; i++) {
    const gx = (loss(x + e, y) - loss(x - e, y)) / (2 * e),
      gy = (loss(x, y + e) - loss(x, y - e)) / (2 * e);
    [x, y] = [x - rate * gx, y - rate * gy];
    path.push([x, y]);
  }
  return path;
}
