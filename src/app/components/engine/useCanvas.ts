/*
 * useCanvas(draw, options): a 2D canvas with one rAF loop, sized to its box, crisp on retina, and quiet when nobody
 * is looking.
 *
 *   const { ref } = useCanvas(({ ctx, width, height, time, dt, px, palette }) => {
 *     ctx.strokeStyle = palette.inkLine;
 *     ctx.lineWidth = px;                                  // a true 1px hairline on any DPR
 *     ctx.beginPath(); ctx.moveTo(0, crisp(20, px)); ctx.lineTo(width, crisp(20, px)); ctx.stroke();
 *     ctx.fillStyle = withAlpha(palette.gold, 0.5 + 0.5 * Math.sin(time * 2));
 *     ctx.fillRect(10, 10, 8, 8);
 *   });
 *   return (
 *     <div className="relative aspect-[16/9]">
 *       <canvas ref={ref} className="canvas-fill" aria-hidden="true" />
 *       <p className="sr-only">Text alternative of what the canvas shows.</p>
 *     </div>
 *   );
 *
 * - Size: the canvas's CSS box (ResizeObserver); the backing store is box × devicePixelRatio, capped at 2. Drawing
 *   is in CSS pixels (the transform is set for you) and the canvas is cleared before each frame (clear: false keeps it).
 * - Loop: one requestAnimationFrame per canvas; it runs only while the canvas is on screen (IntersectionObserver) and
 *   the tab is visible. `time` is the running time in seconds (it stops while paused, so the scene resumes where it
 *   was); `dt` is capped at 1/15 s so a resume never jumps.
 * - prefers-reduced-motion: reduce → no loop; one frame drawn at `staticTime` (default 0) with `reduced: true`, so
 *   draw the composed final state. Redrawn on resize.
 * - animate: false → draw on mount, on resize and when you call invalidate() (for canvases that change on data or
 *   pointer, not on time).
 * - Theme: `palette` is the palette of the ground the canvas sits on (dark inside .stay-dark, else the theme in
 *   force). When the theme changes, the canvas repaints at
 *   once (also when paused or animate: false); a running loop picks the new palette up on its next frame. Rebuild
 *   any offscreen layer you cached from the palette when `palette.theme` changes.
 * - The draw function may change on every render (it is read from a ref); options are read on mount.
 * - Accessibility: the canvas is decoration → aria-hidden + a text alternative next to it, or role="img" + aria-label.
 */
import { useCallback, useEffect, useRef, type RefObject } from 'react';
import { readPalette, type Palette } from './palette';
import { REDUCED_MOTION } from './media';
import { onThemeChange } from '../../theme';

export type CanvasFrame = {
  ctx: CanvasRenderingContext2D;
  /** CSS pixels. */
  width: number;
  height: number;
  /** Device pixel ratio in use (1 or 2). */
  dpr: number;
  /** One device pixel in CSS pixels (1 / dpr): the width of a crisp hairline. */
  px: number;
  /** Running seconds (paused time excluded). */
  time: number;
  /** Seconds since the previous frame (0 on a static frame, ≤ 1/15). */
  dt: number;
  /** Frames drawn so far. */
  frame: number;
  /** True when the visitor asked for reduced motion: draw the final, composed state. */
  reduced: boolean;
  palette: Palette;
};

export type UseCanvasOptions = {
  /** Run a loop (default true). false: draw on mount, resize and invalidate() only. */
  animate?: boolean;
  /** Time (s) of the single frame drawn with reduced motion. Default 0. */
  staticTime?: number;
  /** Cap on devicePixelRatio. Default 2. */
  maxDpr?: number;
  /** Clear the canvas before each frame. Default true. */
  clear?: boolean;
  /** How far outside the viewport the loop keeps running. Default '120px'. */
  rootMargin?: string;
};

export type UseCanvasResult = {
  ref: RefObject<HTMLCanvasElement>;
  /** Draw one frame now (use with animate: false, or after data changes while paused). */
  invalidate: () => void;
};

/** Snap a coordinate to the device pixel grid so a 1px line is crisp: crisp(y, px). */
export const crisp = (v: number, px: number) => Math.round(v / px) * px + px / 2;

export function useCanvas(draw: (frame: CanvasFrame) => void, options: UseCanvasOptions = {}): UseCanvasResult {
  const ref = useRef<HTMLCanvasElement>(null);
  const drawRef = useRef(draw);
  drawRef.current = draw;
  const optsRef = useRef(options);
  optsRef.current = options;
  const paintRef = useRef<() => void>(() => {});

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { animate = true, staticTime = 0, maxDpr = 2, rootMargin = '120px' } = optsRef.current;
    const reducedQuery = window.matchMedia?.(REDUCED_MOTION);

    let width = 0;
    let height = 0;
    let dpr = 1;
    let time = 0;
    let frame = 0;
    let raf = 0;
    let last = 0;
    let onScreen = false;
    let reduced = !!reducedQuery?.matches;

    const paint = (dt: number) => {
      if (!width || !height) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (optsRef.current.clear !== false) ctx.clearRect(0, 0, width, height);
      drawRef.current({
        ctx,
        width,
        height,
        dpr,
        px: 1 / dpr,
        time: reduced ? staticTime : time,
        dt,
        frame: frame++,
        reduced,
        palette: readPalette(canvas),
      });
    };

    const tick = (ts: number) => {
      const dt = last ? Math.min((ts - last) / 1000, 1 / 15) : 1 / 60;
      last = ts;
      time += dt;
      paint(dt);
      raf = requestAnimationFrame(tick);
    };

    const shouldRun = () =>
      animate && !reduced && onScreen && document.visibilityState !== 'hidden' && width > 0 && height > 0;

    const update = () => {
      if (shouldRun()) {
        if (!raf) {
          last = 0;
          raf = requestAnimationFrame(tick);
        }
      } else if (raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    };

    paintRef.current = () => {
      if (!raf) paint(0);
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const nextDpr = Math.min(window.devicePixelRatio || 1, maxDpr);
      const w = Math.round(rect.width);
      const h = Math.round(rect.height);
      if (w === width && h === height && nextDpr === dpr) return;
      width = w;
      height = h;
      dpr = nextDpr;
      canvas.width = Math.max(1, Math.round(w * dpr));
      canvas.height = Math.max(1, Math.round(h * dpr));
      // Resizing clears the backing store: repaint at once (also while paused) so it is never blank.
      paint(0);
      update();
    };

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    resize();

    const io = new IntersectionObserver(
      ([entry]) => {
        onScreen = entry.isIntersecting;
        update();
      },
      { rootMargin },
    );
    io.observe(canvas);

    const onVisibility = () => update();
    document.addEventListener('visibilitychange', onVisibility);

    const onReduced = () => {
      reduced = !!reducedQuery?.matches;
      update();
      paint(0);
    };
    reducedQuery?.addEventListener('change', onReduced);

    // A new theme: repaint with the new palette now, even while paused (a running loop repaints on its own).
    const offTheme = onThemeChange(() => {
      if (!raf) paint(0);
    });

    return () => {
      offTheme();
      cancelAnimationFrame(raf);
      raf = 0;
      ro.disconnect();
      io.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      reducedQuery?.removeEventListener('change', onReduced);
      paintRef.current = () => {};
    };
  }, []);

  const invalidate = useCallback(() => paintRef.current(), []);
  return { ref, invalidate };
}
