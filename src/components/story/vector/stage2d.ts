import { T, clamp, ease, lerp, rand, region, seg, smooth } from '../timeline';
import { GAP, PH, PW, buildBoard } from './board';
import { brainSegments } from './brain';

type Quad = number[];
type View = { cx: number; cy: number; w: number; h: number };

const INK = '#17191b',
  ACCENT = '#1f4fd8';

// Chapter 3 on a 2D canvas, from the castle's outlines to the brain.
export function createStage2D(
  canvas: HTMLCanvasElement,
  lang: 'it' | 'en',
  narrow: boolean,
  font: string
) {
  const ctx = canvas.getContext('2d')!;
  const board = buildBoard(lang, narrow);
  const { segs, labels, fills, movers } = board;
  const mid = [board.w / 2, board.h / 2];
  const BS = narrow ? 1.05 : 1.3; // the brain's size on the board

  // Each segment and each number gets its place in the brain. Pairing by position from left to right
  // keeps the flight short; some noise mixes the drawings together.
  const homes = brainSegments(segs.length);
  while (homes.length < segs.length) homes.push(homes[homes.length - 1]);
  const byX = (x: (i: number) => number, noise: number, n: number) => {
    const key = Array.from(
      { length: n },
      (_, i) => x(i) + (rand(i) - 0.5) * noise
    );
    return key.map((_, i) => i).sort((a, b) => key[a] - key[b]);
  };
  const from = byX((i) => segs[i].x1, board.w * 0.5, segs.length);
  const to = byX((i) => homes[i][0], 30, segs.length);
  const target: number[][] = [];
  from.forEach((si, k) => {
    const h = homes[to[k]].map((v, j) => mid[j % 2] + v * BS);
    const g = segs[si];
    const same =
      (g.x2 - g.x1) * (h[2] - h[0]) + (g.y2 - g.y1) * (h[3] - h[1]) >= 0;
    target[si] = same ? h : [h[2], h[3], h[0], h[1]];
  });
  const dots = labels.map((_, i) => {
    const h = homes[Math.floor(rand(i + 7) * homes.length)];
    return [mid[0] + h[0] * BS, mid[1] + h[1] * BS];
  });

  let W = 1,
    H = 1,
    dpr = 1;
  let quads: Quad[] = [];

  const panelView = (p: number): View => {
    const [x, y] = board.origin(p);
    return { cx: x + PW / 2, cy: y + PH / 2, w: PW + 6, h: PH + 6 };
  };
  const whole: View = {
    cx: mid[0],
    cy: mid[1],
    w: board.w + GAP / 2,
    h: board.h + GAP / 2,
  };
  const brainView: View = { cx: mid[0], cy: mid[1], w: 178 * BS, h: 156 * BS };
  const mix = (a: View, b: View, k: number): View => ({
    cx: lerp(a.cx, b.cx, k),
    cy: lerp(a.cy, b.cy, k),
    w: lerp(a.w, b.w, k),
    h: lerp(a.h, b.h, k),
  });

  function view(t: number): View {
    let v = panelView(0);
    for (let p = 1; p < 6; p++)
      v = mix(
        v,
        panelView(p),
        ease(t, [T.panels[p][0] - 0.04, T.panels[p][0] + 0.12])
      );
    v = mix(v, whole, ease(t, T.board));
    return mix(v, brainView, ease(t, T.brain));
  }

  function draw(t: number) {
    const on = t > T.outline[0];
    canvas.style.visibility = on ? 'visible' : 'hidden';
    if (!on) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = narrow ? 1 : 1.25;

    const r = region(W, H, t),
      v = view(t);
    const k = Math.min(r.w / v.w, r.h / v.h);
    const X = (x: number) => r.x + r.w / 2 + (x - v.cx) * k;
    const Y = (y: number) => r.y + r.h / 2 + (y - v.cy) * k;

    // the castle's front turns into the cells of the matrices
    const cellsIn = seg(t, T.cells);
    if (cellsIn < 1) {
      ctx.strokeStyle = INK;
      ctx.globalAlpha = seg(t, T.outline);
      ctx.beginPath();
      quads.forEach((quad, i) => {
        const c = (i % board.cells) * 4;
        const m = smooth(clamp(cellsIn * 1.5 - rand(i) * 0.5));
        for (let j = 0; j < 4; j++) {
          const g = segs[c + j];
          const x = lerp(quad[j * 2], X(g.x1), m),
            y = lerp(quad[j * 2 + 1], Y(g.y1), m);
          if (j) ctx.lineTo(x, y);
          else ctx.moveTo(x, y);
        }
        ctx.closePath();
      });
      ctx.stroke();
      ctx.globalAlpha = 1;
    }

    const back = ease(t, T.board);
    const u = T.panels.map(([a, b]) => seg(t, [a + 0.06, b - 0.12]));
    // alone while it plays, faded while the next ones play, back with the whole board
    const shown = T.panels.map((range, p) =>
      p === 5 ? 1 : Math.max(1 - ease(t, [range[1] - 0.1, range[1]]), back)
    );
    const brain = seg(t, T.brain);
    const away = 1 - seg(brain, [0, 0.22]);
    const grow = (p: number, a: number) => clamp((u[p] * 1.12 - a) / 0.12);

    if (away > 0) {
      ctx.fillStyle = ACCENT;
      for (const f of fills) {
        const g = grow(f.p, f.a);
        if (g <= 0) continue;
        ctx.globalAlpha = f.alpha * g * shown[f.p] * away;
        ctx.fillRect(
          X(f.x),
          Y(f.y),
          f.w * k * (f.h < 8 && f.p === 3 ? g : 1),
          f.h * k
        );
      }
    }

    // lines: one path per colour and opacity
    const paths = new Map<string, number[]>();
    segs.forEach((g, i) => {
      const cell = i < board.cells * 4;
      const w = cell ? (cellsIn >= 1 ? 1 : 0) : grow(g.p, g.a);
      const alpha = shown[g.p];
      if (w <= 0 || alpha <= 0) return;
      let { x1, y1 } = g;
      let x2 = lerp(x1, g.x2, w),
        y2 = lerp(y1, g.y2, w);
      if (brain > 0) {
        const m = smooth(clamp(brain * 1.6 - rand(i + 3) * 0.6));
        const h = target[i];
        const arc = Math.sin(m * Math.PI) * (rand(i + 5) - 0.5) * 50;
        const nx = -(h[1] - y1),
          ny = h[0] - x1,
          l = Math.hypot(nx, ny) || 1;
        const dx = (nx / l) * arc,
          dy = (ny / l) * arc;
        [x1, y1, x2, y2] = [
          lerp(x1, h[0], m) + dx,
          lerp(y1, h[1], m) + dy,
          lerp(x2, h[2], m) + dx,
          lerp(y2, h[3], m) + dy,
        ];
      }
      const key = `${g.c}|${alpha.toFixed(2)}`;
      let list = paths.get(key);
      if (!list) paths.set(key, (list = []));
      list.push(X(x1), Y(y1), X(x2), Y(y2));
    });
    for (const [key, l] of paths) {
      const [c, alpha] = key.split('|');
      ctx.strokeStyle = c === '1' ? ACCENT : INK;
      ctx.globalAlpha = Number(alpha);
      ctx.beginPath();
      for (let i = 0; i < l.length; i += 4) {
        ctx.moveTo(l[i], l[i + 1]);
        ctx.lineTo(l[i + 2], l[i + 3]);
      }
      ctx.stroke();
    }

    // numbers and words: they travel too, and end as points on the folds
    ctx.textBaseline = 'middle';
    labels.forEach((d, i) => {
      const g = grow(d.p, d.a) * shown[d.p];
      if (g <= 0) return;
      const m = brain > 0 ? smooth(clamp(brain * 1.6 - rand(i + 11) * 0.6)) : 0;
      const x = X(lerp(d.x, dots[i][0], m)),
        y = Y(lerp(d.y, dots[i][1], m));
      ctx.fillStyle = d.c || m > 0.6 ? ACCENT : INK;
      const word = 1 - seg(m, [0.45, 0.9]);
      if (word > 0) {
        ctx.globalAlpha = g * word;
        ctx.textAlign = d.align;
        const size = d.size * k * lerp(1, 0.6, m);
        ctx.font = `${d.mono ? 400 : 500} ${size}px ${d.mono ? 'ui-monospace, Menlo, monospace' : font}`;
        ctx.fillText(d.s, x, y);
      }
      if (word < 1) {
        ctx.globalAlpha = g * (1 - word);
        ctx.beginPath();
        ctx.arc(x, y, narrow ? 1.6 : 2.4, 0, 7);
        ctx.fill();
      }
    });

    for (const mv of movers) {
      const g = seg(u[mv.p], [mv.from, mv.to]);
      const alpha = Math.min(1, g * 20) * shown[mv.p] * away;
      if (alpha <= 0) continue;
      const [ox, oy] = board.origin(mv.p);
      const at = g * (mv.path.length - 1),
        i = Math.min(mv.path.length - 2, Math.floor(at));
      const x = lerp(mv.path[i][0], mv.path[i + 1][0], at - i),
        y = lerp(mv.path[i][1], mv.path[i + 1][1], at - i);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = ACCENT;
      ctx.beginPath();
      ctx.arc(X(ox + x), Y(oy + y), 1.5 * k, 0, 7);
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
    },
    // Where the castle's front stands on the screen at a given moment (from the 3D camera).
    setOutlines(q: Quad[]) {
      quads = q;
    },
    render: draw,
  };
}
