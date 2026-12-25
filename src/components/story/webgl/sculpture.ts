import { BufferAttribute, BufferGeometry } from 'three';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { clamp, lerp, rand, smooth } from '../timeline';

// The Venus de Milo: the scan of the cast KAS434 by Statens Museum for Kunst, Copenhagen, public domain:
// https://commons.wikimedia.org/wiki/File:Ubekendt,_St%C3%A5ende_kvinde,_Afrodite_fra_Melos_Venus_fra_Milo,_,_KAS434,_Statens_Museum_for_Kunst,_3D_model.stl
// Simplified and packed with meshoptimizer into public/story/*.bin: four uint32 (vertices, indices,
// bytes of each buffer), then int16 x4 positions, then the indices.
export const HEIGHT = 10.8;

export async function loadVenus(light: boolean): Promise<BufferGeometry> {
  const [res] = await Promise.all([
    fetch(`/story/venus${light ? '-light' : ''}.bin`),
    MeshoptDecoder.ready,
  ]);
  if (!res.ok) throw new Error(`venus: ${res.status}`);
  const file = await res.arrayBuffer();
  const [count, indices, a, b] = new Uint32Array(file, 0, 4);
  const v = new Uint8Array(count * 8),
    idx = new Uint8Array(indices * 4);
  MeshoptDecoder.decodeVertexBuffer(v, count, 8, new Uint8Array(file, 16, a));
  MeshoptDecoder.decodeIndexBuffer(
    idx,
    indices,
    4,
    new Uint8Array(file, 16 + a, b)
  );
  const q = new Int16Array(v.buffer),
    pos = new Float32Array(count * 3);
  const s = HEIGHT / 32500;
  for (let i = 0; i < count; i++)
    for (let k = 0; k < 3; k++) pos[i * 3 + k] = q[i * 4 + k] * s;
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(pos, 3));
  g.setIndex(new BufferAttribute(new Uint32Array(idx.buffer), 1));
  g.rotateY(-1.55); // so that the figure faces the viewer when it is finished
  g.computeVertexNormals();
  return g;
}

const noise = (x: number, y: number, z: number) =>
  (Math.sin(x * 2.1 + Math.sin(y * 1.7 + z)) +
    Math.sin(y * 2.7 + Math.sin(z * 2.3 + x * 1.3)) +
    Math.sin(z * 3.1 + Math.sin(x * 1.9 + y * 2.2))) /
  3;

// The stone around the figure: a shell measured on the statue, in rings around its axis. It starts as
// the block, is cut down to the figure and then sinks below its surface, so the statue comes out of it.
export function buildStone(venus: BufferGeometry, light: boolean) {
  const nt = light ? 64 : 112,
    ny = light ? 70 : 128;
  const pos = venus.getAttribute('position').array as Float32Array;
  const top = HEIGHT + 0.12;

  // the middle of the body at each height: she leans, so the rings follow her
  const row = (y: number) => Math.min(ny - 1, Math.floor((y / top) * ny));
  const box = Array.from({ length: ny }, () => [9, -9, 9, -9]);
  for (let i = 0; i < pos.length; i += 3) {
    const b = box[row(pos[i + 1])];
    b[0] = Math.min(b[0], pos[i]);
    b[1] = Math.max(b[1], pos[i]);
    b[2] = Math.min(b[2], pos[i + 2]);
    b[3] = Math.max(b[3], pos[i + 2]);
  }
  const middle = box.map((_, j) => {
    const near = box
      .slice(Math.max(0, j - 3), j + 4)
      .filter((b) => b[0] < b[1]);
    return [0, 2].map(
      (k) =>
        near.reduce((s, b) => s + (b[k] + b[k + 1]) / 2, 0) / (near.length || 1)
    );
  });

  // how far the statue reaches in each direction, at each height
  let reach = new Float32Array(nt * ny);
  for (let i = 0; i < pos.length; i += 3) {
    const j = row(pos[i + 1]);
    const [px, pz] = [pos[i] - middle[j][0], pos[i + 2] - middle[j][1]];
    const k =
      Math.floor(((Math.atan2(pz, px) / (2 * Math.PI) + 1) % 1) * nt) % nt;
    reach[j * nt + k] = Math.max(reach[j * nt + k], Math.hypot(px, pz));
  }
  for (let pass = 0; pass < 2; pass++) {
    const wide = reach.slice();
    for (let j = 0; j < ny; j++)
      for (let k = 0; k < nt; k++)
        for (const [dj, dk] of [
          [0, 1],
          [0, -1],
          [1, 0],
          [-1, 0],
        ]) {
          const y = Math.min(ny - 1, Math.max(0, j + dj));
          wide[j * nt + k] = Math.max(
            wide[j * nt + k],
            reach[y * nt + ((k + dk + nt) % nt)]
          );
        }
    reach = wide;
  }

  const count = nt * ny + 1; // the last one closes the top
  const out = new Float32Array(count * 3),
    block = new Float32Array(count),
    delay = new Float32Array(count);
  const [bx, bz] = [2.55, 2.35];
  const index: number[] = [];
  for (let j = 0; j < ny; j++)
    for (let k = 0; k < nt; k++) {
      const i = j * nt + k,
        a = ((k + 0.5) / nt) * 2 * Math.PI,
        y = (j / (ny - 1)) * top;
      const [c, s] = [Math.cos(a), Math.sin(a)];
      block[i] =
        (1 / Math.max(Math.abs(c) / bx, Math.abs(s) / bz)) *
        (1 + 0.035 * noise(c * 5, y * 1.1, s * 5) + 0.012 * rand(i));
      // from the head down, a little unevenly
      delay[i] = clamp(
        0.86 * (1 - y / top) + 0.14 * (0.5 + 0.5 * noise(c * 3, y * 0.9, s * 3))
      );
      const r = j * nt + ((k + 1) % nt);
      if (j < ny - 1) index.push(i, i + nt, r, r, i + nt, r + nt);
      else index.push(i, count - 1, r);
    }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(out, 3));
  geometry.setIndex(index);

  let last = -1;
  const update = (k: number) => {
    if (k === last) return;
    last = k;
    const at = (d: number) => clamp(k * 2.1 - d * 1.1);
    for (let j = 0; j < ny; j++)
      for (let n = 0; n < nt; n++) {
        const i = j * nt + n,
          a = ((n + 0.5) / nt) * 2 * Math.PI,
          m = at(delay[i]);
        const rough = smooth(clamp(m / 0.6)),
          fine = smooth(clamp((m - 0.6) / 0.4));
        const chips = 0.16 * Math.sin(rough * Math.PI) * (rand(i + 1) - 0.5);
        const [c, d] = [Math.cos(a), Math.sin(a)];
        const [mx, mz] = middle[j];
        const near = lerp(reach[i] + 0.1, reach[i] * 0.1, fine);
        out[i * 3] = lerp(c * block[i], mx + c * near, rough) + c * chips;
        out[i * 3 + 1] = Math.max(0, (j / (ny - 1)) * top - 0.5 * fine);
        out[i * 3 + 2] = lerp(d * block[i], mz + d * near, rough) + d * chips;
      }
    const cap = smooth(clamp(at(0) / 0.6));
    out[(count - 1) * 3] = middle[ny - 1][0] * cap;
    out[(count - 1) * 3 + 2] = middle[ny - 1][1] * cap;
    out[(count - 1) * 3 + 1] = top - 0.6 * smooth(clamp((at(0) - 0.6) / 0.4));
    geometry.attributes.position.needsUpdate = true;
  };
  return { geometry, update };
}

// The finished figure as cubes: its surface on a grid just coarse enough for `n` bricks to cover it.
export function voxels(venus: BufferGeometry, n: number) {
  const pos = venus.getAttribute('position').array as Float32Array;
  const at = (size: number) => {
    const map = new Map<number, number[]>();
    for (let i = 0; i < pos.length; i += 3) {
      const [x, y, z] = [0, 1, 2].map((k) => Math.floor(pos[i + k] / size));
      const key = (x + 64) * 65536 + (y + 64) * 256 + z + 64;
      if (!map.has(key))
        map.set(
          key,
          [x, y, z].map((v) => (v + 0.5) * size)
        );
    }
    return map;
  };
  let lo = 0.3,
    hi = 2; // too fine, coarse enough
  for (let i = 0; i < 7; i++) {
    const mid = (lo + hi) / 2;
    if (at(mid).size > n) lo = mid;
    else hi = mid;
  }
  return { cells: [...at(hi).values()].sort((a, b) => a[1] - b[1]), size: hi };
}
