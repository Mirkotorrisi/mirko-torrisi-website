import { T, ease, lerp, region, seg } from './timeline';
import { HEIGHT } from './mesh';

// What both engines share: where the camera stands and how the figure turns, as pure functions of t.
export const turn = (t: number) => -0.5 + 2.6 * ease(t, [0, 3.3]);

// The camera fits a box of the world (viewW x viewH around y) in the stage's region.
export function viewAt(t: number, W: number, H: number, light: boolean) {
  const r = region(W, H, t);
  const open = ease(t, [2.5, 3.3]);
  const climb = seg(t, T.build);
  const flat = ease(t, T.frontal);
  const mix = (a: number, b: number, c: number, d: number) =>
    lerp(lerp(lerp(a, b, open), c, climb), d, flat);
  const small = light ? 0.8 : 1;
  const y = mix(HEIGHT / 2, 7.5 * small, 8.2 * small, 6 * small);
  const viewH = mix(lerp(12.9, 11.7, ease(t, [0.8, 2.3])), 21, 21, 15 * small);
  const viewW = mix(9, 24 * small, 27 * small, 23 * small);
  const az = mix(0.15, 0.62, 0.38, 0);
  const el = mix(0.1, 0.36, 0.26, 0);
  const fov = lerp(28, 4, flat);
  const world = Math.max((viewH * H) / r.h, (viewW * H) / r.w);
  const dist = world / 2 / Math.tan((fov * Math.PI) / 360);
  return {
    y,
    fov,
    dist,
    open,
    flat,
    near: Math.max(1, dist - 60),
    far: dist + 80,
    eye: [
      Math.sin(az) * Math.cos(el) * dist,
      y + Math.sin(el) * dist,
      Math.cos(az) * Math.cos(el) * dist,
    ] as const,
    // the middle of the region, away from the middle of the stage, in pixels
    shift: [W / 2 - (r.x + r.w / 2), H / 2 - (r.y + r.h / 2)] as const,
  };
}
