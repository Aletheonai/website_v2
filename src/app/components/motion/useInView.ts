/*
 * Seeing hooks. They only say *when*; what moves is CSS (src/styles/index.css: .reveal, .stagger, .draw, .draw-x).
 *
 *   const [ref, inView] = useInView<HTMLDivElement>();              // once (default): true from first sight on
 *   <div ref={ref} className={`reveal ${inView ? 'is-in' : ''}`} />
 *
 *   const [ref, onScreen] = useInView<HTMLDivElement>({ once: false }); // follows the element in and out
 *   const active = useActive(ref);                                   // on screen AND the tab is visible: run a loop
 *
 * Options: once (default true), threshold (default 0.2: a fifth of it visible), rootMargin (default '0px 0px -8% 0px':
 * starts a little before the very bottom edge). With reduced motion, no IntersectionObserver, or on the server render,
 * `once` hooks report true at once, so nothing waits to appear.
 */
import { useEffect, useRef, useState, useSyncExternalStore, type RefObject } from 'react';
import { usePrefersReducedMotion } from './usePrefersReducedMotion';

export type InViewOptions = {
  /** Stay true after the first sight (default), or follow the element in and out. */
  once?: boolean;
  /** Share of the element that must be visible (0–1). Default 0.2. */
  threshold?: number;
  /** IntersectionObserver rootMargin. Default '0px 0px -8% 0px'. */
  rootMargin?: string;
  /** Start in view (skip the entrance), e.g. for content above the fold you never want hidden. */
  initial?: boolean;
};

const canObserve = () => typeof window !== 'undefined' && 'IntersectionObserver' in window;

export function useInView<T extends Element = HTMLElement>({
  once = true,
  threshold = 0.2,
  rootMargin = '0px 0px -8% 0px',
  initial = false,
}: InViewOptions = {}): [RefObject<T>, boolean] {
  const ref = useRef<T>(null);
  const reduced = usePrefersReducedMotion();
  const [seen, setSeen] = useState(initial);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!canObserve()) {
      setSeen(true);
      return;
    }
    if (once && seen) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setSeen(true);
          if (once) io.disconnect();
        } else if (!once) {
          setSeen(false);
        }
      },
      { threshold, rootMargin },
    );
    io.observe(el);
    return () => io.disconnect();
    // `seen` only matters for once-hooks that are already done.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [once, threshold, rootMargin, once && seen]);

  // Reduced motion: an entrance has nothing to wait for. (A follow-hook still reports the truth, for pausing loops.)
  return [ref, (once && reduced) || seen];
}

// ---- The tab's visibility -------------------------------------------------------------------------------------------

function subscribeVisibility(onChange: () => void) {
  if (typeof document === 'undefined') return () => {};
  document.addEventListener('visibilitychange', onChange);
  return () => document.removeEventListener('visibilitychange', onChange);
}

/** True while the browser tab is visible. */
export function usePageVisible(): boolean {
  return useSyncExternalStore(
    subscribeVisibility,
    () => typeof document === 'undefined' || document.visibilityState !== 'hidden',
    () => true,
  );
}

/**
 * useActive(options): a ref and whether a looping visual should run now — on screen and the tab visible.
 *
 *   const [ref, active] = useActive<HTMLDivElement>();
 *   useEffect(() => { if (!active) return; const id = setInterval(step, 1000); return () => clearInterval(id); }, [active]);
 */
export function useActive<T extends Element = HTMLElement>(
  options: Omit<InViewOptions, 'once'> = {},
): [RefObject<T>, boolean] {
  const [ref, onScreen] = useInView<T>({ threshold: 0.1, rootMargin: '0px', ...options, once: false });
  const visible = usePageVisible();
  return [ref, onScreen && visible];
}
