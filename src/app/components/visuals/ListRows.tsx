/*
 * ListRows: the day's list being worked through. Rows start "Scheduled"; one at a time a row is called (gold live dot,
 * "Calling") and lands on its result (Handled / a difference / failed), the count and the gold progress line follow.
 * Plays once when it reaches the reader and stays finished; `loop` starts again after a pause (only while on screen
 * and the tab is visible). Reduced motion → the finished list. Fictional names only.
 *
 *   <ListRows />                                        example list, title "Today's list"
 *   <ListRows tone="dark" loop title="Tuesday, 14 May" />
 *   <ListRows rows={[{ name: 'Hotel Ostrelle', sub: 'Nice · 2 nights', result: 'confirmed' },
 *                    { name: 'Valmora Clinic', sub: 'Paris · Thu 08:30', result: 'mismatch', word: 'New time' }]} />
 *
 * Screen readers get the finished list; the moving one is hidden from them. Fixed row heights: nothing jumps.
 */
import { useEffect, useState } from 'react';
import { useActive, useInView } from '../motion/useInView';
import { usePrefersReducedMotion } from '../motion/usePrefersReducedMotion';
import { StatusMark, type MarkStatus } from './StatusMark';
import './visuals.css';

export type ListRow = {
  name: string;
  sub?: string;
  result: Exclude<MarkStatus, 'pending'>;
  /** The result in words. Defaults: Handled / 1 difference / Failed. */
  word?: string;
};

export const EXAMPLE_ROWS: ListRow[] = [
  { name: 'Valmora Clinic', sub: 'Paris · Thu 08:30', result: 'confirmed' },
  { name: 'Hotel Ostrelle', sub: 'Nice · 2 nights', result: 'confirmed' },
  { name: 'Quintar Logistics', sub: 'Vienna · 20 cases', result: 'mismatch', word: '1 difference' },
  { name: 'Brivenza Hospital', sub: 'Milan · admission', result: 'confirmed' },
  { name: 'Lumarra Insurance', sub: 'São Paulo · renewal', result: 'confirmed' },
];

const DEFAULT_WORD: Record<ListRow['result'], string> = {
  confirmed: 'Handled',
  mismatch: '1 difference',
  failed: 'Failed',
};

type Props = {
  rows?: ListRow[];
  title?: string;
  tone?: 'light' | 'dark';
  /** Start again after the list is done (pauses off-screen and in a hidden tab). Default false: play once. */
  loop?: boolean;
  /** ms a row spends "Calling". Default 1100. */
  callMs?: number;
  className?: string;
};

/** Step 0: all scheduled; step 2i+1: row i is calling; from step 2i+2: row i has its result. */
function useListClock(count: number, loop: boolean, callMs: number) {
  const reduced = usePrefersReducedMotion();
  const [seenRef, seen] = useInView<HTMLDivElement>({ threshold: 0.35 });
  const [activeRef, active] = useActive<HTMLDivElement>();
  const done = count * 2;
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (reduced || !seen || !active) return;
    if (step >= done && !loop) return;
    const wait = step >= done ? 3200 : step % 2 === 0 ? 450 : callMs;
    const id = window.setTimeout(() => setStep((s) => (s >= done ? 0 : s + 1)), step === 0 ? 600 : wait);
    return () => window.clearTimeout(id);
  }, [reduced, seen, active, step, done, loop, callMs]);

  // One element carries both observers.
  const ref = (el: HTMLDivElement | null) => {
    (seenRef as { current: HTMLDivElement | null }).current = el;
    (activeRef as { current: HTMLDivElement | null }).current = el;
  };
  return { ref, step: reduced ? done : step };
}

export function ListRows({
  rows = EXAMPLE_ROWS,
  title = "Today's list",
  tone = 'light',
  loop = false,
  callMs = 1100,
  className = '',
}: Props) {
  const { ref, step } = useListClock(rows.length, loop, callMs);
  const finished = Math.min(rows.length, Math.floor(step / 2));
  const dark = tone === 'dark';

  return (
    <div ref={ref} className={`vx-list ${className}`} data-tone={dark ? 'dark' : undefined}>
      <div className="vx-list__head">
        <span className="vx-list__title">{title}</span>
        <span className="vx-list__count" aria-hidden="true">
          {finished} of {rows.length} done
        </span>
      </div>
      <div className="vx-list__bar" aria-hidden="true">
        <span style={{ transform: `scaleX(${finished / rows.length})` }} />
      </div>

      <ul className="vx-list__rows" aria-hidden="true">
        {rows.map((row, i) => {
          const state = step >= i * 2 + 2 ? 'result' : step === i * 2 + 1 ? 'calling' : 'pending';
          const calling = state === 'calling';
          const status: MarkStatus = state === 'result' ? row.result : 'pending';
          return (
            <li key={row.name + i} className={`vx-row ${calling ? 'is-active' : ''}`}>
              <StatusMark status={status} tone={tone} />
              <span className="min-w-0">
                <span className="vx-row__name block">{row.name}</span>
                {row.sub && <span className="vx-row__sub block">{row.sub}</span>}
              </span>
              <span className={`vx-row__state vx-row__state--${calling ? 'calling' : status}`}>
                {calling ? (
                  <span key="calling" className="inline-flex items-center gap-2">
                    <span className="live-dot is-live" />
                    Calling
                  </span>
                ) : state === 'result' ? (
                  <span key="result">{row.word ?? DEFAULT_WORD[row.result]}</span>
                ) : (
                  <span key="pending">Scheduled</span>
                )}
              </span>
            </li>
          );
        })}
      </ul>

      <ul className="sr-only" aria-label={title}>
        {rows.map((row, i) => (
          <li key={row.name + i}>
            {row.name}
            {row.sub ? `, ${row.sub}` : ''}: {row.word ?? DEFAULT_WORD[row.result]}
          </li>
        ))}
      </ul>
    </div>
  );
}
