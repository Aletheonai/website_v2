import { useEffect, useRef, useState } from 'react';
import { bookDemoHref } from './hrefs';

/** The page's sections, in page order: the menu's words and the section ids. */
const ITEMS = [
  { id: 'overview', label: 'Overview' },
  { id: 'demo', label: 'A call' },
  { id: 'how-it-works', label: 'How it works' },
  { id: 'integrations', label: 'Integrations' },
  { id: 'capabilities', label: 'Capabilities' },
  { id: 'languages', label: 'Languages' },
  { id: 'use-cases', label: 'Use cases' },
  { id: 'safeguards', label: 'Safeguards' },
];

/**
 * The page's own menu, under the hero: it sticks below the fixed header and underlines the section in view. The links
 * are plain "#id" links (useInPageLinks does the jump). On a phone the row scrolls sideways inside itself and keeps
 * the current section on screen. Its height is --eon-menu-h (eon.css), which the jumps and the pinned story read.
 */
export function SectionMenu() {
  const [active, setActive] = useState(ITEMS[0].id);
  const [stuck, setStuck] = useState(false);
  const navRef = useRef<HTMLElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    let raf = 0;
    const read = () => {
      raf = 0;
      const nav = navRef.current;
      if (!nav) return;
      const box = nav.getBoundingClientRect();
      const top = parseFloat(getComputedStyle(nav).top) || 0;
      setStuck(box.top <= top + 0.5);
      // The section that has passed a line a third of the way down the open window is the one being read.
      const open = top + box.height;
      const line = open + (window.innerHeight - open) * 0.35;
      let current = ITEMS[0].id;
      for (const { id } of ITEMS) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= line) current = id;
      }
      setActive(current);
    };
    const queue = () => {
      if (!raf) raf = requestAnimationFrame(read);
    };
    read();
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', queue);
      window.removeEventListener('resize', queue);
    };
  }, []);

  // Keep the current link on screen when the row is wider than the window (never moves the page).
  useEffect(() => {
    const list = listRef.current;
    const link = list?.querySelector<HTMLElement>('[aria-current]');
    if (!list || !link || list.scrollWidth <= list.clientWidth + 1) return;
    const left = link.offsetLeft - (list.clientWidth - link.offsetWidth) / 2;
    const smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    list.scrollTo({ left, behavior: smooth ? 'smooth' : 'auto' });
  }, [active]);

  return (
    <nav ref={navRef} aria-label="On this page" className="eon-menu" data-stuck={stuck || undefined}>
      <div className="shell">
        <div className="eon-menu__row">
          <ul ref={listRef} className="eon-menu__list">
            {ITEMS.map((item) => (
              <li key={item.id}>
                <a href={`#${item.id}`} className="eon-menu__link" aria-current={item.id === active ? 'location' : undefined}>
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
          <a href={bookDemoHref} className="link-action eon-menu__book">
            Book a demo
          </a>
        </div>
      </div>
    </nav>
  );
}
