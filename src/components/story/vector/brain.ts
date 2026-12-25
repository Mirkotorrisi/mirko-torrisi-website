// A brain seen from the side, drawn for this site: smooth curves through hand-placed points,
// in a 200 x 160 box, facing left.
type P = [number, number];

const OUTLINE: P[] = [
  [40, 100],
  [24, 88],
  [17, 68],
  [24, 46],
  [44, 28],
  [70, 16],
  [100, 11],
  [130, 15],
  [156, 29],
  [174, 50],
  [181, 74],
  [175, 93],
  [158, 101],
  [138, 102],
  [118, 107],
  [100, 116],
  [78, 120],
  [58, 114],
  [46, 105],
];
const FOLDS: P[][] = [
  [
    [44, 98],
    [58, 92],
    [76, 88],
    [96, 80],
    [116, 72],
    [132, 60],
  ], // lateral
  [
    [108, 11],
    [104, 26],
    [96, 38],
    [98, 54],
    [90, 66],
    [88, 78],
  ], // central
  [
    [86, 13],
    [84, 28],
    [76, 40],
    [78, 54],
    [70, 68],
  ],
  [
    [128, 15],
    [122, 30],
    [114, 42],
    [116, 56],
    [108, 66],
  ],
  [
    [66, 18],
    [64, 32],
    [52, 40],
    [38, 40],
  ],
  [
    [30, 44],
    [42, 54],
    [56, 52],
    [64, 60],
  ],
  [
    [20, 64],
    [34, 68],
    [48, 66],
    [58, 76],
    [52, 86],
  ],
  [
    [28, 84],
    [38, 80],
    [44, 88],
  ],
  [
    [148, 24],
    [142, 38],
    [130, 44],
    [138, 56],
    [150, 58],
  ],
  [
    [168, 42],
    [158, 48],
    [152, 44],
  ],
  [
    [180, 68],
    [166, 66],
    [154, 72],
    [142, 70],
    [132, 78],
  ],
  [
    [174, 88],
    [162, 84],
    [150, 90],
    [138, 86],
    [124, 92],
  ],
  [
    [54, 106],
    [72, 102],
    [90, 98],
    [108, 90],
    [120, 82],
  ],
  [
    [70, 114],
    [88, 110],
    [104, 102],
    [118, 98],
  ],
  [
    [92, 24],
    [88, 34],
  ],
  [
    [116, 22],
    [110, 32],
  ],
];
const CEREBELLUM: P[][] = [
  [
    [134, 105],
    [150, 105],
    [168, 101],
    [179, 108],
    [176, 122],
    [162, 131],
    [146, 129],
    [135, 118],
    [134, 105],
  ],
  [
    [139, 111],
    [156, 110],
    [177, 109],
  ],
  [
    [138, 117],
    [156, 117],
    [177, 116],
  ],
  [
    [141, 123],
    [156, 124],
    [173, 123],
  ],
];
const STEM: P[][] = [
  [
    [114, 109],
    [120, 122],
    [122, 138],
    [126, 154],
  ],
  [
    [133, 112],
    [136, 128],
    [138, 152],
  ],
];

function curve(pts: P[], closed = false): P[] {
  const n = pts.length;
  const at = (i: number) =>
    closed ? pts[(i + n) % n] : pts[Math.min(n - 1, Math.max(0, i))];
  const out: P[] = [];
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    for (let k = 0; k < 16; k++) {
      const t = k / 16;
      out.push(
        [0, 1].map(
          (j) =>
            0.5 *
            (2 * b[j] +
              (c[j] - a[j]) * t +
              (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t +
              (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3)
        ) as P
      );
    }
  }
  out.push(closed ? out[0] : pts[n - 1]);
  return out;
}

// The outline swells between the furrows, like the edge of the folds behind it.
function scallop(pts: P[]): P[] {
  let len = 0;
  return pts.map((p, i) => {
    const a = pts[Math.max(0, i - 1)],
      b = pts[Math.min(pts.length - 1, i + 1)];
    const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
    const l = Math.hypot(dx, dy) || 1;
    len += i ? Math.hypot(p[0] - a[0], p[1] - a[1]) : 0;
    const k = 2.6 * Math.abs(Math.sin((len / 21) * Math.PI));
    return [p[0] + (dy / l) * k, p[1] - (dx / l) * k];
  });
}

// `n` short segments of equal length along every line of the brain: [x1, y1, x2, y2], centred on 0.
export function brainSegments(n: number): number[][] {
  const lines = [
    scallop(curve(OUTLINE, true)),
    ...FOLDS.map((f) => curve(f)),
    ...CEREBELLUM.map((f) => curve(f)),
    ...STEM.map((f) => curve(f)),
  ];
  const length = (l: P[]) =>
    l
      .slice(1)
      .reduce((s, p, i) => s + Math.hypot(p[0] - l[i][0], p[1] - l[i][1]), 0);
  const lens = lines.map(length);
  const total = lens.reduce((a, b) => a + b, 0);
  const out: number[][] = [];
  let given = 0,
    acc = 0;
  lines.forEach((line, li) => {
    acc += lens[li];
    const count = Math.max(1, Math.round((acc / total) * n) - given);
    given += count;
    const point = (d: number): P => {
      for (let i = 1; i < line.length; i++) {
        const [a, b] = [line[i - 1], line[i]];
        const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
        if (d <= l && l > 0)
          return [
            a[0] + ((b[0] - a[0]) * d) / l,
            a[1] + ((b[1] - a[1]) * d) / l,
          ];
        d -= l;
      }
      return line[line.length - 1];
    };
    for (let k = 0; k < count; k++) {
      const a = point((k / count) * lens[li]),
        b = point(((k + 1) / count) * lens[li]);
      out.push([a[0] - 100, a[1] - 82, b[0] - 100, b[1] - 82]);
    }
  });
  return out;
}
