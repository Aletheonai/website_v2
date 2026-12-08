/*
 * CountTile: one figure as the platform's dashboard shows it: a label, a big number, a short line under it. Put a few
 * in a `.vx-counts` row: they are separated by vertical hairlines (stacked with hairlines on a phone), no cards.
 * The number counts up once (CountUp). Example figures must sit under an "Example" label (.vx-example).
 *
 *   <div className="vx-counts">
 *     <CountTile label="Bookings called" value="124" sub="at 10 hotels" />
 *     <CountTile label="Bookings confirmed" value="95" sub="of 124 called" />
 *     <CountTile label="Needs your decision" value="4" sub="in To check" tone="attn" />
 *   </div>
 *
 * tone: 'default' (ink number) | 'attn' (attn-ink: a person needs to look) | 'ok' (ok-ink). theme: 'light' | 'dark'.
 */
import { CountUp } from '../motion/CountUp';
import './visuals.css';

type Props = {
  label: string;
  value: string | number;
  sub?: string;
  tone?: 'default' | 'attn' | 'ok';
  theme?: 'light' | 'dark';
  /** ms before the count starts (e.g. 120 × index in a row). */
  delay?: number;
  className?: string;
};

export function CountTile({ label, value, sub, tone = 'default', theme = 'light', delay = 0, className = '' }: Props) {
  return (
    <div className={`vx-count vx-count--${tone} ${className}`} data-tone={theme === 'dark' ? 'dark' : undefined}>
      <p className="vx-count__label">{label}</p>
      <p className="vx-count__value">
        <CountUp value={value} delay={delay} />
      </p>
      {sub && <p className="vx-count__sub">{sub}</p>}
    </div>
  );
}
