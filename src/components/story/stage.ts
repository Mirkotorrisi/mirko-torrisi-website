import type { Quad } from './castle';

// What an engine for the sculpture and the castle offers: every frame is a pure function of t,
// plus where the pointer is (-1..1), which only moves the light.
export type Stage = {
  resize(w: number, h: number): void;
  render(t: number, pointer?: number): void;
  outlines(t: number): Quad[];
  dispose(): void;
  lost?: Promise<unknown>; // the graphics device has gone away
};
