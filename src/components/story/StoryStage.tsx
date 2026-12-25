'use client';

import { useEffect, useRef } from 'react';
import type { Locale } from '@/i18n/config';
import { T, clamp, seg } from './timeline';

const LIVE = 'story-live';

// Drives the story: reads the scroll position, turns it into t and draws that one frame. It never
// writes the scroll position and never runs a loop: a frame is drawn only when t has changed.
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
      let render: ((t: number) => void) | undefined;
      let resize: (() => void) | undefined;
      let dispose: (() => void) | undefined;

      const frame = () => {
        raf = 0;
        const r = story.getBoundingClientRect();
        const t = clamp(-r.top / (r.height - stage.offsetHeight)) * T.end;
        if (t === last) return; // off screen or still: nothing to draw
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
        render?.(t);
      };
      const ask = () => {
        if (!raf) raf = requestAnimationFrame(frame);
      };
      const again = () => {
        last = -1;
        resize?.();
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
        const [{ createStage3D }, { createStage2D }] = await Promise.all([
          import('./webgl/stage3d'),
          import('./vector/stage2d'),
        ]);
        if (!alive) return;
        const light = innerWidth < 900;
        const gl = document.createElement('canvas');
        const flat = document.createElement('canvas');
        const three = createStage3D(gl, light);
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
        box.append(gl, flat);
        resize = () => {
          const [w, h] = [stage.offsetWidth, stage.offsetHeight];
          three.resize(w, h);
          two.resize(w, h);
          two.setOutlines(three.outlines(T.cells[0]));
        };
        render = (t) => {
          // while the camera still turns, the outlines follow it
          if (t > T.outline[0] && t < T.frontal[1])
            two.setOutlines(three.outlines(t));
          else if (t >= T.frontal[1] && t < T.cells[1])
            two.setOutlines(three.outlines(T.cells[0]));
          three.render(t);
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
