import type { Metadata, Viewport } from 'next';
import { notFound } from 'next/navigation';
import { Hanken_Grotesk, Newsreader } from 'next/font/google';
import '../globals.css';
import { SITE } from '@/lib/site';
import {
  htmlLang,
  isLocale,
  languageAlternates,
  localePath,
  locales,
  ogLocale,
} from '@/i18n/config';
import { getDictionary } from '@/i18n/dictionaries';

// The dealt pairing: Newsreader for headlines (optical size axis), Hanken Grotesk for text.
const newsreader = Newsreader({
  subsets: ['latin'],
  axes: ['opsz'],
  style: ['normal', 'italic'],
  variable: '--font-newsreader',
  display: 'swap',
});

const hanken = Hanken_Grotesk({
  subsets: ['latin'],
  variable: '--font-hanken',
  display: 'swap',
});

type Props = {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
};

export const dynamicParams = false;

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export async function generateMetadata({
  params,
}: Omit<Props, 'children'>): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const { meta } = getDictionary(lang);

  return {
    metadataBase: new URL(SITE.url),
    title: {
      default: meta.title,
      template: `%s | ${SITE.name}`,
    },
    description: meta.description,
    keywords: [...SITE.keywords],
    authors: [{ name: SITE.name, url: SITE.url }],
    creator: SITE.name,
    alternates: {
      canonical: localePath(lang),
      languages: languageAlternates(),
    },
    openGraph: {
      type: 'website',
      url: `${SITE.url}${localePath(lang)}`,
      siteName: SITE.name,
      title: meta.title,
      description: meta.description,
      locale: ogLocale[lang],
      alternateLocale: locales.filter((l) => l !== lang).map((l) => ogLocale[l]),
    },
    twitter: {
      card: 'summary_large_image',
      title: meta.title,
      description: meta.description,
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-image-preview': 'large',
        'max-snippet': -1,
      },
    },
  };
}

export const viewport: Viewport = {
  themeColor: '#e3e4df',
};

export default async function RootLayout({ children, params }: Props) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();

  // The font variables sit on <html>, so the design system's :root tokens can read them.
  // data-type, data-radius, data-buttons and data-motion are the landing's dealt system
  // (public/assets/system.css); they are inert on pages that do not load it.
  return (
    <html
      lang={htmlLang[lang]}
      suppressHydrationWarning
      className={`${newsreader.variable} ${hanken.variable}`}
      data-type="service"
      data-radius="soft"
      data-buttons="block"
      data-motion=""
    >
      <body>{children}</body>
    </html>
  );
}
