import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import KitHead from '@/components/home/KitHead';
import KitRuntime from '@/components/home/KitRuntime';
import SiteNav from '@/components/home/SiteNav';
import Services from '@/components/home/Services';
import Works from '@/components/home/Works';
import AgentSlot from '@/components/story/AgentSlot';
import Story from '@/components/story/Story';
import About from '@/components/home/About';
import Tools from '@/components/home/Tools';
import Project from '@/components/home/Project';
import Closing from '@/components/home/Closing';
import JsonLd from '@/components/JsonLd';
import { getPageData } from '@/lib/contentful';
import { workSlug } from '@/lib/work-slug';
import { isLocale } from '@/i18n/config';
import { getDictionary } from '@/i18n/dictionaries';
import { SITE } from '@/lib/site';

type Props = { params: Promise<{ lang: string }> };

// The page's kind for the design system's checks: a service page (site-kind other).
export const metadata: Metadata = {
  other: { 'page-type': 'service', 'site-kind': 'other' },
};

// Set before the first paint: the hero's words wait for motion.js instead of flashing (700ms
// mark), and the moments' CSS may hold what it reveals until 2.5s at most.
const HEAD_LINE =
  "document.documentElement.classList.add('m-enter');setTimeout(()=>document.documentElement.classList.add('m-enter-done'),700);" +
  "document.documentElement.classList.add('mo-js');setTimeout(()=>document.documentElement.classList.add('mo-safe'),2500);" +
  // the story's pinned layout, decided before the first paint so nothing jumps (StoryStage confirms it)
  "if(window.WebGL2RenderingContext&&!matchMedia('(prefers-reduced-motion: reduce)').matches)document.documentElement.classList.add('story-live')";

export default async function Home({ params }: Props) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();

  const dict = getDictionary(lang);
  const data = await getPageData(lang);
  const aboutSection = data.sections.find((s) => s.fields.sectionId === 'about');

  // Each photograph once: the works shown beside the services stay out of the grid.
  const shownInServices = new Set(dict.services.items.map((s) => s.example));
  const gridWorks = data.works
    .filter((w) => !shownInServices.has(workSlug(w)))
    .slice(0, 6);
  const footerWorks = [...data.works.filter((w) => shownInServices.has(workSlug(w))), ...gridWorks.slice(0, 1)];

  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: HEAD_LINE }} />
      <KitHead />
      <JsonLd lang={lang} />
      <SiteNav lang={lang} dict={dict.nav} />
      <main id="top">
        <Story lang={lang} hero={dict.hero} story={dict.story} />
        <AgentSlot />
        <Services lang={lang} dict={dict.services} works={data.works} />
        <Works lang={lang} dict={dict.works} works={gridWorks} />
        {aboutSection && (
          <About
            section={aboutSection}
            jobs={data.jobs}
            dict={dict.about}
            linkedin={SITE.social.linkedin}
          />
        )}
        <Tools dict={dict.tools} />
        <Project lang={lang} dict={dict.project} contacts={data.contacts} />
      </main>
      <Closing lang={lang} dict={dict} works={footerWorks} contacts={data.contacts} />
      <KitRuntime />
    </>
  );
}
