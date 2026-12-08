import { BrandLogo } from './BrandLogo';
import { contactEmail, eonHref, homeHref, privacyHref, termsHref } from '../links';

type FooterLink = { label: string; href: string };
type FooterColumn = { title: string; links: FooterLink[] };

const columns: FooterColumn[] = [
  {
    title: 'Company',
    links: [
      { label: 'Approach', href: homeHref('approach') },
      { label: 'Results', href: homeHref('impact') },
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

export function Footer() {
  return (
    <footer className="on-dark border-t border-menu-line">
      <div className="shell pb-10 pt-16 md:pt-20">
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-12 md:gap-x-8">
          <div className="col-span-2 md:col-span-4">
            <a href={homeHref()} aria-label="Aletheon, home" className="inline-block">
              <BrandLogo className="h-6" tone="white" />
            </a>
            <p className="mt-5 max-w-xs text-small text-menu-text">
              Applied AI consulting. We train teams, prepare operations and run agents inside your tools.
            </p>
          </div>

          {columns.map((column) => (
            <nav key={column.title} aria-label={column.title} className="md:col-span-2">
              <h2 className="eyebrow">{column.title}</h2>
              <ul className="mt-4 space-y-2.5 text-small">
                {column.links.map((link) => (
                  <li key={link.label}>
                    <a
                      href={link.href}
                      className="break-words text-menu-text underline-offset-4 transition-colors hover:text-white hover:underline"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="mt-14 flex flex-col gap-2 border-t border-menu-line pt-6 text-small text-menu-faint md:flex-row md:items-center md:justify-between">
          <p>© {new Date().getFullYear()} Aletheon AI. All rights reserved.</p>
          <p>Remote and on-site, worldwide.</p>
        </div>
      </div>
    </footer>
  );
}
