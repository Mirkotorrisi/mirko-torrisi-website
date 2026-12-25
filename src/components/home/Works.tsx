/* eslint-disable @next/next/no-img-element */
import type { Work } from '@/types/contentful';
import type { Dictionary } from '@/i18n/dictionaries';
import { Locale, localePath } from '@/i18n/config';
import { projectRoom, roomColor } from '@/content/rooms';
import {
  assetSize,
  assetUrl,
  ctfSrc,
  ctfSrcSet,
  workSlug,
} from '@/lib/work-slug';

type Props = {
  lang: Locale;
  dict: Dictionary['works'];
  works: Work[];
};

const SHAPES = ['', ' work--wide', ' work--left', '', ' work--left'];

// The other projects, one a screen, each in its own room (src/content/rooms.ts).
export default function Works({ lang, dict, works }: Props) {
  return (
    <>
      <section
        className="section ground-base"
        id="works"
        data-room="works"
        data-color={roomColor('works')}
        aria-labelledby="works-h"
      >
        <div className="wrap">
          <h2 id="works-h" className="works-title">
            {dict.heading.split(' ').map((word) => (
              <span key={word}>{word} </span>
            ))}
          </h2>
          <p className="t-lead">{dict.intro}</p>
        </div>
      </section>
      {works.map((work, i) => {
        const slug = workSlug(work);
        const room = projectRoom(slug);
        const src = assetUrl(work.fields.image?.fields?.file?.url);
        const size = assetSize(work);
        const { title, tagline, category, period, stack } = work.fields;
        const href = localePath(lang, `/works/${slug}`);
        return (
          <section
            key={work.sys.id}
            className={`section ground-base work${SHAPES[i % SHAPES.length]}`}
            data-room={room}
            data-color={roomColor(room)}
            aria-labelledby={`work-${slug}`}
          >
            <div className="wrap">
              <div className="work__words">
                <h3 id={`work-${slug}`}>{title}</h3>
                <p className="work__meta">
                  {[category && dict.categories[category], period]
                    .filter(Boolean)
                    .join(', ')}
                </p>
                {tagline && <p className="t-lead">{tagline}</p>}
                {stack && (
                  <ul className="work__stack">
                    {stack.slice(0, 4).map((s) => (
                      <li key={s}>{s}</li>
                    ))}
                  </ul>
                )}
                <a
                  className="btn btn--primary"
                  href={href}
                  aria-label={`${dict.view}: ${title}`}
                >
                  {dict.view}
                </a>
              </div>
              {src && (
                <a
                  className="work__media"
                  href={href}
                  tabIndex={-1}
                  aria-hidden="true"
                >
                  <img
                    src={ctfSrc(src, 1080)}
                    srcSet={ctfSrcSet(src, [480, 768, 1080, 1600])}
                    sizes={
                      i % SHAPES.length === 1
                        ? '(max-width: 1439px) 92vw, 1280px'
                        : '(max-width: 1023px) 92vw, 56vw'
                    }
                    width={size.width}
                    height={size.height}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    data-source="client"
                    data-subject={title}
                  />
                </a>
              )}
            </div>
          </section>
        );
      })}
    </>
  );
}
