import { useEffect } from 'react';

/** "/", "/index.html" and "" are the same page; so are "/eon" and "/eon/index.html" and "/eon/". */
function samePage(a: string, b: string) {
  const norm = (p: string) => p.replace(/index\.html$/, '').replace(/\/+$/, '') || '/';
  return norm(a) === norm(b);
}

function scrollOffset() {
  return parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
}

/**
 * Handles every link to a section of the current page in one place, so the jump behaves the same in every browser.
 * A link counts as in-page when it is "#id" or a path to this same page with a hash ("/#contact" on the home page,
 * "/eon/#demo" on the Eon page); links to another page ("/#contact" from /eon/) are left to the browser.
 * Mobile Safari in particular can lose the jump when it happens while the mobile menu is still locking the page scroll.
 * Arriving from another page with a hash, it also lands on the section once React has rendered it.
 */
export function useInPageLinks() {
  useEffect(() => {
    const smooth = () => !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const focusSection = (target: HTMLElement) => {
      // Move keyboard focus to the section too, without a second jump.
      if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
      target.focus({ preventScroll: true });
    };

    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const link = (e.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null;
      if (!link || (link.target && link.target !== '_self') || link.hasAttribute('download')) return;

      const url = new URL(link.href, window.location.href);
      if (url.origin !== window.location.origin || !samePage(url.pathname, window.location.pathname)) return;
      if (!url.hash || url.hash === '#') return;

      const id = decodeURIComponent(url.hash.slice(1));
      const target = document.getElementById(id);
      if (!target) return;

      e.preventDefault();
      const isSmooth = smooth();

      // Wait two frames so the menu has closed and the page can scroll again.
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          document.body.style.overflow = '';
          target.scrollIntoView({ behavior: isSmooth ? 'smooth' : 'auto', block: 'start' });
          // If anything above the target changed height during the scroll, settle on the right spot.
          const settle = () => {
            if (Math.abs(target.getBoundingClientRect().top - scrollOffset()) > 8) {
              target.scrollIntoView({ behavior: 'auto', block: 'start' });
            }
          };
          window.setTimeout(settle, isSmooth ? 1100 : 50);
          // The address stays clean (no #section): reopening or reloading the page starts at the top (owner, 2026-12-08).
          focusSection(target);
        })
      );
    };

    // Arriving with a hash (e.g. /#contact from the Eon page): the browser may have tried to jump before React
    // rendered the section, and fonts or images can still move it. Land on it, then settle once more.
    // A timer, not requestAnimationFrame: frames are paused in a tab that loads in the background.
    // `instant` because 'auto' follows the page's CSS smooth scrolling.
    let settleTimer: number | undefined;
    let landTimer: number | undefined;
    const initialId = window.location.hash ? decodeURIComponent(window.location.hash.slice(1)) : '';
    // Every visit and reload opens at the top of the page (owner, 2026-12-08), not where the browser last was.
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    if (!initialId) window.scrollTo({ top: 0, behavior: 'instant' });
    if (initialId) {
      landTimer = window.setTimeout(() => {
        const target = document.getElementById(initialId);
        if (!target) return;
        target.scrollIntoView({ behavior: 'instant', block: 'start' });
        // Drop the hash once landed, so a reload starts at the top of the page.
        history.replaceState(history.state, '', window.location.pathname + window.location.search);
        settleTimer = window.setTimeout(() => {
          if (Math.abs(target.getBoundingClientRect().top - scrollOffset()) > 8) {
            target.scrollIntoView({ behavior: 'instant', block: 'start' });
          }
        }, 400);
      }, 0);
    }

    document.addEventListener('click', onClick);
    return () => {
      document.removeEventListener('click', onClick);
      window.clearTimeout(landTimer);
      window.clearTimeout(settleTimer);
    };
  }, []);
}
