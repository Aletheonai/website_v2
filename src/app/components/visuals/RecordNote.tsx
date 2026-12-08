/*
 * RecordNote: the note Eon writes back to the record in the client's system after a call. A pane header (the record,
 * and its state: "Writing back…" then a blue tick and "Written back"), who wrote it and when, then the note itself.
 * The state turns once, 700ms after the card reaches the reader. Reduced motion → written back. Fictional data only.
 *
 *   <RecordNote />                                                    example: booking AT-48213, one difference
 *   <RecordNote record="Booking CT-2290 · Hotel Altamar" meta="Eon · 3 June, 11:05"
 *               lines={['All details confirmed.', 'Confirmation number: A7731.']} />
 */
import { useEffect, useState } from 'react';
import { useInView } from '../motion/useInView';
import { usePrefersReducedMotion } from '../motion/usePrefersReducedMotion';
import { StatusMark } from './StatusMark';
import './visuals.css';

type Props = {
  record?: string;
  meta?: string;
  lines?: string[];
  /** Words of the two states. */
  writing?: string;
  written?: string;
  tone?: 'light' | 'dark';
  className?: string;
};

export function RecordNote({
  record = 'Booking AT-48213 · Hotel Marlowe',
  meta = 'Eon · 12 May, 10:42',
  lines = ['Confirmed with the front desk: guest, dates, room, payment.', 'Breakfast: the hotel has room only.'],
  writing = 'Writing back…',
  written = 'Written back',
  tone = 'light',
  className = '',
}: Props) {
  const reduced = usePrefersReducedMotion();
  const [ref, inView] = useInView<HTMLDivElement>({ threshold: 0.5 });
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (reduced || !inView || done) return;
    const id = window.setTimeout(() => setDone(true), 700);
    return () => window.clearTimeout(id);
  }, [reduced, inView, done]);

  const isDone = reduced || done;
  return (
    <div ref={ref} className={`vx-note ${className}`} data-tone={tone === 'dark' ? 'dark' : undefined}>
      <div className="vx-note__head">
        <span className="vx-note__record">{record}</span>
        <span className="vx-note__state" aria-hidden="true">
          {isDone ? (
            <StatusMark key="done" status="confirmed" label={written} tone={tone} />
          ) : (
            <StatusMark key="writing" status="pending" label={writing} tone={tone} />
          )}
        </span>
        <span className="sr-only">, {written}</span>
      </div>
      <div className="vx-note__body">
        <p className="vx-note__meta">{meta}</p>
        {lines.map((line) => (
          <p key={line} className="vx-note__line">
            {line}
          </p>
        ))}
      </div>
    </div>
  );
}
