import { type Curve, brainLines, descent, levelLine } from './brain';

// Chapter 3 as plain data: three drawings in one 100 x 80 box, then the brain. The numbers are computed.
export type Label = {
  a: number;
  s: string;
  x: number;
  y: number;
  size: number;
  mono?: boolean;
  accent?: boolean;
};
export type Cell = {
  a: number;
  x: number;
  y: number;
  w: number;
  h: number;
  alpha: number;
};
export type Drawing = {
  curves: Curve[];
  numbers: Label[];
  words: Label[];
  cells: Cell[];
};

const TOKENS = {
  it: ['il', 'gatto', 'beve', 'latte'],
  en: ['the', 'cat', 'drinks', 'milk'],
};

const softmax = (v: number[]) => {
  const e = v.map(Math.exp),
    s = e.reduce((a, b) => a + b, 0);
  return e.map((x) => x / s);
};
const mul = (A: number[][], B: number[][]) =>
  A.map((r) => B[0].map((_, j) => r.reduce((s, v, k) => s + v * B[k][j], 0)));
const flip = (M: number[][]) => M[0].map((_, j) => M.map((r) => r[j]));

const empty = (): Drawing => ({
  curves: [],
  numbers: [],
  words: [],
  cells: [],
});
const rect = (d: Drawing, x: number, y: number, s: number) =>
  d.curves.push(
    [
      [x, y],
      [x + s, y],
    ],
    [
      [x + s, y],
      [x + s, y + s],
    ],
    [
      [x + s, y + s],
      [x, y + s],
    ],
    [
      [x, y + s],
      [x, y],
    ]
  );
const grid = (
  d: Drawing,
  M: number[][],
  x: number,
  y: number,
  s: number,
  a: (i: number, j: number) => number,
  digits: number,
  size: number,
  heat?: (v: number) => number
) =>
  M.forEach((r, i) =>
    r.forEach((v, j) => {
      rect(d, x + j * s, y + i * s, s);
      d.numbers.push({
        a: a(i, j),
        s: v.toFixed(digits),
        x: x + (j + 0.5) * s,
        y: y + (i + 0.5) * s,
        size,
        mono: true,
      });
      if (heat)
        d.cells.push({
          a: a(i, j),
          x: x + j * s,
          y: y + i * s,
          w: s,
          h: s,
          alpha: heat(v),
        });
    })
  );

// 1. A x B = C, one product at a time. `a` is the moment, 0 to 1, at which a number appears.
export function matrices(): Drawing {
  const d = empty();
  const A = [
      [2, 0, 1],
      [1, 3, 0],
      [0, 1, 2],
    ],
    B = [
      [1, 2, 0],
      [0, 1, 3],
      [2, 0, 1],
    ];
  grid(d, A, 1, 27, 8.8, () => 0, 0, 4.2);
  grid(d, B, 36.8, 27, 8.8, () => 0, 0, 4.2);
  grid(
    d,
    mul(A, B),
    72.6,
    27,
    8.8,
    (i, j) => 0.08 + (i * 3 + j) * 0.09,
    0,
    4.2,
    () => 0.16
  );
  d.words.push(
    { a: 0, s: '×', x: 32.1, y: 40.2, size: 7 },
    { a: 0, s: '=', x: 67.9, y: 40.2, size: 7 }
  );
  return d;
}

// 2. attention: Q and K give the scores, softmax the map of weights, the map mixes V.
export function attention(lang: 'it' | 'en'): Drawing {
  const d = empty();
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
    ];
  const V = [
    [1, 0],
    [0, 1],
    [1, 1],
    [0, 2],
  ];
  const map = mul(Q, flip(K)).map((r) =>
    softmax(r.map((v) => (v / Math.SQRT2) * 2.4))
  );
  const word = (
    s: string,
    x: number,
    y: number,
    size: number,
    a: number,
    accent = false,
    mono = false
  ) => d.words.push({ s, x, y, size, a, accent, mono });
  grid(d, Q, 2, 10, 6.8, () => 0, 1, 2.4);
  grid(d, K, 2, 46, 6.8, () => 0.1, 1, 2.4);
  grid(
    d,
    map,
    28,
    23,
    11,
    (i, j) => 0.25 + (i * 4 + j) * 0.025,
    2,
    3.1,
    (v) => v
  );
  grid(d, V, 84.4, 10, 6.8, () => 0.68, 1, 2.4);
  grid(d, mul(map, V), 84.4, 46, 6.8, (i) => 0.76 + i * 0.04, 1, 2.4);
  word('Q', 8.8, 6, 4.6, 0, true);
  word('K', 8.8, 42, 4.6, 0.1, true);
  word('V', 91.2, 6, 4.6, 0.68, true);
  word('Σ', 91.2, 42, 4.6, 0.76, true);
  word('softmax(QKᵀ / √d)', 50, 13, 4.2, 0.2, false, true);
  TOKENS[lang].forEach((s, i) => word(s, 33.5 + i * 11, 20, 2.9, 0.2));
  d.curves.push(
    [
      [17, 24],
      [26.5, 38],
    ],
    [
      [17, 60],
      [26.5, 52],
    ],
    [
      [73.5, 45],
      [83, 59],
    ]
  );
  return d;
}

// 3. gradient descent: the level lines of a bowl that already has the brain's shape.
export function field() {
  const d = empty();
  for (let k = 1; k <= 8; k++) d.curves.push(levelLine(k / 8));
  d.words.push({
    a: 0.05,
    s: 'θ ← θ − η∇L(θ)',
    x: 21,
    y: 76,
    size: 4,
    mono: true,
  });
  return { ...d, path: descent([19, 55], 640, 16) };
}

// 4. the brain, with the weight of each line
export const brainCurves = brainLines.map((l) => l.pts);
export const brainWeights = brainLines.map(
  (l) => ({ O: 2.2, F: 1.4, B: 1.5, L: 1.2, C: 0.8 })[l.kind] ?? 1
);
export const fissures = brainLines
  .filter((l) => l.kind === 'F')
  .map((l) => l.pts);
