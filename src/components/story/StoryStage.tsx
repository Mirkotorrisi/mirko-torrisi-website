'use client';

import { useEffect, useRef } from 'react';
import type { Locale } from '@/i18n/config';
import type { Stage } from './stage';
import { T, clamp, seg } from './timeline';

const LIVE = 'story-live';

// The engine for the 3D chapters: WebGPU where there is a real graphics chip behind it, WebGL elsewhere.
async function createStage(
  light: boolean
): Promise<{ canvas: HTMLCanvasElement; stage: Stage }> {
  const adapter = await navigator.gpu?.requestAdapter().catch(() => null);
  if (adapter && !adapter.info?.isFallbackAdapter)
    try {
      const canvas = document.createElement('canvas');
      const { createStageGPU } = await import('./webgpu/stage');
      return { canvas, stage: await createStageGPU(canvas, light) };
    } catch (e) {
      console.warn('story: WebGL instead of WebGPU', e);
    }
  const canvas = document.createElement('canvas');
  const { createStage3D } = await import('./webgl/stage3d');
  return { canvas, stage: await createStage3D(canvas, light) };
}

// Drives the story: reads the scroll position, turns it into t and draws that one frame. It never
// writes the scroll position and never runs a loop: a frame is drawn only when t has changed, or
// while the light catches up with the pointer.
export default function StoryStage({ lang }: { lang: Locale }) {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const box = host.current!;
    const story = box.closest<HTMLElement>('.story')!;
    const stage = box.closest<HTMLElement>('.story__stage')!;
    const texts = [...story.querySelectorAll<HTMLElement>('[data-in]')].map(
      (el) => ({
        el,
        in: Number(el.dataset.in),
        out: Number(el.dataset.out),
      })
    );
    const calm = matchMedia('(prefers-reduced-motion: reduce)');
    let stop: (() => void) | undefined;

    const start = () => {
      const root = document.documentElement;
      root.classList.add(LIVE);
      let alive = true;
      let raf = 0;
      let last = -1;
      let want = 0; // the pointer across the screen, -1..1
      let sun = 0; // and the light that follows it
      let render: ((t: number, sun: number) => void) | undefined;
      let resize: (() => void) | undefined;
      let dispose: (() => void) | undefined;

      const frame = () => {
        raf = 0;
        const r = story.getBoundingClientRect();
        const t = clamp(-r.top / (r.height - stage.offsetHeight)) * T.end;
        const follow = render && t < T.dissolve[1] && r.bottom > 0;
        const move = follow ? want - sun : 0;
        if (t === last && Math.abs(move) < 0.004) return; // off screen or still: nothing to draw
        sun += move * 0.09;
        if (Math.abs(move) >= 0.004) ask();
        last = t;
        story.dataset.t = t.toFixed(3);
        for (const x of texts) {
          const a = Math.min(
            x.in <= 0 ? 1 : seg(t, [x.in, x.in + 0.25]),
            x.out >= T.end ? 1 : 1 - seg(t, [x.out - 0.25, x.out])
          );
          x.el.style.opacity = String(a);
          x.el.style.pointerEvents = a > 0.5 ? '' : 'none';
        }
        render?.(t, sun);
      };
      const ask = () => {
        if (!raf) raf = requestAnimationFrame(frame);
      };
      const again = () => {
        last = -1;
        resize?.();
        ask();
      };
      const point = (e: PointerEvent) => {
        if (e.pointerType !== 'mouse') return;
        want = (e.clientX / innerWidth) * 2 - 1;
        ask();
      };
      // A link inside words that have faded out brings its chapter back when it takes the focus.
      const focus = (e: FocusEvent) => {
        const x = texts.find((k) => k.el.contains(e.target as Node));
        if (x && Number(x.el.style.opacity) < 0.5) {
          const top = story.getBoundingClientRect().top + scrollY;
          const mid = x.in <= 0 ? 0 : (x.in + Math.min(x.out, T.end)) / 2;
          scrollTo(
            0,
            top + (mid / T.end) * (story.offsetHeight - stage.offsetHeight)
          );
        }
      };

      addEventListener('scroll', ask, { passive: true });
      addEventListener('pointermove', point, { passive: true });
      story.addEventListener('focusin', focus);
      const ro = new ResizeObserver(again);
      ro.observe(stage);
      frame();

      const fail = (e: unknown) => {
        console.warn('story: static version', e);
        stop?.();
        stop = undefined;
      };

      const load = async () => {
        const light = innerWidth < 900;
        const flat = document.createElement('canvas');
        const [{ canvas: gl, stage: three }, { createStage2D }] =
          await Promise.all([createStage(light), import('./vector/stage2d')]);
        if (!alive) return three.dispose();
        const two = createStage2D(
          flat,
          lang,
          light,
          getComputedStyle(document.body).fontFamily
        );
        gl.addEventListener(
          'webglcontextlost',
          () => alive && fail('context lost')
        );
        three.lost?.then(() => alive && fail('device lost'));
        box.append(gl, flat);
        resize = () => {
          const [w, h] = [stage.offsetWidth, stage.offsetHeight];
          three.resize(w, h);
          two.resize(w, h);
          two.settle(three.outlines(T.cells[0]));
        };
        render = (t, sun) => {
          // while the camera still turns, the outlines follow it
          if (t > T.outline[0] && t < T.cells[0]) two.follow(three.outlines(t));
          three.render(t, sun);
          two.render(t);
        };
        dispose = () => {
          three.dispose();
          gl.remove();
          flat.remove();
        };
        again();
      };
      // after the page has painted and settled
      const hasIdle = 'requestIdleCallback' in globalThis; // not in every Safari
      const idle = hasIdle
        ? requestIdleCallback(() => load().catch(fail), { timeout: 1200 })
        : window.setTimeout(() => load().catch(fail), 200);

      return () => {
        alive = false;
        root.classList.remove(LIVE);
        if (hasIdle) cancelIdleCallback(idle);
        else clearTimeout(idle);
        cancelAnimationFrame(raf);
        removeEventListener('scroll', ask);
        removeEventListener('pointermove', point);
        story.removeEventListener('focusin', focus);
        ro.disconnect();
        dispose?.();
        for (const x of texts) x.el.removeAttribute('style');
      };
    };

    const sync = () => {
      stop?.();
      stop =
        calm.matches || !window.WebGL2RenderingContext ? undefined : start();
      if (!stop) document.documentElement.classList.remove(LIVE);
    };
    sync();
    calm.addEventListener('change', sync);
    return () => {
      calm.removeEventListener('change', sync);
      stop?.();
    };
  }, [lang]);

  return <div className="story__scene" ref={host} aria-hidden="true" />;
}
