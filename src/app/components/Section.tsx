import type { ReactNode } from 'react';

type Tone = 'page' | 'ivory' | 'pane' | 'dark' | 'night' | 'royal';

/*
 * Tones and the theme. page/ivory/pane are light in both themes (FIXED tokens). dark/night/royal are ink sections
 * (SURFACE tokens): dark in the dark theme, light in the light one (night → the light page, dark and royal → ivory
 * bands), with no change to the markup.
 */
const toneClass: Record<Tone, string> = {
  page: 'bg-page',
  // Light sections between dark ones use the light page, not cream (owner, 2026-12-08); ivory is for panels.
  ivory: 'bg-page',
  pane: 'bg-pane',
  dark: 'on-dark',
  // The deepest ink (ink-950): hero, live-visual sections. .on-dark keeps the gold focus ring and dark-band rules.
  night: 'on-dark on-night',
  // The old "royal" band: flat graphite (ivory in light). .on-dark gives the focus ring and the dark-band rules.
  royal: 'on-dark on-royal',
};

type SectionProps = {
  /** The anchor id (also what the header and footer link to). */
  id?: string;
  /**
   * Background: page (the light page, default), ivory (now the same light page), pane, dark (menu ink), night (the
   * deepest ink, for heroes and live visuals) or royal (a flat graphite feature band; no purple).
   */
  tone?: Tone;
  /** @deprecated Retired: light washes are banned (flat surfaces only). Accepted and ignored. */
  light?: 'royal' | 'gold' | 'both';
  /** A very low film grain on the surface (dark tones only). */
  grain?: boolean;
  /** Smaller vertical padding, for bands like a logo row or a short call to action. */
  tight?: boolean;
  /** No vertical padding (a section that manages its own, e.g. a hero or a pinned story). */
  flush?: boolean;
  /** No .shell inside: children span the full width (full-bleed visuals). */
  bleed?: boolean;
  /** Draws a hairline above the section, for two same-toned sections in a row. */
  divided?: boolean;
  /** Id of the section's heading, for aria-labelledby. */
  labelledBy?: string;
  /** Extra classes on the <section>. */
  className?: string;
  /** Extra classes on the inner .shell (e.g. a grid). */
  innerClassName?: string;
  children: ReactNode;
};

/** One page section: full-width background, the .shell container inside, and the shared vertical rhythm. */
export function Section({
  id,
  tone = 'page',
  grain = false,
  tight = false,
  flush = false,
  bleed = false,
  divided = false,
  labelledBy,
  className = '',
  innerClassName = '',
  children,
}: SectionProps) {
  const dark = tone === 'dark' || tone === 'night' || tone === 'royal';
  const classes = [
    flush ? '' : tight ? 'section-tight' : 'section',
    toneClass[tone],
    grain && dark ? 'grain' : '',
    divided ? (dark ? 'border-t border-ink-line' : 'border-t border-line') : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <section id={id} aria-labelledby={labelledBy} className={classes}>
      {bleed ? children : <div className={`shell ${innerClassName}`}>{children}</div>}
    </section>
  );
}
