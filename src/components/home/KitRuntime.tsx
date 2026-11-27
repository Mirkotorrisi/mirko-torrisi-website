'use client';

import { useEffect } from 'react';
import { KIT_MODULES } from './KitHead';

declare global {
  interface Window {
    __kitStarted?: boolean;
  }
}

type KitModule = {
  init?: () => void;
  default?: { init?: () => void };
};

const load = (src: string) =>
  import(/* webpackIgnore: true */ /* turbopackIgnore: true */ src) as Promise<KitModule>;

// Starts the design system's scripts (hover layer, hero entrance, nav sheet, form, peek list and
// the two moments) after React has hydrated, so their DOM work never races the hydration.
// On a later client-side return to the landing the modules are already cached and have run once:
// their init functions are called again on the new DOM.
export default function KitRuntime() {
  useEffect(() => {
    let alive = true;
    (async () => {
      const mods = await Promise.all(KIT_MODULES.map(load));
      if (!alive) return;
      if (window.__kitStarted) {
        for (const m of mods) (m.init ?? m.default?.init)?.();
        const moments = (await load('/assets/moments/moments.js')) as KitModule & {
          mount?: (el: Element) => Promise<unknown>;
        };
        document.querySelectorAll('[data-moment]').forEach((el) => moments.mount?.(el));
      }
      window.__kitStarted = true;
    })().catch((e) => console.warn('kit: scripts', e));
    return () => {
      alive = false;
    };
  }, []);
  return null;
}
