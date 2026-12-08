/*
 * Media hooks (live, SSR-safe).
 *
 *   const phone = useMediaQuery('(max-width: 767px)');
 *   const fine = useFinePointer();          // (hover: hover) and (pointer: fine): a mouse or a trackpad
 *   const reduced = usePrefersReducedMotion();
 *
 * Cursor effects (spotlight, tilt, hover tooltips that follow the pointer) run only when useFinePointer() is true.
 */
import { useSyncExternalStore } from 'react';
export { usePrefersReducedMotion } from '../motion/usePrefersReducedMotion';

export const FINE_POINTER = '(hover: hover) and (pointer: fine)';
export const REDUCED_MOTION = '(prefers-reduced-motion: reduce)';

/** One-off check outside React (event handlers, effects). */
export function matches(query: string): boolean {
  return typeof window !== 'undefined' && !!window.matchMedia && window.matchMedia(query).matches;
}

export function useMediaQuery(query: string, serverValue = false): boolean {
  return useSyncExternalStore(
    (onChange) => {
      if (typeof window === 'undefined' || !window.matchMedia) return () => {};
      const media = window.matchMedia(query);
      media.addEventListener('change', onChange);
      return () => media.removeEventListener('change', onChange);
    },
    () => matches(query),
    () => serverValue,
  );
}

/** True on a device with a mouse or trackpad (hover + fine pointer). */
export function useFinePointer(): boolean {
  return useMediaQuery(FINE_POINTER);
}
