// The few matrices the scene needs: column-major, right-handed, depth 0..1 as WebGPU wants it.
export type Mat = Float32Array<ArrayBuffer>;
type V3 = readonly [number, number, number];

export function mul(out: Mat, a: Mat, b: Mat) {
  for (let c = 0; c < 4; c++)
    for (let r = 0; r < 4; r++) {
      let s = 0;
      for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k];
      out[c * 4 + r] = s;
    }
}

// shift: how far the middle of the picture is moved, in half screens
export function perspective(
  out: Mat,
  fov: number,
  aspect: number,
  near: number,
  far: number,
  shift: readonly [number, number]
) {
  const f = 1 / Math.tan((fov * Math.PI) / 360);
  out.fill(0);
  out[0] = f / aspect;
  out[5] = f;
  out[8] = shift[0];
  out[9] = shift[1];
  out[10] = far / (near - far);
  out[11] = -1;
  out[14] = (near * far) / (near - far);
}

export function ortho(out: Mat, half: number, near: number, far: number) {
  out.fill(0);
  out[0] = out[5] = 1 / half;
  out[10] = 1 / (near - far);
  out[14] = near / (near - far);
  out[15] = 1;
}

export function look(out: Mat, eye: V3, to: V3) {
  const unit = (v: number[]) => {
    const l = Math.hypot(...v);
    return v.map((x) => x / l);
  };
  const z = unit([eye[0] - to[0], eye[1] - to[1], eye[2] - to[2]]);
  const x = unit([z[2], 0, -z[0]]); // up is always y
  const y = [
    z[1] * x[2] - z[2] * x[1],
    z[2] * x[0] - z[0] * x[2],
    z[0] * x[1] - z[1] * x[0],
  ];
  [x, y, z].forEach((a, r) => {
    for (let c = 0; c < 3; c++) out[c * 4 + r] = a[c];
    out[12 + r] = -(a[0] * eye[0] + a[1] * eye[1] + a[2] * eye[2]);
    out[r * 4 + 3] = 0;
  });
  out[15] = 1;
}

export function project(m: Mat, x: number, y: number, z: number) {
  const w = m[3] * x + m[7] * y + m[11] * z + m[15];
  return [0, 1].map(
    (r) => (m[r] * x + m[4 + r] * y + m[8 + r] * z + m[12 + r]) / w
  );
}
