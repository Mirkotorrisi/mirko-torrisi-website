import { rand } from '../timeline';

// The six drawings of chapter 3 as plain data, on one board. Every line is a short segment, so the
// same segments that draw the charts can later travel and draw the brain. The numbers are computed.
export const PW = 100,
  PH = 80,
  GAP = 16;

export type Seg = {
  p: number;
  a: number;
  c: 0 | 1;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
};
export type Label = {
  p: number;
  a: number;
  c: 0 | 1;
  s: string;
  x: number;
  y: number;
  size: number;
  mono: boolean;
  align: CanvasTextAlign;
};
export type Fill = {
  p: number;
  a: number;
  x: number;
  y: number;
  w: number;
  h: number;
  alpha: number;
};
// A mark that moves inside a panel while it plays: positions along u in 0..1.
export type Mover = {
  p: number;
  path: [number, number][];
  from: number;
  to: number;
};

export type Board = {
  cols: number;
  rows: number;
  w: number;
  h: number;
  segs: Seg[];
  labels: Label[];
  fills: Fill[];
  movers: Mover[];
  cells: number; // the first `cells` groups of four segments are the matrices' cells
  origin: (p: number) => [number, number];
};

const WORDS = {
  it: {
    tokens: ['il', 'gatto', 'beve', 'latte'],
    ask: 'Il gatto beve il…',
    next: ['latte', 'tè', 'caffè', 'mare', 'sole'],
    q: 'domanda',
    near: 'vicini',
    nodes: ['Domanda', 'Piano', 'Strumento', 'Verifica', 'Risposta'],
    retry: 'riprova',
    ok: 'ok',
  },
  en: {
    tokens: ['the', 'cat', 'drinks', 'milk'],
    ask: 'The cat drinks the…',
    next: ['milk', 'tea', 'coffee', 'sea', 'sun'],
    q: 'query',
    near: 'nearest',
    nodes: ['Question', 'Plan', 'Tool', 'Check', 'Answer'],
    retry: 'retry',
    ok: 'ok',
  },
};

const softmax = (v: number[]) => {
  const e = v.map(Math.exp),
    s = e.reduce((a, b) => a + b, 0);
  return e.map((x) => x / s);
};
const mul = (A: number[][], B: number[][]) =>
  A.map((r) => B[0].map((_, j) => r.reduce((s, v, k) => s + v * B[k][j], 0)));

export function buildBoard(lang: 'it' | 'en', narrow: boolean): Board {
  const W = WORDS[lang];
  const cols = narrow ? 2 : 3,
    rows = narrow ? 3 : 2;
  const segs: Seg[] = [],
    labels: Label[] = [],
    fills: Fill[] = [],
    movers: Mover[] = [];
  const origin = (p: number): [number, number] => [
    (p % cols) * (PW + GAP),
    Math.floor(p / cols) * (PH + GAP),
  ];

  let p = 0,
    ox = 0,
    oy = 0;
  const panel = (i: number) => {
    p = i;
    [ox, oy] = origin(i);
  };
  const line = (pts: [number, number][], a = 0, c: 0 | 1 = 0, spread = 0) =>
    pts.slice(1).forEach(([x, y], i) =>
      segs.push({
        p,
        c,
        a: a + (spread * i) / pts.length,
        x1: ox + pts[i][0],
        y1: oy + pts[i][1],
        x2: ox + x,
        y2: oy + y,
      })
    );
  // a straight line in short pieces
  const straight = (
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    a = 0,
    c: 0 | 1 = 0,
    n = 8
  ) =>
    line(
      Array.from({ length: n + 1 }, (_, i) => [
        x1 + ((x2 - x1) * i) / n,
        y1 + ((y2 - y1) * i) / n,
      ]),
      a,
      c,
      0.08
    );
  const rect = (
    x: number,
    y: number,
    w: number,
    h: number,
    a = 0,
    c: 0 | 1 = 0
  ) =>
    line(
      [
        [x, y],
        [x + w, y],
        [x + w, y + h],
        [x, y + h],
        [x, y],
      ],
      a,
      c
    );
  const circle = (
    x: number,
    y: number,
    r: number,
    a = 0,
    c: 0 | 1 = 0,
    n = 10
  ) =>
    line(
      Array.from({ length: n + 1 }, (_, i) => [
        x + r * Math.cos((i / n) * 2 * Math.PI),
        y + r * Math.sin((i / n) * 2 * Math.PI),
      ]),
      a,
      c
    );
  const text = (
    s: string,
    x: number,
    y: number,
    size = 4,
    a = 0,
    c: 0 | 1 = 0,
    mono = false,
    align: CanvasTextAlign = 'center'
  ) => labels.push({ p, a, c, s, x: ox + x, y: oy + y, size, mono, align });
  const fill = (
    x: number,
    y: number,
    w: number,
    h: number,
    alpha: number,
    a: number
  ) => fills.push({ p, a, x: ox + x, y: oy + y, w, h, alpha });
  const grid = (
    M: number[][],
    x: number,
    y: number,
    s: number,
    a: (i: number, j: number) => number,
    digits = 0,
    frame = 0
  ) =>
    M.forEach((r, i) =>
      r.forEach((v, j) => {
        rect(x + j * s, y + i * s, s, s, frame);
        text(
          v.toFixed(digits),
          x + (j + 0.5) * s,
          y + (i + 0.5) * s,
          digits ? s * 0.34 : s * 0.46,
          a(i, j),
          0,
          true
        );
      })
    );

  // 1. A x B = C, one product at a time
  panel(0);
  const A = [
      [2, 0, 1],
      [1, 3, 0],
      [0, 1, 2],
    ],
    B = [
      [1, 2, 0],
      [0, 1, 3],
      [2, 0, 1],
    ],
    C = mul(A, B);
  const s = 8.6;
  grid(A, 2, 27, s, () => 0.05);
  grid(B, 37, 27, s, () => 0.05);
  grid(C, 72, 27, s, (i, j) => 0.2 + (i * 3 + j) * 0.075);
  const cells = 27;
  text('×', 32.4, 40, 7, 0.05);
  text('=', 67.4, 40, 7, 0.05);
  C.forEach((r, i) =>
    r.forEach((_, j) =>
      fill(72 + j * s, 27 + i * s, s, s, 0.14, 0.2 + (i * 3 + j) * 0.075)
    )
  );

  // 2. attention: Q and K give the scores, softmax the map, the map mixes V
  panel(1);
  const Q = [
      [1.2, 0.1],
      [0.3, 1.4],
      [0.9, 0.9],
      [0.2, 1.1],
    ],
    K = [
      [1, 0.2],
      [0.2, 1.5],
      [0.8, 0.4],
      [0.1, 1.3],
    ],
    V = [
      [1, 0],
      [0, 1],
      [1, 1],
      [0, 2],
    ];
  const map = mul(
    Q,
    K[0].map((_, j) => K.map((r) => r[j]))
  ).map((r) => softmax(r.map((v) => (v / Math.SQRT2) * 2.4)));
  grid(Q, 2, 8, 6.5, () => 0.05, 1);
  text('Q', 8.5, 4, 4.5, 0.02, 1);
  grid(K, 2, 44, 6.5, () => 0.15, 1, 0.1);
  text('K', 8.5, 40, 4.5, 0.12, 1);
  text('softmax(QKᵀ / √d)', 50, 11, 4.2, 0.28, 0, true);
  straight(17, 21, 28, 34, 0.25);
  straight(17, 57, 28, 46, 0.25);
  const ms = 10.5;
  map.forEach((r, i) => {
    text(W.tokens[i], 50 + (i - 1.5) * ms, 18.4, 2.8, 0.3);
    r.forEach((v, j) => {
      const a = 0.34 + (i * 4 + j) * 0.022;
      rect(29 + j * ms, 21 + i * ms, ms, ms, 0.3);
      fill(29 + j * ms, 21 + i * ms, ms, ms, v, a);
      text(
        v.toFixed(2),
        29 + (j + 0.5) * ms,
        21 + (i + 0.5) * ms,
        3,
        a,
        0,
        true
      );
    });
  });
  grid(V, 82, 8, 6.5, () => 0.72, 1, 0.68);
  text('V', 88.5, 4, 4.5, 0.68, 1);
  grid(mul(map, V), 82, 44, 6.5, (i) => 0.8 + i * 0.03, 1, 0.76);
  text('Σ', 88.5, 40, 4.5, 0.76, 1);
  straight(71, 42, 81, 56, 0.72);

  // 3. gradient descent on a tilted bowl
  panel(2);
  const min: [number, number] = [58, 46];
  const [ca, sa] = [Math.cos(-0.45), Math.sin(-0.45)];
  const world = (u: number, v: number): [number, number] => [
    min[0] + u * ca - v * sa,
    min[1] + u * sa + v * ca,
  ];
  for (let k = 1; k <= 7; k++) {
    const r = k * k * 0.42 + k * 2.6;
    line(
      Array.from({ length: 45 }, (_, i) =>
        world(
          r * Math.cos((i / 44) * 2 * Math.PI) * 0.98,
          r * 0.5 * Math.sin((i / 44) * 2 * Math.PI)
        )
      ),
      0.3 - k * 0.04,
      0,
      0.12
    );
  }
  let g = [-36, 13];
  const trail: [number, number][] = [world(g[0], g[1])];
  for (let i = 0; i < 16; i++) {
    // f = u² + 4v² (the ellipses above are its level lines), learning rate 0.21
    g = [g[0] - 0.21 * 2 * g[0], g[1] - 0.21 * 8 * g[1]];
    trail.push(world(g[0], g[1]));
  }
  line(trail, 0.35, 1, 0.55);
  movers.push({ p, path: trail, from: 0.35, to: 0.95 });
  text('θ ← θ − η∇L(θ)', 2, 76, 4.2, 0.35, 0, true, 'left');

  // 4. next token
  panel(3);
  text(W.ask, 2, 10, 6, 0.02, 0, false, 'left');
  softmax([3.1, 1.9, 1.5, 0.2, -0.3]).forEach((v, i) => {
    const y = 21 + i * 11.5,
      a = 0.12 + i * 0.12;
    text(W.next[i], 22, y + 3.8, 4.4, a, i ? 0 : 1, false, 'right');
    rect(26, y, v * 78, 7.6, a, i ? 0 : 1);
    fill(26, y, v * 78, 7.6, i ? 0.1 : 0.6, a);
    text(
      `${Math.round(v * 100)}%`,
      29 + v * 78,
      y + 3.8,
      3.8,
      a + 0.05,
      0,
      true,
      'left'
    );
  });

  // 5. embeddings: the question and its nearest points
  panel(4);
  straight(4, 76, 98, 76, 0, 0, 14);
  straight(4, 76, 4, 4, 0, 0, 12);
  const pts: [number, number][] = Array.from({ length: 30 }, (_, i) => {
    const [cx, cy] = [
      [28, 26],
      [70, 30],
      [52, 60],
    ][i % 3];
    return [cx + (rand(i) - 0.5) * 30, cy + (rand(i + 40) - 0.5) * 24];
  });
  const ask: [number, number] = [62, 38];
  pts.forEach(([x, y], i) => circle(x, y, 1.2, 0.08 + i * 0.012));
  circle(...ask, 2.4, 0.5, 1, 14);
  text(W.q, ask[0], ask[1] - 5.5, 4, 0.5, 1);
  [...pts]
    .sort(
      (a, b) =>
        Math.hypot(a[0] - ask[0], a[1] - ask[1]) -
        Math.hypot(b[0] - ask[0], b[1] - ask[1])
    )
    .slice(0, 4)
    .forEach(([x, y], i) =>
      straight(ask[0], ask[1], x, y, 0.6 + i * 0.07, 1, 6)
    );
  text(`${W.near}: k = 4`, 98, 71, 3.6, 0.85, 0, true, 'right');

  // 6. the agent: a loop that leaves only when the check passes
  panel(5);
  const box: [number, number][] = [
    [14, 14],
    [50, 14],
    [84, 40],
    [50, 66],
    [14, 66],
  ];
  box.forEach(([x, y], i) => {
    rect(x - 13, y - 6, 26, 12, 0.05 + i * 0.12, i === 3 ? 1 : 0);
    text(W.nodes[i], x, y, 4.2, 0.07 + i * 0.12);
  });
  const arrow = (
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    a: number,
    c: 0 | 1 = 0
  ) => {
    straight(x1, y1, x2, y2, a, c, 7);
    const k = Math.atan2(y2 - y1, x2 - x1);
    for (const d of [2.6, -2.6])
      line(
        [
          [x2, y2],
          [x2 + 3 * Math.cos(k + d), y2 + 3 * Math.sin(k + d)],
        ],
        a + 0.08,
        c
      );
  };
  arrow(27, 14, 37, 14, 0.12);
  arrow(63, 16, 82, 34, 0.24);
  arrow(82, 46, 63, 64, 0.36);
  arrow(50, 60, 50, 20, 0.5, 1);
  arrow(37, 66, 27, 66, 0.62);
  text(W.retry, 47.5, 40, 3.8, 0.52, 1, false, 'right');
  text(W.ok, 32, 62.5, 3.8, 0.64);
  const loop: [number, number][] = [
    [50, 14],
    [84, 40],
    [50, 66],
    [50, 14],
  ];
  movers.push({
    p,
    from: 0.4,
    to: 1,
    path: [[14, 14], ...loop, [84, 40], [50, 66], [14, 66]],
  });

  return {
    cols,
    rows,
    w: cols * PW + (cols - 1) * GAP,
    h: rows * PH + (rows - 1) * GAP,
    segs,
    labels,
    fills,
    movers,
    cells,
    origin,
  };
}
