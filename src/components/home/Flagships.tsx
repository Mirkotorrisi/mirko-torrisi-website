/* eslint-disable @next/next/no-img-element */
import { roomColor } from '@/content/rooms';
import type { Dictionary } from '@/i18n/dictionaries';
import { Locale, localePath } from '@/i18n/config';
import './flagships.css';

type Props = { lang: Locale; dict: Dictionary['flagships'] };

// The two personal projects that lead the works: Tiria on two screens (the product, then what the AI does
// with a match) and Finance Assistant on one.
export default function Flagships({ lang, dict }: Props) {
  const { tiria, finance } = dict;
  return (
    <>
      <section
        className="section ground-base g2"
        data-room="tiria"
        data-color={roomColor('tiria')}
        id="tiria"
        aria-labelledby="tiria-h"
      >
        <div className="wrap">
          <div className="group">
            <div className="flagship grid">
              <div className="span-5 flagship__words">
                <h2 id="tiria-h">{tiria.heading}</h2>
                <p className="t-lead">{tiria.lead}</p>
                <p>{tiria.status}</p>
                <div className="btn-row">
                  <a
                    className="btn btn--primary"
                    href={localePath(lang, '/works/tiria')}
                  >
                    {dict.read}
                  </a>
                  <a
                    className="btn btn--secondary"
                    href="https://tiria.live"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {tiria.open}
                  </a>
                </div>
              </div>
              <div className="span-6 tiria-show start-7">
                <div className="pitch" role="img" aria-label={tiria.heatAlt}>
                  <img
                    className="pitch__heat"
                    src="/projects/tiria-heat.png"
                    alt=""
                    width="51"
                    height="30"
                  />
                  <svg viewBox="0 0 514 298" aria-hidden="true">
                    <path d="M1 1h512v296H1zM257 1v296M1 73h78v152H1M513 73h-78v152h78" />
                    <circle cx="257" cy="149" r="45" />
                  </svg>
                </div>
                <img
                  className="tiria-show__phone"
                  src="/projects/tiria-phone.webp"
                  alt={tiria.phoneAlt}
                  width="520"
                  height="1125"
                  loading="lazy"
                  decoding="async"
                />
              </div>
            </div>
          </div>
          <div className="group">
            <h3>{tiria.stepsHeading}</h3>
            <ol className="ai-steps">
              {tiria.steps.map((s) => (
                <li key={s.title}>
                  <h4>{s.title}</h4>
                  <p>{s.body}</p>
                </li>
              ))}
            </ol>
            <dl className="ai-facts">
              {tiria.facts.map((f) => (
                <div key={f.value}>
                  <dt>{f.label}</dt>
                  <dd className="t-stat">{f.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      <section
        className="section ground-base"
        data-room="finance-assistant"
        data-color={roomColor('finance-assistant')}
        id="finance"
        aria-labelledby="finance-h"
      >
        <div className="wrap">
          <div className="flagship grid">
            <div
              className="span-6 chat"
              role="img"
              aria-label={finance.chat.alt}
            >
              <p className="chat__me">{finance.chat.ask}</p>
              <div className="chat__ai">
                <p>{finance.chat.answer}</p>
                <p className="chat__total">{finance.chat.total}</p>
                <p className="chat__note">{finance.chat.note}</p>
              </div>
              <p className="chat__me">{finance.chat.order}</p>
              <div className="chat__ai chat__card">
                <p className="chat__title">{finance.chat.cardTitle}</p>
                <p>{finance.chat.cardBody}</p>
                <p className="chat__change">{finance.chat.change}</p>
                <div className="chat__buttons">
                  <span>{finance.chat.cancel}</span>
                  <span>{finance.chat.confirm}</span>
                </div>
              </div>
            </div>
            <div className="span-5 flagship__words start-8">
              <h2 id="finance-h">{finance.heading}</h2>
              <p className="t-lead">{finance.lead}</p>
              <ul className="rows">
                {finance.points.map((p) => (
                  <li key={p.title}>
                    <span className="rows__name">{p.title}</span>
                    <p>{p.body}</p>
                  </li>
                ))}
              </ul>
              <div className="btn-row">
                <a
                  className="btn btn--primary"
                  href={localePath(lang, '/works/finance-assistant')}
                >
                  {dict.read}
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
