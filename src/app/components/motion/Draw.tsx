/*
 * Lines that draw themselves. Both work inside any `.draw-scope` (InView, the visual atoms) or on their own.
 *
 *   <svg viewBox="0 0 200 40"><DrawPath d="M0 20 C 60 0, 140 40, 200 20" className="stroke-royal" delay={200} /></svg>
 *       an SVG path drawn from its start to its end (900ms, ease-draw). Pass stroke colour via className
 *       (Tailwind `stroke-royal`, `stroke-gold`…); fill is none, width 1.5 unless given.
 *
 *   <DrawRule className="bg-gold w-8 h-0.5" />          a rule (hairline or gold) extending from the left
 *   <DrawRule className="bg-line h-px" delay={150} />
 *
 * Standalone, each observes itself; inside a `.draw-scope` pass `scoped` so the parent decides when (one observer).
 * Reduced motion → drawn.
 */
import type { CSSProperties, SVGProps } from 'react';
import { useInView } from './useInView';

type DrawPathProps = Omit<SVGProps<SVGPathElement>, 'ref'> & {
  /** ms after the trigger. */
  delay?: number;
  /** The parent (.draw-scope) triggers it; no observer of its own. */
  scoped?: boolean;
};

export function DrawPath({ delay = 0, scoped = false, className = '', style, strokeWidth = 1.5, ...rest }: DrawPathProps) {
  const [ref, inView] = useInView<SVGPathElement>({ threshold: 0 });
  const vars = delay ? ({ '--draw-delay': `${delay}ms` } as CSSProperties) : undefined;
  return (
    <path
      ref={scoped ? undefined : ref}
      pathLength={1}
      fill="none"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      className={`draw ${!scoped && inView ? 'is-in' : ''} ${className}`}
      style={{ ...vars, ...style }}
      {...rest}
    />
  );
}

export function DrawRule({
  className = '',
  delay = 0,
  scoped = false,
  style,
}: {
  /** Colour and size: e.g. 'bg-gold h-0.5 w-8' or 'bg-line h-px w-full'. */
  className?: string;
  delay?: number;
  scoped?: boolean;
  style?: CSSProperties;
}) {
  const [ref, inView] = useInView<HTMLSpanElement>({ threshold: 0 });
  const vars = delay ? ({ '--draw-delay': `${delay}ms` } as CSSProperties) : undefined;
  return (
    <span
      ref={scoped ? undefined : ref}
      aria-hidden="true"
      className={`draw-x block ${!scoped && inView ? 'is-in' : ''} ${className}`}
      style={{ ...vars, ...style }}
    />
  );
}
