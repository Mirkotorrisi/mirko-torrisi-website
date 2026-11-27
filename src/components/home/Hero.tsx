/* eslint-disable @next/next/no-img-element */
import type { CSSProperties } from 'react';
import type { Dictionary } from '@/i18n/dictionaries';

// The dealt split hero: the words on span-5, the portrait on span-6 start-7 with one float card.
// data-enter: the hero's one entrance on load (assets/motion).
export default function Hero({ dict }: { dict: Dictionary['hero'] }) {
  return (
    <section className="hero hero--split" data-enter="" aria-labelledby="hero-h">
      <div className="wrap">
        <div className="hero-text grid hero__grid">
          <div className="hero__text span-6">
            <p className="hero__kicker">
              <span className="dot" aria-hidden="true" />
              {dict.kicker}
            </p>
            <h1 id="hero-h">{dict.headline}</h1>
            <p className="hero__lead">{dict.lead}</p>
            <div className="btn-row">
              <a className="btn btn--primary" href="#contact-form">
                {dict.ctaPrimary}
              </a>
              <a className="btn btn--secondary" href="#works">
                {dict.ctaSecondary}
              </a>
            </div>
          </div>
          <div className="hero__media span-6 start-7">
            <img
              src="/foto-cv.webp"
              srcSet="/foto-cv-560.webp 560w, /foto-cv.webp 960w"
              sizes="(max-width: 1023px) 100vw, 44vw"
              alt={dict.portraitAlt}
              width="960"
              height="1280"
              fetchPriority="high"
              decoding="async"
              style={{ ['--ly-pos' as string]: '50% 18%' } as CSSProperties}
              data-source="client"
              data-subject="Mirko Torrisi"
            />
            <div className="ly-float">
              <div className="ly-float__row">
                <span>{dict.floatRow[0]}</span>
                <span>{dict.floatRow[1]}</span>
              </div>
              <div className="ly-float__title">{dict.floatTitle}</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
