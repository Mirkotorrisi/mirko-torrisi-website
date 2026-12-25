import type { Contact, Work } from '@/types/contentful';
import type { Dictionary } from '@/i18n/dictionaries';
import { Locale, localePath, locales } from '@/i18n/config';
import { SITE } from '@/lib/site';
import { workSlug } from '@/lib/work-slug';

type Props = {
  lang: Locale;
  dict: Dictionary;
  works: Work[];
  contacts: Contact[];
};

// footer.closing, footer-dark: row 1 the close (the head row: the h2, one line, the main action),
// row 2 the name set large, the columns as the nav, the legal row.
export default function Closing({ lang, dict, works, contacts }: Props) {
  const other = locales.find((l) => l !== lang)!;
  const { closing, nav } = dict;

  return (
    <footer
      className="footer closing ground-base g2m"
      data-room="venus"
      data-color="#ffcf33"
      id="contact"
      aria-labelledby="close-h"
    >
      <div className="wrap">
        <div className="closing__cta">
          <div className="section-head--split">
            <div>
              <h2 id="close-h">{closing.heading}</h2>
              <p className="t-lead">{closing.line}</p>
            </div>
            <a className="btn btn--primary" href="#contact-form">
              {nav.cta}
            </a>
          </div>
          <p className="close__word" aria-hidden="true">
            {SITE.name}
          </p>
        </div>
        <div className="closing__links">
          <div className="grid">
            <div className="span-4 stack-4">
              <a className="footer__mark" href="#top">
                <span className="mark" data-mark="arc" aria-hidden="true" />
                {SITE.name}
              </a>
              <p className="footer__lede">{closing.lede}</p>
            </div>
            <div className="span-2 footer__col">
              <h3>{nav.services}</h3>
              <ul>
                <li>
                  <a href="#tools">{dict.tools.heading}</a>
                </li>
              </ul>
            </div>
            <div className="span-2 footer__col">
              <h3>{nav.works}</h3>
              <ul>
                {works.map((work) => (
                  <li key={work.sys.id}>
                    <a href={localePath(lang, `/works/${workSlug(work)}`)}>
                      {work.fields.title}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
            <div className="span-2 footer__col">
              <h3>{nav.about}</h3>
              <ul>
                <li>
                  <a href="#about">{nav.about}</a>
                </li>
                <li>
                  <a href={localePath(other)} hrefLang={other} lang={other}>
                    {nav.switchTo}
                  </a>
                </li>
              </ul>
            </div>
            <div className="span-2 footer__col">
              <h3>{nav.contact}</h3>
              <ul>
                <li>
                  <a href="#contact-form">{closing.write}</a>
                </li>
                {contacts.map((contact) => (
                  <li key={contact.sys.id}>
                    <a
                      href={contact.fields.linkTo}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {contact.fields.name}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <div className="footer__legal">
            <span>
              &copy; {new Date().getFullYear()} {SITE.name}.{' '}
              {closing.trademarks}
            </span>
            <details className="credits">
              <summary>{closing.creditsSummary}</summary>
              <p>{closing.creditsDetail}</p>
            </details>
          </div>
        </div>
      </div>
    </footer>
  );
}
