import { useEffect, useRef, useState } from 'react';
import { BrandLogo } from './BrandLogo';
import { ThemeToggle } from './ThemeToggle';
import { contactEmail, eonHref, homeHref } from '../links';

type Page = 'home' | 'eon';

type NavItem = {
  label: string;
  /** A section of the home page… */
  section?: string;
  /** …or a page of its own. */
  page?: Page;
};

/** Home page section ids the header links to. Phase B keeps these ids on the home page sections. */
const navItems: NavItem[] = [
  { label: 'Approach', section: 'approach' },
  { label: 'Eon', page: 'eon' },
  { label: 'Clients', section: 'testimonials' },
  { label: 'Contact', section: 'contact' },
];

const hrefFor = (item: NavItem) => (item.page === 'eon' ? eonHref() : homeHref(item.section));

type NavigationProps = {
  /** Which page the header sits on: marks the current page and scopes the section tracking. */
  current?: Page;
};

/**
 * The site header: wordmark, links, theme switch, "Book a call". Fixed; clear over the top of the page, then solid with
 * a hairline once the page scrolls. It follows the theme (surface tokens). 72px on a laptop, 68px on an iPad, 60px on a
 * phone (--header-h in index.css). The full row shows from 768px; below it, the switch and a full-screen menu.
 * Pages start at the very top: the first section pads its content by var(--header-h).
 */
export function Navigation({ current = 'home' }: NavigationProps) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('');
  const headerRef = useRef<HTMLElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // On the home page, the section crossing a thin band just above the middle of the window is "where you are".
  useEffect(() => {
    if (current !== 'home') return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActiveSection(entry.target.id);
        }
      },
      { rootMargin: '-40% 0px -55% 0px' }
    );
    document.querySelectorAll('main section[id]').forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [current]);

  // Phone menu: lock the page behind it, close on Escape or when the window grows to the full header,
  // keep Tab inside the header while it is open, and give focus back to the toggle when it closes.
  useEffect(() => {
    if (!isMenuOpen) return;
    document.body.style.overflow = 'hidden';
    const header = headerRef.current;
    header?.querySelector<HTMLElement>('#mobile-menu a')?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsMenuOpen(false);
        toggleRef.current?.focus();
        return;
      }
      if (e.key !== 'Tab' || !header) return;
      // The whole header is reachable (wordmark, theme switch, menu button, menu); skip what this width hides.
      const focusables = Array.from(header.querySelectorAll<HTMLElement>('a[href], button')).filter(
        (el) => el.getClientRects().length > 0
      );
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    const desktop = window.matchMedia('(min-width: 768px)');
    const onWiden = () => desktop.matches && setIsMenuOpen(false);

    window.addEventListener('keydown', onKeyDown);
    desktop.addEventListener('change', onWiden);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
      desktop.removeEventListener('change', onWiden);
    };
  }, [isMenuOpen]);

  const closeMenu = () => setIsMenuOpen(false);

  const isCurrent = (item: NavItem) =>
    item.page ? item.page === current : current === 'home' && item.section === activeSection;
  const ariaCurrent = (item: NavItem) => (isCurrent(item) ? (item.page ? 'page' : 'location') : undefined);
  const solid = isScrolled || isMenuOpen;

  return (
    <header
      ref={headerRef}
      className={`on-header fixed inset-x-0 top-0 z-50 border-b text-ink-text transition-[background-color,border-color] duration-300 ${
        solid ? 'border-ink-line bg-ink-950' : 'border-transparent bg-transparent'
      }`}
    >
      {/* 1px less than --header-h: the border below completes it. */}
      <div className="shell flex h-[calc(var(--header-h)-1px)] items-center justify-between gap-4">
        <a
          href={current === 'home' ? '#top' : homeHref()}
          onClick={closeMenu}
          aria-label="Aletheon, home"
          className="flex min-h-11 items-center"
        >
          <BrandLogo className="h-6 md:h-[1.625rem] lg:h-7" />
        </a>

        <nav aria-label="Primary" className="hidden gap-7 text-[0.9375rem] md:flex lg:gap-9">
          {navItems.map((item) => {
            const on = isCurrent(item);
            return (
              <a
                key={item.label}
                href={hrefFor(item)}
                aria-current={ariaCurrent(item)}
                className={`relative -mx-2.5 flex min-h-11 items-center px-2.5 transition-colors ${
                  on ? 'text-ink-text' : 'text-ink-muted hover:text-ink-text'
                }`}
              >
                {item.label}
                {/* The 2px rule under a link marks where you are. */}
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-2.5 bottom-0 h-0.5 bg-accent transition-opacity duration-200 ${
                    on ? 'opacity-100' : 'opacity-0'
                  }`}
                />
              </a>
            );
          })}
        </nav>

        <div className="flex items-center gap-2 md:gap-3 lg:gap-4">
          <ThemeToggle />
          {/* The wrapper hides it: .btn sets its own display. */}
          <span className="hidden md:block">
            <a href={homeHref('contact')} className="btn btn-primary">
              Book a call
            </a>
          </span>

          <button
            ref={toggleRef}
            type="button"
            onClick={() => setIsMenuOpen((open) => !open)}
            className="menu-button md:hidden"
            aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={isMenuOpen}
            aria-controls="mobile-menu"
          >
            <span aria-hidden="true" />
            <span aria-hidden="true" />
          </button>
        </div>
      </div>

      {isMenuOpen && (
        <div
          id="mobile-menu"
          className="fixed inset-x-0 bottom-0 top-[var(--header-h)] flex flex-col overflow-y-auto bg-ink-950 md:hidden"
        >
          <nav aria-label="Menu" className="shell flex-1 pt-2">
            <ul>
              {navItems.map((item) => {
                const on = isCurrent(item);
                return (
                  <li key={item.label} className="border-b border-ink-line">
                    <a
                      href={hrefFor(item)}
                      onClick={closeMenu}
                      aria-current={ariaCurrent(item)}
                      className={`flex items-center gap-3 py-4 text-[2.25rem] font-semibold leading-tight tracking-[-0.045em] ${
                        on ? 'text-ink-text' : 'text-ink-muted'
                      }`}
                    >
                      {item.label}
                      {on && <span aria-hidden="true" className="h-2 w-2 rounded-full bg-accent" />}
                    </a>
                  </li>
                );
              })}
            </ul>
          </nav>
          <div className="shell pb-8 pt-6">
            <a href={homeHref('contact')} onClick={closeMenu} className="btn btn-primary btn-lg w-full">
              Book a call
            </a>
            <a
              href={`mailto:${contactEmail}`}
              className="mt-2 flex min-h-11 items-center justify-center text-small text-ink-muted"
            >
              {contactEmail}
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
