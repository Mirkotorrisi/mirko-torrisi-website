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
        example: 'finance-assistant',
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
        example: 'finance-assistant',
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
