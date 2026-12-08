/*
 * <Pinned> — scroll storytelling: a tall wrapper with a sticky, full-height stage inside; the stage renders for a
 * scroll progress 0 → 1. Native scrolling (nothing is hijacked); the reader can always scroll past.
 *
 *   <Pinned length={3} stackedBelow={768} stageClassName="on-dark on-night pt-16"
 *     stacked={<StaticStory />}>                       // phones and reduced motion: a static stacked layout
 *     {(progress) => <CallStory progress={progress} />}
 *   </Pinned>
 *
 * - length: scroll distance in viewport heights; the wrapper is length × 100svh tall (3 → two screens of scrolling
 *   while pinned). Keep it ≤ 4.
 * - stackedBelow: below this window width (px) — and always with prefers-reduced-motion — <Pinned> renders `stacked`
 *   (default: children(1), the composed final frame) in a normal flow, with no sticky and no scroll tracking.
 *   0 = pin on every width.
 * - The stage sits under the fixed 64px header: give it top padding (pt-16) or centre its content.
 * - usePinnedMode(stackedBelow) tells you which of the two layouts is in use.
 */
import { useRef, type CSSProperties, type ReactNode } from 'react';
import { useMediaQuery, usePrefersReducedMotion } from './media';
import { useScrollProgress } from './useScrollProgress';

export type PinnedMode = 'pinned' | 'stacked';

export function usePinnedMode(stackedBelow = 768): PinnedMode {
  const narrow = useMediaQuery(`(max-width: ${Math.max(0, stackedBelow - 0.02)}px)`);
  const reduced = usePrefersReducedMotion();
  return reduced || (stackedBelow > 0 && narrow) ? 'stacked' : 'pinned';
}

type PinnedProps = {
  /** Scroll length in viewport heights (wrapper height = length × 100svh). Default 3. */
  length?: number;
  /** Width (px) below which the stacked layout is used. Default 768. 0 = always pinned (unless reduced motion). */
  stackedBelow?: number;
  /** The stage for a scroll progress 0..1. */
  children: (progress: number) => ReactNode;
  /** The static layout for phones and reduced motion. Default: children(1). */
  stacked?: ReactNode;
  /** Classes on the outer wrapper (both modes). */
  className?: string;
  /** Classes on the sticky stage (pinned mode). */
  stageClassName?: string;
  id?: string;
  'aria-labelledby'?: string;
};

export function Pinned({
  length = 3,
  stackedBelow = 768,
  children,
  stacked,
  className = '',
  stageClassName = '',
  id,
  'aria-labelledby': labelledBy,
}: PinnedProps) {
  const mode = usePinnedMode(stackedBelow);

  if (mode === 'stacked') {
    return (
      <div id={id} aria-labelledby={labelledBy} className={className}>
        {stacked ?? children(1)}
      </div>
    );
  }
  return (
    <PinnedTrack length={length} className={className} stageClassName={stageClassName} id={id} labelledBy={labelledBy}>
      {children}
    </PinnedTrack>
  );
}

function PinnedTrack({
  length,
  className,
  stageClassName,
  id,
  labelledBy,
  children,
}: {
  length: number;
  className: string;
  stageClassName: string;
  id?: string;
  labelledBy?: string;
  children: (progress: number) => ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const progress = useScrollProgress(ref);
  return (
    <div
      ref={ref}
      id={id}
      aria-labelledby={labelledBy}
      className={`pinned-track ${className}`}
      style={{ '--pin-length': Math.max(1, length) } as CSSProperties}
    >
      <div className={`pinned-stage ${stageClassName}`}>{children(progress)}</div>
    </div>
  );
}
