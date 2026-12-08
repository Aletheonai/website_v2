/*
 * Scroll progress of a container, 0 → 1, from native scrolling (passive listeners, one rAF per frame, no wheel
 * hijacking; works with touch and keyboard scrolling).
 *
 *   const ref = useRef<HTMLDivElement>(null);
 *   const progress = useScrollProgress(ref);              // re-renders as it changes (Δ ≥ 0.001)
 *   useScrollProgressEffect(ref, (p) => { ... });         // no re-render: drive a canvas or a style directly
 *
 * mode 'pin' (default): for a tall wrapper with a sticky stage inside. 0 when the wrapper's top reaches the top of
 *   the window, 1 when its bottom reaches the bottom (the stage is pinned the whole time in between).
 * mode 'through': for an element passing through the window. 0 when its top enters at the bottom, 1 when its bottom
 *   leaves at the top.
 * With reduced motion the value is `reducedValue` (default 1: the composed final state); pass `reducedValue: 'live'`
 *   to keep tracking anyway (e.g. to highlight a step, never to move things).
 * Listening starts only near the viewport (IntersectionObserver); off-screen the value settles at 0 or 1.
 */
import { useEffect, useRef, useState, type RefObject } from 'react';
import { REDUCED_MOTION } from './media';

export type ScrollProgressOptions = {
  mode?: 'pin' | 'through';
  reducedValue?: number | 'live';
};

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);

function measure(el: Element, mode: 'pin' | 'through'): number {
  const rect = el.getBoundingClientRect();
  const vh = window.innerHeight || document.documentElement.clientHeight;
  if (mode === 'through') return clamp01((vh - rect.top) / (rect.height + vh));
  const travel = rect.height - vh;
  if (travel <= 0) return rect.top <= 0 ? 1 : 0;
  return clamp01(-rect.top / travel);
}

export function useScrollProgressEffect(
  ref: RefObject<Element>,
  onProgress: (progress: number) => void,
  { mode = 'pin', reducedValue = 1 }: ScrollProgressOptions = {},
) {
  const cbRef = useRef(onProgress);
  cbRef.current = onProgress;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reducedQuery = window.matchMedia?.(REDUCED_MOTION);
    let raf = 0;
    let near = false;

    const emit = () => {
      raf = 0;
      if (reducedValue !== 'live' && reducedQuery?.matches) cbRef.current(reducedValue);
      else cbRef.current(measure(el, mode));
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(emit);
    };
    const onScroll = () => near && schedule();

    const io = new IntersectionObserver(
      ([entry]) => {
        near = entry.isIntersecting;
        schedule(); // one last measure when it leaves, so the value settles at 0 or 1
      },
      { rootMargin: '25% 0px 25% 0px' },
    );
    io.observe(el);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });
    reducedQuery?.addEventListener('change', schedule);
    emit();

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', schedule);
      reducedQuery?.removeEventListener('change', schedule);
    };
  }, [ref, mode, reducedValue]);
}

export function useScrollProgress(ref: RefObject<Element>, options: ScrollProgressOptions = {}): number {
  const [progress, setProgress] = useState(0);
  useScrollProgressEffect(
    ref,
    (p) => setProgress((prev) => (Math.abs(p - prev) >= 0.001 || ((p === 0 || p === 1) && p !== prev) ? p : prev)),
    options,
  );
  return progress;
}
