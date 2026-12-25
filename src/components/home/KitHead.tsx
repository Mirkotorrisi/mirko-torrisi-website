import { preloadModule } from 'react-dom';

// The landing's design system: the kit in public/assets (tasteskill 2.5, unchanged files), loaded
// as plain stylesheets and modules. React hoists these links into <head> in this order.
const STYLES = [
  '/assets/system.css',
  '/assets/ui/cards.css',
  '/assets/motion/motion.css',
  '/assets/layout/layout.css',
  '/assets/icons/icon.css',
];

export const KIT_MODULES = [
  '/assets/system.js',
  '/assets/motion/motion.js',
  '/assets/layout/layout.js',
];

const PRELOAD = [
  ...KIT_MODULES,
  '/assets/ui/ui.js',
  '/assets/moments/moments.js',
  '/assets/moments/lib.js',
  '/assets/moments/picture-develops/moment.js',
];

// The palette is the site's own (Catania's limestone, lava stone and majolica blue), printed by
// `start.mjs brand`; the pairing is the dealt one (Newsreader / Hanken Grotesk), served by next/font
// through the variables on <html>.
const ROOT = `
:root {
  --p-bg: #e3e4df; --p-surface: #d3d5ce; --p-ink: #17191b; --p-muted: #4a4f52;
  --p-accent: #1f4fd8; --p-accent-ink: #e3e4df; --p-action: #1f4fd8; --p-action-ink: #e3e4df;
  --p-inv-bg: #17191b; --p-inv-surface: #232526; --p-inv-ink: #e3e4df; --p-inv-muted: #8e8f8d;
  --p-inv-accent: #e3e4df; --p-inv-accent-ink: #17191b; --p-inv-action: #e3e4df; --p-inv-action-ink: #17191b;
  --font-display: var(--font-newsreader), "Newsreader", Georgia, serif;
  --font-text: var(--font-hanken), "Hanken Grotesk", system-ui, sans-serif;
  --display-weight: 400;
  --display-tracking: -0.018em;
  --display-tracking-xl: -0.025em;
  --ly-scale: 1.06;
}`;

// Page CSS: only what sits inside a visual and the kit lacks.
const PAGE = `
@media (min-width: 640px) and (max-width: 1023px) { #services .frame--split { --ratio: 50%; } }
@media (max-width: 639px) {
  /* the phone: the main action stays in the hero and the menu sheet, as with the kit's action bar */
  .nav:not(.is-open) .nav__actions { display: none; }
  .nav:not(.is-open) .nav__actions + .nav__toggle { margin-left: auto; }
  #services .section-head > p, #works .section-head > p, #services .rows__value { display: none; }
  #services .frame--split { --ratio: 56.25%; }
  #services .grid.fill { flex: 0 0 auto; align-content: start; }
}
#works .section-head--row > p { flex: 0 0 calc(50% - var(--gutter) / 2); max-width: none; }
@media (max-width: 1023px) { #works .section-head--row > p { flex: 1 1 100%; } }
@media (max-width: 639px) { #works .grid > .tile { grid-column: auto / span 6; } #works .tile h3 { font-size: var(--t-body); } }
@media (min-width: 640px) and (max-width: 799px) { #works .grid > .tile { grid-column: auto / span 4; } }
.develop { margin: 0; border-radius: var(--r-lg); overflow: hidden; height: 560px; }
.develop > img { display: block; width: 100%; height: 100%; object-fit: cover; }
@media (max-width: 1279px) { .develop { height: auto; aspect-ratio: 4 / 3; } }
@media (max-width: 1023px) { .develop { aspect-ratio: 2 / 1; margin-top: var(--s-6); } }
@media (max-width: 639px) { .develop { aspect-ratio: 1 / 1; } #about .rows > li:nth-child(n+2) > p, #about .about__text > p + p { display: none; } #about .rows > li { grid-template-columns: minmax(0, 1fr); } #about .rows__value { grid-column: 1; grid-row: auto; text-align: left; } .about__more .link { display: flex; justify-content: space-between; } }
#about .section-head { display: flex; align-items: center; justify-content: space-between; gap: var(--s-5); }
.about__portrait { flex: none; width: 88px; height: 88px; border-radius: var(--r-md); object-fit: cover; object-position: 50% 18%; }
.about__text { max-width: 60ch; }
/* a short laptop screen (1024x768): two paragraphs and the rows without their lines, so the two screens hold */
@media (min-width: 1024px) and (max-width: 1279px) and (max-height: 900px) { #about .about__text > p:nth-child(n+3), #about .rows > li:nth-child(n+5) > p, #about .about__more { display: none; } }
.about__text > p + p { margin-top: var(--s-4); }
#about .rows > li > p { max-width: none; }
.about__more { margin-top: var(--s-4); }
.rows--steps .rows__value { color: var(--muted); }
.link-row { display: flex; flex-wrap: wrap; gap: var(--s-3) var(--s-6); }
.direct .link > .ic { --ic-s: 24px; width: 24px; height: 24px; object-fit: contain; }
.enquiry { background: var(--surface); border-radius: var(--r-lg); padding: var(--s-7); }
@media (max-width: 639px) { .enquiry { padding: var(--s-5); } #contact-form textarea { min-height: 150px; } }
@media (min-width: 640px) and (max-width: 1023px) {
  #contact-form .grid > .span-5 { grid-column: 1 / span 5; }
  #contact-form .grid > .span-6 { grid-column: 7 / span 6; }
  .enquiry { padding: var(--s-5); }
}
.hp { position: absolute; left: -10000px; width: 1px; height: 1px; overflow: hidden; }
.tools-grid { grid-template-columns: repeat(5, minmax(0, 1fr)); }
@media (max-width: 639px) {
  #tools { --hm: 2; }
  .tools-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
`;

export default function KitHead() {
  PRELOAD.forEach((href) => preloadModule(href, { as: 'script' }));
  return (
    <>
      {STYLES.map((href, i) => (
        <link key={href} rel="stylesheet" href={href} precedence={`kit-${i}`} />
      ))}
      <style href="kit-root" precedence="kit-9">
        {ROOT + PAGE}
      </style>
    </>
  );
}
