import { ArrowRight } from 'lucide-react';
import { Section } from '../../app/components/Section';
import { bookDemoHref } from '../hrefs';

/** The closing band: one line, one pill action. */
export function ContactCta() {
  return (
    <Section
      id="contact-cta"
      tone="royal"
      labelledBy="contact-cta-title"
      innerClassName="flex flex-col items-start gap-10 md:flex-row md:items-end md:justify-between"
    >
      <h2 id="contact-cta-title" className="title max-w-[16ch]">
        See Eon on a call from your own list.
      </h2>
      <a href={bookDemoHref} className="btn btn-light btn-lg btn-pill nudge">
        Book a demo
        <ArrowRight className="size-4" aria-hidden="true" />
      </a>
    </Section>
  );
}
