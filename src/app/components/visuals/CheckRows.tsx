/*
 * CheckRows: the details checked on a call, as the call screen lists them (mark, name, the booking's value; under the
 * value the difference, in amber ink). When the list reaches the reader the rows are ticked one after another
 * (once, 320ms apart); the count follows. Reduced motion → ticked.
 *
 *   <CheckRows />                                                          example: a hotel booking, one difference
 *   <CheckRows title="Checked against the appointment" rows={[
 *     { label: 'Patient', value: 'Claire Moreau', status: 'confirmed' },
 *     { label: 'Date', value: '3 June, 9:30', status: 'mismatch', note: 'Patient asks for 10:00' },
 *   ]} />
 *
 * Statuses: confirmed (blue tick), mismatch (amber "!", with `note`), pending (empty ring, stays unticked).
 */
import { useEffect, useState } from 'react';
import { useInView } from '../motion/useInView';
import { usePrefersReducedMotion } from '../motion/usePrefersReducedMotion';
import { StatusMark, type MarkStatus } from './StatusMark';
import './visuals.css';

export type CheckRow = { label: string; value: string; status: MarkStatus; note?: string };

export const EXAMPLE_CHECKS: CheckRow[] = [
  { label: 'Guest', value: 'Karim Haddad', status: 'confirmed' },
  { label: 'Dates', value: '14–16 May', status: 'confirmed' },
  { label: 'Room', value: 'Double', status: 'confirmed' },
  { label: 'Breakfast', value: 'Included', status: 'mismatch', note: 'Hotel has room only' },
  { label: 'Payment', value: 'Prepaid', status: 'confirmed' },
];

const WORDS: Record<MarkStatus, string> = {
  confirmed: 'confirmed',
  mismatch: 'does not match',
  pending: 'not checked',
  failed: 'failed',
};

type Props = {
  rows?: CheckRow[];
  /** Over the rows, with the count at the right. Omit for the rows alone. */
  title?: string;
  tone?: 'light' | 'dark';
  /** ms between two rows. Default 320. */
  step?: number;
  className?: string;
};

export function CheckRows({ rows = EXAMPLE_CHECKS, title, tone = 'light', step = 320, className = '' }: Props) {
  const reduced = usePrefersReducedMotion();
  const [ref, inView] = useInView<HTMLDivElement>({ threshold: 0.4 });
  const [ticked, setTicked] = useState(0);

  useEffect(() => {
    if (reduced || !inView || ticked >= rows.length) return;
    const id = window.setTimeout(() => setTicked((n) => n + 1), ticked === 0 ? 250 : step);
    return () => window.clearTimeout(id);
  }, [reduced, inView, ticked, rows.length, step]);

  const shown = reduced ? rows.length : ticked;
  const confirmed = rows.slice(0, shown).filter((r) => r.status === 'confirmed').length;

  return (
    <div ref={ref} className={`vx-checks ${className}`} data-tone={tone === 'dark' ? 'dark' : undefined}>
      {title && (
        <p className="vx-checks__title">
          <span>{title}</span>
          <span className="vx-checks__count" aria-hidden="true">
            {confirmed} of {rows.length} confirmed
          </span>
        </p>
      )}
      <ul className="vx-checks__rows" aria-label={title}>
        {rows.map((row, i) => {
          const status: MarkStatus = i < shown ? row.status : 'pending';
          return (
            <li key={row.label} className="vx-check">
              <StatusMark status={status} tone={tone} />
              <span className="vx-check__label">{row.label}</span>
              <span className="vx-check__value">{row.value}</span>
              {row.note && (
                <span className="vx-check__note" data-open={status === 'mismatch' ? 'true' : 'false'}>
                  <span>{row.note}</span>
                </span>
              )}
              <span className="sr-only">, {WORDS[row.status]}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
