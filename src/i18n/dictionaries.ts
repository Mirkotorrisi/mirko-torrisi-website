import type { Locale } from './config';
import type { WorkCategory } from '@/types/contentful';

export type Service = {
  id: string;
  title: string;
  body: string;
  // The work shown beside the row: its slug in Contentful.
  example: string;
};

export type Step = { title: string; body: string };

export type Dictionary = {
  meta: { title: string; description: string };
  nav: {
    services: string;
    works: string;
    about: string;
    contact: string;
    cta: string;
    switchTo: string;
    skip: string;
    main: string;
    menu: string;
    quick: string;
  };
  hero: {
    kicker: string;
    headline: string;
    lead: string;
    ctaPrimary: string;
    ctaSecondary: string;
  };
  story: {
    // One claim for each chapter: creativity, solidity, intelligence. They read as one sentence.
    claims: [string, string, string];
    skip: string;
  };
  flagships: {
    read: string;
    tiria: {
      heading: string;
      lead: string;
      status: string;
      open: string;
      heatAlt: string;
      phoneAlt: string;
      stepsHeading: string;
      steps: Step[];
      facts: { value: string; label: string }[];
    };
    finance: {
      heading: string;
      lead: string;
      points: Step[];
      // The agent's chat, redrawn with invented figures.
      chat: Record<
        | 'alt'
        | 'ask'
        | 'answer'
        | 'total'
        | 'note'
        | 'order'
        | 'cardTitle'
        | 'cardBody'
        | 'change'
        | 'cancel'
        | 'confirm',
        string
      >;
    };
  };
  services: {
    heading: string;
    intro: string;
    items: Service[];
  };
  works: {
    heading: string;
    intro: string;
    view: string;
    categories: Record<WorkCategory, string>;
    back: string;
    visit: string;
    source: string;
    hindsight: string;
    ctaHeading: string;
    ctaBody: string;
    ctaButton: string;
    next: string;
  };
  about: {
    experience: string;
    ongoing: string;
    fullPath: string;
    photoAlt: string;
    portraitAlt: string;
  };
  tools: {
    heading: string;
    intro: string;
    meta: Record<string, string>;
  };
  project: {
    heading: string;
    intro: string;
    stepsLabel: string;
    steps: Step[];
    directLabel: string;
    form: {
      name: string;
      nameError: string;
      email: string;
      emailError: string;
      message: string;
      messageError: string;
      honeypot: string;
      submit: string;
      sending: string;
      sent: string;
      failed: string;
      fix: string;
      reply: string;
    };
  };
  closing: {
    heading: string;
    line: string;
    lede: string;
    write: string;
    trademarks: string;
    creditsSummary: string;
    creditsDetail: string;
  };
};

const en: Dictionary = {
  meta: {
    title: 'Mirko Torrisi: freelance web developer in Catania for websites, B2B platforms and AI agents',
    description:
      'Freelance full stack developer in Catania, Sicily. I build websites for businesses, B2B web platforms and AI agents with React, Next.js, TypeScript, NestJS and Python.',
  },
  nav: {
    services: 'Services',
    works: 'Work',
    about: 'About',
    contact: 'Contact',
    cta: 'Let’s talk about your project',
    switchTo: 'Italiano',
    skip: 'Skip to content',
    main: 'Main',
    menu: 'Menu',
    quick: 'Quick actions',
  },
  hero: {
    kicker: 'Available for new projects',
    headline: 'Freelance web developer in Catania, Sicily',
    lead: 'Websites for businesses, B2B platforms and AI agents, from the first call to going live. I have worked with clients in Italy and abroad since 2019.',
    ctaPrimary: 'Let’s talk about your project',
    ctaSecondary: 'See the work',
  },
  story: {
    claims: [
      'AI can carve any block. Someone has to see the statue in it.',
      'An idea only stands when every piece is in its place.',
      'Then I teach it to reason about hard problems.',
    ],
    skip: 'Skip the story',
  },
  flagships: {
    read: 'Read the case study',
    tiria: {
      heading: 'Tiria, amateur football analysed by AI',
      lead: 'It started with my Monday match: two cameras beside the pitch, and AI that turns the video into an edited match, highlights and statistics. Around it, a platform for groups and tournaments with an assistant you can dictate the result to.',
      status: 'The site is live on tiria.live. The Android app is coming soon to Google Play.',
      open: 'Open tiria.live',
      heatAlt: 'Heat map of one team on the pitch, worked out from the video of the match of 21 December 2026',
      phoneAlt: 'Tiria on a phone: the home page of a demo tournament',
      stepsHeading: 'From the video to the statistics',
      steps: [
        { title: 'Aligns the cameras', body: 'It compares the two audio tracks, because the cameras’ clocks can be more than a minute apart.' },
        { title: 'Finds ball and players', body: 'A detector trained on my matches looks for the ball. A DINOv2 model tells players apart by appearance.' },
        { title: 'Picks the shot', body: 'The edit follows the ball. Where it is out of sight, a multimodal model says which half the play is in.' },
        { title: 'Proposes the events', body: 'Goals, shots and possession come from closed questions on short clips, each answer with its probability.' },
        { title: 'Waits for my review', body: 'I correct cuts and events in an editor. Highlights, heat maps and distance covered follow.' },
      ],
      facts: [
        { value: '$1.20', label: 'About what the decision model cost for a 65-minute match' },
        { value: '34', label: 'MCP tools for the Claude assistant, on the site and on Telegram' },
        { value: '1 tap', label: 'What every change by the assistant waits for before it is saved' },
      ],
    },
    finance: {
      heading: 'Finance Assistant, an AI agent for household accounts',
      lead: 'You upload statements from several banks and a Claude agent sorts them into your categories. Ask what you spent and the total comes from the database, not from the model.',
      points: [
        { title: '85 tools and nothing else', body: 'The agent works only with the finance tools: it has no shell and no access to files.' },
        { title: 'It proposes, you confirm', body: 'Bulk changes, undone imports and deleted accounts become a card. They start only from your click.' },
        { title: 'Web research in quarantine', body: 'A separate model searches the web without seeing your data.' },
      ],
      chat: {
        alt: 'Example chat: the agent answers with an exact total, then asks for confirmation before changing eleven transactions',
        ask: 'How much did we spend on utilities in November?',
        answer: 'Utilities, November 2026',
        total: '€214.60',
        note: '92% on categories you confirmed',
        order: 'Move the gym payments to Health',
        cardTitle: 'Confirmation needed',
        cardBody: 'The assistant proposes this action but cannot run it by itself.',
        change: '11 transactions → Health',
        cancel: 'Cancel',
        confirm: 'Confirm',
      },
    },
  },
  services: {
    heading: 'Services',
    intro: 'One developer from the first call to going live.',
    items: [
      {
        id: 'websites',
        title: 'Websites for businesses',
        body: 'Fast and bilingual, with a CMS you update yourself and a contact form that really reaches you.',
        example: 'trialux',
      },
      {
        id: 'platforms',
        title: 'B2B web platforms and dashboards',
        body: 'Admin panels and internal tools with real-time data, authentication and roles.',
        example: 'bollette-calcio',
      },
      {
        id: 'ai',
        title: 'AI agents and automation',
        body: 'Assistants connected to your data and your tools through MCP, taking repetitive work off your team.',
        example: 'fantasy-football-ai-auction',
      },
    ],
  },
  works: {
    heading: 'Selected work',
    intro: 'Client projects, AI experiments and products built end to end.',
    view: 'Read the case study',
    categories: {
      client: 'Client work',
      agentic: 'Agentic AI',
      personal: 'Personal project',
    },
    back: 'Back to work',
    visit: 'Visit the project',
    source: 'Source code',
    hindsight: 'What I would do differently today',
    ctaHeading: 'Need something similar?',
    ctaBody: 'Tell me about your project: I usually reply within one working day.',
    ctaButton: 'Get in touch',
    next: 'Next project',
  },
  about: {
    experience: 'Experience',
    ongoing: 'today',
    fullPath: 'The full path on LinkedIn',
    photoAlt:
      'Catania seen from Ognina: the black lava rocks of the shore, pale houses and the snow-capped Etna behind them',
    portraitAlt: 'Mirko Torrisi',
  },
  tools: {
    heading: 'Tools',
    intro: 'What I work with every day, from the frontend to deployment.',
    meta: {
      react: 'Frontend',
      nextjs: 'Frontend',
      typescript: 'Language',
      tailwindcss: 'Styling',
      angular: 'Frontend',
      nodejs: 'Backend',
      nestjs: 'Backend',
      python: 'Backend',
      fastapi: 'Backend',
      graphql: 'API',
      rabbitmq: 'Messaging',
      langchain: 'AI',
      openai: 'AI',
      claude: 'AI and MCP',
      mongodb: 'Database',
      postgres: 'Database',
      redis: 'Cache',
      docker: 'DevOps',
      'google-cloud': 'Cloud',
      git: 'Versioning',
    },
  },
  project: {
    heading: 'Tell me about your project',
    intro: 'Write what you need and by when. I come back with a proposal and a quote.',
    stepsLabel: 'How it goes',
    steps: [
      {
        title: 'First call',
        body: 'A call to understand the goal, the timing and the budget.',
      },
      {
        title: 'Proposal and quote',
        body: 'What I build, how long it takes and what it costs, in writing.',
      },
      {
        title: 'Build and launch',
        body: 'Deliveries in stages you can try, then the release and support.',
      },
    ],
    directLabel: 'Or write to me on',
    form: {
      name: 'Name',
      nameError: 'Write your name.',
      email: 'Email',
      emailError: 'Write an email address with an @, like name@company.com.',
      message: 'Your project',
      messageError: 'Write two lines on what you need.',
      honeypot: 'Website (leave this empty)',
      submit: 'Send the message',
      sending: 'Sending',
      sent: 'Your message is in. I reply within one working day.',
      failed:
        'Not sent: the connection failed. Your words are still here: try again or write to me on LinkedIn.',
      fix: '{n} fields to fix.',
      reply: 'I reply within one working day.',
    },
  },
  closing: {
    heading: 'Your next project, from the call to launch',
    line: 'From Sicily, for clients in Italy and abroad.',
    lede: 'Freelance full stack developer in Catania, Sicily.',
    write: 'Write to me',
    trademarks: 'Product names and logos are trademarks of their owners.',
    creditsSummary: 'Photograph via Wikimedia Commons',
    creditsDetail:
      'Catania, Ognina with a view of Etna, by Auregann, CC BY-SA 4.0, via Wikimedia Commons. Venus de Milo: 3D scan by Statens Museum for Kunst, public domain. Brain: after Gray’s Anatomy, plate 728, public domain.',
  },
};

const it: Dictionary = {
  meta: {
    title:
      'Mirko Torrisi: sviluppatore web freelance a Catania per siti, piattaforme B2B e agenti AI',
    description:
      'Sviluppatore full stack freelance a Catania. Realizzo siti per aziende, piattaforme web B2B e agenti AI con React, Next.js, TypeScript, NestJS e Python.',
  },
  nav: {
    services: 'Servizi',
    works: 'Lavori',
    about: 'Chi sono',
    contact: 'Contatti',
    cta: 'Parliamo del tuo progetto',
    switchTo: 'English',
    skip: 'Vai al contenuto',
    main: 'Principale',
    menu: 'Menu',
    quick: 'Azioni rapide',
  },
  hero: {
    kicker: 'Disponibile per nuovi progetti',
    headline: 'Sviluppatore web freelance a Catania',
    lead: 'Siti per aziende, piattaforme B2B e agenti AI, dalla prima call alla messa online. Lavoro con clienti in Italia e all’estero dal 2019.',
    ctaPrimary: 'Parliamo del tuo progetto',
    ctaSecondary: 'Guarda i lavori',
  },
  story: {
    claims: [
      'L’AI sa scolpire qualsiasi blocco. Qualcuno deve vederci la statua.',
      'Un’idea sta in piedi solo se ogni pezzo è al suo posto.',
      'Poi le insegno a ragionare sui problemi difficili.',
    ],
    skip: 'Salta la storia',
  },
  flagships: {
    read: 'Leggi il caso studio',
    tiria: {
      heading: 'Tiria, il calcetto analizzato dall’AI',
      lead: 'È nata dalla mia partita del lunedì: due camere a bordo campo e un’AI che trasforma il video in partita montata, highlights e statistiche. Intorno c’è una piattaforma per gruppi e tornei, con un assistente a cui puoi dettare il risultato.',
      status: 'Il sito è online su tiria.live. L’app per Android arriva presto su Google Play.',
      open: 'Apri tiria.live',
      heatAlt: 'Mappa di calore di una squadra sul campo, ricavata dal video della partita del 21 dicembre 2026',
      phoneAlt: 'Tiria su un telefono: la home di un torneo dimostrativo',
      stepsHeading: 'Dal video alle statistiche',
      steps: [
        { title: 'Allinea le camere', body: 'Confronta le due tracce audio, perché gli orologi delle camere possono essere sfasati di oltre un minuto.' },
        { title: 'Trova palla e giocatori', body: 'Un rilevatore addestrato sulle mie partite cerca la palla. Un modello DINOv2 distingue i giocatori dall’aspetto.' },
        { title: 'Sceglie l’inquadratura', body: 'Il montaggio segue la palla. Dove non si vede, un modello multimodale dice in quale metà campo è il gioco.' },
        { title: 'Propone gli eventi', body: 'Gol, tiri e possesso nascono da domande chiuse su clip brevi, ogni risposta con la sua probabilità.' },
        { title: 'Aspetta la mia revisione', body: 'Correggo tagli ed eventi in un editor. Poi arrivano highlights, mappe di calore e chilometri percorsi.' },
      ],
      facts: [
        { value: '1,20 $', label: 'Il costo indicativo del decision model per una partita di 65 minuti' },
        { value: '34', label: 'Gli strumenti MCP dell’assistente Claude, nel sito e su Telegram' },
        { value: '1 tocco', label: 'Quello che ogni modifica dell’assistente aspetta prima di essere salvata' },
      ],
    },
    finance: {
      heading: 'Finance Assistant, un agente AI per i conti di casa',
      lead: 'Carichi gli estratti conto di più banche e un agente Claude li ordina nelle tue categorie. Gli chiedi quanto hai speso e il totale arriva dal database, non dal modello.',
      points: [
        { title: '85 strumenti e nient’altro', body: 'L’agente lavora solo con gli strumenti di finanza: non ha una shell e non accede ai file.' },
        { title: 'Lui propone, tu confermi', body: 'Modifiche in blocco, import annullati e conti eliminati diventano una scheda. Partono solo dal tuo clic.' },
        { title: 'Ricerca web in quarantena', body: 'Un modello separato cerca sul web senza vedere i tuoi dati.' },
      ],
      chat: {
        alt: 'Chat di esempio: l’agente risponde con un totale esatto, poi chiede conferma prima di modificare undici movimenti',
        ask: 'Quanto abbiamo speso in utenze a novembre?',
        answer: 'Utenze, novembre 2026',
        total: '214,60 €',
        note: '92% su categorie confermate da te',
        order: 'Sposta i pagamenti della palestra in Salute',
        cardTitle: 'Conferma richiesta',
        cardBody: 'L’assistente propone questa azione ma non può eseguirla da solo.',
        change: '11 movimenti → Salute',
        cancel: 'Annulla',
        confirm: 'Conferma',
      },
    },
  },
  services: {
    heading: 'Servizi',
    intro: 'Un unico sviluppatore dalla prima call alla messa online.',
    items: [
      {
        id: 'websites',
        title: 'Siti web per aziende',
        body: 'Veloci e bilingui, con un CMS che aggiorni da solo e un form di contatto che arriva davvero.',
        example: 'trialux',
      },
      {
        id: 'platforms',
        title: 'Piattaforme web e dashboard B2B',
        body: 'Pannelli di amministrazione e strumenti interni con dati in tempo reale, autenticazione e ruoli.',
        example: 'bollette-calcio',
      },
      {
        id: 'ai',
        title: 'Agenti AI e automazione',
        body: 'Assistenti collegati ai tuoi dati e ai tuoi strumenti via MCP, che tolgono il lavoro ripetitivo al team.',
        example: 'fantasy-football-ai-auction',
      },
    ],
  },
  works: {
    heading: 'Lavori selezionati',
    intro: 'Progetti per clienti, esperimenti con l’AI e prodotti realizzati da cima a fondo.',
    view: 'Leggi il caso studio',
    categories: {
      client: 'Lavoro per cliente',
      agentic: 'AI agentica',
      personal: 'Progetto personale',
    },
    back: 'Torna ai lavori',
    visit: 'Visita il progetto',
    source: 'Codice sorgente',
    hindsight: 'Cosa farei diversamente oggi',
    ctaHeading: 'Ti serve qualcosa di simile?',
    ctaBody:
      'Raccontami il tuo progetto: di solito rispondo entro un giorno lavorativo.',
    ctaButton: 'Contattami',
    next: 'Progetto successivo',
  },
  about: {
    experience: 'Esperienza',
    ongoing: 'oggi',
    fullPath: 'Il percorso completo su LinkedIn',
    photoAlt:
      'Catania vista da Ognina: la scogliera di pietra lavica, le case chiare e l’Etna innevato sullo sfondo',
    portraitAlt: 'Mirko Torrisi',
  },
  tools: {
    heading: 'Tecnologie',
    intro: 'Gli strumenti con cui lavoro ogni giorno, dal frontend al deploy.',
    meta: {
      react: 'Frontend',
      nextjs: 'Frontend',
      typescript: 'Linguaggio',
      tailwindcss: 'Stili',
      angular: 'Frontend',
      nodejs: 'Backend',
      nestjs: 'Backend',
      python: 'Backend',
      fastapi: 'Backend',
      graphql: 'API',
      rabbitmq: 'Messaggistica',
      langchain: 'AI',
      openai: 'AI',
      claude: 'AI e MCP',
      mongodb: 'Database',
      postgres: 'Database',
      redis: 'Cache',
      docker: 'DevOps',
      'google-cloud': 'Cloud',
      git: 'Versionamento',
    },
  },
  project: {
    heading: 'Scrivimi del tuo progetto',
    intro: 'Dimmi di cosa hai bisogno e con che tempi. Ti rispondo con una proposta e un preventivo.',
    stepsLabel: 'Come procediamo',
    steps: [
      {
        title: 'Prima call',
        body: 'Una chiamata per capire obiettivo, tempi e budget.',
      },
      {
        title: 'Proposta e preventivo',
        body: 'Cosa costruisco, in quanto tempo e a quanto, per iscritto.',
      },
      {
        title: 'Sviluppo e messa online',
        body: 'Consegne a tappe che puoi provare, poi la pubblicazione e il supporto.',
      },
    ],
    directLabel: 'Oppure scrivimi su',
    form: {
      name: 'Nome',
      nameError: 'Scrivi il tuo nome.',
      email: 'Email',
      emailError: 'Scrivi un indirizzo email con la @, come nome@azienda.it.',
      message: 'Il tuo progetto',
      messageError: 'Scrivi due righe su cosa ti serve.',
      honeypot: 'Sito web (lascia vuoto questo campo)',
      submit: 'Invia il messaggio',
      sending: 'Invio in corso',
      sent: 'Il messaggio è arrivato. Rispondo entro un giorno lavorativo.',
      failed:
        'Non inviato: la connessione è caduta. Il testo è ancora qui: riprova o scrivimi su LinkedIn.',
      fix: '{n} campi da correggere.',
      reply: 'Rispondo entro un giorno lavorativo.',
    },
  },
  closing: {
    heading: 'Il prossimo progetto, dalla call alla messa online',
    line: 'Dalla Sicilia, per clienti in Italia e all’estero.',
    lede: 'Sviluppatore full stack freelance a Catania.',
    write: 'Scrivimi',
    trademarks: 'Nomi e loghi dei prodotti appartengono ai rispettivi proprietari.',
    creditsSummary: 'Fotografia via Wikimedia Commons',
    creditsDetail:
      'Catania, Ognina con vista sull’Etna, di Auregann, CC BY-SA 4.0, via Wikimedia Commons. Venere di Milo: scansione 3D dello Statens Museum for Kunst, pubblico dominio. Cervello: dalla tavola 728 dell’Anatomia di Gray, pubblico dominio.',
  },
};

const dictionaries: Record<Locale, Dictionary> = { en, it };

export const getDictionary = (locale: Locale) => dictionaries[locale];
