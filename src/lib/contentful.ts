import { createClient } from 'contentful';
import {
  PageData,
  Section,
  Job,
  Work,
  WorkCategory,
  Contact,
  Testimonial,
  SectionSkeleton,
  JobSkeleton,
  WorkSkeleton,
  TestimonialSkeleton,
} from '@/types/contentful';
import type { Locale } from '@/i18n/config';
import { hasContent } from '@/lib/rich-text';
import { Document, BLOCKS } from '@contentful/rich-text-types';
import { SITE } from '@/lib/site';
import { workSlug } from '@/lib/work-slug';
import { tiria } from '@/content/tiria';

const SPACE_ID = process.env.CONTENTFUL_SPACE_ID;
const ACCESS_TOKEN = process.env.CONTENTFUL_ACCESS_TOKEN;

const client =
  SPACE_ID && ACCESS_TOKEN
    ? createClient({
        space: SPACE_ID,
        accessToken: ACCESS_TOKEN,
      })
    : null;

// Helper to create simple paragraph rich text
const createRichText = (text: string): Document => ({
  nodeType: BLOCKS.DOCUMENT,
  data: {},
  content: [
    {
      nodeType: BLOCKS.PARAGRAPH,
      data: {},
      content: [
        {
          nodeType: 'text',
          value: text,
          marks: [],
          data: {},
        },
      ],
    },
  ],
});

// Rich text of several paragraphs.
const createDoc = (paragraphs: string[]): Document => ({
  nodeType: BLOCKS.DOCUMENT,
  data: {},
  content: paragraphs.map((text) => ({
    nodeType: BLOCKS.PARAGRAPH,
    data: {},
    content: [{ nodeType: 'text', value: text, marks: [], data: {} }],
  })),
});

const CDN = 'https://images.ctfassets.net/5gf61rho7hg2';

type MockWork = {
  id: string;
  title: string;
  slug: string;
  category: WorkCategory;
  featured?: boolean;
  tagline: string;
  taglineIt: string;
  stack: string[];
  image: string;
};

// The works as published in Contentful (a snapshot, so the page can be built and checked
// without the credentials; the real entries win whenever the client is configured).
const mockWork = (w: MockWork): Work => ({
  sys: { id: w.id },
  fields: {
    title: w.title,
    slug: w.slug,
    link: '',
    category: w.category,
    featured: w.featured,
    tagline: w.tagline,
    taglineIt: w.taglineIt,
    stack: w.stack,
    description: createRichText(w.tagline),
    image: {
      sys: { id: `${w.id}-cover` },
      fields: {
        title: w.title,
        description: `${w.title}: a screen of the project`,
        file: {
          url: `${CDN}/${w.image}`,
          details: { size: 0, image: { width: 1600, height: 900 } },
          fileName: w.image.split('/').pop() ?? 'cover.jpg',
          contentType: 'image/jpeg',
        },
      },
    },
  },
});

const mockWorkEntries: MockWork[] = [
  {
    id: 'macchinina',
    title: 'Macchinina',
    slug: 'macchinina',
    category: 'agentic',
    featured: true,
    tagline:
      'A Raspberry Pi robot that I can drive from the web or that Claude can pilot through MCP, with safety reflexes kept on the robot.',
    taglineIt:
      'Un robot su Raspberry Pi che posso guidare dal web o che Claude può pilotare tramite MCP, con i riflessi di sicurezza gestiti direttamente sul robot.',
    stack: ['Python', 'MQTT', 'Mosquitto', 'Docker Compose'],
    image: '7fr5PEUR1UwiyBXHFn2pbX/963e23fa93d2635830892b215464b633/macchinina-cover.jpg',
  },
  {
    id: 'fantasy-football',
    title: 'Fantasy Football AI Auction Manager',
    slug: 'fantasy-football-ai-auction',
    category: 'agentic',
    featured: true,
    tagline:
      'Turns a spoken or typed auction sentence into a validated roster update, shared live with every participant.',
    taglineIt:
      "Trasforma una frase d'asta, detta a voce o scritta, in un aggiornamento validato delle rose, condiviso in tempo reale con tutti i partecipanti.",
    stack: ['FastAPI', 'LangChain', 'GPT-4o-mini', 'Google Speech-to-Text'],
    image: '2mCtA1yhOQc0Onqgh5zb6y/f41e9a1df641a4e9c3c38f896f5c1abb/fantasy-cover.jpg',
  },
  {
    id: 'finance-assistant',
    title: 'Finance Assistant',
    slug: 'finance-assistant',
    category: 'agentic',
    featured: true,
    tagline:
      'A local-first personal finance app where a Claude agent organizes bank statements into your own categories, and totals stay exact.',
    taglineIt:
      "Un'app di finanza personale local-first in cui un agente Claude organizza gli estratti conto nelle tue categorie, con totali sempre esatti.",
    stack: ['Claude Code', 'MCP', 'Python', 'FastAPI'],
    image: '2CGCud2NBsnGwpfdqgXexq/d343295dc34e6c66fd7eae3b338695fa/finance-assistant-cover.jpg',
  },
  {
    id: 'local-buddy',
    title: 'Local Buddy Travel',
    slug: 'localbuddy-travel',
    category: 'client',
    tagline:
      'Bilingual site for a Sicilian tourism business, with content read from Google Sheets and bookings sent via WhatsApp.',
    taglineIt:
      "Sito bilingue per un'attività turistica siciliana, con contenuti letti da Google Sheets e prenotazioni inviate via WhatsApp.",
    stack: ['Next.js', 'React', 'TypeScript', 'Tailwind CSS'],
    image: '2kU8C9eTdywiEs6httdFRo/dd999411e8734be65a642f578afcf293/image.png',
  },
  {
    id: 'agm',
    title: 'AGM Costruzioni',
    slug: 'agm-costruzioni',
    category: 'client',
    tagline:
      'A bilingual company website with a serverless contact form and a lightweight prerender step for SEO.',
    taglineIt:
      'Un sito aziendale bilingue con form di contatto serverless e uno step di prerender leggero per la SEO.',
    stack: ['React', 'Vite', 'TypeScript', 'Tailwind CSS'],
    image: '4E4bMglQP7MP7CsQfzPCjA/0efbeaea5bfd9387a5fe82430e89088e/agm-cover.jpg',
  },
  {
    id: 'trialux',
    title: 'Trialux',
    slug: 'trialux',
    category: 'client',
    tagline:
      'Corporate site for a Sicilian electrical engineering company, with a Payload CMS for news and job postings.',
    taglineIt:
      "Sito aziendale per un'impresa siciliana di impianti elettrici, con Payload CMS per news e offerte di lavoro.",
    stack: ['Next.js', 'React', 'Payload CMS', 'Turso'],
    image: '3xlsCmuQXBfxT3CBNDYmfw/a360dae5b1d2703635d5e76b2b859502/trialux-cover.jpg',
  },
  {
    id: 'private-chef',
    title: 'Private Chef Catania',
    slug: 'private-chef-catania',
    category: 'client',
    tagline:
      'Bilingual marketing site for a private chef in Sicily, built for local SEO and served from one codebase on three domains.',
    taglineIt:
      "Sito bilingue per uno chef privato in Sicilia, pensato per la SEO locale e servito da un'unica codebase su tre domini.",
    stack: ['Next.js', 'React', 'TypeScript', 'Tailwind CSS'],
    image: '6EcenwOI5xkBolS6rUu2pg/194bbc13dd6c567e729b69d6f5fd2f87/image.png',
  },
  {
    id: 'casa-cosentino',
    title: 'Casa Mons. Michele Cosentino',
    slug: 'casa-michele-cosentino',
    category: 'client',
    tagline:
      'Static website for a care home, with every text, image and list editable by the client through a visual CMS.',
    taglineIt:
      'Sito statico per una casa di riposo, con ogni testo, immagine e lista modificabile dal cliente tramite un CMS visuale.',
    stack: ['Gatsby', 'React', 'TypeScript', 'Tailwind CSS'],
    image: '4sSUnYLAeMQxZekNjsIaPN/bbe7d5e675e9a3a1075d0785b0f42043/image.png',
  },
  {
    id: 'bollette-calcio',
    title: 'Bollette Calcio',
    slug: 'bollette-calcio',
    category: 'personal',
    tagline:
      'A virtual football betting app that grew for five years, from an Express backend to NestJS, poker and an AI assistant.',
    taglineIt:
      "Un'app di scommesse calcistiche virtuali cresciuta per cinque anni: da un backend Express a NestJS, poker e un assistente AI.",
    stack: ['React', 'TypeScript', 'Vite', 'Redux Toolkit'],
    image: '4p9gxPGoh1jNQLYGfS1kc9/a0c458952195f898d43e4e781f1cade3/bollette-cover.jpg',
  },
];

const mockWorks: Work[] = mockWorkEntries.map(mockWork);

const mockData: PageData = {
  sections: [
    {
      sys: { id: 'about' },
      fields: {
        title: 'About me',
        titleIt: 'Chi sono',
        sectionId: 'about',
        paragraph: createDoc([
          "I'm a full stack developer based in Catania, Sicily, working with clients in Italy and abroad. I studied Economics before I studied code, and it still shapes how I work: before writing software I want to understand the problem, the budget and what success looks like for the people who will use it.",
          "I moved into tech in 2019 through the Steve Jobs Academy. Since then I've built high-traffic websites for international sports organisations such as the ICC and Atalanta B.C., B2B dashboards for companies like Telepass and Neos Air, and real-time data services for the sports industry. My core stack is React, Next.js, TypeScript and NestJS, with Python when the job calls for it.",
          "Alongside that I build websites and tools for local businesses, and more and more I work with AI agents: assistants that understand natural language, connect to existing systems through MCP and take repetitive work off people's hands.",
        ]),
        paragraphIt: createDoc([
          "Sono uno sviluppatore full stack di Catania e lavoro con clienti in Italia e all'estero. Prima del codice ho studiato Economia, e si vede nel modo in cui lavoro: prima di scrivere software voglio capire il problema, il budget e cosa significa “risultato” per chi userà quello che costruisco.",
          'Sono passato allo sviluppo nel 2019 con la Steve Jobs Academy. Da allora ho realizzato siti ad alto traffico per organizzazioni sportive internazionali come ICC e Atalanta B.C., dashboard B2B per aziende come Telepass e Neos Air e servizi di dati in tempo reale per il settore sportivo. Il mio stack principale è React, Next.js, TypeScript e NestJS, con Python quando serve.',
          'In parallelo realizzo siti e strumenti per aziende del territorio e lavoro sempre di più con gli agenti AI: assistenti che capiscono il linguaggio naturale, si collegano ai sistemi che già usi tramite MCP e tolgono di mezzo il lavoro ripetitivo.',
        ]),
      },
    },
  ],
  jobs: [
    {
      sys: { id: 'job-hinto' },
      fields: {
        companyName: 'Frontend Developer | Hinto (Client: Neos Air)',
        period: '2025 - ongoing',
        description: createRichText(
          'A B2B dashboard for Neos Air that streamlines the exchange of flight package contracts between airline managers and tour operators, built with Next.js, Tailwind CSS and Shadcn UI.'
        ),
        descriptionIt: createRichText(
          'Una dashboard B2B per Neos Air che semplifica lo scambio di contratti per pacchetti volo tra Airline Manager e Tour Operator, con Next.js, Tailwind CSS e Shadcn UI.'
        ),
      },
    },
    {
      sys: { id: 'job-oam' },
      fields: {
        companyName: 'Full Stack Developer | Odds and More',
        period: '2022 - ongoing',
        description: createRichText(
          'Core B2B services for the sports betting industry: real-time odds and event data for bookmakers, admin dashboards in Angular and NestJS, a microservice architecture on RabbitMQ, MongoDB and Redis.'
        ),
        descriptionIt: createRichText(
          'Servizi B2B per il settore delle scommesse sportive: quote e dati in tempo reale per i bookmaker, dashboard amministrative in Angular e NestJS, microservizi su RabbitMQ, MongoDB e Redis.'
        ),
      },
    },
    {
      sys: { id: 'job-deltatre' },
      fields: {
        companyName: 'Frontend Developer | Deltatre',
        period: '2022 - 2025',
        description: createRichText(
          'High-traffic public websites for the International Cricket Council, LIV Golf, Atalanta B.C., Al Ahli SFC and the NWSL, in Next.js, TypeScript and Tailwind CSS, plus the frontend of a proprietary headless CMS.'
        ),
        descriptionIt: createRichText(
          "Siti pubblici ad alto traffico per l'International Cricket Council, LIV Golf, Atalanta B.C., Al Ahli SFC e la NWSL, in Next.js, TypeScript e Tailwind CSS, più il frontend di un headless CMS proprietario."
        ),
      },
    },
    {
      sys: { id: 'job-reply' },
      fields: {
        companyName: 'Front End Developer | Blue Reply (Client: Whirlpool)',
        period: '2021 - 2022',
        description: createRichText(
          'Custom storefront components in React on VTEX IO for the Whirlpool e-commerce platform, with server-side rendering for load times and SEO.'
        ),
        descriptionIt: createRichText(
          "Componenti custom per lo storefront e-commerce di Whirlpool con React su VTEX IO, con server-side rendering per tempi di caricamento e SEO."
        ),
      },
    },
    {
      sys: { id: 'job-paradigma' },
      fields: {
        companyName: 'Frontend Developer | Paradigma (Client: Telepass)',
        period: '2020 - 2021',
        description: createRichText(
          'A B2B dashboard for Telepass to manage corporate mobility and fleet services, in React with Redux Toolkit and RTK Query.'
        ),
        descriptionIt: createRichText(
          'Una dashboard B2B per Telepass per la gestione della mobilità aziendale e dei servizi per le flotte, in React con Redux Toolkit e RTK Query.'
        ),
      },
    },
  ],
  works: mockWorks,
  // Built from SITE.social: empty URLs are skipped so no broken link is rendered.
  contacts: (
    [
      { sys: { id: 'contact-linkedin' }, fields: { name: 'LinkedIn', linkTo: SITE.social.linkedin } },
      { sys: { id: 'contact-github' }, fields: { name: 'GitHub', linkTo: SITE.social.github } },
    ] as Contact[]
  ).filter((c) => Boolean(c.fields.linkTo)),
  testimonials: [],
};

// ---------------------------------------------------------------------------
// Localisation. The Contentful space has one locale (en-US), so Italian copy
// lives in parallel "*It" fields. For Italian pages we swap them in, falling
// back to English wherever the Italian field is empty.
// ---------------------------------------------------------------------------

const pickText = (it: string | undefined, en: string | undefined) =>
  it && it.trim() ? it : en;

const pickDoc = <T extends Document | undefined>(
  it: Document | undefined,
  en: T
): Document | T => (it && hasContent(it) ? it : en);

export const localizeWork = (work: Work, locale: Locale): Work => {
  if (locale !== 'it') return work;
  const f = work.fields;
  return {
    ...work,
    fields: {
      ...f,
      tagline: pickText(f.taglineIt, f.tagline),
      role: pickText(f.roleIt, f.role),
      period: pickText(f.periodIt, f.period),
      description: pickDoc(f.descriptionIt, f.description),
      caseStudy: pickDoc(f.caseStudyIt, f.caseStudy),
      hindsight: pickDoc(f.hindsightIt, f.hindsight),
    },
  };
};

const localizeJob = (job: Job, locale: Locale): Job =>
  locale === 'it'
    ? {
        ...job,
        fields: {
          ...job.fields,
          description: pickDoc(job.fields.descriptionIt, job.fields.description),
        },
      }
    : job;

const localizeSection = (section: Section, locale: Locale): Section =>
  locale === 'it'
    ? {
        ...section,
        fields: {
          ...section.fields,
          title: pickText(section.fields.titleIt, section.fields.title) ?? '',
          paragraph: pickDoc(
            section.fields.paragraphIt,
            section.fields.paragraph
          ),
        },
      }
    : section;

const localizeTestimonial = (t: Testimonial, locale: Locale): Testimonial =>
  locale === 'it'
    ? {
        ...t,
        fields: {
          ...t.fields,
          quote: pickText(t.fields.quoteIt, t.fields.quote) ?? '',
        },
      }
    : t;

// The two projects that lead the site, then the featured ones; client work first, then agentic, then personal.
const LEAD = ['tiria', 'finance-assistant'];
const rank = (w: Work) => {
  const i = LEAD.indexOf(workSlug(w));
  return i < 0 ? LEAD.length : i;
};
// Works written in the repository, unless the CMS has its own entry for them.
const withLocal = (works: Work[]) =>
  works.some((w) => workSlug(w) === workSlug(tiria)) ? works : [tiria, ...works];
const CATEGORY_ORDER = { client: 0, agentic: 1, personal: 2 } as const;
const sortWorks = (works: Work[]) =>
  withLocal(works).toSorted((a, b) => {
    const lead = rank(a) - rank(b);
    if (lead) return lead;
    const featured = Number(!!b.fields.featured) - Number(!!a.fields.featured);
    if (featured) return featured;
    const ca = CATEGORY_ORDER[a.fields.category ?? 'personal'] ?? 3;
    const cb = CATEGORY_ORDER[b.fields.category ?? 'personal'] ?? 3;
    return ca - cb;
  });

// The Contentful SDK doesn't go through Next's fetch cache, so the raw
// (English) works are memoised per process: one request per build.
let worksPromise: Promise<Work[]> | null = null;

const fetchWorks = (): Promise<Work[]> => {
  if (!client) return Promise.resolve(sortWorks(mockData.works));
  if (worksPromise) return worksPromise;

  const request = client
    .getEntries<WorkSkeleton>({ content_type: 'work', limit: 100 })
    .then((res) => sortWorks(res.items as unknown as Work[]))
    .catch((error) => {
      console.error('Error fetching works from Contentful:', error);
      worksPromise = null;
      return sortWorks(mockData.works);
    });
  worksPromise = request;
  return request;
};

export async function getWorks(locale: Locale = 'en'): Promise<Work[]> {
  const works = await fetchWorks();
  return works.map((w) => localizeWork(w, locale));
}

export async function getWorkBySlug(
  slug: string,
  locale: Locale = 'en'
): Promise<Work | undefined> {
  const works = await getWorks(locale);
  return works.find((work) => workSlug(work) === slug);
}

async function getSections(): Promise<Section[]> {
  if (!client) return mockData.sections;
  try {
    const res = await client.getEntries<SectionSkeleton>({
      content_type: 'section',
    });
    const fromCms = res.items as unknown as Section[];
    // Keep mock sections for ids not (yet) managed in Contentful.
    const ids = new Set(fromCms.map((s) => s.fields.sectionId));
    return [
      ...fromCms,
      ...mockData.sections.filter((s) => !ids.has(s.fields.sectionId)),
    ];
  } catch (error) {
    console.error('Error fetching sections from Contentful:', error);
    return mockData.sections;
  }
}

async function getTestimonials(): Promise<Testimonial[]> {
  if (!client) return [];
  try {
    const res = await client.getEntries<TestimonialSkeleton>({
      content_type: 'testimonial',
    });
    return (res.items as unknown as Testimonial[]).sort(
      (a, b) => (a.fields.order ?? 99) - (b.fields.order ?? 99)
    );
  } catch (error) {
    console.error('Error fetching testimonials from Contentful:', error);
    return [];
  }
}

export async function getPageData(locale: Locale = 'en'): Promise<PageData> {
  if (!client) {
    console.warn('Contentful credentials not found, using mock data.');
  }

  let jobs: Job[] = mockData.jobs;
  if (client) {
    try {
      const res = await client.getEntries<JobSkeleton>({ content_type: 'job' });
      jobs = res.items as unknown as Job[];
    } catch (error) {
      console.error('Error fetching jobs from Contentful:', error);
    }
  }

  const [works, sections, testimonials] = await Promise.all([
    getWorks(locale),
    getSections(),
    getTestimonials(),
  ]);

  return {
    sections: sections.map((s) => localizeSection(s, locale)),
    jobs: jobs.map((j) => localizeJob(j, locale)),
    works,
    contacts: mockData.contacts,
    testimonials: testimonials.map((t) => localizeTestimonial(t, locale)),
  };
}
