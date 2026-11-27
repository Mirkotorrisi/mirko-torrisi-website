import type { Dictionary } from '@/i18n/dictionaries';

// word-highlight: one statement in its own section; it turns to ink word by word as the page
// scrolls, the strong word to the accent. Without script every word is ink.
export default function Approach({ dict }: { dict: Dictionary['approach'] }) {
  return (
    <section
      className="section statement"
      id="approach"
      data-moment="word-highlight"
      aria-label={dict.label}
    >
      <div className="wrap">
        <p className="t-label">{dict.label}</p>
        <p className="mo-wh__text">
          {dict.before} <strong>{dict.strong}</strong> {dict.after}
        </p>
      </div>
    </section>
  );
}
