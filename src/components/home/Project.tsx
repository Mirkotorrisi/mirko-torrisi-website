/* eslint-disable @next/next/no-img-element */
import type { Contact } from '@/types/contentful';
import { roomColor } from '@/content/rooms';
import type { Dictionary } from '@/i18n/dictionaries';
import type { Locale } from '@/i18n/config';
import { FORM_ENDPOINT } from '@/lib/site';

type Props = {
  lang: Locale;
  dict: Dictionary['project'];
  contacts: Contact[];
};

// The real marks of the two profiles (icons.mjs, public/assets/icons).
const ICONS: Record<
  string,
  { id: string; w: number; h: number; cls?: string }
> = {
  linkedin: { id: 'linkedin', w: 40, h: 40 },
  github: { id: 'github', w: 40, h: 39, cls: 'ic-ink' },
};

// The enquiry form (the system's form recipe, run by system.js: errors under their fields, the
// sent line only once the endpoint answers), beside the three steps and the direct links.
export default function Project({ lang, dict, contacts }: Props) {
  const f = dict.form;

  return (
    <section
      className="section ground-base g2m"
      data-room="contact"
      data-color={roomColor('contact')}
      id="contact-form"
      aria-labelledby="contact-form-h"
    >
      <div className="wrap grid--top grid">
        <div className="span-5 stack-6">
          <div className="section-head">
            <h2 id="contact-form-h">{dict.heading}</h2>
            <p>{dict.intro}</p>
          </div>
          <div className="stack-4">
            <p className="t-label">{dict.stepsLabel}</p>
            <ol className="rows rows--steps">
              {dict.steps.map((step, i) => (
                <li key={step.title}>
                  <span className="rows__name">{step.title}</span>
                  <p>{step.body}</p>
                  <span className="rows__value">{i + 1}</span>
                </li>
              ))}
            </ol>
          </div>
          {contacts.length > 0 && (
            <div className="stack-2">
              <p className="t-label">{dict.directLabel}</p>
              <p className="link-row direct">
                {contacts.map((contact) => {
                  const icon = ICONS[contact.fields.name.toLowerCase()];
                  return (
                    <a
                      key={contact.sys.id}
                      className="link"
                      href={contact.fields.linkTo}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {icon && (
                        <img
                          className={`ic${icon.cls ? ` ${icon.cls}` : ''}`}
                          src={`/assets/icons/${icon.id}.svg`}
                          alt=""
                          width={icon.w}
                          height={icon.h}
                        />
                      )}
                      {contact.fields.name}
                    </a>
                  );
                })}
              </p>
            </div>
          )}
        </div>

        <div className="span-6 enquiry start-7">
          <form
            className="form"
            action={FORM_ENDPOINT}
            method="post"
            data-endpoint={FORM_ENDPOINT}
            data-sending={f.sending}
            data-sent={f.sent}
            data-failed={f.failed}
            data-fix={f.fix}
            noValidate
          >
            <input type="hidden" name="lang" value={lang} />
            {/* Honeypot: off screen for people, often filled in by bots. */}
            <div className="hp" aria-hidden="true">
              <label htmlFor="f-website">{f.honeypot}</label>
              <input
                id="f-website"
                name="website"
                type="text"
                tabIndex={-1}
                autoComplete="off"
              />
            </div>
            <div className="field">
              <label htmlFor="f-name">{f.name}</label>
              <input
                id="f-name"
                name="name"
                type="text"
                autoComplete="name"
                required
                aria-describedby="f-name-err"
              />
              <p className="field__error" id="f-name-err" hidden>
                {f.nameError}
              </p>
            </div>
            <div className="field">
              <label htmlFor="f-email">{f.email}</label>
              <input
                id="f-email"
                name="email"
                type="email"
                autoComplete="email"
                inputMode="email"
                required
                aria-describedby="f-email-err"
              />
              <p className="field__error" id="f-email-err" hidden>
                {f.emailError}
              </p>
            </div>
            <div className="field field--full">
              <label htmlFor="f-message">{f.message}</label>
              <textarea
                id="f-message"
                name="message"
                rows={7}
                required
                aria-describedby="f-message-err"
              />
              <p className="field__error" id="f-message-err" hidden>
                {f.messageError}
              </p>
            </div>
            <div className="btn-row">
              <button className="btn btn--primary" type="submit">
                {f.submit}
              </button>
            </div>
            <p className="form__status" role="status" data-form-status="" />
            <p className="t-small muted">{f.reply}</p>
          </form>
        </div>
      </div>
    </section>
  );
}
