import { Locale, localePath, locales } from '@/i18n/config';
import type { Dictionary } from '@/i18n/dictionaries';
import { SITE } from '@/lib/site';

type Props = { lang: Locale; dict: Dictionary['nav'] };

// nav-split: the words in the left third, the name in the middle, the actions on the right.
export default function SiteNav({ lang, dict }: Props) {
  const other = locales.find((l) => l !== lang)!;

  const links = [
    { href: '#services', label: dict.services },
    { href: '#works', label: dict.works },
    { href: '#about', label: dict.about },
    { href: '#contact-form', label: dict.contact },
  ];

  return (
    <header className="nav nav--split">
      <div className="wrap nav__bar">
        <a className="skip-link" href="#top">
          {dict.skip}
        </a>
        <a className="nav__logo" href="#top">
          <span className="mark" data-mark="arc" aria-hidden="true" />
          {SITE.name}
        </a>
        <nav className="nav__links" aria-label={dict.main}>
          {links.map((link) => (
            <div className="nav__item" key={link.href}>
              <a className="nav__link" href={link.href}>
                {link.label}
              </a>
            </div>
          ))}
        </nav>
        <div className="nav__actions">
          <a className="nav__link" href={localePath(other)} hrefLang={other} lang={other}>
            {dict.switchTo}
          </a>
          <a className="btn btn--primary" href="#contact-form">
            {dict.cta}
          </a>
        </div>
        <button
          className="nav__toggle"
          type="button"
          aria-expanded="false"
          aria-label={dict.menu}
        >
          <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
            <path
              d="M2 5h14M2 13h14"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
          </svg>
        </button>
      </div>
    </header>
  );
}
