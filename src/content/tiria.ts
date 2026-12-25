import { BLOCKS, type Document } from '@contentful/rich-text-types';
import type { Work } from '@/types/contentful';

// A copy of the Contentful entry, for builds without the credentials: edit the text in the CMS, whose entry wins.

type Block = string | { h: string } | { list: string[] };

const text = (value: string) => ({
  nodeType: 'text' as const,
  value,
  marks: [],
  data: {},
});
const paragraph = (value: string) => ({
  nodeType: BLOCKS.PARAGRAPH,
  data: {},
  content: [text(value)],
});
const doc = (blocks: Block[]) =>
  ({
    nodeType: BLOCKS.DOCUMENT,
    data: {},
    content: blocks.map((b) => {
      if (typeof b === 'string') return paragraph(b);
      if ('h' in b)
        return { nodeType: BLOCKS.HEADING_2, data: {}, content: [text(b.h)] };
      return {
        nodeType: BLOCKS.UL_LIST,
        data: {},
        content: b.list.map((item) => ({
          nodeType: BLOCKS.LIST_ITEM,
          data: {},
          content: [paragraph(item)],
        })),
      };
    }),
  }) as Document;

const tagline =
  'A platform for amateur football groups and tournaments, where AI turns the match video into highlights and statistics.';
const taglineIt =
  'Una piattaforma per gruppi e tornei di calcetto, in cui l’AI trasforma il video della partita in highlights e statistiche.';

export const tiria: Work = {
  sys: { id: 'tiria' },
  fields: {
    title: 'Tiria',
    slug: 'tiria',
    link: 'https://tiria.live',
    category: 'agentic',
    featured: true,
    tagline,
    taglineIt,
    role: 'Only human developer: design, architecture and review, with AI coding agents',
    roleIt:
      'Unico sviluppatore umano: design, architettura e review, con il supporto di agenti AI per il coding',
    period: 'October 2026 – ongoing',
    periodIt: 'Da ottobre 2026, in corso',
    stack: [
      'Next.js',
      'Payload CMS',
      'TypeScript',
      'Python',
      'YOLO',
      'DINOv2',
      'Gemini Decisions API',
      'Claude',
      'MCP',
      'FFmpeg',
      'Capacitor',
      'Swift',
      'Kotlin',
    ],
    description: doc([tagline]),
    descriptionIt: doc([taglineIt]),
    caseStudy: doc([
      { h: 'The problem' },
      'Every Monday I play football with the same group of friends. We wanted what professionals have: the edited video, the goals, who ran the most, the ratings. Two fixed cameras record about an hour each: somebody has to turn those files into something worth watching.',
      { h: 'What I built' },
      'Three projects that work together:',
      {
        list: [
          'The website, live on tiria.live: each group or tournament gets its own subdomain, with fixtures, tables, squads, bookings, ratings, photos and push notifications.',
          'The video pipeline in Python: it takes the files of two cameras and gives back the edited match, the highlights and the data for the site.',
          'The mobile app for Android and iPhone: it opens the site and records the match with native Swift and Kotlin code, with several phones paired by QR code. It is being prepared for the stores, Google Play first.',
        ],
      },
      { h: 'How AI reads a match' },
      {
        list: [
          'Sync: the two cameras are aligned by their audio. In one match their clocks were 104 seconds apart, so file names cannot be trusted.',
          'Ball and players: a detector trained on frames from my own matches looks for the ball, and a retrained DINOv2 model tells players apart by appearance, because shirt numbers are rarely readable.',
          'Direction: the edit follows the ball from one camera to the other. Where the ball is out of sight, a multimodal model says which half the play is in.',
          'Events and possession: a decision model answers closed questions on short clips, such as “is a goal scored?”, and gives a probability with each answer. The answers are proposals, never final data.',
          'Review: I check cuts and events in an editor. Then the pipeline renders the video and works out heat maps, territory and distance covered.',
        ],
      },
      'The decision model cost about $1.20 for the 65-minute match of 21 December 2026.',
      { h: 'An assistant that writes only after a tap' },
      'Organisers can write to the assistant on the site or on Telegram: “yesterday 5-4 to the Whites, Marco scored three”. It is a Claude model with 34 tools of the site’s MCP server.',
      {
        list: [
          'Reading is immediate. Writing stops at a preview built by the code from the real arguments, and starts only when the organiser taps Confirm.',
          'Each access token belongs to one group: the tools cannot see or change the data of the others.',
          'Every call is logged with its cost, and each group has a monthly spending cap.',
        ],
      },
      { h: 'Choices I would defend' },
      {
        list: [
          'Every AI step is measured against matches I tagged by hand. Several ideas were dropped after the numbers: contrast filters, background subtraction, a language model choosing who has the ball.',
          'A cheap model asks many small questions, instead of one expensive model watching the whole match.',
          'More than 700 automated tests cover the site, the pipeline and the app.',
        ],
      },
    ]),
    caseStudyIt: doc([
      { h: 'Il problema' },
      'Ogni lunedì gioco a calcetto con lo stesso gruppo di amici. Volevamo quello che hanno i professionisti: il video montato, i gol, chi ha corso di più, le pagelle. Due camere fisse registrano circa un’ora ciascuna: qualcuno deve trasformare quei file in qualcosa che valga la pena guardare.',
      { h: 'Cosa ho realizzato' },
      'Tre progetti che lavorano insieme:',
      {
        list: [
          'Il sito, online su tiria.live: ogni gruppo o torneo ha il suo sottodominio, con calendario, classifiche, rose, prenotazioni, pagelle, foto e notifiche push.',
          'La pipeline video in Python: prende i file di due camere e restituisce la partita montata, gli highlights e i dati per il sito.',
          'L’app per Android e iPhone: apre il sito e registra la partita con codice nativo in Swift e Kotlin, anche con più telefoni abbinati da un QR. È in preparazione per gli store, a partire da Google Play.',
        ],
      },
      { h: 'Come l’AI legge una partita' },
      {
        list: [
          'Sincronizzazione: le due camere si allineano dall’audio. In una partita i loro orologi erano sfasati di 104 secondi, quindi dei nomi dei file non ci si può fidare.',
          'Palla e giocatori: un rilevatore addestrato sui fotogrammi delle mie partite cerca la palla, e un modello DINOv2 riaddestrato distingue i giocatori dall’aspetto, perché i numeri di maglia si leggono di rado.',
          'Regia: il montaggio segue la palla da una camera all’altra. Dove la palla non si vede, un modello multimodale dice in quale metà campo è il gioco.',
          'Eventi e possesso: un decision model risponde a domande chiuse su clip brevi, come “viene segnato un gol?”, e dà una probabilità a ogni risposta. Le risposte sono proposte, mai dati definitivi.',
          'Revisione: controllo tagli ed eventi in un editor. Poi la pipeline monta il video e calcola mappe di calore, territorio e chilometri percorsi.',
        ],
      },
      'Per la partita del 21 dicembre 2026, lunga 65 minuti, il decision model è costato circa 1,20 dollari.',
      { h: 'Un assistente che scrive solo dopo un tocco' },
      'L’organizzatore scrive all’assistente, nel sito o su Telegram: “ieri 5-4 per i Bianchi, tripletta di Marco”. È un modello Claude con 34 strumenti del server MCP del sito.',
      {
        list: [
          'Le letture partono subito. Le scritture si fermano a un’anteprima, preparata dal codice con gli argomenti veri, e partono solo quando l’organizzatore tocca Conferma.',
          'Ogni token di accesso vale per un gruppo solo: gli strumenti non vedono e non modificano i dati degli altri.',
          'Ogni chiamata viene registrata con il suo costo, e ogni gruppo ha un tetto di spesa mensile.',
        ],
      },
      { h: 'Scelte che difendo' },
      {
        list: [
          'Ogni passo dell’AI è misurato su partite che ho segnato a mano. Diverse idee le ho scartate dopo aver visto i numeri: filtri di contrasto, sottrazione dello sfondo, un modello che indovina chi ha la palla.',
          'Un modello economico risponde a tante domande piccole, al posto di un modello costoso che guarda tutta la partita.',
          'Più di 700 test automatici coprono sito, pipeline e app.',
        ],
      },
    ]),
    hindsight: doc([
      {
        list: [
          'The ball is the limit of everything: from a fixed camera the model finds it in less than half of the frames. The cameras stand at eye level, and players often cover it.',
          'Goals still need my eyes. The model misses some and proposes others that never happened.',
          'The measurements come from a handful of matches on a few pitches. The video service will open to other groups after more of them.',
        ],
      },
    ]),
    hindsightIt: doc([
      {
        list: [
          'La palla è il limite di tutto: da una camera fissa il modello la trova in meno della metà dei fotogrammi. Le camere stanno ad altezza d’occhio e i giocatori spesso la coprono.',
          'Per i gol servono ancora i miei occhi. Il modello ne perde qualcuno e ne propone altri che non ci sono stati.',
          'Le misure vengono da poche partite su pochi campi. Il servizio video si aprirà agli altri gruppi quando ce ne saranno di più.',
        ],
      },
    ]),
    image: {
      sys: { id: 'tiria-cover' },
      fields: {
        title: 'Tiria',
        description: 'Tiria: the home page of a demo tournament',
        file: {
          url: '/projects/tiria-cover.jpg',
          details: { size: 0, image: { width: 1600, height: 900 } },
          fileName: 'tiria-cover.jpg',
          contentType: 'image/jpeg',
        },
      },
    },
  },
};
