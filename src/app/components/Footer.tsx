import { BrandLogo } from './BrandLogo';
import { contactEmail, eonHref, homeHref, privacyHref, termsHref } from '../links';

type FooterLink = { label: string; href: string };
type FooterColumn = { title: string; links: FooterLink[] };

const columns: FooterColumn[] = [
  {
    title: 'Company',
    links: [
      { label: 'Approach', href: homeHref('approach') },
      { label: 'Clients', href: homeHref('testimonials') },
    ],
  },
  {
    title: 'Eon',
    links: [
      { label: 'Overview', href: eonHref() },
      { label: 'Hear a call', href: eonHref('demo') },
      { label: 'How it works', href: eonHref('how-it-works') },
      { label: 'Safeguards', href: eonHref('safeguards') },
    ],
  },
  {
    title: 'Contact',
    links: [
      { label: contactEmail, href: `mailto:${contactEmail}` },
      { label: 'Book a call', href: homeHref('contact') },
    ],
  },
  {
    title: 'Legal',
    links: [
      { label: 'Privacy policy', href: privacyHref },
      { label: 'Terms of service', href: termsHref },
    ],
  },
];

const linkClass =
  'inline-flex min-h-11 items-center underline-offset-4 transition-colors hover:text-ink-text hover:underline';

type FooterProps = {
  /** 'full' (default, the home page): wordmark, line, four columns of links. 'slim' (the Eon page): one row. */
  variant?: 'full' | 'slim';
};

/**
 * The footer: obsidian in both themes (.stay-dark), compact. It has no edge of its own: put it right after an obsidian
 * band (<Section tone="obsidian">) and the two read as one surface, split by the hairline inside the page grid.
 */
export function Footer({ variant = 'full' }: FooterProps) {
  const copyright = `© ${new Date().getFullYear()} Aletheon AI. All rights reserved.`;

  if (variant === 'slim') {
    return (
      <footer className="stay-dark on-dark on-night">
        <div className="shell pb-8">
          <div className="flex flex-col gap-x-8 gap-y-1 border-t border-ink-line pt-5 text-small text-ink-faint md:flex-row md:flex-wrap md:items-center md:justify-between">
            <a href={homeHref()} aria-label="Aletheon, home" className="inline-flex min-h-11 items-center self-start">
              <BrandLogo className="h-6" />
            </a>
            <p className="py-1.5">{copyright}</p>
            <nav aria-label="Legal" className="flex flex-wrap gap-x-6">
              {columns[3].links.map((link) => (
                <a key={link.label} href={link.href} className={linkClass}>
                  {link.label}
                </a>
              ))}
            </nav>
            <p className="py-1.5">Remote and on-site, worldwide.</p>
          </div>
        </div>
      </footer>
    );
  }

  return (
    <footer className="stay-dark on-dark on-night">
      <div className="shell pb-10">
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 border-t border-ink-line pt-10 md:grid-cols-4 lg:flex lg:gap-x-10 xl:gap-x-16">
          <div className="col-span-2 md:col-span-4 lg:flex-1">
            <a href={homeHref()} aria-label="Aletheon, home" className="-mt-2.5 inline-flex min-h-11 items-center">
              <BrandLogo className="h-7" />
            </a>
            <p className="mt-2 max-w-[20rem] text-[1.375rem] leading-tight tracking-[-0.02em] text-ink-text">
              Applied AI consulting. Eon, our phone agent.
            </p>
          </div>

          {columns.map((column) => (
            <nav key={column.title} aria-label={column.title} className="min-w-0 lg:min-w-[7.5rem]">
              <h2 className="label label-faint">{column.title}</h2>
              <ul className="mt-2 text-[0.9375rem] text-ink-muted">
                {column.links.map((link) => (
                  <li key={link.label}>
                    <a href={link.href} className={linkClass}>
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="mt-14 flex flex-col gap-2 border-t border-ink-line pt-6 text-small text-ink-faint md:flex-row md:items-center md:justify-between">
          <p>{copyright}</p>
          <p>Remote and on-site, worldwide.</p>
        </div>
      </div>
    </footer>
  );
}
