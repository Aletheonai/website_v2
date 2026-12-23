import type { ReactNode } from 'react';

type Tone = 'page' | 'band' | 'obsidian' | 'pane' | 'ivory' | 'dark' | 'night' | 'royal';

/*
 * Tones and the theme. Four to use in new code:
 *   page      the page ground: warm white in light, obsidian in dark. Both token families are right on it.
 *   pane      the page, one quiet step darker (graphite in dark).
 *   band      the feature band (the Eon section): obsidian in light, a step lighter than the page in dark.
 *   obsidian  obsidian in both themes: the contact and call-to-action bands, right above the footer.
 * band and obsidian are .stay-dark: use surface tokens (ink-*, accent…) in them.
 * Older names, kept working: ivory = page; night = the page ground through the ink rules; dark, royal = quiet bands
 * (ivory in light, graphite in dark).
 */
const toneClass: Record<Tone, string> = {
  page: 'paper',
  pane: 'paper paper-pane',
  // .on-dark gives the accent focus ring and the on-ink rules for .lead, .fine, .link and .hairlines.
  band: 'stay-dark on-dark on-night band',
  obsidian: 'stay-dark on-dark on-night',
  ivory: 'paper',
  night: 'on-dark on-night',
  dark: 'on-dark',
  royal: 'on-dark on-royal',
};

type SectionProps = {
  /** The anchor id (also what the header and footer link to). */
  id?: string;
  /** The ground: page (default), pane, band or obsidian. See the note above for the older names. */
  tone?: Tone;
  /** @deprecated Retired: light washes are banned (flat surfaces only). Accepted and ignored. */
  light?: 'royal' | 'gold' | 'both';
  /** A very low film grain on the older ink tones. Not for band or obsidian (it would show a seam at the footer). */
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
  const dark = tone !== 'page' && tone !== 'ivory' && tone !== 'pane';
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
