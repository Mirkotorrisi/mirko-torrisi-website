// What every shader of the scene shares: the frame's values, noise, shadow and light.
export struct Scene {
  viewProj: mat4x4f,
  view: mat4x4f,
  sunProj: mat4x4f,
  eye: vec4f,    // w: distance to the point looked at
  sun: vec4f,    // towards the sun; w: width of the shadow map in the world
  room: vec4f,   // the section's colour, linear; w: 1 with ambient occlusion
  size: vec4f,   // canvas in pixels; projection scale x, y
  shift: vec4f,  // projection offset x, y; how flat the view is; t
  figure: vec4f, // cos, sin of the figure's turn; carved; bricks grown
  site: vec4f,   // risen; built; bricks in total; size of a cube of the lump
}

export fn hash3(p: vec3f) -> f32 {
  var q = fract(p * 0.1031);
  q += dot(q, q.zyx + 31.32);
  return fract((q.x + q.y) * q.z);
}

export fn noise(p: vec3f) -> f32 {
  let i = floor(p);
  let f = fract(p);
  let u = f * f * (3.0 - 2.0 * f);
  let e = vec2f(0.0, 1.0);
  return mix(
    mix(mix(hash3(i), hash3(i + e.yxx), u.x), mix(hash3(i + e.xyx), hash3(i + e.yyx), u.x), u.y),
    mix(mix(hash3(i + e.xxy), hash3(i + e.yxy), u.x), mix(hash3(i + e.xyy), hash3(i + e.yyy), u.x), u.y),
    u.z);
}

export fn fbm(p: vec3f) -> f32 {
  return noise(p) * 0.5 + noise(p * 2.03 + 7.1) * 0.27 + noise(p * 4.1 + 3.7) * 0.15 + noise(p * 8.3) * 0.08;
}

export fn smooth01(k: f32) -> f32 {
  let x = saturate(k);
  return x * x * (3.0 - 2.0 * x);
}

// The figure's turn, applied to a point or a direction.
export fn turned(p: vec3f, figure: vec4f) -> vec3f {
  return vec3f(p.x * figure.x + p.z * figure.y, p.y, -p.x * figure.y + p.z * figure.x);
}

// A soft shadow: sixteen taps on a spiral, turned differently at each pixel.
export fn sunlight(map: texture_depth_2d, cmp: sampler_comparison, scene: Scene, world: vec3f, n: vec3f, px: vec2f) -> f32 {
  let texel = scene.sun.w / 2048.0;
  let slope = 1.0 - saturate(dot(n, scene.sun.xyz));
  let p = scene.sunProj * vec4f(world + n * texel * (1.5 + 3.0 * slope), 1.0);
  let uv = p.xy * vec2f(0.5, -0.5) + 0.5;
  let spin = fract(52.9829189 * fract(dot(px, vec2f(0.06711056, 0.00583715)))) * 6.2831853;
  let spread = 0.16 / scene.sun.w;
  var lit = 0.0;
  for (var i = 0; i < 16; i++) {
    let a = spin + f32(i) * 2.399963;
    let r = sqrt((f32(i) + 0.5) / 16.0) * spread;
    lit += textureSampleCompareLevel(map, cmp, uv + vec2f(cos(a), sin(a)) * r, p.z - 0.0008);
  }
  let edge = max(abs(p.x), abs(p.y));
  return mix(lit / 16.0, 1.0, smoothstep(0.92, 1.0, edge));
}

// Sun, sky and the light thrown back by the coloured room.
export fn shade(scene: Scene, albedo: vec3f, n: vec3f, world: vec3f, rough: f32, skin: f32, sunlit: f32, ao: f32) -> vec3f {
  let v = normalize(scene.eye.xyz - world);
  let l = scene.sun.xyz;
  let h = normalize(l + v);
  let ndl = dot(n, l);
  let ndv = saturate(dot(n, v));
  // marble lets the light in: its edge of shadow is wide and warm
  let wrap = vec3f(0.34, 0.2, 0.13) * skin;
  let direct = saturate((vec3f(ndl) + wrap) / (1.0 + wrap)) * mix(sunlit, 1.0, 0.12 * skin);
  let sun = vec3f(1.0, 0.94, 0.84) * 2.1;
  let sky = mix(vec3f(0.86, 0.93, 1.0), scene.room.rgb, 0.3) * 0.34;
  let bounce = scene.room.rgb * 0.36;
  let fill = mix(bounce, sky, smoothstep(-0.9, 0.9, n.y));
  let gloss = 1.0 - rough;
  let power = exp2(2.0 + 8.0 * gloss);
  let shine = pow(saturate(dot(n, h)), power) * (power + 8.0) / 25.0 * 0.05 * saturate(ndl * 4.0) * sunlit;
  let rim = pow(1.0 - ndv, 3.5) * (0.12 + 0.4 * gloss) * ao;
  let shut = pow(vec3f(ao), mix(vec3f(1.35), vec3f(1.0, 1.15, 1.3), skin));
  return albedo * (sun * direct * mix(1.0, ao, 0.5) + fill * shut) + sun * shine
    + mix(vec3f(1.0), scene.room.rgb, 0.45) * rim * 0.6;
}

// Bright parts roll off instead of clipping; out goes sRGB.
export fn film(c: vec3f) -> vec3f {
  let x = c * 0.74;
  let y = saturate((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14));
  return select(1.055 * pow(y, vec3f(1.0 / 2.4)) - 0.055, y * 12.92, y <= vec3f(0.0031308));
}

// Normal in the camera's space and depth around the point looked at, for the ambient occlusion.
export fn gbuf(scene: Scene, n: vec3f, w: f32) -> vec4f {
  return vec4f((scene.view * vec4f(n, 0.0)).xyz, w - scene.eye.w);
}
