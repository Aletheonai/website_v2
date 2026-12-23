import type { ReactNode } from 'react';

type ChapterHeadProps = {
  /** The chapter number, as shown: "01". Leave out for a label without a number. */
  num?: string;
  /** The chapter's name ("Approach"). Sentence case: the mono label sets it in capitals. */
  label: string;
  /** A short mono note on the right ("Three stages"). */
  note?: ReactNode;
  /** The h2. Leave out to place your own heading under the label row. */
  title?: ReactNode;
  /** Id of the h2, for the section's aria-labelledby. */
  titleId?: string;
  /** Draw the hairline above the label row. Default true. */
  rule?: boolean;
  /** Extra classes on the h2 (a max width: "max-w-[14ch]"). */
  titleClassName?: string;
  className?: string;
};

/**
 * The section opener used on every page: an optional hairline, "01   Approach" in mono with the number in the accent,
 * an optional note on the right, then the h2.
 *
 *   <ChapterHead num="01" label="Approach" note="Three stages" title="Three stages, one team" titleId="approach-title" />
 *
 * It uses surface tokens only, so it is right on the page in both themes and on the obsidian bands. Styles: .chapter,
 * .chapter-row and .title in src/styles/cinematic.css.
 */
export function ChapterHead({
  num,
  label,
  note,
  title,
  titleId,
  rule = true,
  titleClassName = '',
  className = '',
}: ChapterHeadProps) {
  return (
    <div className={className}>
      <div className={`chapter-row ${rule ? 'chapter-row--rule' : ''}`}>
        <p className="chapter">
          {num && <span className="chapter-num">{num}</span>}
          <span>{label}</span>
        </p>
        {note && <p className="label label-faint">{note}</p>}
      </div>
      {title && (
        <h2 id={titleId} className={`title chapter-title ${titleClassName}`}>
          {title}
        </h2>
      )}
    </div>
  );
}
