import type { Locale } from '@/i18n/config';
import type { Dictionary } from '@/i18n/dictionaries';
import { T } from './timeline';
import StoryStage from './StoryStage';
import './story.css';

type Props = {
  lang: Locale;
  hero: Dictionary['hero'];
  story: Dictionary['story'];
};

// The home's opening: one pinned stage, three chapters driven by the scroll. The words are real HTML
// and stand on their own; without script, WebGL or motion they are three plain blocks,
// each with the last frame of its chapter (story__still, in story.css).
export default function Story({ lang, hero, story }: Props) {
  const [one, two, three] = story.claims;
  return (
    <div className="story" id="story">
      <div className="story__stage">
        <StoryStage lang={lang} />
        <div className="wrap story__words">
          <section
            className="story__text ground-base"
            data-room="venus"
            data-color="#ffcf33"
            data-in="0"
            data-out={T.hero[1]}
            aria-labelledby="hero-h"
          >
            <p className="story__kicker">{hero.kicker}</p>
            <h1 id="hero-h">{hero.headline}</h1>
            <p className="t-lead">{hero.lead}</p>
            <div className="btn-row">
              <a className="btn btn--primary" href="#contact-form">
                {hero.ctaPrimary}
              </a>
              <a className="btn btn--secondary" href="#tiria">
                {hero.ctaSecondary}
              </a>
            </div>
          </section>
          <section
            className="story__text ground-base"
            data-room="venus"
            data-in={T.hero[1]}
            data-out={T.lift[1]}
          >
            <h2>{one}</h2>
            <div className="story__still story__still--venus" />
          </section>
          <section
            className="story__text ground-base"
            data-room="castle"
            data-color="#8fd0ff"
            data-in={T.lift[1]}
            data-out={T.dissolve[1]}
          >
            <h2>{two}</h2>
            <div className="story__still story__still--castle" />
          </section>
          <section
            className="story__text ground-base"
            data-room="brain"
            data-color="#ff9fc0"
            data-in={T.dissolve[1]}
            data-out={T.end}
          >
            <h2>{three}</h2>
            <div className="story__still story__still--brain" />
          </section>
        </div>
        <div className="wrap story__skip">
          <a className="link" href="#tiria">
            {story.skip}
          </a>
        </div>
      </div>
    </div>
  );
}
