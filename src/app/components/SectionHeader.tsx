import type { ReactNode } from 'react';

type SectionHeaderProps = {
  /** Id of the h2, for the section's aria-labelledby. */
  id: string;
  eyebrow?: ReactNode;
  title: string;
  intro?: string;
  className?: string;
};

/** Eyebrow, h2 and a short intro: headline on the left, intro beside it from md up. */
export function SectionHeader({ id, eyebrow, title, intro, className = '' }: SectionHeaderProps) {
  return (
    <div className={`grid gap-6 md:grid-cols-12 md:items-end md:gap-x-8 ${className}`}>
      <div className="md:col-span-7">
        {eyebrow && <p className="eyebrow mb-4">{eyebrow}</p>}
        <h2 id={id} className="h-section">
          {title}
        </h2>
      </div>
      {intro && <p className="lead md:col-span-5">{intro}</p>}
    </div>
  );
}
