'use client';

import { useEffect } from 'react';
import { T, clamp } from '@/components/story/timeline';

// Puts on <html> the room of the section in view (its colours: src/content/rooms.ts). It reads the scroll
// and never moves it. With less motion it does nothing and every section keeps its own ground.
export default function Rooms() {
  useEffect(() => {
    const root = document.documentElement;
    const calm = matchMedia('(prefers-reduced-motion: reduce)');
    const story = document.getElementById('story')!;
    const services = document.getElementById('services');
    const theme = document.querySelector<HTMLMetaElement>(
      'meta[name="theme-color"]'
    );
    const rooms = [
      ...document.querySelectorAll<HTMLElement>('body [data-room]'),
    ];
    let raf = 0;

    const storyRoom = (r: DOMRect) => {
      const t = clamp(-r.top / (r.height - innerHeight)) * T.end;
      return t < T.brickify[1]
        ? 'venus'
        : t < T.dissolve[1]
          ? 'castle'
          : 'brain';
    };
    const frame = () => {
      raf = 0;
      const line = innerHeight * 0.62;
      const live = root.classList.contains('story-live');
      let now = 'venus';
      if (live) now = storyRoom(story.getBoundingClientRect());
      for (const el of rooms) {
        if (live && story.contains(el)) continue;
        if (el.getBoundingClientRect().top <= line) now = el.dataset.room!;
      }
      if (root.dataset.room === now) return;
      root.dataset.room = now;
      theme?.setAttribute(
        'content',
        rooms.find((el) => el.dataset.room === now)?.dataset.color ?? '#ffcf33'
      );
    };
    const ask = () => {
      if (!raf) raf = requestAnimationFrame(frame);
    };
    // Beside the services the room follows the project on show (system.js hides the others).
    const peek = new MutationObserver(() => {
      const on = services?.querySelector<HTMLElement>(
        '[data-peek-for]:not([hidden])'
      );
      if (!services || !on?.dataset.peekRoom) return;
      services.dataset.room = on.dataset.peekRoom;
      services.dataset.color = on.dataset.peekColor;
      ask();
    });
    const sync = () => {
      root.classList.toggle('rooms', !calm.matches);
      if (calm.matches) delete root.dataset.room;
      else frame();
    };

    sync();
    if (services)
      peek.observe(services, { subtree: true, attributeFilter: ['hidden'] });
    calm.addEventListener('change', sync);
    addEventListener('scroll', ask, { passive: true });
    addEventListener('resize', ask);
    return () => {
      cancelAnimationFrame(raf);
      peek.disconnect();
      calm.removeEventListener('change', sync);
      removeEventListener('scroll', ask);
      removeEventListener('resize', ask);
      root.classList.remove('rooms');
      delete root.dataset.room;
    };
  }, []);
  return null;
}
