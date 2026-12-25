import { clamp, rand } from '../timeline';
import type { Curve } from './brain';

// Every drawing of chapter 3 is cut into the same number of short strokes, so one drawing can always
// become the next: stroke by stroke, with none added or lost.
export type Strokes = { xy: Float32Array; curve: Uint16Array };

export function cut(curves: Curve[], n: number): Strokes {
  const xy = new Float32Array(n * 4),
    curve = new Uint16Array(n);
  const dist = curves.map((c) => {
    const d = [0];
    for (let i = 1; i < c.length; i++)
      d.push(
        d[i - 1] + Math.hypot(c[i][0] - c[i - 1][0], c[i][1] - c[i - 1][1])
      );
    return d;
  });
  const total = dist.reduce((s, d) => s + d[d.length - 1], 0);
  let acc = 0,
    given = 0,
    o = 0;
  curves.forEach((c, ci) => {
    const d = dist[ci],
      len = d[d.length - 1];
    acc += len;
    // one stroke for each curve, the rest shared by length
    const upTo =
      ci === curves.length - 1
        ? n
        : ci + 1 + Math.floor(((n - curves.length) * acc) / total);
    const count = upTo - given;
    given = upTo;
    let i = 1;
    const at = (s: number) => {
      while (i < c.length - 1 && d[i] < s) i++;
      const k = clamp((s - d[i - 1]) / (d[i] - d[i - 1] || 1));
      return [
        c[i - 1][0] + (c[i][0] - c[i - 1][0]) * k,
        c[i - 1][1] + (c[i][1] - c[i - 1][1]) * k,
      ];
    };
    let a = at(0);
    for (let k = 1; k <= count; k++) {
      const b = at((len * k) / count);
      xy.set([a[0], a[1], b[0], b[1]], o * 4);
      curve[o++] = ci;
      a = b;
    }
  });
  return { xy, curve };
}

export type Morph = {
  a: Float32Array;
  b: Float32Array;
  delay: Float32Array;
  curve: Uint16Array;
};
type Key = (x: number, y: number) => [number, number];

// Pairs the strokes of two drawings by place: sorted by the first key, then, in small groups, by the second.
export function pair(
  A: Strokes,
  B: Strokes,
  keyA: Key,
  keyB: Key = keyA
): Morph {
  const n = A.curve.length,
    group = 44;
  const order = (s: Strokes, key: Key) => {
    const keys = Array.from({ length: n }, (_, i) =>
      key(
        (s.xy[i * 4] + s.xy[i * 4 + 2]) / 2,
        (s.xy[i * 4 + 1] + s.xy[i * 4 + 3]) / 2
      )
    );
    const ids = keys.map((_, i) => i).sort((p, q) => keys[p][0] - keys[q][0]);
    const out: number[] = [];
    for (let i = 0; i < n; i += group)
      out.push(
        ...ids.slice(i, i + group).sort((p, q) => keys[p][1] - keys[q][1])
      );
    return out;
  };
  const oa = order(A, keyA),
    ob = order(B, keyB);
  const m: Morph = {
    a: new Float32Array(n * 4),
    b: new Float32Array(n * 4),
    delay: new Float32Array(n),
    curve: new Uint16Array(n),
  };
  for (let k = 0; k < n; k++) {
    const p = A.xy.subarray(oa[k] * 4, oa[k] * 4 + 4),
      q = B.xy.subarray(ob[k] * 4, ob[k] * 4 + 4);
    const same =
      (p[2] - p[0]) * (q[2] - q[0]) + (p[3] - p[1]) * (q[3] - q[1]) >= 0;
    m.a.set(p, k * 4);
    m.b.set(same ? q : [q[2], q[3], q[0], q[1]], k * 4);
    m.delay[k] = 0.75 * (k / n) + 0.25 * rand(k);
    m.curve[k] = B.curve[ob[k]];
  }
  return m;
}
