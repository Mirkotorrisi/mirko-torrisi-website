import { Scene, noise } from "./lib.wgsl";

// Puffs of dust: at the chisel, and under every brick that lands.
@group(0) @binding(0) var<uniform> scene: Scene;

struct Out {
  @builtin(position) clip: vec4f,
  @location(0) uv: vec2f,
  @location(1) @interpolate(flat) fade: f32,
  @location(2) @interpolate(flat) seed: f32,
}

// born: place, moment; puff: life in units of t, size, strength, random
@vertex fn vs_main(@builtin(vertex_index) vi: u32, @location(0) born: vec4f, @location(1) puff: vec4f) -> Out {
  let uv = vec2f(select(-1.0, 1.0, (vi & 1u) != 0u), select(-1.0, 1.0, (vi & 2u) != 0u));
  let k = (scene.shift.w - born.w) / puff.x;
  let on = step(0.0, k) * step(k, 1.0);
  let grown = puff.y * (0.35 + 0.65 * sqrt(saturate(k))) * on;
  let right = vec3f(scene.view[0].x, scene.view[1].x, scene.view[2].x);
  let up = vec3f(scene.view[0].y, scene.view[1].y, scene.view[2].y);
  let world = born.xyz + vec3f(0.0, 0.35 * k, 0.0) + (right * uv.x + up * uv.y) * grown;
  var o: Out;
  o.clip = scene.viewProj * vec4f(world, 1.0);
  o.uv = uv;
  o.fade = puff.z * (1.0 - k) * smoothstep(0.0, 0.12, k) * on;
  o.seed = puff.w;
  return o;
}

@fragment fn fs_main(i: Out) -> @location(0) vec4f {
  let r = length(i.uv);
  let a = i.fade * smoothstep(1.0, 0.1, r + 0.55 * (noise(vec3f(i.uv * 2.2, i.seed * 50.0)) - 0.5));
  let c = mix(vec3f(1.0, 0.98, 0.94), pow(scene.room.rgb, vec3f(0.4545)), 0.18);
  return vec4f(c * a, a);
}
