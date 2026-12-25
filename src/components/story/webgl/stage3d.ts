import {
  FrontSide,
  BoxGeometry,
  Color,
  DoubleSide,
  DirectionalLight,
  DynamicDrawUsage,
  Euler,
  HemisphereLight,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshStandardMaterial,
  PCFShadowMap,
  PerspectiveCamera,
  PlaneGeometry,
  Quaternion,
  Scene,
  ShadowMaterial,
  Vector3,
  WebGLRenderer,
} from 'three';
import { T, clamp, ease, lerp, rand, region, seg, smooth } from '../timeline';
import { buildCastle, frontBricks } from './castle';
import { HEIGHT, buildStone, loadVenus, voxels } from './sculpture';

export type Quad = number[]; // x1 y1 x2 y2 x3 y3 x4 y4 in CSS pixels

const STONE = new Color('#6d7275');
const STATUE = new Color('#abaeab');
const PARTS = ['#4a4f52', '#cfd0c8', '#b3b6b0', '#1f4fd8'].map(
  (c) => new Color(c)
);
const WINDOW = 0.13; // the share of the building time one brick is on the move

// The one WebGL canvas: sculpture and castle.
export async function createStage3D(canvas: HTMLCanvasElement, light: boolean) {
  const venus = await loadVenus(light);
  const renderer = new WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: 'high-performance',
  });
  renderer.shadowMap.enabled = !light;
  renderer.shadowMap.type = PCFShadowMap;

  const scene = new Scene();
  const camera = new PerspectiveCamera(28, 1, 1, 1000);
  scene.add(new HemisphereLight('#ffffff', '#8b8d86', 1.1));
  const sun = new DirectionalLight('#fff4e2', 3.4); // low and from the side: it rakes the volumes
  sun.position.set(-26, 22, 16);
  sun.target.position.set(0, 6, 0);
  sun.castShadow = !light;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.normalBias = 0.06;
  sun.shadow.bias = -0.0015;
  Object.assign(sun.shadow.camera, {
    left: -20,
    right: 20,
    top: 20,
    bottom: -20,
    near: 1,
    far: 90,
  });
  scene.add(sun, sun.target);

  const floorMat = new ShadowMaterial({ opacity: 0.16 });
  const floor = new Mesh(new PlaneGeometry(120, 120), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  const stone = buildStone(venus, light);
  const marble = new MeshStandardMaterial({ color: STATUE, roughness: 0.8 });
  const rock = new MeshStandardMaterial({
    color: STATUE,
    roughness: 0.95,
    flatShading: true,
    side: DoubleSide,
  });
  marble.shadowSide = rock.shadowSide = FrontSide;
  const statue = new Mesh(venus, marble);
  const block = new Mesh(stone.geometry, rock);
  for (const m of [statue, block]) {
    m.castShadow = m.receiveShadow = true;
    m.frustumCulled = false;
    scene.add(m);
  }

  const castle = buildCastle(light);
  const N = castle.length;
  const lump = voxels(venus, N);
  const bricks = new InstancedMesh(
    new BoxGeometry(2, 1, 1),
    new MeshStandardMaterial({ roughness: 0.7 }),
    N
  );
  bricks.instanceMatrix.setUsage(DynamicDrawUsage);
  bricks.castShadow = bricks.receiveShadow = true;
  bricks.frustumCulled = false;
  scene.add(bricks);
  const tint = castle.map((b, i) =>
    PARTS[b.part].clone().offsetHSL(0, 0, (rand(i) - 0.5) * 0.05)
  );
  const front = frontBricks(castle);

  const m = new Matrix4(),
    q = new Quaternion(),
    e = new Euler(),
    p = new Vector3(),
    s = new Vector3(),
    c = new Color();
  const turn = (t: number) => -0.5 + 2.6 * ease(t, [0, 3.3]);

  function placeBricks(t: number) {
    const grow = ease(t, T.brickify);
    bricks.visible = grow > 0;
    if (!bricks.visible) return;
    const up = ease(t, T.lift);
    const build = seg(t, T.build);
    const spin = turn(t);
    const [sin, cos] = [Math.sin(spin), Math.cos(spin)];
    const shrink = lerp(1, 0.62, up);
    const lift = lerp(0, 11.5, up) + 3 * build;

    for (let i = 0; i < N; i++) {
      const b = castle[i];
      const cell =
        lump.cells[
          Math.min(
            lump.cells.length - 1,
            Math.floor((i / N) * lump.cells.length)
          )
        ];
      const lx = (cell[0] * cos + cell[2] * sin) * shrink;
      const lz = (-cell[0] * sin + cell[2] * cos) * shrink;
      const ly = cell[1] * shrink + lift;

      const u = clamp((build - (i / N) * (1 - WINDOW)) / WINDOW);
      const side = smooth(clamp(u / 0.55)); // first over its place...
      const fall = Math.pow(clamp(u / 0.85), 2.4); // ...then down, faster and faster
      const v = clamp((u - 0.85) / 0.15); // and a small settling
      const rest = 0.2 * Math.sin(v * Math.PI) * (1 - v);

      p.set(
        lerp(lx, b.x, side),
        lerp(ly, b.y, fall) + rest,
        lerp(lz, b.z, side)
      );
      const tilt = Math.sin(side * Math.PI) * 0.5;
      e.set(
        tilt * (rand(i) - 0.5) * 2,
        lerp(spin, b.turned ? Math.PI / 2 : 0, side),
        tilt * (rand(i + 9) - 0.5) * 2
      );
      const sz = lump.size * shrink * grow;
      s.set(
        lerp(sz / 2, b.half ? 0.485 : 0.985, side),
        lerp(sz, 0.97, side),
        lerp(sz, 0.97, side)
      );
      bricks.setMatrixAt(i, m.compose(p, q.setFromEuler(e), s));
      bricks.setColorAt(i, c.copy(STATUE).lerp(STONE, up).lerp(tint[i], side));
    }
    bricks.instanceMatrix.needsUpdate = true;
    bricks.instanceColor!.needsUpdate = true;
  }

  // The camera: fits a box of the world (viewW x viewH around y) in the stage's region.
  function aim(t: number, W: number, H: number) {
    const r = region(W, H, t);
    const open = ease(t, [2.5, 3.3]);
    const climb = seg(t, T.build);
    const flat = ease(t, T.frontal);
    const mix = (a: number, b: number, c2: number, d: number) =>
      lerp(lerp(lerp(a, b, open), c2, climb), d, flat);
    const small = light ? 0.8 : 1;
    const y = mix(HEIGHT / 2, 7.5 * small, 8.2 * small, 6 * small);
    const viewH = mix(
      lerp(12.9, 11.7, ease(t, [0.8, 2.3])),
      21,
      21,
      15 * small
    );
    const viewW = mix(9, 24 * small, 27 * small, 23 * small);
    const az = mix(0.15, 0.62, 0.38, 0);
    const el = mix(0.1, 0.36, 0.26, 0);
    const fov = lerp(28, 4, flat);
    const world = Math.max((viewH * H) / r.h, (viewW * H) / r.w);
    const dist = world / 2 / Math.tan((fov * Math.PI) / 360);
    camera.fov = fov;
    camera.aspect = W / H;
    camera.near = Math.max(1, dist - 60);
    camera.far = dist + 80;
    camera.position.set(
      Math.sin(az) * Math.cos(el) * dist,
      y + Math.sin(el) * dist,
      Math.cos(az) * Math.cos(el) * dist
    );
    camera.lookAt(0, y, 0);
    camera.setViewOffset(
      W,
      H,
      W / 2 - (r.x + r.w / 2),
      H / 2 - (r.y + r.h / 2),
      W,
      H
    );
    camera.updateMatrixWorld();
  }

  let W = 1,
    H = 1;
  return {
    count: N,
    resize(w: number, h: number) {
      W = w;
      H = h;
      renderer.setPixelRatio(Math.min(devicePixelRatio, light ? 1.25 : 1.75));
      renderer.setSize(w, h, false);
    },
    render(t: number) {
      const fade = 1 - seg(t, T.dissolve);
      canvas.style.opacity = String(fade);
      canvas.style.visibility = fade > 0 ? 'visible' : 'hidden';
      if (fade <= 0) return; // chapter 3: the GPU rests
      const grown = seg(t, T.brickify);
      statue.visible = grown < 1;
      const carved = seg(t, T.sculpt);
      block.visible = carved < 1;
      if (block.visible) stone.update(carved);
      statue.rotation.y = block.rotation.y = turn(t);
      placeBricks(t);
      floorMat.opacity = 0.16 * (1 - ease(t, T.frontal));
      aim(t, W, H);
      renderer.render(scene, camera);
    },
    // The front faces of the finished castle on the screen: chapter 3 starts from these outlines.
    outlines(t: number): Quad[] {
      aim(t, W, H);
      return front.map((i) => {
        const b = castle[i];
        const hw = b.turned || b.half ? 0.485 : 0.985;
        const z = b.z + (b.turned ? 0.985 : 0.485);
        return [
          [-hw, 0.485],
          [hw, 0.485],
          [hw, -0.485],
          [-hw, -0.485],
        ].flatMap(([dx, dy]) => {
          p.set(b.x + dx, b.y + dy, z).project(camera);
          return [((p.x + 1) / 2) * W, ((1 - p.y) / 2) * H];
        });
      });
    },
    dispose() {
      scene.traverse((o) => {
        if (o instanceof Mesh) {
          o.geometry.dispose();
          (o.material as MeshStandardMaterial).dispose();
        }
      });
      bricks.dispose();
      sun.shadow.map?.dispose();
      renderer.dispose();
    },
  };
}
