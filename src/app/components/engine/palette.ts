/*
 * The palette for canvas drawing, read from the CSS variables in src/styles/index.css, so a canvas never carries its
 * own hex. It follows the light/dark theme: the SURFACE tokens (ink*, accent, gold, okBright, attn, neutral…) hold the
 * light values while <html data-theme="light">, and the cache is per theme. useCanvas repaints every canvas when the
 * theme changes (also paused and animate: false ones), so a draw function that reads `palette` on each frame needs
 * nothing else. Anything a component builds from the palette outside the draw call (an offscreen layer, a memo)
 * must be rebuilt when `palette.theme` changes: put it in the cache key.
 * A canvas inside a .stay-dark band sits on obsidian in both themes, so it gets the dark palette (and `palette.theme`
 * is 'dark') whatever the theme of the page: useCanvas passes its canvas to readPalette for this. A .stage follows the
 * theme like the page, so a canvas in one gets the palette in force.
 * Old names (royal, royalBright, menu…) are remapped in index.css: royal = graphite, royalBright = cool silver.
 *
 *   const p = readPalette();
 *   ctx.fillStyle = withAlpha(p.gold, 0.6);
 *   ctx.strokeStyle = p.inkLine;
 *   if (layer.key !== `${w}x${h}@${dpr}/${p.theme}`) rebuild();
 */
import { getTheme, type Theme } from '../../theme';

export type Palette = {
  /** The theme these values belong to. */
  theme: Theme;
  accent: string;
  accentMark: string;
  accentFill: string;
  onAccent: string;
  accentInk: string;
  royal: string;
  royalBright: string;
  royal400: string;
  royalLine: string;
  menu: string;
  gold: string;
  goldLight: string;
  ok: string;
  okBright: string;
  attn: string;
  attnStrong: string;
  attnFill: string;
  attnMark: string;
  onAttn: string;
  err: string;
  errBright: string;
  neutral: string;
  ink950: string;
  ink900: string;
  ink800: string;
  ink700: string;
  inkText: string;
  inkMuted: string;
  inkFaint: string;
  inkLine: string;
  inkLineStrong: string;
  inkLineField: string;
  page: string;
  ivory: string;
  text: string;
  muted: string;
  faint: string;
  line: string;
};

const VARS: Record<Exclude<keyof Palette, 'theme'>, string> = {
  accent: '--color-accent',
  accentMark: '--color-accent-mark',
  accentFill: '--color-accent-fill',
  onAccent: '--color-on-accent',
  accentInk: '--color-accent-ink',
  royal: '--color-royal',
  royalBright: '--color-royal-bright',
  royal400: '--color-royal-400',
  royalLine: '--color-royal-line',
  menu: '--color-menu',
  gold: '--color-gold',
  goldLight: '--color-gold-light',
  ok: '--color-ok',
  okBright: '--color-ok-bright',
  attn: '--color-attn',
  attnStrong: '--color-attn-strong',
  attnFill: '--color-attn-fill',
  attnMark: '--color-attn-mark',
  onAttn: '--color-on-attn',
  err: '--color-err',
  errBright: '--color-err-bright',
  neutral: '--color-neutral',
  ink950: '--color-ink-950',
  ink900: '--color-ink-900',
  ink800: '--color-ink-800',
  ink700: '--color-ink-700',
  inkText: '--color-ink-text',
  inkMuted: '--color-ink-muted',
  inkFaint: '--color-ink-faint',
  inkLine: '--color-ink-line',
  inkLineStrong: '--color-ink-line-strong',
  inkLineField: '--color-ink-line-field',
  page: '--color-page',
  ivory: '--color-ivory',
  text: '--color-text',
  muted: '--color-muted',
  faint: '--color-faint',
  line: '--color-line',
};

const cache: Partial<Record<Theme, Palette>> = {};

/** The theme of the ground an element sits on: dark inside .stay-dark, else the theme in force. */
export function groundTheme(el?: Element | null): Theme {
  return el?.closest('.stay-dark') ? 'dark' : getTheme();
}

/**
 * The palette for the ground `el` sits on (cached per theme; the tokens only change with the theme). Without an
 * element: the palette of the page's theme.
 */
export function readPalette(el?: Element | null): Palette {
  const theme = groundTheme(el);
  const hit = cache[theme];
  if (hit) return hit;
  const out = { theme } as Palette;
  const style = typeof document !== 'undefined' ? getComputedStyle(el ?? document.documentElement) : null;
  for (const key of Object.keys(VARS) as (keyof typeof VARS)[]) {
    out[key] = style?.getPropertyValue(VARS[key]).trim() || '#000000';
  }
  // Only cache a real read (the stylesheet may not be applied yet in the very first tick).
  if (style && out.accent !== '#000000') cache[theme] = out;
  return out;
}

/** A token at an alpha: '#c4a66a' → 'rgb(196 166 106 / 0.6)'; 'rgb(255 255 255 / 0.1)' → its alpha replaced. */
export function withAlpha(color: string, alpha: number): string {
  const a = Math.max(0, Math.min(1, alpha));
  const c = color.trim();
  if (c.startsWith('#')) {
    let hex = c.slice(1);
    if (hex.length === 3) hex = hex.replace(/./g, (d) => d + d);
    const n = parseInt(hex.slice(0, 6), 16);
    return `rgb(${(n >> 16) & 255} ${(n >> 8) & 255} ${n & 255} / ${a})`;
  }
  const m = c.match(/rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/);
  if (m) return `rgb(${m[1]} ${m[2]} ${m[3]} / ${a})`;
  return c;
}
