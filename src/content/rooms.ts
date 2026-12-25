// The colours of the page, one "room" for each section. A project's room is taken from the project itself:
// its own tokens, or its live site, or its cover where it has no interface.
type Room = {
  bg: string;
  surface: string;
  ink: string;
  muted: string;
  action: string; // buttons, links, numbers
  onAction: string;
  look?: Look;
};
// The type and the corners a project brings with it.
type Look = {
  font: string;
  weight: number;
  tracking: string;
  radius: number;
  button: number;
  upper?: boolean;
};

const INTER = 'var(--font-inter), system-ui, sans-serif';

const SITE_ROOMS = {
  venus: {
    bg: '#ffcf33',
    surface: '#ffe07a',
    ink: '#17191b',
    muted: '#4b4113',
    action: '#17191b',
    onAction: '#ffcf33',
  },
  castle: {
    bg: '#8fd0ff',
    surface: '#b9e1ff',
    ink: '#10202e',
    muted: '#2c4a61',
    action: '#10202e',
    onAction: '#ffffff',
  },
  brain: {
    bg: '#ff9fc0',
    surface: '#ffc0d6',
    ink: '#2a0d19',
    muted: '#5e2a40',
    action: '#2a0d19',
    onAction: '#ffffff',
  },
  works: {
    bg: '#ff5a4a',
    surface: '#ff8073',
    ink: '#1a0503',
    muted: '#4a0f08',
    action: '#1a0503',
    onAction: '#ffffff',
  },
  about: {
    bg: '#ffb38f',
    surface: '#ffcdb5',
    ink: '#260c04',
    muted: '#5b2413',
    action: '#260c04',
    onAction: '#ffffff',
  },
  tools: {
    bg: '#dff27a',
    surface: '#edf9b0',
    ink: '#1c2405',
    muted: '#48541b',
    action: '#1c2405',
    onAction: '#ffffff',
  },
  contact: {
    bg: '#1f4cf0',
    surface: '#1a40cf',
    ink: '#ffffff',
    muted: '#e3e9ff',
    action: '#ffd84d',
    onAction: '#17191b',
  },
} satisfies Record<string, Room>;

const PROJECT_ROOMS: Record<string, Room> = {
  tiria: {
    bg: '#0b0f14',
    surface: '#131a22',
    ink: '#e8eef5',
    muted: '#8a97a8',
    action: '#c6ff3d',
    onAction: '#0b0f14',
    look: {
      font: 'var(--font-barlow), "Arial Narrow", sans-serif',
      weight: 700,
      tracking: '-0.01em',
      radius: 16,
      button: 999,
      upper: true,
    },
  },
  'finance-assistant': {
    bg: '#bff0d6',
    surface: '#dff8ea',
    ink: '#14263f',
    muted: '#3b5169',
    action: '#18304d',
    onAction: '#ffffff',
    look: {
      font: INTER,
      weight: 600,
      tracking: '-0.035em',
      radius: 12,
      button: 8,
    },
  },
  trialux: {
    bg: '#152238',
    surface: '#20304b',
    ink: '#ffffff',
    muted: '#b5c0d2',
    action: '#f0921e',
    onAction: '#152238',
    look: {
      font: 'var(--font-urbanist), system-ui, sans-serif',
      weight: 900,
      tracking: '-0.03em',
      radius: 0,
      button: 0,
    },
  },
  'bollette-calcio': {
    bg: '#ff5100',
    surface: '#ff7a3d',
    ink: '#111111',
    muted: '#351200',
    action: '#111111',
    onAction: '#ffffff',
    look: {
      font: 'var(--font-outfit), system-ui, sans-serif',
      weight: 400,
      tracking: '-0.035em',
      radius: 20,
      button: 999,
    },
  },
  'fantasy-football-ai-auction': {
    bg: '#00a63e',
    surface: '#3dc46c',
    ink: '#03140a',
    muted: '#042a12',
    action: '#03140a',
    onAction: '#ffffff',
    look: {
      font: INTER,
      weight: 700,
      tracking: '-0.035em',
      radius: 12,
      button: 8,
    },
  },
  macchinina: {
    bg: '#0f4a52',
    surface: '#17606a',
    ink: '#fff3ea',
    muted: '#bfdada',
    action: '#ffab85',
    onAction: '#0b3037',
    look: {
      font: 'var(--font-bricolage), system-ui, sans-serif',
      weight: 700,
      tracking: '-0.04em',
      radius: 32,
      button: 999,
    },
  },
  'localbuddy-travel': {
    bg: '#f97316',
    surface: '#ff9a52',
    ink: '#170c04',
    muted: '#3f1a02',
    action: '#170c04',
    onAction: '#ffffff',
    look: {
      font: INTER,
      weight: 700,
      tracking: '-0.045em',
      radius: 12,
      button: 6,
    },
  },
  'agm-costruzioni': {
    bg: '#1e3a8a',
    surface: '#2b4aa3',
    ink: '#ffffff',
    muted: '#c5d1f0',
    action: '#ff8f5f',
    onAction: '#14110f',
    look: {
      font: '"Helvetica Neue", Helvetica, Arial, sans-serif',
      weight: 700,
      tracking: '-0.02em',
      radius: 0,
      button: 0,
      upper: true,
    },
  },
  'private-chef-catania': {
    bg: '#1c1917',
    surface: '#2a2522',
    ink: '#fafaf9',
    muted: '#b8b0a9',
    action: '#ffffff',
    onAction: '#1c1917',
    look: {
      font: 'var(--font-lora), Georgia, serif',
      weight: 600,
      tracking: '-0.01em',
      radius: 4,
      button: 4,
    },
  },
  'casa-michele-cosentino': {
    bg: '#bae6fd',
    surface: '#e0f4ff',
    ink: '#0c2f47',
    muted: '#2f566f',
    action: '#a83508',
    onAction: '#ffffff',
    look: {
      font: INTER,
      weight: 700,
      tracking: '-0.035em',
      radius: 24,
      button: 8,
    },
  },
};

const ROOMS: Record<string, Room> = { ...SITE_ROOMS, ...PROJECT_ROOMS };

export const PEEK_ROOM = 'trialux'; // the first example beside the services
export const projectRoom = (slug: string) =>
  PROJECT_ROOMS[slug] ? slug : 'works';
export const roomColor = (room: string) => ROOMS[room].bg;

const colors = (r: Room) =>
  `--p-bg:${r.bg};--p-surface:${r.surface};--p-ink:${r.ink};--p-muted:${r.muted};` +
  `--p-accent:${r.action};--p-accent-ink:${r.onAction};--p-action:${r.action};--p-action-ink:${r.onAction};`;
const look = (l: Look) =>
  `--font-display:${l.font};--display-weight:${l.weight};--display-tracking:${l.tracking};` +
  `--r-sm:${Math.min(l.radius, 8)}px;--r-md:${Math.min(l.radius, 16)}px;--r-lg:${l.radius}px;--r-btn:${l.button}px;` +
  `--display-case:${l.upper ? 'uppercase' : 'none'};`;

const PROPS = [
  'bg',
  'surface',
  'ink',
  'muted',
  'accent',
  'accent-ink',
  'action',
  'action-ink',
].map((p) => `--p-${p}`);

// html.rooms (Rooms.tsx): the whole page wears the colours of the section in view and melts into the next.
// Without it (no script, less motion) every section paints its own room. The type always stays with its section.
export const roomsCss =
  PROPS.map(
    (p) =>
      `@property ${p}{syntax:"<color>";inherits:true;initial-value:#17191b}`
  ).join('') +
  `html.rooms{transition:${PROPS.map((p) => `${p} .55s cubic-bezier(.3,.7,.2,1)`).join(',')}}` +
  // no room to follow (less motion, no script): the header wears the hero's
  `:root{${colors(SITE_ROOMS.venus)}}` +
  Object.entries(ROOMS)
    .map(
      ([id, r]) =>
        `html.rooms[data-room="${id}"],html:not(.rooms) [data-room="${id}"]{${colors(r)}}` +
        (r.look ? `body [data-room="${id}"]{${look(r.look)}}` : '')
    )
    .join('');

// The project's own page: the same room for the whole document.
export const projectCss = (slug: string) => {
  const r = ROOMS[projectRoom(slug)];
  return `:root{--room-bg:${r.bg};--room-surface:${r.surface};--room-ink:${r.ink};--room-muted:${r.muted};--room-action:${r.action};--room-on-action:${r.onAction};${
    r.look
      ? `--room-font:${r.look.font};--room-weight:${r.look.weight};--room-case:${r.look.upper ? 'uppercase' : 'none'};--room-radius:${Math.min(r.look.radius, 24)}px;--room-button:${r.look.button}px;`
      : ''
  }}`;
};
