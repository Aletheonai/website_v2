/*
 * Shared bits of the signature visuals: the "Example" tag, the status marks, a live clock that pauses off-screen,
 * and small maths helpers. Colours come from the CSS tokens only (signature.css, readPalette in canvases).
 */
import { useEffect, useState, type ReactNode, type RefObject } from 'react';
import { usePrefersReducedMotion } from '@/app/components/engine';
import { getTheme, type Theme } from '@/app/theme';
import './signature.css';

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
/** 0..1 between edges a and b, eased (smoothstep). */
export const step = (a: number, b: number, v: number) => {
  const x = clamp((v - a) / (b - a));
  return x * x * (3 - 2 * x);
};
export const easeOut = (x: number) => 1 - Math.pow(1 - clamp(x), 3);
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** "0:42" / "1:05". */
export const mmss = (s: number) => {
  const v = Math.max(0, Math.floor(s));
  return `${Math.floor(v / 60)}:${String(v % 60).padStart(2, '0')}`;
};
/** A stable pseudo-random number 0..1 for an integer (same input → same output). */
export const hash = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

/** Mix two palette colours (hex tokens as read from CSS). Falls back to the nearer one for other formats. */
export function mix(a: string, b: string, t: number): string {
  const pa = parse(a);
  const pb = parse(b);
  if (!pa || !pb) return t < 0.5 ? a : b;
  const c = pa.map((v, i) => Math.round(lerp(v, pb[i], clamp(t))));
  return `rgb(${c[0]} ${c[1]} ${c[2]})`;
}

function parse(c: string): number[] | null {
  const s = c.trim();
  if (s.startsWith('#')) {
    let h = s.slice(1);
    if (h.length === 3) h = h.replace(/./g, (d) => d + d);
    const n = parseInt(h.slice(0, 6), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const m = s.match(/rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/);
  return m ? [+m[1], +m[2], +m[3]] : null;
}

const tokenCache: Partial<Record<Theme, Record<string, string>>> = {};
/**
 * A colour token by CSS variable name (for tokens readPalette does not carry), with a palette fallback. Cached per
 * light/dark theme, since surface tokens change with it.
 */
export function token(name: string, fallback: string): string {
  const cache = (tokenCache[getTheme()] ??= {});
  if (cache[name]) return cache[name];
  const v = typeof document !== 'undefined' ? getComputedStyle(document.documentElement).getPropertyValue(name).trim() : '';
  if (v) cache[name] = v;
  return v || fallback;
}

let fontCache = '';
/** The sans font stack from the --font-sans token, for canvas text. */
export function sansFont(): string {
  if (fontCache) return fontCache;
  const v = typeof document !== 'undefined' ? getComputedStyle(document.documentElement).getPropertyValue('--font-sans').trim() : '';
  if (v) fontCache = v;
  return v || 'sans-serif';
}

/** "Example": the quiet label every live visual carries (the names in it are placeholders). */
export function LiveTag({ children = 'Example', dot = false }: { children?: ReactNode; dot?: boolean }) {
  return (
    <span className="example-tag">
      {dot && <span className="live-dot" aria-hidden="true" />}
      {children}
    </span>
  );
}

export type MarkStatus = 'ok' | 'attn' | 'pending' | 'live' | 'none';

/**
 * A status mark, 18px: blue tick (confirmed), amber "!" (a person needs to look), empty ring (pending), gold live dot,
 * grey dash. Decorative: always put a word next to it. Right on the page and on a stage, in both themes.
 */
export function Mark({ status, className = '' }: { status: MarkStatus; className?: string }) {
  return (
    <span className={`sg-mark sg-mark--${status} ${className}`} aria-hidden="true">
      {status === 'ok' && (
        <svg viewBox="0 0 16 16">
          <path d="M4.7 8.2l2.2 2.2 4.4-4.6" />
        </svg>
      )}
      {status === 'attn' && (
        <svg viewBox="0 0 16 16">
          <path d="M8 4.4v4.6M8 11.3v.2" />
        </svg>
      )}
      {status === 'none' && (
        <svg viewBox="0 0 16 16">
          <path d="M5.2 8h5.6" />
        </svg>
      )}
    </span>
  );
}

/**
 * A clock (seconds) for HTML visuals that runs only while the element is on screen and the tab is visible.
 * With reduced motion it stays at 0 and `reduced` is true (draw the composed final state).
 */
export function useLiveClock(ref: RefObject<HTMLElement>, stepMs = 200) {
  const reduced = usePrefersReducedMotion();
  const [t, setT] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el || reduced) return;
    let onScreen = false;
    let id = 0;
    const run = () => {
      const go = onScreen && document.visibilityState !== 'hidden';
      if (go && !id) id = window.setInterval(() => setT((v) => v + stepMs / 1000), stepMs);
      else if (!go && id) {
        clearInterval(id);
        id = 0;
      }
    };
    const io = new IntersectionObserver(
      ([e]) => {
        onScreen = e.isIntersecting;
        run();
      },
      { rootMargin: '80px' },
    );
    io.observe(el);
    document.addEventListener('visibilitychange', run);
    return () => {
      io.disconnect();
      clearInterval(id);
      document.removeEventListener('visibilitychange', run);
    };
  }, [ref, reduced, stepMs]);

  return { t, reduced };
}
