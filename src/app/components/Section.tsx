import type { ReactNode } from 'react';

type Tone = 'page' | 'ivory' | 'pane' | 'dark';

const toneClass: Record<Tone, string> = {
  page: 'bg-page',
  ivory: 'bg-ivory',
  pane: 'bg-pane',
  dark: 'on-dark',
};

type SectionProps = {
  /** The anchor id (also what the header and footer link to). */
  id?: string;
  /** Background: page (white, default), ivory (alternate sections), pane, or dark (the deep ink). */
  tone?: Tone;
  /** Smaller vertical padding, for bands like a logo row or a short call to action. */
  tight?: boolean;
  /** Draws a hairline above the section, for two page-toned sections in a row. */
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
  tight = false,
  divided = false,
  labelledBy,
  className = '',
  innerClassName = '',
  children,
}: SectionProps) {
  return (
    <section
      id={id}
      aria-labelledby={labelledBy}
      className={`${tight ? 'section-tight' : 'section'} ${toneClass[tone]} ${
        divided ? 'border-t border-line' : ''
      } ${className}`}
    >
      <div className={`shell ${innerClassName}`}>{children}</div>
    </section>
  );
}
