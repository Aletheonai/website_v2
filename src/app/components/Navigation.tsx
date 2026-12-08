import { useEffect, useRef, useState } from 'react';
import { Menu, X } from 'lucide-react';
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
  { label: 'Results', section: 'impact' },
  { label: 'Clients', section: 'testimonials' },
  { label: 'Contact', section: 'contact' },
];

const hrefFor = (item: NavItem) => (item.page === 'eon' ? eonHref() : homeHref(item.section));

type NavigationProps = {
  /** Which page the header sits on: marks the current page and scopes the section tracking. */
  current?: Page;
  /**
   * What is under the header at the top of the page. 'dark' (a night/dark hero): transparent with white words over
   * the hero, then solid ink once the page scrolls. 'light' (default): transparent over a light top, then solid white.
   * A full-bleed hero starts at the very top (no pt-16 on <main>) and pads its own content below the 64px header.
   */
  hero?: 'light' | 'dark';
};

/**
 * The header over its hero. 'dark' (an ink hero) uses SURFACE tokens, so it follows the site theme: ivory words on
 * obsidian with a gold CTA in dark, obsidian words on the light page with the obsidian CTA in light. 'light' (a hero
 * that is light in both themes) uses the FIXED light tokens.
 */
const theme = {
  dark: {
    solid: 'border-ink-line bg-ink-950',
    link: 'text-ink-muted hover:text-ink-text',
    linkOn: 'font-medium text-ink-text',
    toggle: 'text-ink-text',
    cta: 'btn btn-primary btn-sm btn-pill',
    menu: 'on-dark on-night',
    menuLink: 'text-ink-muted',
    menuLinkOn: 'text-ink-text',
    menuCta: 'btn btn-primary btn-lg btn-pill w-full',
  },
  light: {
    solid: 'border-line bg-page',
    link: 'text-muted hover:text-text',
    linkOn: 'font-medium text-text',
    toggle: 'text-text',
    cta: 'btn btn-primary btn-sm btn-pill',
    menu: 'bg-page',
    menuLink: 'text-muted',
    menuLinkOn: 'text-text',
    menuCta: 'btn btn-primary btn-lg btn-pill w-full',
  },
} as const;

export function Navigation({ current = 'home', hero = 'light' }: NavigationProps) {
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

  // Mobile menu: lock the page behind it, close on Escape or when the window grows to the desktop header,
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
      const focusables = Array.from(
        header.querySelectorAll<HTMLElement>('#mobile-menu a, #mobile-menu button, [data-menu-toggle]')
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
    const desktop = window.matchMedia('(min-width: 1024px)');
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
  const t = theme[hero];
  const solid = isScrolled || isMenuOpen;

  return (
    <header
      ref={headerRef}
      className={`fixed inset-x-0 top-0 z-50 border-b transition-[background-color,border-color] duration-300 ${
        hero === 'dark' ? 'on-dark-header' : ''
      } ${solid ? t.solid : 'border-transparent bg-transparent'}`}
    >
      <div className="shell flex h-16 items-center justify-between gap-6">
        <a
          href={current === 'home' ? '#top' : homeHref()}
          onClick={closeMenu}
          aria-label="Aletheon, home"
          className="flex h-11 items-center"
        >
          <BrandLogo className="h-6" tone={hero === 'dark' ? 'white' : 'royal'} />
        </a>

        <nav aria-label="Primary" className="hidden h-full items-stretch lg:flex">
          {navItems.map((item) => {
            const on = isCurrent(item);
            return (
              <a
                key={item.label}
                href={hrefFor(item)}
                aria-current={ariaCurrent(item)}
                className={`relative flex items-center px-4 text-[0.9375rem] transition-colors ${on ? t.linkOn : t.link}`}
              >
                {item.label}
                {/* The gold rule under the header marks where you are. */}
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-4 -bottom-px h-0.5 bg-gold transition-opacity duration-200 ${
                    on ? 'opacity-100' : 'opacity-0'
                  }`}
                />
              </a>
            );
          })}
        </nav>

        <div className="hidden items-center gap-5 lg:flex">
          <ThemeToggle surface={hero === 'dark' ? 'ink' : 'light'} />
          <a href={homeHref('contact')} className={t.cta}>
            Book a call
          </a>
        </div>

        <button
          ref={toggleRef}
          type="button"
          data-menu-toggle
          onClick={() => setIsMenuOpen((open) => !open)}
          className={`-mr-2.5 flex h-11 w-11 items-center justify-center rounded-control lg:hidden ${t.toggle}`}
          aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={isMenuOpen}
          aria-controls="mobile-menu"
        >
          {isMenuOpen ? <X className="h-6 w-6" aria-hidden="true" /> : <Menu className="h-6 w-6" aria-hidden="true" />}
        </button>
      </div>

      {isMenuOpen && (
        <div
          id="mobile-menu"
          className={`fixed inset-x-0 bottom-0 top-16 flex flex-col overflow-y-auto lg:hidden ${t.menu}`}
        >
          <nav aria-label="Menu" className="shell flex-1 pt-4">
            <ul className="hairlines">
              {navItems.map((item) => {
                const on = isCurrent(item);
                return (
                  <li key={item.label}>
                    <a
                      href={hrefFor(item)}
                      onClick={closeMenu}
                      aria-current={ariaCurrent(item)}
                      className={`flex items-center gap-3 py-4 font-serif text-[2rem] leading-tight ${
                        on ? t.menuLinkOn : t.menuLink
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`h-5 w-0.5 bg-gold ${on ? 'opacity-100' : 'opacity-0'}`}
                      />
                      {item.label}
                    </a>
                  </li>
                );
              })}
            </ul>
          </nav>
          <div className="shell pb-8 pt-6">
            <ThemeToggle withLabel surface={hero === 'dark' ? 'ink' : 'light'} className={`mb-6 ${t.menuLink}`} />
            <a href={homeHref('contact')} onClick={closeMenu} className={t.menuCta}>
              Book a call
            </a>
            <a href={`mailto:${contactEmail}`} className="fine mt-4 block text-center">
              {contactEmail}
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
