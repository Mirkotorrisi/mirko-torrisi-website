import {
  type Range,
  T,
  clamp,
  ease,
  lerp,
  rand,
  region,
  seg,
  smooth,
} from '../timeline';
import {
  type Drawing,
  attention,
  brainCurves,
  brainWeights,
  field,
  fissures,
  matrices,
} from './board';
import { type Curve, MIN } from './brain';
import { type Morph, cut, pair } from './strokes';

type Quad = number[];

const INK = '#17191b',
  ACCENT = '#1f4fd8';
const VIEW = { w: 106, h: 84 };

// Chapter 3 on a 2D canvas: the castle's outlines become matrices, the matrices the attention map, the
// map the level lines of a bowl, and the bowl a brain.
export function createStage2D(
  canvas: HTMLCanvasElement,
  lang: 'it' | 'en',
  narrow: boolean,
  font: string
) {
  const ctx = canvas.getContext('2d')!;
  const N = narrow ? 1500 : 2600;
  const base = narrow ? 1 : 1.25;

  const one = matrices(),
    two = attention(lang),
    bowl = field();
  const sOne = cut(one.curves, N),
    sTwo = cut(two.curves, N),
    sBowl = cut(bowl.curves, N),
    sBrain = cut(brainCurves, N);
  const across = (x: number, y: number): [number, number] => [x, y];
  // around the minimum, starting from the forehead, then from the centre outwards
  const around = (x: number, y: number): [number, number] => [
    Math.atan2(y - MIN[1], x - MIN[0]),
    Math.hypot(x - MIN[0], (y - MIN[1]) * 1.4),
  ];
  const toTwo = pair(sOne, sTwo, across);
  const toBowl = pair(sTwo, sBowl, around);
  const toBrain = pair(sBowl, sBrain, around);
  let fromCastle: Morph | undefined;

  // the numbers of the attention become points on the level lines, then on the folds
  const dots = two.numbers.map((_, i) => {
    const k = Math.floor(((i + rand(i)) / two.numbers.length) * N);
    return [
      toBrain.a[k * 4],
      toBrain.a[k * 4 + 1],
      toBrain.b[k * 4],
      toBrain.b[k * 4 + 1],
    ];
  });

  let W = 1,
    H = 1,
    dpr = 1;
  let quads: Quad[] = [];
  let X = (x: number) => x,
    Y = (y: number) => y,
    k = 1;

  const unit = () => {
    const r = region(W, H, T.end);
    k = Math.min(r.w / VIEW.w, r.h / VIEW.h);
    X = (x) => r.x + r.w / 2 + (x - 50) * k;
    Y = (y) => r.y + r.h / 2 + (y - 40) * k;
  };

  // The strokes of one passage at p in 0..1. `pixels`: its start is already in screen pixels.
  function strokes(m: Morph, p: number, weights?: number[], pixels = false) {
    const width = new Map<number, number[]>();
    for (let i = 0; i < N; i++) {
      const g = smooth(clamp(p * 1.5 - m.delay[i] * 0.5)),
        o = i * 4;
      const w = weights
        ? Math.round(
            lerp(base, weights[m.curve[i]] * (narrow ? 0.75 : 1), g) * 5
          ) / 5
        : base;
      let list = width.get(w);
      if (!list) width.set(w, (list = []));
      // middle, direction and length travel apart, so a stroke turns without shrinking
      const [ax, ay, bx, by] = pixels
        ? m.a.subarray(o, o + 4)
        : [X(m.a[o]), Y(m.a[o + 1]), X(m.a[o + 2]), Y(m.a[o + 3])];
      const [cx, cy, dx, dy] = [
        X(m.b[o]),
        Y(m.b[o + 1]),
        X(m.b[o + 2]),
        Y(m.b[o + 3]),
      ];
      const from = Math.atan2(by - ay, bx - ax);
      let turn = Math.atan2(dy - cy, dx - cx) - from;
      if (turn > Math.PI) turn -= 2 * Math.PI;
      if (turn < -Math.PI) turn += 2 * Math.PI;
      const half =
        lerp(Math.hypot(bx - ax, by - ay), Math.hypot(dx - cx, dy - cy), g) *
        (0.5 + 0.5 * Math.sin(g * Math.PI));
      const vx = Math.cos(from + turn * g) * half,
        vy = Math.sin(from + turn * g) * half;
      const x = lerp(ax + bx, cx + dx, g) / 2,
        y = lerp(ay + by, cy + dy, g) / 2;
      list.push(x - vx, y - vy, x + vx, y + vy);
    }
    ctx.strokeStyle = INK;
    for (const [w, l] of width) {
      ctx.lineWidth = w;
      ctx.beginPath();
      for (let i = 0; i < l.length; i += 4) {
        ctx.moveTo(l[i], l[i + 1]);
        ctx.lineTo(l[i + 2], l[i + 3]);
      }
      ctx.stroke();
    }
  }

  const text = (
    s: string,
    x: number,
    y: number,
    size: number,
    mono?: boolean
  ) => {
    ctx.font = `${mono ? 400 : 500} ${size * k}px ${mono ? 'ui-monospace, Menlo, monospace' : font}`;
    ctx.fillText(s, X(x), Y(y));
  };
  const shown = (u: number, a: number) => clamp((u * 1.08 - a) / 0.08);

  // what stands inside a drawing while it plays: the tinted cells and the words
  function inside(d: Drawing, u: number, alpha: number) {
    if (alpha <= 0) return;
    ctx.fillStyle = ACCENT;
    for (const c of d.cells) {
      ctx.globalAlpha = c.alpha * shown(u, c.a) * alpha;
      ctx.fillRect(X(c.x), Y(c.y), c.w * k, c.h * k);
    }
    for (const w of d.words) {
      ctx.globalAlpha = shown(u, w.a) * alpha;
      ctx.fillStyle = w.accent ? ACCENT : INK;
      text(w.s, w.x, w.y, w.size, w.mono);
    }
    ctx.globalAlpha = 1;
  }

  function draw(t: number) {
    const on = t > T.outline[0];
    canvas.style.visibility = on ? 'visible' : 'hidden';
    if (!on) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    ctx.lineCap = ctx.lineJoin = 'round';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const p0 = seg(t, T.cells),
      p1 = seg(t, T.toAttention),
      p2 = seg(t, T.toBowl),
      p3 = seg(t, T.brain);
    const out = (r: Range) => 1 - seg(t, [r[0], r[0] + (r[1] - r[0]) * 0.35]);
    const uOne = seg(t, T.matrices),
      uTwo = seg(t, T.attention),
      uBowl = seg(t, T.descent);
    const inOne = seg(t, [T.cells[1] - 0.12, T.cells[1]]);

    if (p0 <= 0) {
      // still the castle: its bricks' outlines, exactly over the 3D
      ctx.globalAlpha = seg(t, T.outline);
      ctx.strokeStyle = INK;
      ctx.lineWidth = base;
      ctx.beginPath();
      for (const q of quads) {
        ctx.moveTo(q[0], q[1]);
        for (let j = 2; j < 8; j += 2) ctx.lineTo(q[j], q[j + 1]);
        ctx.closePath();
      }
      ctx.stroke();
      ctx.globalAlpha = 1;
      return;
    }

    inside(one, uOne, Math.min(inOne, out(T.toAttention)));
    inside(
      two,
      uTwo,
      Math.min(
        seg(t, [T.toAttention[1] - 0.12, T.toAttention[1]]),
        out(T.toBowl)
      )
    );
    inside(
      bowl,
      uBowl,
      Math.min(seg(t, [T.toBowl[1] - 0.12, T.toBowl[1]]), out(T.brain))
    );

    if (p1 <= 0) strokes(fromCastle!, p0, undefined, true);
    else if (p2 <= 0) strokes(toTwo, p1);
    else if (p3 <= 0) strokes(toBowl, p2);
    else strokes(toBrain, p3, brainWeights);

    // the deep fissures fill with ink when the brain is there
    const deep = ease(p3, [0.86, 1]);
    if (deep > 0) {
      ctx.globalAlpha = deep;
      ctx.fillStyle = INK;
      ctx.beginPath();
      for (const f of fissures) {
        f.forEach(([x, y], i) =>
          i ? ctx.lineTo(X(x), Y(y)) : ctx.moveTo(X(x), Y(y))
        );
        ctx.closePath();
      }
      ctx.fill();
    }

    // numbers of the matrices: they leave towards the attention's
    if (p1 < 1) {
      one.numbers.forEach((d, i) => {
        const g = smooth(p1),
          to = two.numbers[(i * 7) % two.numbers.length];
        ctx.globalAlpha =
          Math.min(inOne, shown(uOne, d.a)) * (1 - seg(p1, [0.35, 0.8]));
        ctx.fillStyle = INK;
        text(
          d.s,
          lerp(d.x, to.x, g),
          lerp(d.y, to.y, g),
          lerp(d.size, to.size, g),
          true
        );
      });
    }
    // numbers of the attention -> points on the level lines -> points on the folds
    two.numbers.forEach((d, i) => {
      const alpha = shown(uTwo, d.a);
      if (alpha <= 0) return;
      const g = ease(p2, [0.1 * rand(i), 0.8 + 0.2 * rand(i)]),
        b = ease(p3, [0.25 * rand(i), 0.75 + 0.25 * rand(i + 9)]);
      const x = lerp(lerp(d.x, dots[i][0], g), dots[i][2], b),
        y = lerp(lerp(d.y, dots[i][1], g), dots[i][3], b);
      const word = 1 - seg(g, [0.4, 0.8]);
      if (word > 0) {
        ctx.globalAlpha = alpha * word;
        ctx.fillStyle = INK;
        text(d.s, x, y, d.size, true);
      }
      if (word < 1) {
        ctx.globalAlpha = alpha * (1 - word);
        ctx.fillStyle = ACCENT;
        ctx.beginPath();
        ctx.arc(X(x), Y(y), narrow ? 2 : 3.2, 0, 7);
        ctx.fill();
      }
    });

    // the descent: the path so far and the point at its end
    const trail = uBowl > 0 ? 1 - seg(p3, [0.5, 0.8]) : 0;
    if (trail > 0) {
      const path: Curve = bowl.path;
      const at = seg(uBowl, [0.05, 0.9]) * (path.length - 1),
        last = Math.min(path.length - 2, Math.floor(at));
      const x = lerp(path[last][0], path[last + 1][0], at - last),
        y = lerp(path[last][1], path[last + 1][1], at - last);
      ctx.globalAlpha = trail;
      ctx.strokeStyle = ctx.fillStyle = ACCENT;
      ctx.lineWidth = base * 1.6;
      ctx.beginPath();
      path
        .slice(0, last + 1)
        .forEach(([a, b], i) =>
          i ? ctx.lineTo(X(a), Y(b)) : ctx.moveTo(X(a), Y(b))
        );
      ctx.lineTo(X(x), Y(y));
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(X(x), Y(y), (narrow ? 5 : 8) * Math.min(1, uBowl * 12), 0, 7);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  return {
    resize(w: number, h: number) {
      W = w;
      H = h;
      dpr = Math.min(devicePixelRatio, 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      unit();
    },
    // Where the castle's front stands on the screen while the camera turns.
    follow(q: Quad[]) {
      quads = q;
    },
    // Where it stops: the strokes of the matrices start from there.
    settle(q: Quad[]) {
      quads = q;
      const sides = q.flatMap((c) =>
        [0, 2, 4, 6].map((j): Curve => [
          [c[j], c[j + 1]],
          [c[(j + 2) % 8], c[(j + 3) % 8]],
        ])
      );
      fromCastle = pair(cut(sides, N), sOne, across);
    },
    render: draw,
  };
}
