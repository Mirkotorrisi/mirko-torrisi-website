import { Scene, fbm, noise, smooth01, sunlight, shade, film, gbuf } from "./lib.wgsl";

// The bricks: from the figure in cubes to the castle. Each finds its own place from t.
@group(0) @binding(0) var<uniform> scene: Scene;
@group(0) @binding(1) var shadowMap: texture_depth_2d;
@group(0) @binding(2) var shadowCmp: sampler_comparison;
@group(0) @binding(3) var aoMap: texture_2d<f32>;
@group(0) @binding(4) var aoSmp: sampler;

struct In {
  @location(0) corner: vec3f,  // -1..1
  @location(1) normal: vec3f,
  @location(2) cell: vec4f,    // its cube of the figure; w: its turn in the building order, 0..1
  @location(3) home: vec4f,    // its place in the castle; w: 0 along x, 1 along z, 2 half
  @location(4) tint: vec4f,    // linear colour; w: random
}
struct Out {
  @builtin(position) clip: vec4f,
  @location(0) world: vec3f,
  @location(1) normal: vec3f,
  @location(2) local: vec3f,
  @location(3) @interpolate(flat) tint: vec4f,
  @location(4) @interpolate(flat) side: f32,
}

const WINDOW = 0.13; // as in castle.ts

fn rot(e: vec3f) -> mat3x3f {
  let c = cos(e);
  let s = sin(e);
  let x = mat3x3f(1.0, 0.0, 0.0, 0.0, c.x, s.x, 0.0, -s.x, c.x);
  let y = mat3x3f(c.y, 0.0, -s.y, 0.0, 1.0, 0.0, s.y, 0.0, c.y);
  let z = mat3x3f(c.z, s.z, 0.0, -s.z, c.z, 0.0, 0.0, 0.0, 1.0);
  return x * y * z;
}

fn place(b: In) -> Out {
  let up = scene.site.x;
  let build = scene.site.y;
  // they grow over the figure as a wave, from the feet up
  let grow = smooth01(scene.figure.w * 1.7 - 0.7 * saturate(b.cell.y / 11.0));
  let shrink = mix(1.0, 0.62, up);
  let lift = 11.5 * up + 3.0 * build;
  let lump = vec3f(
    (b.cell.x * scene.figure.x + b.cell.z * scene.figure.y) * shrink,
    b.cell.y * shrink + lift,
    (-b.cell.x * scene.figure.y + b.cell.z * scene.figure.x) * shrink);
  let u = saturate((build - b.cell.w * (1.0 - WINDOW)) / WINDOW);
  let side = smooth01(u / 0.55);              // first over its place...
  let fall = pow(saturate(u / 0.85), 2.4);    // ...then down, faster and faster
  let v = saturate((u - 0.85) / 0.15);        // and a small settling
  let rest = 0.2 * sin(v * 3.14159265) * (1.0 - v);
  let centre = vec3f(mix(lump.x, b.home.x, side), mix(lump.y, b.home.y, fall) + rest, mix(lump.z, b.home.z, side));

  let along = select(0.0, 1.5707963, b.home.w == 1.0);
  let spin = atan2(scene.figure.y, scene.figure.x);
  let tilt = sin(side * 3.14159265) * 1.1;
  let r = rot(vec3f(tilt * (b.tint.w - 0.5) * 2.0, mix(spin, along, side), tilt * (fract(b.tint.w * 7.13) - 0.5) * 2.0));
  let cube = scene.site.w * shrink * grow * 0.5;
  let half = mix(vec3f(cube), vec3f(select(0.985, 0.485, b.home.w == 2.0), 0.485, 0.485), side);
  let bevel = min(0.055, min(half.x, half.y) * 0.22);

  var o: Out;
  o.local = b.corner * (half - bevel) + b.normal * bevel;
  o.world = centre + r * o.local;
  o.normal = r * b.normal;
  o.local += b.home.xyz;
  o.tint = b.tint;
  o.side = side;
  return o;
}

@vertex fn vs_main(b: In) -> Out {
  var o = place(b);
  o.clip = scene.viewProj * vec4f(o.world, 1.0);
  return o;
}
@vertex fn vs_sun(b: In) -> @builtin(position) vec4f { return scene.sunProj * vec4f(place(b).world, 1.0); }
@fragment fn fs_sun() -> @location(0) vec4f { return vec4f(1.0); }
@fragment fn fs_g(i: Out) -> @location(0) vec4f { return gbuf(scene, normalize(i.normal), i.clip.w); }

@fragment fn fs_main(i: Out) -> @location(0) vec4f {
  let n0 = normalize(i.normal);
  let q = i.local * 11.0;
  let e = 0.15;
  let g = vec3f(noise(q + vec3f(e, 0.0, 0.0)), noise(q + vec3f(0.0, e, 0.0)), noise(q + vec3f(0.0, 0.0, e))) - noise(q);
  let n = normalize(n0 - g / e * 0.05);
  let marble = vec3f(0.74, 0.70, 0.64);
  let colour = mix(marble, i.tint.rgb, i.side) * (0.86 + 0.26 * fbm(i.local * 3.0 + i.tint.w * 40.0));
  let ao = mix(1.0, textureSampleLevel(aoMap, aoSmp, i.clip.xy / scene.size.xy, 0.0).r, scene.room.w);
  let lit = sunlight(shadowMap, shadowCmp, scene, i.world, n0, i.clip.xy);
  let c = shade(scene, colour, n, i.world, 0.6, 0.25, lit, ao);
  return vec4f(film(c), 1.0);
}
