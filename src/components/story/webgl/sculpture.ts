import { BoxGeometry, BufferAttribute, BufferGeometry } from 'three';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { clamp, lerp, smooth } from '../timeline';

// Smooth value noise built from a few sines: enough for the prototype's rough stone.
const noise = (x: number, y: number, z: number) =>
  (Math.sin(x * 2.1 + Math.sin(y * 1.7 + z)) +
    Math.sin(y * 2.7 + Math.sin(z * 2.3 + x * 1.3)) +
    Math.sin(z * 3.1 + Math.sin(x * 1.9 + y * 2.2))) /
  3;

export type Sculpture = {
  geometry: BufferGeometry;
  final: Float32Array;
  update: (k: number) => void;
};

const HALF_H = 5; // the figure stands 10 units tall, its foot at y = 0

export function buildSculpture(light: boolean): Sculpture {
  const n = light ? 26 : 48;
  const box = new BoxGeometry(2, 2, 2, n, n, n);
  box.deleteAttribute('normal');
  box.deleteAttribute('uv');
  const geometry = mergeVertices(box, 1e-4);
  const src = geometry.getAttribute('position').array as Float32Array;
  const count = src.length / 3;
  const block = new Float32Array(src.length);
  const final = new Float32Array(src.length);
  const delay = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    const [x, y, z] = [src[i * 3], src[i * 3 + 1], src[i * 3 + 2]];
    const rough =
      1 +
      0.05 * noise(x * 3, y * 4, z * 3) +
      0.025 * noise(x * 9, y * 8, z * 9);
    block.set(
      [
        x * 2.9 * rough,
        HALF_H + y * HALF_H * (0.96 + 0.02 * noise(x * 4, 1, z * 4)),
        z * 2.7 * rough,
      ],
      i * 3
    );

    // the figure: a leaning body with a waist, two opposed ridges that wind around it
    const len = Math.hypot(x, y, z);
    const h = y / len;
    const a = Math.atan2(z, x);
    const s = Math.sqrt(Math.max(0, 1 - h * h));
    const waist = 1 - 0.42 * Math.exp(-((h - 0.12) ** 2) / 0.07) + 0.12 * h;
    const ridge =
      1 + 0.36 * Math.cos(2 * (a - h * 2.3)) + 0.07 * Math.cos(5 * a + h * 6);
    const r = 3.15 * Math.pow(s, 0.72) * waist * ridge;
    final.set(
      [
        Math.cos(a) * r + 0.85 * Math.sin(h * 2.6),
        HALF_H + h * HALF_H,
        Math.sin(a) * r * 0.8 + 0.4 * Math.cos(h * 3),
      ],
      i * 3
    );
    // carved from the top down, unevenly
    delay[i] = clamp((1 - h) / 2 + 0.16 * noise(x * 2, y * 2, z * 2));
  }

  const pos = new Float32Array(src.length);
  geometry.setAttribute('position', new BufferAttribute(pos, 3));
  let last = -1;
  const update = (k: number) => {
    if (k === last) return;
    last = k;
    for (let i = 0; i < count; i++) {
      const m = smooth(clamp(k * 1.55 - delay[i] * 0.55));
      const j = i * 3;
      // chisel marks: strongest half way, gone when the figure is finished
      const chip =
        1 +
        0.07 *
          Math.sin(m * Math.PI) *
          noise(src[j] * 11, src[j + 1] * 11, src[j + 2] * 11);
      pos[j] = lerp(block[j], final[j], m) * chip;
      pos[j + 1] = lerp(block[j + 1], final[j + 1], m);
      pos[j + 2] = lerp(block[j + 2], final[j + 2], m) * chip;
    }
    geometry.attributes.position.needsUpdate = true;
    geometry.computeVertexNormals();
  };
  return { geometry, final, update };
}

// The finished figure as cubes: its surface on a grid just coarse enough for `n` bricks to cover it.
export function voxels(final: Float32Array, n: number) {
  let best: { cells: number[][]; size: number } = {
    cells: [[0, HALF_H, 0]],
    size: 2,
  };
  for (let size = 2; size > 0.3; size -= 0.04) {
    const map = new Map<string, number[]>();
    for (let i = 0; i < final.length; i += 3) {
      const c = [0, 1, 2].map((k) => Math.floor(final[i + k] / size));
      map.set(
        c.join(),
        c.map((v) => (v + 0.5) * size)
      );
    }
    if (map.size > n) break;
    best = { cells: [...map.values()], size };
  }
  best.cells.sort((a, b) => a[1] - b[1]);
  return best;
}
