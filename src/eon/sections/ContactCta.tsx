import { ArrowRight } from 'lucide-react';
import { Section } from '../../app/components/Section';
import { bookDemoHref } from '../hrefs';

/** The closing band: one line, one action. Obsidian in both themes, joined to the footer below it. */
export function ContactCta() {
  return (
    <Section
      id="contact-cta"
      tone="obsidian"
      flush
      className="eon-close"
      labelledBy="contact-cta-title"
      innerClassName="flex flex-wrap items-end justify-between gap-8"
    >
      <h2 id="contact-cta-title" className="display-close max-w-[51.25rem]">
        See Eon on a call from your own list.
      </h2>
      <a href={bookDemoHref} className="btn btn-stage btn-lg">
        Book a demo
        <ArrowRight className="size-4" aria-hidden="true" />
      </a>
    </Section>
  );
}
