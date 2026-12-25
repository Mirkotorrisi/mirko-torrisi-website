import {
  documentToReactComponents,
  Options,
} from '@contentful/rich-text-react-renderer';
import { BLOCKS } from '@contentful/rich-text-types';
import type { Job, Section } from '@/types/contentful';
import { roomColor } from '@/content/rooms';
import type { Dictionary } from '@/i18n/dictionaries';
import { richTextFirstBlock } from '@/lib/rich-text';

const options: Options = {
  renderNode: {
    [BLOCKS.PARAGRAPH]: (_node, children) => <p>{children}</p>,
  },
};

const endYear = (period: string) => {
  if (/today|ongoing|present|oggi/i.test(period)) return 9999;
  const parts = period.split('-');
  return parseInt((parts[1] ?? parts[0]).trim(), 10) || 0;
};

const formatPeriod = (period: string, ongoing: string) =>
  period
    .replace(/\b(today|ongoing|present)\b/i, ongoing)
    .replace(/\s*-\s*/, ' – ');

type Props = {
  section: Section;
  jobs: Job[];
  dict: Dictionary['about'];
  linkedin?: string;
};

// Two screens: the text beside the photograph of Catania (picture-develops: it comes up like a
// print as it enters), then the experience as rows.
export default function About({ section, jobs, dict, linkedin }: Props) {
  const sorted = [...jobs].sort(
    (a, b) => endYear(b.fields.period) - endYear(a.fields.period)
  );

  return (
    <section
      className="section ground-base g2 g2m"
      data-room="about"
      data-color={roomColor('about')}
      id="about"
      aria-labelledby="about-h"
    >
      <div className="wrap">
        <div className="group">
          <div className="grid--top grid">
            <div className="span-5">
              <div className="section-head">
                <h2 id="about-h">{section.fields.title}</h2>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  className="about__portrait"
                  src="/foto-cv-560.webp"
                  alt={dict.portraitAlt}
                  width="560"
                  height="747"
                  loading="lazy"
                  decoding="async"
                  data-source="client"
                  data-subject="Mirko Torrisi"
                />
              </div>
              <div className="about__text">
                {documentToReactComponents(section.fields.paragraph, options)}
              </div>
            </div>
            <figure
              className="develop span-6 start-7"
              data-moment="picture-develops"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/assets/img/photo-f163162470-960.jpg"
                srcSet="/assets/img/photo-f163162470-500.jpg 500w, /assets/img/photo-f163162470-960.jpg 960w"
                sizes="(max-width: 1023px) 100vw, 50vw"
                width="960"
                height="722"
                alt={dict.photoAlt}
                loading="lazy"
                decoding="async"
                data-source="stand-in"
                data-subject="Catania, Ognina and Etna"
              />
            </figure>
          </div>
        </div>
        <div>
          <h3 className="t-card">{dict.experience}</h3>
          <ol className="rows">
            {sorted.map((job) => (
              <li key={job.sys.id}>
                <span className="rows__name">{job.fields.companyName}</span>
                <p>{richTextFirstBlock(job.fields.description)}</p>
                <span className="rows__value muted">
                  {formatPeriod(job.fields.period, dict.ongoing)}
                </span>
              </li>
            ))}
          </ol>
          {linkedin && (
            <p className="about__more">
              <a
                className="link"
                href={linkedin}
                target="_blank"
                rel="noopener noreferrer"
              >
                {dict.fullPath}
              </a>
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
