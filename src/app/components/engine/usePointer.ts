/*
 * Pointer hooks, for fine pointers only ((hover: hover) and (pointer: fine)); on touch they stay idle.
 *
 *   const ref = useRef<HTMLDivElement>(null);
 *   const { x, y, nx, ny, inside, enabled } = usePointer(ref);
 *     x, y   0..1 across the element (left/top = 0)       nx, ny  -1..1 from its centre
 *     inside the pointer is over it                        enabled a fine pointer is present
 *   Re-renders at most once per frame while the pointer moves over the element. For effects that need no React
 *   state (a light, a tilt), use useSpotlight or <Tilt>, which write CSS variables directly.
 *
 *   useSpotlight(ref) — RETIRED (glows are banned): it still writes --spot-x, --spot-y, --spot-o, but .spotlight no
 *   longer draws anything. Do not use it in new code.
 */
import { useEffect, useState, type RefObject } from 'react';
import { FINE_POINTER, REDUCED_MOTION, matches, useFinePointer } from './media';

export type PointerState = {
  x: number;
  y: number;
  nx: number;
  ny: number;
  inside: boolean;
  enabled: boolean;
};

const IDLE: Omit<PointerState, 'enabled'> = { x: 0.5, y: 0.5, nx: 0, ny: 0, inside: false };

export function usePointer(ref: RefObject<HTMLElement>): PointerState {
  const enabled = useFinePointer();
  const [state, setState] = useState(IDLE);

  useEffect(() => {
    const el = ref.current;
    if (!el || !enabled) return;
    let raf = 0;
    let pending: Omit<PointerState, 'enabled'> = IDLE;

    const flush = () => {
      raf = 0;
      setState(pending);
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
      const r = el.getBoundingClientRect();
      const x = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
      const y = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height));
      pending = { x, y, nx: x * 2 - 1, ny: y * 2 - 1, inside: true };
      if (!raf) raf = requestAnimationFrame(flush);
    };
    const onLeave = () => {
      pending = IDLE;
      if (!raf) raf = requestAnimationFrame(flush);
    };
    el.addEventListener('pointermove', onMove, { passive: true });
    el.addEventListener('pointerleave', onLeave, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerleave', onLeave);
    };
  }, [ref, enabled]);

  return { ...state, enabled };
}

export type SpotlightOptions = {
  /** Radius of the light (any CSS length). Default 22rem (from .spotlight). */
  size?: string;
  /** Strength 0..1. Default 0.1 (from .spotlight). */
  alpha?: number;
  /** Turn the light off (e.g. an optional spotlight prop). */
  disabled?: boolean;
};

export function useSpotlight(ref: RefObject<HTMLElement>, { size, alpha, disabled = false }: SpotlightOptions = {}) {
  const enabled = useFinePointer();

  useEffect(() => {
    const el = ref.current;
    if (!el || disabled || !enabled || matches(REDUCED_MOTION) || !matches(FINE_POINTER)) return;
    if (size) el.style.setProperty('--spot-size', size);
    if (alpha !== undefined) el.style.setProperty('--spot-alpha', String(alpha));
    let raf = 0;
    let px = 0;
    let py = 0;

    const write = () => {
      raf = 0;
      el.style.setProperty('--spot-x', `${px}px`);
      el.style.setProperty('--spot-y', `${py}px`);
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
      const r = el.getBoundingClientRect();
      px = e.clientX - r.left;
      py = e.clientY - r.top;
      el.style.setProperty('--spot-o', '1');
      if (!raf) raf = requestAnimationFrame(write);
    };
    const onLeave = () => el.style.setProperty('--spot-o', '0');

    el.addEventListener('pointermove', onMove, { passive: true });
    el.addEventListener('pointerleave', onLeave, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerleave', onLeave);
      el.style.removeProperty('--spot-o');
    };
  }, [ref, enabled, disabled, size, alpha]);
}
