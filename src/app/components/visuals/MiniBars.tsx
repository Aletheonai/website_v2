/*
 * MiniBars: the platform's "calls per day, by how they ended": thin bars stacked confirmed (blue), difference caught
 * (amber), cancelled or not found (red), and optionally pending (grey). Only the series present get a key.
 * The bars grow from the baseline one after another when the chart reaches the reader (once). Example data by default;
 * keep the "Example" label wherever a reader could take the figures as real.
 *
 *   <MiniBars />                                              a week of example calls, legend under it
 *   <MiniBars tone="dark" height="6rem" legend={false} />
 *   <MiniBars days={[{ day: 'Mon', confirmed: 38, mismatch: 4, failed: 1 }, …]} />
 *
 * Screen readers get one sentence (aria-label) instead of the bars. Reduced motion → the bars at their height.
 */
import type { CSSProperties } from 'react';
import { useInView } from '../motion/useInView';
import './visuals.css';

export type DayBar = { day: string; confirmed: number; mismatch?: number; failed?: number; pending?: number };
type Series = 'confirmed' | 'mismatch' | 'failed' | 'pending';
const SERIES: Series[] = ['confirmed', 'mismatch', 'failed', 'pending'];

export const EXAMPLE_WEEK: DayBar[] = [
  { day: 'Mon', confirmed: 42, mismatch: 5, failed: 1 },
  { day: 'Tue', confirmed: 51, mismatch: 4 },
  { day: 'Wed', confirmed: 38, mismatch: 7, failed: 2 },
  { day: 'Thu', confirmed: 56, mismatch: 3 },
  { day: 'Fri', confirmed: 47, mismatch: 6, failed: 1 },
  { day: 'Sat', confirmed: 24, mismatch: 2 },
  { day: 'Sun', confirmed: 18, mismatch: 1 },
];

type Props = {
  days?: DayBar[];
  tone?: 'light' | 'dark';
  /** Height of the plot (CSS length). Default 8rem. */
  height?: string;
  /** The key under the chart (mark + word). Default true. */
  legend?: boolean;
  /** Words for the series. */
  words?: Partial<Record<Series, string>>;
  className?: string;
};

const DEFAULT_WORDS: Record<Series, string> = {
  confirmed: 'Confirmed',
  mismatch: 'Difference caught',
  failed: 'Cancelled or not found',
  pending: 'Pending',
};

const sumOf = (d: DayBar) => SERIES.reduce((n, k) => n + (d[k] ?? 0), 0);

export function MiniBars({
  days = EXAMPLE_WEEK,
  tone = 'light',
  height,
  legend = true,
  words: wordsIn,
  className = '',
}: Props) {
  const [ref, inView] = useInView<HTMLDivElement>({ threshold: 0.4 });
  const words = { ...DEFAULT_WORDS, ...wordsIn };
  const max = Math.max(...days.map(sumOf), 1);
  const total = (k: Series) => days.reduce((n, d) => n + (d[k] ?? 0), 0);
  const present = SERIES.filter((k) => total(k) > 0);
  const summary = `Calls by day, ${days[0]?.day} to ${days[days.length - 1]?.day}: ${present
    .map((k) => `${total(k)} ${words[k].toLowerCase()}`)
    .join(', ')}.`;

  return (
    <div
      ref={ref}
      className={`vx-bars ${inView ? 'is-in' : ''} ${className}`}
      data-tone={tone === 'dark' ? 'dark' : undefined}
      style={height ? ({ '--vx-bars-height': height } as CSSProperties) : undefined}
    >
      <div className="vx-bars__plot" role="img" aria-label={summary}>
        {days.map((d, i) => {
          const sum = sumOf(d);
          return (
            <div
              key={d.day}
              className="vx-bars__col"
              style={{ '--i': i, height: `${(sum / max) * 100}%` } as CSSProperties}
            >
              {SERIES.map((k) =>
                d[k] ? (
                  <span key={k} className={`vx-bars__seg vx-bars__seg--${k}`} style={{ flexGrow: d[k], flexBasis: 0 }} />
                ) : null,
              )}
            </div>
          );
        })}
      </div>
      <div className="vx-bars__days" aria-hidden="true">
        {days.map((d) => (
          <span key={d.day}>{d.day}</span>
        ))}
      </div>
      {legend && (
        <p className="vx-bars__keys" aria-hidden="true">
          {present.map((k) => (
            <span key={k} className={`vx-key vx-key--${k}`}>
              {words[k]}
            </span>
          ))}
        </p>
      )}
    </div>
  );
}
