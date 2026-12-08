/*
 * CountUp: a number that counts up once when it reaches the reader, without moving the layout.
 *
 *   <CountUp value="40%" className="stat" />      → counts 0 → 40, keeps the "%"
 *   <CountUp value="25x" />  <CountUp value="36" />  <CountUp value="1.5" />  <CountUp value="+12" />  <CountUp value="1,250" />
 *   <CountUp value={36} suffix=" languages" duration={700} />
 *
 * The final value is laid out (hidden) underneath, so the width is reserved from the first frame; digits are tabular.
 * Screen readers get the final value only. Reduced motion → the final value, no counting. Default duration 800ms.
 * A value that is not a number ("9:00–18:00") is shown as is.
 */
import { useEffect, useRef } from 'react';
import { useInView } from './useInView';
import { usePrefersReducedMotion } from './usePrefersReducedMotion';

type Props = {
  /** "40%", "25x", "36", "1.5" or a number. Prefix and suffix around the first number are kept. */
  value: string | number;
  prefix?: string;
  suffix?: string;
  /** ms. Default 800. */
  duration?: number;
  /** ms after it comes into view. */
  delay?: number;
  /** Count from this number. Default 0. */
  from?: number;
  className?: string;
};

// A first number: 1,250 (thousands), 1.5 (decimals) or 36; what is before and after it is kept as is.
const PATTERN = /^(\D*?)(\d{1,3}(?:,\d{3})+|\d+(?:\.\d+)?)(.*)$/;

export function parseCount(value: string | number) {
  const match = PATTERN.exec(String(value));
  if (!match) return null;
  const [, pre, num, post] = match;
  const grouped = num.includes(',');
  const decimals = num.includes('.') ? num.split('.')[1].length : 0;
  return { pre, post, target: parseFloat(num.replace(/,/g, '')), decimals, grouped };
}

const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

export function CountUp({ value, prefix = '', suffix = '', duration = 800, delay = 0, from = 0, className = '' }: Props) {
  const [ref, inView] = useInView<HTMLSpanElement>({ threshold: 0.5 });
  const reduced = usePrefersReducedMotion();
  const liveRef = useRef<HTMLSpanElement>(null);
  const parsed = parseCount(value);
  const finalText = `${prefix}${value}${suffix}`;

  const format = (n: number) => {
    if (!parsed) return finalText;
    const num = parsed.grouped
      ? Math.round(n).toLocaleString('en-US')
      : n.toFixed(parsed.decimals);
    return `${prefix}${parsed.pre}${num}${parsed.post}${suffix}`;
  };

  useEffect(() => {
    const el = liveRef.current;
    if (!el || !parsed) return;
    if (reduced) {
      el.textContent = finalText;
      return;
    }
    if (!inView) {
      el.textContent = format(from);
      return;
    }
    let raf = 0;
    let start = 0;
    const tick = (now: number) => {
      if (!start) start = now + delay;
      const t = Math.min(1, Math.max(0, (now - start) / duration));
      el.textContent = t >= 1 ? finalText : format(from + (parsed.target - from) * easeOut(t));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView, reduced, finalText, duration, delay, from]);

  return (
    <span ref={ref} className={`count ${className}`}>
      <span className="count__final" aria-hidden="true">
        {finalText}
      </span>
      <span ref={liveRef} aria-hidden="true">
        {parsed && !reduced ? format(from) : finalText}
      </span>
      <span className="sr-only">{finalText}</span>
    </span>
  );
}
