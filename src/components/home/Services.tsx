/* eslint-disable @next/next/no-img-element */
import type { Work } from '@/types/contentful';
import { PEEK_ROOM, projectRoom, roomColor } from '@/content/rooms';
import type { Dictionary } from '@/i18n/dictionaries';
import { Locale, localePath } from '@/i18n/config';
import {
  assetSize,
  assetUrl,
  ctfSrc,
  ctfSrcSet,
  workSlug,
} from '@/lib/work-slug';

type Props = {
  lang: Locale;
  dict: Dictionary['services'];
  works: Work[];
};

// peek-list: the three services as rows beside one photograph that changes to the row under the
// pointer, the focus or a tap (system.js). Each row shows one real project.
export default function Services({ lang, dict, works }: Props) {
  const bySlug = new Map(works.map((w) => [workSlug(w), w]));
  const rows = dict.items
    .map((item) => ({ item, work: bySlug.get(item.example) }))
    .filter((r): r is { item: (typeof dict.items)[number]; work: Work } =>
      Boolean(r.work)
    );

  return (
    <section
      className="section ground-base"
      data-room={PEEK_ROOM}
      data-color={roomColor(PEEK_ROOM)}
      id="services"
      aria-labelledby="services-h"
    >
      <div className="wrap">
        <div className="section-head">
          <h2 id="services-h">{dict.heading}</h2>
          <p>{dict.intro}</p>
        </div>
        <div className="grid--top fill grid" data-peek="">
          <ul className="rows span-5">
            {rows.map(({ item, work }) => (
              <li key={item.id} data-peek-to={item.id} tabIndex={0}>
                <span className="rows__name">{item.title}</span>
                <p>{item.body}</p>
                <span className="rows__value">
                  <a
                    className="link"
                    href={localePath(lang, `/works/${workSlug(work)}`)}
                  >
                    {work.fields.title}
                  </a>
                </span>
              </li>
            ))}
          </ul>
          <div className="frame frame--photo frame--split span-6 start-7">
            {rows.map(({ item, work }, i) => {
              const src = assetUrl(work.fields.image?.fields?.file?.url);
              if (!src) return null;
              const size = assetSize(work);
              // system.js fetches every peek photograph as soon as it mounts, so a swap never shows an empty frame
              return (
                <img
                  key={item.id}
                  className="frame__img"
                  data-peek-for={item.id}
                  data-peek-room={projectRoom(item.example)}
                  data-peek-color={roomColor(projectRoom(item.example))}
                  src={ctfSrc(src)}
                  srcSet={ctfSrcSet(src)}
                  sizes="(max-width: 1023px) 100vw, 70vw"
                  width={size.width}
                  height={size.height}
                  alt={
                    work.fields.image?.fields?.description || work.fields.title
                  }
                  loading="lazy"
                  decoding="async"
                  hidden={i > 0}
                  data-source="client"
                  data-subject={work.fields.title}
                />
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
