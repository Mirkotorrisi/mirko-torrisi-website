/* eslint-disable @next/next/no-img-element */
import type { Work } from '@/types/contentful';
import type { Dictionary } from '@/i18n/dictionaries';
import { Locale, localePath } from '@/i18n/config';
import { assetSize, assetUrl, ctfSrc, ctfSrcSet, workSlug } from '@/lib/work-slug';

type Props = {
  lang: Locale;
  dict: Dictionary['works'];
  works: Work[];
};

// The other project covers as linked 16:9 tiles (each photograph once on the page: the works shown
// beside the services are left out here). A tile lifts and its picture zooms on hover.
export default function Works({ lang, dict, works }: Props) {
  return (
    <section className="section" id="works" aria-labelledby="works-h">
      <div className="wrap">
        <div className="section-head section-head--row">
          <h2 id="works-h">{dict.heading}</h2>
          <p>{dict.intro}</p>
        </div>
        <div className={works.length === 5 ? 'grid grid--five' : 'grid'}>
          {works.map((work) => {
            const src = assetUrl(work.fields.image?.fields?.file?.url);
            const size = assetSize(work);
            return (
              <a
                key={work.sys.id}
                className="tile tile--wide span-4"
                href={localePath(lang, `/works/${workSlug(work)}`)}
              >
                <div className="tile__media">
                  {src && (
                    <img
                      src={ctfSrc(src, 768)}
                      srcSet={ctfSrcSet(src, [480, 768, 1080])}
                      sizes="(max-width: 639px) 50vw, (max-width: 799px) 33vw, (max-width: 1023px) 50vw, 29vw"
                      width={size.width}
                      height={size.height}
                      alt={work.fields.image?.fields?.description || work.fields.title}
                      loading="lazy"
                      decoding="async"
                      data-source="client"
                      data-subject={work.fields.title}
                    />
                  )}
                </div>
                <h3 className="t-card">{work.fields.title}</h3>
              </a>
            );
          })}
        </div>
      </div>
    </section>
  );
}
