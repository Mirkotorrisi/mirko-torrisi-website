import {
  draw,
  effect,
  frame,
  init,
  sampler,
  surface,
  target,
  uniforms,
  type Draw,
  type GeometryLike,
  type Target,
} from 'vgpu';
import { T, clamp, ease, lerp, rand, seg } from '../timeline';
import { WINDOW, buildCastle, frontBricks, frontQuads } from '../castle';
import { buildStone, loadVenus, voxels } from '../mesh';
import { roomColor } from '@/content/rooms';
import type { Stage } from '../stage';
import { turn, viewAt } from '../view';
import { look, mul, ortho, perspective, project, type Mat } from './matrix';
import figureShader from './figure.wgsl';
import brickShader from './bricks.wgsl';
import chipShader from './chips.wgsl';
import dustShader from './dust.wgsl';
import floorShader from './floor.wgsl';
import aoShader from './ao.wgsl';
import blurShader from './blur.wgsl';

const linear = (hex: string) =>
  [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
// foundations, walls, towers, merlons
const PARTS = ['#5a5f63', '#dcd2bd', '#cdbfa5', '#1f4fd8'].map(linear);
const ROOMS = ['venus', 'castle', 'brain'].map((r) => linear(roomColor(r)));
const SHADOW = 2048; // lib.wgsl counts on it

// The WebGPU engine: the same sculpture and castle as ../webgl/stage3d.ts, on the same timeline, with
// everything that moves worked out on the GPU. A frame is still a pure function of t.
export async function createStageGPU(
  canvas: HTMLCanvasElement,
  light: boolean
): Promise<Stage> {
  const [gpu, venus] = await Promise.all([
    init({ powerPreference: 'high-performance' }),
    loadVenus(light),
  ]);
  const device = gpu.gpu;
  const mine: GPUBuffer[] = [];
  const buffer = (data: Float32Array | Uint32Array, usage: number) => {
    const b = device.createBuffer({
      size: data.byteLength,
      usage: usage | GPUBufferUsage.COPY_DST,
    });
    device.queue.writeBuffer(b, 0, data as BufferSource);
    mine.push(b);
    return b;
  };
  const vertices = (data: Float32Array) => buffer(data, GPUBufferUsage.VERTEX);
  // floats per attribute -> one interleaved layout
  const layout = (
    sizes: number[],
    first = 0,
    stepMode: GPUVertexStepMode = 'vertex'
  ): GPUVertexBufferLayout => {
    let offset = 0;
    const attributes = sizes.map((n, i) => {
      const a = {
        shaderLocation: first + i,
        offset,
        format: (n === 1 ? 'float32' : `float32x${n}`) as GPUVertexFormat,
      };
      offset += n * 4;
      return a;
    });
    return { arrayStride: offset, stepMode, attributes };
  };

  // --- the figure and its block
  const statueData = new Float32Array((venus.pos.length / 3) * 6);
  for (let i = 0; i < venus.pos.length / 3; i++) {
    statueData.set(venus.pos.subarray(i * 3, i * 3 + 3), i * 6);
    statueData.set(venus.normal.subarray(i * 3, i * 3 + 3), i * 6 + 3);
  }
  const statueGeo: GeometryLike = {
    vertexBuffers: [vertices(statueData)],
    vertexBufferLayouts: [layout([3, 3])],
    indexBuffer: buffer(venus.index, GPUBufferUsage.INDEX),
    indexFormat: 'uint32',
    indexCount: venus.index.length,
  };

  const stone = buildStone(venus.pos, light);
  const { nt, ny, top, middle } = stone;
  const ringData = new Float32Array(stone.count * 9);
  for (let i = 0; i < stone.count; i++) {
    const cap = i === stone.count - 1;
    const j = cap ? ny - 1 : Math.floor(i / nt);
    const a = (((i % nt) + 0.5) / nt) * 2 * Math.PI;
    ringData.set(
      cap
        ? [0, 0, top, 0, 0, 0, ...middle[j], 0]
        : [
            Math.cos(a),
            Math.sin(a),
            (j / (ny - 1)) * top,
            stone.delay[i],
            stone.block[i],
            stone.reach[i],
            ...middle[j],
            rand(i + 1) - 0.5,
          ],
      i * 9
    );
  }
  const blockGeo: GeometryLike = {
    vertexBuffers: [vertices(ringData)],
    vertexBufferLayouts: [layout([4, 4, 1])],
    indexBuffer: buffer(new Uint32Array(stone.index), GPUBufferUsage.INDEX),
    indexFormat: 'uint32',
    indexCount: stone.index.length,
  };

  // --- splinters: each leaves the stone when the chisel gets there
  const dust: number[] = [];
  const chips = light ? 700 : 2600;
  const chipData = new Float32Array(chips * 8);
  for (let i = 0; i < chips; i++) {
    const [r1, r2, r3, r4] = [1, 2, 3, 4].map((k) => rand(i * 5.13 + k * 97));
    const n = Math.floor(rand(i + 0.5) * nt * (ny - 1));
    const a = (((n % nt) + 0.5) / nt) * 2 * Math.PI;
    const m = 0.05 + 0.5 * r1;
    const t = lerp(...T.sculpt, clamp((m + stone.delay[n] * 1.1) / 2.1));
    const out = lerp(stone.block[n], stone.reach[n], r1);
    const spin = turn(t);
    const [x, z] = [Math.cos(a) * out, Math.sin(a) * out];
    const [c, s] = [Math.cos(spin), Math.sin(spin)];
    const at = [
      x * c + z * s,
      (Math.floor(n / nt) / (ny - 1)) * top,
      z * c - x * s,
    ];
    const d = Math.hypot(at[0], at[2]) || 1;
    const go = 0.5 + 2.3 * r2 * r2;
    chipData.set(
      [
        ...at,
        t,
        (at[0] / d) * go + (r3 - 0.5) * 1.2,
        0.4 + 2.6 * r4 * r2,
        (at[2] / d) * go + (r1 - 0.5) * 1.2,
        rand(i + 7000),
      ],
      i * 8
    );
    if (i % 9 === 0) dust.push(...at, t, 0.34, 0.5 + 0.9 * r2, 0.3, r3);
  }
  const chipGeo: GeometryLike = {
    vertexCount: 24,
    instanceCount: chips,
    vertexBuffers: [vertices(chipData)],
    vertexBufferLayouts: [layout([4, 4], 0, 'instance')],
  };

  // --- bricks
  const castle = buildCastle(light);
  const N = castle.length;
  const front = frontBricks(castle);
  const lump = voxels(venus.pos, N);
  const L = lump.cells.length;
  const brickData = new Float32Array(N * 12);
  castle.forEach((b, i) => {
    const cell = lump.cells[Math.min(L - 1, Math.floor((i / N) * L))];
    const shade = 0.9 + 0.2 * rand(i);
    brickData.set(
      [
        ...cell,
        i / N,
        b.x,
        b.y,
        b.z,
        b.half ? 2 : b.turned ? 1 : 0,
        ...PARTS[b.part].map((c) => c * shade),
        rand(i + 31),
      ],
      i * 12
    );
    // it lands at 85% of its own way
    const k = (i / N) * (1 - WINDOW) + 0.8 * WINDOW;
    if (i % (light ? 3 : 1) === 0)
      for (const side of [-0.7, 0.7])
        dust.push(
          b.x + (b.turned ? 0 : side),
          b.y - 0.4,
          b.z + (b.turned ? side : 0) + 0.3,
          lerp(...T.build, k),
          0.16,
          0.55 + 0.6 * rand(i + side),
          0.34,
          rand(i + 3 + side)
        );
  });
  const box = bevelledBox();
  const brickGeo: GeometryLike = {
    vertexBuffers: [vertices(box.data), vertices(brickData)],
    vertexBufferLayouts: [layout([3, 3]), layout([4, 4, 4], 2, 'instance')],
    indexBuffer: buffer(box.index, GPUBufferUsage.INDEX),
    indexFormat: 'uint32',
    indexCount: box.index.length,
    instanceCount: N,
  };
  const dustGeo: GeometryLike = {
    vertexCount: 4,
    topology: 'triangle-strip',
    instanceCount: dust.length / 8,
    vertexBuffers: [vertices(new Float32Array(dust))],
    vertexBufferLayouts: [layout([4, 4], 0, 'instance')],
  };

  // --- where it is drawn
  const screen = surface(gpu, canvas, {
    size: [4, 4],
    depth: true,
    msaa: true,
    clearColor: [0, 0, 0, 0],
  });
  const sunMap = target(gpu, {
    size: [SHADOW, SHADOW],
    format: 'r8unorm',
    depth: 'depth32float',
  });
  const shapes = target(gpu, {
    size: [4, 4],
    format: 'rgba16float',
    depth: true,
  });
  const rawAo = target(gpu, { size: [4, 4], format: 'r8unorm' });
  const ao = target(gpu, { size: [4, 4], format: 'r8unorm' });

  const M = () => new Float32Array(16) as Mat;
  const [proj, view, viewProj, sunView, sunOrtho, sunProj] = [
    M(),
    M(),
    M(),
    M(),
    M(),
    M(),
  ];
  const zero = [0, 0, 0, 0];
  const scene = uniforms(gpu, {
    viewProj,
    view,
    sunProj,
    eye: zero,
    sun: zero,
    room: zero,
    size: zero,
    shift: zero,
    figure: zero,
    site: zero,
  });
  const shadowCmp = sampler(gpu, {
    compare: 'less-equal',
    minFilter: 'linear',
    magFilter: 'linear',
  });
  const aoSmp = sampler(gpu, { minFilter: 'linear', magFilter: 'linear' });
  const lit = { scene, shadowMap: sunMap, shadowCmp };
  const full = { ...lit, aoMap: ao, aoSmp };

  const make = (
    shader: typeof figureShader,
    geometry: GeometryLike | undefined,
    vertex: string,
    fragment: string,
    set: Record<string, unknown>,
    more: object = {}
  ) =>
    draw(gpu, { shader, geometry, entry: { vertex, fragment }, set, ...more });
  const three = (
    shader: typeof figureShader,
    geometry: GeometryLike,
    [v, sun]: string[],
    [g, main]: string[]
  ) => ({
    sun: make(shader, geometry, sun, 'fs_sun', { scene }),
    shape: make(shader, geometry, v, g, { scene }),
    main: make(shader, geometry, v, main, full),
  });
  const statue = three(
    figureShader,
    statueGeo,
    ['vs_statue', 'vs_statue_sun'],
    ['fs_statue_g', 'fs_statue']
  );
  const block = three(
    figureShader,
    blockGeo,
    ['vs_block', 'vs_block_sun'],
    ['fs_block_g', 'fs_block']
  );
  const bricks = three(
    brickShader,
    brickGeo,
    ['vs_main', 'vs_sun'],
    ['fs_g', 'fs_main']
  );
  const chipSun = make(chipShader, chipGeo, 'vs_sun', 'fs_sun', { scene });
  const chipMain = make(chipShader, chipGeo, 'vs_main', 'fs_main', lit);
  const over = { blend: 'premultiplied', depth: { write: false } };
  const plane = { vertexCount: 4, topology: 'triangle-strip' } as const;
  const floorShape = make(floorShader, plane, 'vs_main', 'fs_g', { scene });
  const floor = make(floorShader, plane, 'vs_main', 'fs_main', full, over);
  const puffs = make(
    dustShader,
    dustGeo,
    'vs_main',
    'fs_main',
    { scene },
    over
  );
  const aoPass = effect(gpu, aoShader, { set: { scene, g: shapes } });
  const blur = effect(gpu, blurShader, { set: { src: rawAo, g: shapes } });

  // every pipeline ready before the first frame, off the main thread
  const ready = (on: Target, ...draws: Draw[]) =>
    draws.map((d) => d.compile(on));
  await Promise.all([
    ...ready(sunMap, statue.sun, block.sun, bricks.sun, chipSun),
    ...ready(
      screen,
      statue.main,
      block.main,
      bricks.main,
      chipMain,
      floor,
      puffs
    ),
    ...(light
      ? []
      : [
          ...ready(shapes, statue.shape, block.shape, bricks.shape, floorShape),
          aoPass.compile(rawAo),
          blur.compile(ao),
        ]),
  ]);

  let W = 1,
    H = 1;
  // the camera for t; the outlines of chapter 3 need nothing else
  function aim(t: number) {
    const v = viewAt(t, W, H, light);
    perspective(proj, v.fov, W / H, v.near, v.far, [
      (2 * v.shift[0]) / W,
      (-2 * v.shift[1]) / H,
    ]);
    look(view, v.eye, [0, v.y, 0]);
    mul(viewProj, proj, view);
    return v;
  }

  return {
    lost: gpu.lost,
    resize(w, h) {
      W = w;
      H = h;
      const dpr = Math.min(devicePixelRatio, light ? 1.5 : 1.75);
      const size = [
        Math.max(1, Math.round(w * dpr)),
        Math.max(1, Math.round(h * dpr)),
      ] as const;
      screen.resize(size);
      if (light) return;
      const half = [Math.ceil(size[0] / 2), Math.ceil(size[1] / 2)] as const;
      for (const x of [shapes, rawAo, ao]) x.resize(half);
    },
    render(t, pointer = 0) {
      const fade = 1 - seg(t, T.dissolve);
      canvas.style.opacity = String(fade);
      canvas.style.visibility = fade > 0 ? 'visible' : 'hidden';
      if (fade <= 0) return; // chapter 3: the GPU rests

      const v = aim(t);
      const grown = seg(t, T.brickify);
      const carved = seg(t, T.sculpt);
      const spin = turn(t);
      // the sun rakes the volumes from the left; the pointer moves it a little
      const az = -1.02 + pointer * 0.6;
      const sun = [Math.sin(az) * 0.82, 0.572, Math.cos(az) * 0.82];
      const wide = lerp(19, 46, v.open);
      const mid = [0, lerp(5.2, 7, v.open), 0] as const;
      look(sunView, [sun[0] * 50, mid[1] + sun[1] * 50, sun[2] * 50], mid);
      ortho(sunOrtho, wide / 2, 1, 110);
      mul(sunProj, sunOrtho, sunView);
      const toCastle = ease(t, T.lift);
      const toBrain = ease(t, [T.outline[0], T.dissolve[1]]);
      const room = [0, 1, 2].map((k) =>
        lerp(lerp(ROOMS[0][k], ROOMS[1][k], toCastle), ROOMS[2][k], toBrain)
      );
      scene.set({
        viewProj,
        view,
        sunProj,
        eye: [...v.eye, v.dist],
        sun: [...sun, wide],
        room: [...room, light ? 0 : 1],
        size: [...screen.size, proj[0], proj[5]],
        shift: [proj[8], proj[9], v.flat, t],
        figure: [Math.cos(spin), Math.sin(spin), carved, grown],
        site: [ease(t, T.lift), seg(t, T.build), N, lump.size],
      });

      const solid = [
        ...(grown < 1 ? [statue] : []),
        ...(carved < 1 ? [block] : []),
        ...(grown > 0 ? [bricks] : []),
      ];
      const chipping = t < T.brickify[1];
      frame(gpu, (f) => {
        f.pass({ target: sunMap }, (p) => {
          for (const s of solid) p.draw(s.sun);
          if (chipping) p.draw(chipSun);
        });
        if (!light) {
          f.pass({ target: shapes, clear: [0, 0, 1, 1000] }, (p) => {
            for (const s of solid) p.draw(s.shape);
            if (v.flat < 1) p.draw(floorShape);
          });
          f.pass(rawAo, aoPass);
          f.pass(ao, blur);
        }
        f.pass({ target: screen, clear: [0, 0, 0, 0] }, (p) => {
          for (const s of solid) p.draw(s.main);
          if (chipping) p.draw(chipMain);
          if (v.flat < 1) p.draw(floor);
          p.draw(puffs);
        });
      });
    },
    outlines(t) {
      aim(t);
      return frontQuads(castle, front, (x, y, z) => {
        const [nx, ny2] = project(viewProj, x, y, z);
        return [((nx + 1) / 2) * W, ((1 - ny2) / 2) * H];
      });
    },
    dispose() {
      gpu.dispose();
      for (const b of mine) b.destroy();
    },
  };
}

// A box with its edges cut: the corner (-1..1) and the face each of its 24 points belongs to. The
// shader gives it its size, so the cut stays the same on a long brick and on a cube.
function bevelledBox() {
  const data: number[] = [];
  const at = (s: number[], axis: number) =>
    ((s[0] > 0 ? 1 : 0) + (s[1] > 0 ? 2 : 0) + (s[2] > 0 ? 4 : 0)) * 3 + axis;
  for (let k = 0; k < 8; k++) {
    const s = [k & 1 ? 1 : -1, k & 2 ? 1 : -1, k & 4 ? 1 : -1];
    for (let a = 0; a < 3; a++)
      data.push(...s, ...[0, 1, 2].map((i) => (i === a ? s[a] : 0)));
  }
  const index: number[] = [];
  const quad = (a: number, b: number, c: number, d: number) =>
    index.push(a, b, c, a, c, d);
  for (let a = 0; a < 3; a++) {
    const [b, c] = [(a + 1) % 3, (a + 2) % 3];
    const p = (x: number, y: number, z: number, axis: number) => {
      const s = [0, 0, 0];
      s[a] = x;
      s[b] = y;
      s[c] = z;
      return at(s, axis);
    };
    for (const x of [-1, 1]) {
      quad(p(x, -1, -1, a), p(x, 1, -1, a), p(x, 1, 1, a), p(x, -1, 1, a));
      // the edges that run along c, between the faces a and b
      for (const y of [-1, 1])
        quad(p(x, y, -1, a), p(x, y, 1, a), p(x, y, 1, b), p(x, y, -1, b));
    }
  }
  for (let k = 0; k < 8; k++) index.push(k * 3, k * 3 + 1, k * 3 + 2);
  return { data: new Float32Array(data), index: new Uint32Array(index) };
}
