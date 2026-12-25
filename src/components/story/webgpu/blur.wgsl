// Takes the grain off the occlusion without crossing edges.
@group(0) @binding(0) var src: texture_2d<f32>;
@group(0) @binding(1) var g: texture_2d<f32>;

@fragment fn fs_main(@builtin(position) px: vec4f) -> @location(0) vec4f {
  let last = vec2i(textureDimensions(src)) - 1;
  let c = vec2i(px.xy);
  let here = textureLoad(g, c, 0);
  var sum = 0.0;
  var all = 0.0;
  for (var y = -3; y <= 3; y++) {
    for (var x = -3; x <= 3; x++) {
      let q = clamp(c + vec2i(x, y), vec2i(0), last);
      let s = textureLoad(g, q, 0);
      let w = exp(-abs(s.w - here.w) * 3.0) * max(0.02, dot(s.xyz, here.xyz));
      sum += textureLoad(src, q, 0).r * w;
      all += w;
    }
  }
  return vec4f(vec3f(sum / max(all, 0.0001)), 1.0);
}
