import {
  FrontSide,
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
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
import { T, clamp, ease, lerp, rand, seg, smooth } from '../timeline';
import { WINDOW, buildCastle, frontBricks, frontQuads } from '../castle';
import { buildStone, loadVenus, voxels } from '../mesh';
import type { Stage } from '../stage';
import { turn, viewAt } from '../view';

const STONE = new Color('#d8d0c2');
const STATUE = new Color('#dcd3c4');
const PARTS = ['#5a5f63', '#dcd2bd', '#cdbfa5', '#1f4fd8'].map(
  (c) => new Color(c)
);

// The WebGL engine: sculpture and castle where the browser has no WebGPU (see ../webgpu/stage.ts).
export async function createStage3D(
  canvas: HTMLCanvasElement,
  light: boolean
): Promise<Stage> {
  const mesh = await loadVenus(light);
  const venus = new BufferGeometry();
  venus.setAttribute('position', new BufferAttribute(mesh.pos, 3));
  venus.setAttribute('normal', new BufferAttribute(mesh.normal, 3));
  venus.setIndex(new BufferAttribute(mesh.index, 1));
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

  const stone = buildStone(mesh.pos, light);
  const shell = new BufferGeometry();
  shell.setAttribute('position', new BufferAttribute(stone.out, 3));
  shell.setIndex(stone.index);
  const marble = new MeshStandardMaterial({ color: STATUE, roughness: 0.8 });
  const rock = new MeshStandardMaterial({
    color: STATUE,
    roughness: 0.95,
    flatShading: true,
    side: DoubleSide,
  });
  marble.shadowSide = rock.shadowSide = FrontSide;
  const statue = new Mesh(venus, marble);
  const block = new Mesh(shell, rock);
  for (const m of [statue, block]) {
    m.castShadow = m.receiveShadow = true;
    m.frustumCulled = false;
    scene.add(m);
  }

  const castle = buildCastle(light);
  const N = castle.length;
  const lump = voxels(mesh.pos, N);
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

  function aim(t: number, W: number, H: number) {
    const v = viewAt(t, W, H, light);
    camera.fov = v.fov;
    camera.aspect = W / H;
    camera.near = v.near;
    camera.far = v.far;
    camera.position.set(...v.eye);
    camera.lookAt(0, v.y, 0);
    camera.setViewOffset(W, H, v.shift[0], v.shift[1], W, H);
    camera.updateMatrixWorld();
  }

  let W = 1,
    H = 1;
  return {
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
      if (block.visible) {
        if (stone.update(carved)) shell.attributes.position.needsUpdate = true;
      }
      statue.rotation.y = block.rotation.y = turn(t);
      placeBricks(t);
      floorMat.opacity = 0.16 * (1 - ease(t, T.frontal));
      aim(t, W, H);
      renderer.render(scene, camera);
    },
    outlines(t) {
      aim(t, W, H);
      return frontQuads(castle, front, (x, y, z) => {
        p.set(x, y, z).project(camera);
        return [((p.x + 1) / 2) * W, ((1 - p.y) / 2) * H];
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
