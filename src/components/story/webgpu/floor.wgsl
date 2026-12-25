import { Scene, sunlight, gbuf } from "./lib.wgsl";

// The floor is the page: only the shadows that fall on it are drawn, in the room's own colour.
@group(0) @binding(0) var<uniform> scene: Scene;
@group(0) @binding(1) var shadowMap: texture_depth_2d;
@group(0) @binding(2) var shadowCmp: sampler_comparison;
@group(0) @binding(3) var aoMap: texture_2d<f32>;
@group(0) @binding(4) var aoSmp: sampler;

struct Out { @builtin(position) clip: vec4f, @location(0) world: vec3f }

@vertex fn vs_main(@builtin(vertex_index) vi: u32) -> Out {
  let uv = vec2f(select(-1.0, 1.0, (vi & 1u) != 0u), select(-1.0, 1.0, (vi & 2u) != 0u));
  var o: Out;
  o.world = vec3f(uv.x * 60.0, 0.0, uv.y * 60.0);
  o.clip = scene.viewProj * vec4f(o.world, 1.0);
  return o;
}
@fragment fn fs_g(i: Out) -> @location(0) vec4f { return gbuf(scene, vec3f(0.0, 1.0, 0.0), i.clip.w); }

@fragment fn fs_main(i: Out) -> @location(0) vec4f {
  let lit = sunlight(shadowMap, shadowCmp, scene, i.world, vec3f(0.0, 1.0, 0.0), i.clip.xy);
  let ao = mix(1.0, textureSampleLevel(aoMap, aoSmp, i.clip.xy / scene.size.xy, 0.0).r, scene.room.w);
  let far = 1.0 - smoothstep(0.55, 1.05, length(i.world.xz) / (scene.sun.w * 0.5));
  let a = saturate((1.0 - lit) * 0.42 * far + (1.0 - ao) * 0.55) * (1.0 - scene.shift.z);
  let c = pow(scene.room.rgb, vec3f(0.4545)) * vec3f(0.36, 0.3, 0.34);
  return vec4f(c * a, a);
}
