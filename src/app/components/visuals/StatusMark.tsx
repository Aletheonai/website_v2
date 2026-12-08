/*
 * StatusMark: the product's round status mark. Blue with a white tick (confirmed), amber with a dark "!" (a person
 * needs to look), an empty ring (pending: scheduled, calling, no answer), red with a white cross (failed). The tick
 * and the cross draw themselves when the mark arrives at that state (a re-render with a new `status`).
 *
 *   <StatusMark status="confirmed" />                       the mark alone (decorative: pair it with a word)
 *   <StatusMark status="mismatch" label="1 difference" />   mark + word, coloured text (ok-ink / attn-ink…)
 *   <StatusMark status="pending" size="lg" tone="dark" />   on an ink surface (surface tokens: blue becomes ok-bright,
 *                                                           and it all turns light with the light theme)
 *
 * Sizes: sm 14px, md 16px (default), lg 20px, xl 28px. Status is never colour alone: give a `label`, or put a word
 * next to it yourself.
 */
import './visuals.css';

export type MarkStatus = 'confirmed' | 'mismatch' | 'pending' | 'failed';

type Props = {
  status: MarkStatus;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  tone?: 'light' | 'dark';
  /** A word shown after the mark (and read by screen readers). */
  label?: string;
  className?: string;
};

export function StatusMark({ status, size = 'md', tone = 'light', label, className = '' }: Props) {
  const mark = (
    <span
      className={`vx-mark vx-mark--${status} vx-mark--${size} ${label ? '' : className}`}
      data-tone={tone === 'dark' ? 'dark' : undefined}
      aria-hidden="true"
    >
      {/* key: a new status mounts a new glyph, so its stroke draws again. */}
      {status === 'confirmed' && (
        <svg key="tick" viewBox="0 0 10 10">
          <path className="vx-mark__stroke" pathLength={1} strokeWidth={1.9} d="M2.3 5.3 L4.2 7.1 L7.8 3.1" />
        </svg>
      )}
      {status === 'failed' && (
        <svg key="cross" viewBox="0 0 10 10">
          <path className="vx-mark__stroke" pathLength={1} strokeWidth={1.8} d="M3 3 L7 7 M7 3 L3 7" />
        </svg>
      )}
      {status === 'mismatch' && (
        <span key="bang" className="vx-mark__bang">
          !
        </span>
      )}
    </span>
  );
  if (!label) return mark;
  return (
    <span className={`vx-status vx-status--${status} ${className}`} data-tone={tone === 'dark' ? 'dark' : undefined}>
      {mark}
      <span>{label}</span>
    </span>
  );
}
