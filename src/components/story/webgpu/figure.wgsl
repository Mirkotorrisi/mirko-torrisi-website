import { Scene, fbm, noise, smooth01, turned, sunlight, shade, film, gbuf } from "./lib.wgsl";

// The statue and the block of stone around it.
@group(0) @binding(0) var<uniform> scene: Scene;
@group(0) @binding(1) var shadowMap: texture_depth_2d;
@group(0) @binding(2) var shadowCmp: sampler_comparison;
@group(0) @binding(3) var aoMap: texture_2d<f32>;
@group(0) @binding(4) var aoSmp: sampler;

struct Out {
  @builtin(position) clip: vec4f,
  @location(0) world: vec3f,
  @location(1) normal: vec3f,
  @location(2) local: vec3f,
  @location(3) cut: f32, // 0 untouched, 1 cut down to the figure
}

fn statue(p: vec3f, n: vec3f) -> Out {
  var o: Out;
  o.local = p;
  o.world = turned(p, scene.figure);
  o.normal = turned(n, scene.figure);
  o.cut = 1.0;
  return o;
}

// ring: cos, sin of the angle, height, delay. wall: distance of the block, reach of the statue, middle x, z
fn block(ring: vec4f, wall: vec4f, chip: f32) -> Out {
  let m = saturate(scene.figure.z * 2.1 - ring.w * 1.1);
  let rough = smooth01(m / 0.6);
  let fine = smooth01((m - 0.6) / 0.4);
  let chips = 0.2 * sin(rough * 3.14159265) * chip;
  let near = mix(wall.y + 0.1, wall.y * 0.1, fine);
  let xz = mix(ring.xy * wall.x, wall.zw + ring.xy * near, rough) + ring.xy * chips;
  var o: Out;
  o.local = vec3f(xz.x, max(0.0, ring.z - 0.5 * fine), xz.y);
  o.world = turned(o.local, scene.figure);
  o.normal = vec3f(0.0);
  o.cut = rough;
  return o;
}

@vertex fn vs_statue(@location(0) p: vec3f, @location(1) n: vec3f) -> Out {
  var o = statue(p, n);
  o.clip = scene.viewProj * vec4f(o.world, 1.0);
  return o;
}
@vertex fn vs_statue_sun(@location(0) p: vec3f, @location(1) n: vec3f) -> @builtin(position) vec4f {
  return scene.sunProj * vec4f(statue(p, n).world, 1.0);
}
@vertex fn vs_block(@location(0) ring: vec4f, @location(1) wall: vec4f, @location(2) chip: f32) -> Out {
  var o = block(ring, wall, chip);
  o.clip = scene.viewProj * vec4f(o.world, 1.0);
  return o;
}
@vertex fn vs_block_sun(@location(0) ring: vec4f, @location(1) wall: vec4f, @location(2) chip: f32) -> @builtin(position) vec4f {
  return scene.sunProj * vec4f(block(ring, wall, chip).world, 1.0);
}

@fragment fn fs_sun() -> @location(0) vec4f { return vec4f(1.0); }

fn facet(world: vec3f) -> vec3f {
  let n = normalize(cross(dpdx(world), dpdy(world)));
  return select(-n, n, dot(n, scene.eye.xyz - world) > 0.0);
}

@fragment fn fs_statue_g(i: Out) -> @location(0) vec4f { return gbuf(scene, normalize(i.normal), i.clip.w); }
@fragment fn fs_block_g(i: Out) -> @location(0) vec4f { return gbuf(scene, facet(i.world), i.clip.w); }

fn occlusion(px: vec2f) -> f32 {
  return mix(1.0, textureSampleLevel(aoMap, aoSmp, px / scene.size.xy, 0.0).r, scene.room.w);
}

fn marble(p: vec3f) -> vec3f {
  let warp = vec3f(fbm(p * 0.55), fbm(p * 0.55 + 9.2), fbm(p * 0.55 + 4.4)) * 3.2;
  let vein = 1.0 - abs(noise(p * 0.62 + warp) * 2.0 - 1.0);
  let thin = pow(vein, 14.0) * smoothstep(0.35, 0.65, noise(p * 0.8 + 2.0));
  let cloud = fbm(p * 0.9 + warp * 0.4);
  let base = mix(vec3f(0.63, 0.58, 0.52), vec3f(0.80, 0.77, 0.725), cloud);
  return mix(base, vec3f(0.27, 0.26, 0.27), thin * 0.6);
}

@fragment fn fs_statue(i: Out) -> @location(0) vec4f {
  let n = normalize(i.normal);
  let lit = sunlight(shadowMap, shadowCmp, scene, i.world, n, i.clip.xy);
  let c = shade(scene, marble(i.local), n, i.world, 0.42, 1.0, lit, occlusion(i.clip.xy));
  return vec4f(film(c), 1.0);
}

@fragment fn fs_block(i: Out) -> @location(0) vec4f {
  let flat_n = facet(i.world);
  // the marks of the chisel, finer where it has already been
  let q = i.local * mix(vec3f(5.0, 3.0, 5.0), vec3f(9.0, 5.0, 9.0), i.cut);
  let e = 0.08;
  let g = vec3f(noise(q + vec3f(e, 0.0, 0.0)), noise(q + vec3f(0.0, e, 0.0)), noise(q + vec3f(0.0, 0.0, e))) - noise(q);
  let n = normalize(flat_n - g / e * 0.2);
  let lit = sunlight(shadowMap, shadowCmp, scene, i.world, flat_n, i.clip.xy);
  let grain = fbm(i.local * 2.6);
  let crust = mix(vec3f(0.33, 0.29, 0.25), vec3f(0.62, 0.565, 0.49), grain) * (0.86 + 0.28 * noise(i.local * 23.0));
  let fresh = marble(i.local) * (0.9 + 0.16 * noise(i.local * 17.0));
  let c = shade(scene, mix(crust, fresh, smoothstep(0.05, 0.6, i.cut)), n, i.world, 0.85, 0.35, lit, occlusion(i.clip.xy));
  return vec4f(film(c), 1.0);
}
