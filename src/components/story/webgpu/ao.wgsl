import { Scene } from "./lib.wgsl";

// Ambient occlusion: how closed in each point is, from the normals and depths around it.
@group(0) @binding(0) var<uniform> scene: Scene;
@group(0) @binding(1) var g: texture_2d<f32>;

fn at(uv: vec2f, d: f32) -> vec3f {
  let z = d + scene.eye.w;
  let ndc = vec2f(uv.x * 2.0 - 1.0, 1.0 - uv.y * 2.0);
  return vec3f((ndc + scene.shift.xy) * z / scene.size.zw, -d);
}

@fragment fn fs_main(@builtin(position) px: vec4f) -> @location(0) vec4f {
  let size = vec2f(textureDimensions(g));
  let here = textureLoad(g, vec2i(px.xy), 0);
  if (here.w > 500.0) { return vec4f(1.0); }
  let p = at(px.xy / size, here.w);
  let n = normalize(here.xyz);
  let reach = 1.5; // in the world
  let radius = reach * scene.size.w * 0.5 * size.y / (here.w + scene.eye.w);
  let spin = fract(52.9829189 * fract(dot(px.xy, vec2f(0.06711056, 0.00583715)))) * 6.2831853;
  var shut = 0.0;
  for (var i = 0; i < 14; i++) {
    let k = (f32(i) + 0.5) / 14.0;
    let a = spin + f32(i) * 2.399963;
    let q = clamp(px.xy + vec2f(cos(a), sin(a)) * k * radius, vec2f(0.0), size - 1.0);
    let s = textureLoad(g, vec2i(q), 0).w;
    if (s > 500.0) { continue; }
    let v = at((floor(q) + 0.5) / size, s) - p;
    let vv = dot(v, v);
    let f = max(0.0, 1.0 - vv / (reach * reach));
    shut += f * max(0.0, dot(v, n) - 0.03) / (sqrt(vv) + 0.02);
  }
  return vec4f(vec3f(saturate(1.0 - shut * 2.5 / 14.0)), 1.0);
}
