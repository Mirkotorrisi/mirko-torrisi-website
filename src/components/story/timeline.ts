// The one timeline of the story, in abstract units (about one screen of scroll each on a desktop;
// the phone covers the same units in fewer screens, see --story-screens in story.css).
// Every scene is a pure function of t: no state, no clock, so scrolling back undoes it exactly.
export const T = {
  hero: [0.35, 0.75], // the opening words leave
  sculpt: [0.15, 2.5], // block -> sculpture
  brickify: [2.5, 2.95], // bricks grow over the sculpture's surface
  lift: [2.9, 3.3], // the brick sculpture rises above the building site
  build: [3.2, 6.2], // brick by brick
  frontal: [6.2, 6.75], // the camera turns to a flat front view
  outline: [6.6, 6.85], // the 2D outlines appear on the bricks
  dissolve: [6.75, 7.0], // the 3D fades under them
  cells: [7.0, 7.4], // outlines -> cells of the matrices
  panels: [
    [7.35, 8.05], // matrices
    [8.05, 8.9], // attention
    [8.9, 9.6], // gradient descent
    [9.6, 10.15], // next token
    [10.15, 10.7], // embeddings
    [10.7, 11.3], // agent
  ],
  board: [11.3, 11.65], // the whole board
  brain: [11.6, 12.95], // everything migrates
  end: 13.4,
} as const;

export type Range = readonly [number, number];

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const seg = (t: number, [a, b]: Range) => clamp((t - a) / (b - a));
export const smooth = (k: number) => k * k * (3 - 2 * k);
export const ease = (t: number, r: Range) => smooth(seg(t, r));

// Deterministic pseudo-random number in [0, 1) for an index.
export const rand = (i: number) => {
  const s = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

export type Region = { x: number; y: number; w: number; h: number };

// Where the scene lives on the stage: right of the words on a desktop, under them on a phone.
export function region(W: number, H: number, t: number): Region {
  if (W >= 900) return { x: W * 0.43, y: 92, w: W * 0.57 - 48, h: H - 92 - 40 };
  const top = lerp(0.66, 0.3, ease(t, [T.hero[1] - 0.1, T.hero[1] + 0.35])); // once the words have left
  return { x: 20, y: H * top, w: W - 40, h: H * (0.94 - top) };
}
