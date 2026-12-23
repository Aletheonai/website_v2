/*
 * <Pinned> — scroll storytelling: a tall wrapper with a sticky stage inside; the stage renders for a scroll progress
 * 0 → 1. Native scrolling (nothing is hijacked); the reader can always scroll past.
 *
 *   <Pinned steps={3} stackedBelow={1024} stacked={<StaticStory />}>   // phones, reduced motion: a stacked layout
 *     {(progress) => <Story progress={progress} />}
 *   </Pinned>
 *
 * How long it is
 * - steps: how many moments the story has. The reader scrolls `perStep` of a window per moment (default 0.6), at most
 *   `maxStep` px (default 540) so a tall window (an iPad in portrait) never turns into thousands of pixels.
 *   3 steps at 1440 × 900: 1,620px of scrolling while pinned (the wrapper is that plus one window).
 * - length: the older way: the wrapper is length × 100svh tall. Used only when `steps` is not given.
 *
 * How it fits
 * - The stage is the window BELOW the header (it has the header's height as top padding) and centres the story in it.
 *   Give the story its natural height: no h-full, no pt-24 for the header.
 * - If the story is taller than the stage, it is scaled down just enough to fit (never cut), keeping the .shell's left
 *   and right edges. Scaling shrinks the text too, so treat it as the safety net: write the story to fit about 550px
 *   (a 1366 × 768 laptop with its browser bars) and check `data-fit` on the .pinned-stage: "1" means not scaled.
 *   Windows under 760px tall also get a smaller .title inside the stage (cinematic.css); add your own
 *   `@media (max-height: 47.5rem)` rules for the rest.
 *
 * When it does not pin
 * - stackedBelow: below this window width (px), and always with prefers-reduced-motion, <Pinned> renders `stacked`
 *   (default: children(1), the composed final frame) in normal flow, with no sticky and no scroll tracking.
 *   0 = pin on every width.
 * - usePinnedMode(stackedBelow) tells you which of the two layouts is in use.
 */
import { useLayoutEffect, useRef, type CSSProperties, type ReactNode, type RefObject } from 'react';
import { useMediaQuery, usePrefersReducedMotion } from './media';
import { useScrollProgress } from './useScrollProgress';

export type PinnedMode = 'pinned' | 'stacked';

export function usePinnedMode(stackedBelow = 768): PinnedMode {
  const narrow = useMediaQuery(`(max-width: ${Math.max(0, stackedBelow - 0.02)}px)`);
  const reduced = usePrefersReducedMotion();
  return reduced || (stackedBelow > 0 && narrow) ? 'stacked' : 'pinned';
}

export type PinnedProps = {
  /** Number of moments in the story; sets the scroll length together with perStep and maxStep. */
  steps?: number;
  /** Scroll distance per moment, in viewport heights. Default 0.6 (keep it between 0.5 and 0.8). */
  perStep?: number;
  /** Cap on the scroll distance per moment, in px. Default 540. */
  maxStep?: number;
  /** Older API: wrapper height in viewport heights (length × 100svh). Ignored when `steps` is given. Default 3. */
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
  steps,
  perStep = 0.6,
  maxStep = 540,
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
  const track = (
    steps
      ? { '--pin-travel': steps * perStep, '--pin-max': `${steps * maxStep}px` }
      : { '--pin-travel': Math.max(0, length - 1) }
  ) as CSSProperties;
  return (
    <PinnedTrack track={track} className={className} stageClassName={stageClassName} id={id} labelledBy={labelledBy}>
      {children}
    </PinnedTrack>
  );
}

function PinnedTrack({
  track,
  className,
  stageClassName,
  id,
  labelledBy,
  children,
}: {
  track: CSSProperties;
  className: string;
  stageClassName: string;
  id?: string;
  labelledBy?: string;
  children: (progress: number) => ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const storyRef = useRef<HTMLDivElement>(null);
  const progress = useScrollProgress(ref);
  useFit(stageRef, storyRef);
  return (
    <div ref={ref} id={id} aria-labelledby={labelledBy} className={`pinned-track ${className}`} style={track}>
      <div ref={stageRef} className={`pinned-stage ${stageClassName}`}>
        <div ref={storyRef} className="pinned-fit">
          {children(progress)}
        </div>
      </div>
    </div>
  );
}

const MIN_FIT = 0.6;

/**
 * Keeps the story inside the stage: writes --fit (1 → MIN_FIT) on the story, the largest scale at which it is no
 * taller than the stage's inner height. The story is laid out wider as it scales down (its text re-wraps), so the
 * scale is searched, not divided. Runs on mount and when the stage or the story changes size, never on scroll.
 */
function useFit(stageRef: RefObject<HTMLDivElement>, storyRef: RefObject<HTMLDivElement>) {
  useLayoutEffect(() => {
    const stage = stageRef.current;
    const story = storyRef.current;
    if (!stage || !story) return;

    const fits = (fit: number, room: number) => {
      story.style.setProperty('--fit', String(fit));
      return story.offsetHeight * fit <= room + 0.5;
    };
    const measure = () => {
      const room = stage.clientHeight - parseFloat(getComputedStyle(stage).paddingTop);
      let best = 1;
      if (!fits(1, room)) {
        let lo = MIN_FIT;
        let hi = 1;
        for (let i = 0; i < 7; i++) {
          const mid = (lo + hi) / 2;
          if (fits(mid, room)) lo = mid;
          else hi = mid;
        }
        best = Math.round(lo * 1000) / 1000;
        fits(best, room);
      }
      stage.dataset.fit = String(best);
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(stage);
    ro.observe(story);
    return () => ro.disconnect();
  }, [stageRef, storyRef]);
}
