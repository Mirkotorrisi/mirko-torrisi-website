// The castle as data: brick centres on an integer grid, in building order.
// One brick is 2 x 1 x 1; `turned` lays it along z, `half` makes it a 1 x 1 merlon.
export type Brick = {
  x: number;
  y: number;
  z: number;
  turned: boolean;
  half: boolean;
  part: 0 | 1 | 2 | 3; // foundations, walls, towers, merlons
};

export const WINDOW = 0.13; // the share of the building time one brick is on the move

export type Quad = number[]; // x1 y1 x2 y2 x3 y3 x4 y4 in CSS pixels

type Size = {
  half: number;
  tower: number;
  wallH: number;
  towerH: number;
  keep: number;
  keepH: number;
};

const DESKTOP: Size = {
  half: 8,
  tower: 4,
  wallH: 5,
  towerH: 8,
  keep: 6,
  keepH: 10,
};
const PHONE: Size = {
  half: 6,
  tower: 2,
  wallH: 4,
  towerH: 6,
  keep: 4,
  keepH: 7,
};

export function buildCastle(light: boolean): Brick[] {
  const S = light ? PHONE : DESKTOP;
  const out: Brick[] = [];

  // A course of bricks around a rectangle; odd courses are shifted by one, so joints overlap.
  const ring = (
    x0: number,
    z0: number,
    w: number,
    d: number,
    y: number,
    part: Brick['part'],
    skip?: (x: number, z: number) => boolean
  ) => {
    const odd = y % 2 !== 0;
    const add = (x: number, z: number, turned: boolean) => {
      if (!skip?.(x, z))
        out.push({ x, y: y + 0.5, z, turned, half: false, part });
    };
    for (let i = odd ? 1 : 0; i < w - (odd ? 1 : 0); i += 2) {
      add(x0 + i + 1, z0 + 0.5, false);
      add(x0 + i + 1, z0 + d - 0.5, false);
    }
    for (let i = odd ? 0 : 1; i < d - (odd ? 0 : 1); i += 2) {
      add(x0 + 0.5, z0 + i + 1, true);
      add(x0 + w - 0.5, z0 + i + 1, true);
    }
  };
  const merlons = (
    x0: number,
    z0: number,
    w: number,
    d: number,
    y: number,
    skip?: (x: number, z: number) => boolean
  ) => {
    for (let i = 0; i < w; i++)
      for (let j = 0; j < d; j++) {
        const edge = i === 0 || j === 0 || i === w - 1 || j === d - 1;
        // symmetric about the middle of each side
        const even =
          Math.min(i, w - 1 - i) % 2 === 0 && Math.min(j, d - 1 - j) % 2 === 0;
        const x = x0 + i + 0.5,
          z = z0 + j + 0.5;
        if (edge && even && !skip?.(x, z))
          out.push({ x, y: y + 0.5, z, turned: false, half: true, part: 3 });
      }
  };

  const { half: R, tower: W } = S;
  const corners = [
    [-R - W / 2, R - W / 2],
    [R - W / 2, R - W / 2],
    [-R - W / 2, -R - W / 2],
    [R - W / 2, -R - W / 2],
  ];
  const inTower = (x: number, z: number) =>
    Math.abs(x) > R - W / 2 && Math.abs(z) > R - W / 2;
  const gate = (y: number) => (x: number, z: number) =>
    inTower(x, z) || (z > 0 && Math.abs(x) < 2 && y < 3);

  // foundations: one course, wider than what stands on it
  ring(-R - W / 2 - 1, -R - W / 2 - 1, 2 * R + W + 2, 2 * R + W + 2, 0, 0);
  ring(-R - W / 2, -R - W / 2, 2 * R + W, 2 * R + W, 0, 0);
  for (let y = 1; y <= S.wallH; y++) ring(-R, -R, 2 * R, 2 * R, y, 1, gate(y));
  for (let y = 1; y <= S.towerH; y++)
    for (const [x, z] of corners) ring(x, z, W, W, y, 2);
  for (let y = 1; y <= S.keepH; y++)
    ring(-S.keep / 2, -S.keep / 2 - 1, S.keep, S.keep, y, 2);
  merlons(-R, -R, 2 * R, 2 * R, S.wallH + 1, inTower);
  for (const [x, z] of corners) merlons(x, z, W, W, S.towerH + 1);
  merlons(-S.keep / 2, -S.keep / 2 - 1, S.keep, S.keep, S.keepH + 1);

  // bottom up inside each part, and around the building inside each course
  const angle = (b: Brick) => Math.atan2(b.x, b.z);
  return out.sort(
    (a, b) => a.part - b.part || a.y - b.y || angle(a) - angle(b)
  );
}

// The bricks a viewer in front of the castle sees: for each 1 x 1 cell, the one nearest to them.
export function frontBricks(bricks: Brick[]): number[] {
  const near = new Map<string, [number, number]>();
  bricks.forEach((b, i) => {
    const wide = !b.turned && !b.half;
    const front = b.z + (b.turned ? 1 : 0.5);
    for (const x of wide ? [b.x - 0.5, b.x + 0.5] : [b.x]) {
      const key = `${Math.floor(x)},${b.y}`;
      const cur = near.get(key);
      if (!cur || front > cur[1]) near.set(key, [i, front]);
    }
  });
  return [...new Set([...near.values()].map(([i]) => i))].sort((a, b) => a - b);
}

// The front faces of the finished castle on the screen: chapter 3 starts from these outlines.
export const frontQuads = (
  castle: Brick[],
  front: number[],
  project: (x: number, y: number, z: number) => number[]
): Quad[] =>
  front.map((i) => {
    const b = castle[i];
    const hw = b.turned || b.half ? 0.485 : 0.985;
    const z = b.z + (b.turned ? 0.985 : 0.485);
    return [
      [-hw, 0.485],
      [hw, 0.485],
      [hw, -0.485],
      [-hw, -0.485],
    ].flatMap(([dx, dy]) => project(b.x + dx, b.y + dy, z));
  });
