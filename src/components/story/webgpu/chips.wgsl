import { Scene, hash3, sunlight, shade, film } from "./lib.wgsl";

// The splinters the chisel throws off. Each has its moment of birth on the timeline, so scrolling
// back puts it where it came from.
@group(0) @binding(0) var<uniform> scene: Scene;
@group(0) @binding(1) var shadowMap: texture_depth_2d;
@group(0) @binding(2) var shadowCmp: sampler_comparison;

struct Out {
  @builtin(position) clip: vec4f,
  @location(0) world: vec3f,
  @location(1) @interpolate(flat) seed: f32,
}

const FLIGHT = 0.3;   // one unit of flight, in units of t
const G = 11.0;
const GONE = 2.42;    // the floor is swept before the bricks come

fn place(vi: u32, born: vec4f, push: vec4f) -> Out {
  // an octahedron: three corners for each of its eight faces
  let face = vi / 3u;
  let s = vec3f(select(-1.0, 1.0, (face & 1u) != 0u), select(-1.0, 1.0, (face & 2u) != 0u), select(-1.0, 1.0, (face & 4u) != 0u));
  var axis = vec3f(0.0);
  axis[vi % 3u] = 1.0;
  let seed = push.w;
  let k = floor(vec3f(s * axis) + 1.5);
  let uneven = 0.3 + 1.25 * hash3(k * 3.7 + seed * 91.0);
  let size = (0.035 + 0.19 * pow(fract(seed * 17.31), 4.0)) * vec3f(1.0, 0.45 + 0.3 * fract(seed * 23.0), 0.6 + 0.7 * fract(seed * 41.0));

  let age = (scene.shift.w - born.w) / FLIGHT;
  let land = (push.y + sqrt(push.y * push.y + 2.0 * G * max(0.0, born.y - 0.05))) / G;
  let tau = clamp(age, 0.0, land);
  let alive = smoothstep(0.0, 0.06, age) * (1.0 - smoothstep(GONE, GONE + 0.12, scene.shift.w + 0.1 * fract(seed * 5.7)));
  let centre = born.xyz + push.xyz * tau - vec3f(0.0, 0.5 * G * tau * tau, 0.0);
  let a = tau * (4.0 + 9.0 * fract(seed * 3.3)) + seed * 40.0;
  let u = normalize(vec3f(fract(seed * 13.7) - 0.5, fract(seed * 29.1) - 0.5, fract(seed * 7.9) - 0.5) + 0.001);
  let p = s * axis * uneven * size * alive;
  let q = p * cos(a) + cross(u, p) * sin(a) + u * dot(u, p) * (1.0 - cos(a));
  var o: Out;
  o.world = centre + q;
  o.seed = seed;
  return o;
}

@vertex fn vs_main(@builtin(vertex_index) vi: u32, @location(0) born: vec4f, @location(1) push: vec4f) -> Out {
  var o = place(vi, born, push);
  o.clip = scene.viewProj * vec4f(o.world, 1.0);
  return o;
}
@vertex fn vs_sun(@builtin(vertex_index) vi: u32, @location(0) born: vec4f, @location(1) push: vec4f) -> @builtin(position) vec4f {
  return scene.sunProj * vec4f(place(vi, born, push).world, 1.0);
}
@fragment fn fs_sun() -> @location(0) vec4f { return vec4f(1.0); }
@fragment fn fs_main(i: Out) -> @location(0) vec4f {
  let f = normalize(cross(dpdx(i.world), dpdy(i.world)));
  let n = select(-f, f, dot(f, scene.eye.xyz - i.world) > 0.0);
  let lit = sunlight(shadowMap, shadowCmp, scene, i.world, n, i.clip.xy);
  let c = shade(scene, mix(vec3f(0.42, 0.37, 0.31), vec3f(0.80, 0.77, 0.72), fract(i.seed * 11.0)), n, i.world, 0.8, 0.3, lit, 1.0);
  return vec4f(film(c), 1.0);
}
