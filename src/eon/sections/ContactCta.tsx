import { ArrowRight } from 'lucide-react';
import { Section } from '../../app/components/Section';
import { DrawRule } from '../../app/components/motion';
import { bookDemoHref } from '../hrefs';

/** The closing band: royal (the page's one feature band besides the hero), one line, one action. */
export function ContactCta() {
  return (
    <Section
      id="contact-cta"
      tone="royal"
      tight
      labelledBy="contact-cta-title"
      innerClassName="flex flex-col gap-8 md:flex-row md:items-end md:justify-between"
    >
      <div>
        <DrawRule className="h-0.5 w-8 bg-gold" />
        <h2 id="contact-cta-title" className="h-section mt-6 max-w-2xl text-white">
          See Eon on a call from your own list.
        </h2>
      </div>
      <a href={bookDemoHref} className="btn btn-light btn-lg self-start md:self-auto">
        Book a demo
        <ArrowRight className="size-4" aria-hidden="true" />
      </a>
    </Section>
  );
}
