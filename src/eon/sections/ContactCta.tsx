import { Section } from '../../app/components/Section';
import { bookDemoHref } from '../hrefs';

export function ContactCta() {
  return (
    <Section
      id="contact-cta"
      tone="dark"
      tight
      labelledBy="contact-cta-title"
      innerClassName="flex flex-col gap-8 md:flex-row md:items-center md:justify-between"
    >
      <h2 id="contact-cta-title" className="h-section max-w-2xl text-white">
        See Eon on a call from your own list.
      </h2>
      <a href={bookDemoHref} className="btn btn-light btn-lg self-start md:self-auto">
        Book a demo
      </a>
    </Section>
  );
}
