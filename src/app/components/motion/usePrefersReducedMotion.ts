/*
 * usePrefersReducedMotion(): true when the visitor asked for less motion (prefers-reduced-motion: reduce).
 * Live: it follows a change of the setting. SSR-safe (false on the server, no window access during render).
 *
 *   const reduced = usePrefersReducedMotion();
 *   if (reduced) show the final state; else animate.
 */
import { useSyncExternalStore } from 'react';

const QUERY = '(prefers-reduced-motion: reduce)';

function subscribe(onChange: () => void) {
  if (typeof window === 'undefined' || !window.matchMedia) return () => {};
  const media = window.matchMedia(QUERY);
  media.addEventListener('change', onChange);
  return () => media.removeEventListener('change', onChange);
}

const getSnapshot = () => typeof window !== 'undefined' && !!window.matchMedia && window.matchMedia(QUERY).matches;
const getServerSnapshot = () => false;

export function usePrefersReducedMotion(): boolean {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
