import type { ReactNode } from 'react';

type HeadProps = {
  /** Id of the h2, for the section's aria-labelledby. */
  id: string;
  eyebrow: string;
  title: string;
  intro?: ReactNode;
  className?: string;
};

/** The Eon page's section head: eyebrow and h2 on the left, a short intro beside them from lg up. */
export function Head({ id, eyebrow, title, intro, className = '' }: HeadProps) {
  return (
    <div className={`grid gap-x-8 gap-y-5 lg:grid-cols-12 lg:items-end ${className}`}>
      <div className="lg:col-span-7">
        <p className="eyebrow">{eyebrow}</p>
        <h2 id={id} className="h-section mt-4">
          {title}
        </h2>
      </div>
      {intro && <p className="lead lg:col-span-5">{intro}</p>}
    </div>
  );
}
