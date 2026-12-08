/*
 * Light and dark theme. Light is the default for every first visit (owner, 2026-12-08) (the OS preference is not followed); the visitor's
 * choice is kept in localStorage under `aletheon-theme` ('light' | 'dark').
 *
 * The theme is the data-theme attribute on <html>. An inline script in the <head> of every page sets it before the
 * first paint (no flash), so the CSS tokens are right from the start; this module only changes it afterwards.
 * The CSS side is in src/styles/index.css ("Light and dark"): SURFACE tokens flip, FIXED tokens never do.
 *
 *   const [theme, setTheme] = useTheme();          // re-renders on change (any tab)
 *   onThemeChange((t) => …)                         // outside React: returns an unsubscribe function
 *   window.addEventListener(THEME_EVENT, …)          // the same, as a DOM event (detail: { theme })
 *
 * Canvases need nothing: engine/useCanvas repaints with the new palette on every change.
 */
import { useSyncExternalStore } from 'react';

export type Theme = 'dark' | 'light';

export const THEME_KEY = 'aletheon-theme';
export const THEME_EVENT = 'aletheon:theme';
/** The browser UI colour for each theme (<meta name="theme-color">): obsidian and the light page. */
export const THEME_COLOR: Record<Theme, string> = { dark: '#0c0d10', light: '#fbf9f5' };

const FADE_MS = 300;
let fadeTimer = 0;

const root = () => (typeof document === 'undefined' ? null : document.documentElement);

/** The theme in force (from <html data-theme>; light when unset). */
export function getTheme(): Theme {
  return root()?.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
}

/** The stored choice, or light. */
export function storedTheme(): Theme {
  try {
    return localStorage.getItem(THEME_KEY) === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

/** Write the theme to the document: the attribute, color-scheme and the browser UI colour. No storage, no event. */
export function applyTheme(theme: Theme) {
  const html = root();
  if (!html) return;
  html.setAttribute('data-theme', theme);
  html.style.colorScheme = theme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEME_COLOR[theme]);
  document.querySelector('meta[name="color-scheme"]')?.setAttribute('content', theme);
}

/** Switch the theme now (no reload), remember it, and tell every listener. */
export function setTheme(theme: Theme, { persist = true }: { persist?: boolean } = {}) {
  const html = root();
  if (!html || theme === getTheme()) {
    if (persist) save(theme);
    return;
  }

  // A short colour cross-fade, never with reduced motion.
  const calm = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  if (!calm) {
    html.classList.add('theme-fade');
    window.clearTimeout(fadeTimer);
    fadeTimer = window.setTimeout(() => html.classList.remove('theme-fade'), FADE_MS);
  }

  applyTheme(theme);
  if (persist) save(theme);
  window.dispatchEvent(new CustomEvent<{ theme: Theme }>(THEME_EVENT, { detail: { theme } }));
}

export function toggleTheme() {
  setTheme(getTheme() === 'light' ? 'dark' : 'light');
}

function save(theme: Theme) {
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    // Private mode or storage disabled: the choice lasts for this page only.
  }
}

/** Call `listener` whenever the theme changes (this tab or another one). Returns the unsubscribe function. */
export function onThemeChange(listener: (theme: Theme) => void): () => void {
  const onEvent = (e: Event) => listener((e as CustomEvent<{ theme: Theme }>).detail?.theme ?? getTheme());
  // Another tab changed the choice: follow it here too (setTheme fires THEME_EVENT, which calls the listener).
  const onStorage = (e: StorageEvent) => {
    if (e.key === THEME_KEY) setTheme(e.newValue === 'dark' ? 'dark' : 'light', { persist: false });
  };
  window.addEventListener(THEME_EVENT, onEvent);
  window.addEventListener('storage', onStorage);
  return () => {
    window.removeEventListener(THEME_EVENT, onEvent);
    window.removeEventListener('storage', onStorage);
  };
}

const subscribe = (notify: () => void) => onThemeChange(notify);

/** The current theme and a setter; re-renders when it changes. */
export function useTheme(): [Theme, (theme: Theme) => void] {
  const theme = useSyncExternalStore(subscribe, getTheme, () => 'light' as Theme);
  return [theme, setTheme];
}
