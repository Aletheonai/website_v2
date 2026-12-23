/*
 * The cinematic engine (docs/aletheon-design-guide.md, "Cinematic system"): canvas, scroll and pointer primitives
 * for the live visuals and the scroll stories. CSS for it lives in src/styles/cinematic.css.
 */
export { useCanvas, crisp, type CanvasFrame, type UseCanvasOptions, type UseCanvasResult } from './useCanvas';
export { useScrollProgress, useScrollProgressEffect, type ScrollProgressOptions } from './useScrollProgress';
export { usePointer, useSpotlight, type PointerState, type SpotlightOptions } from './usePointer';
export { Tilt } from './Tilt';
export { Pinned, usePinnedMode, type PinnedMode, type PinnedProps } from './Pinned';
export { readPalette, groundTheme, withAlpha, type Palette } from './palette';
export {
  useMediaQuery,
  useFinePointer,
  usePrefersReducedMotion,
  matches,
  FINE_POINTER,
  REDUCED_MOTION,
} from './media';
