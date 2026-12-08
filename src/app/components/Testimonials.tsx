import { ChevronDown } from 'lucide-react';
import { Stagger } from './motion';
import { Section } from './Section';
import { SectionHeader } from './SectionHeader';

// Real reviews, quoted as published. `pull` is a sentence from `quote`.
const testimonials = [
  {
    company: 'Café Najjar',
    role: 'L&D Director',
    program: 'Generative AI and Data Analysis training',
    pull: 'In a time where everything is driven by AI, this training is truly a must.',
    quote:
      'We attended the Generative AI and Data Analysis training. Thank you, Aletheon, for these three amazing days! We truly delved into AI and gained numerous practical insights. The interaction and passion you brought to the sessions were both memorable and highly beneficial. In a time where everything is driven by AI, this training is truly a must.',
  },
  {
    company: 'e-world',
    role: 'Chief Executive Officer',
    program: 'Prompt Engineering for AI training, delivered for CMA CGM',
    pull: 'Participants displayed unmatched zeal, commitment, and an insatiable curiosity.',
    quote:
      'Today, e-world beams with pride as we wrap up Prompt Engineering for AI training for our esteemed client, CMA CGM. Under the expert guidance of Aletheon, participants displayed unmatched zeal, commitment, and an insatiable curiosity. To all our stellar students: Your AI journey is just taking off! With the vast universe of prompt engineering ahead. Stay ignited, keep the questions coming, and forge ahead in the AI frontier!',
  },
  {
    company: 'CMA CGM',
    role: 'Senior Data Engineer',
    program: 'Prompt Engineering for AI certification',
    pull: 'Standing as one of the pioneers in Lebanon to attain this accolade fills me with immense pride.',
    quote:
      "Unlocking Achievement: Prompt Engineering Certification feat. Aletheon With great enthusiasm, I share the successful completion of the Prompt Engineering for AI certification, guided by Aletheon. Standing as one of the pioneers in Lebanon to attain this accolade fills me with immense pride. Under Aletheon's mentorship, I've cultivated a deep understanding of AI and chatbot technologies, positioning myself to drive innovation and shape the AI landscape.",
  },
];

export function Testimonials() {
  return (
    <Section id="testimonials" tone="ivory" labelledBy="testimonials-title">
      <SectionHeader id="testimonials-title" eyebrow="Clients" title="What clients say" />

      <Stagger as="ul" step={120} className="mt-12 grid gap-x-8 md:mt-16 lg:grid-cols-3">
        {testimonials.map((t) => (
          <li key={t.company} className="border-t border-line-strong py-8 lg:pb-0">
            <figure className="flex h-full flex-col">
              <span
                className="block h-10 select-none text-[4.5rem] font-medium leading-[1] text-gold-ink"
                aria-hidden="true"
              >
                &ldquo;
              </span>
              <blockquote className="mt-2 flex-1">
                <p className="text-[1.375rem] leading-[1.4] tracking-[-0.012em] text-text">{t.pull}</p>
              </blockquote>
              <figcaption className="mt-8">
                <p className="font-semibold">{t.role}</p>
                <p className="text-muted">{t.company}</p>
              </figcaption>
              <details className="group/full mt-6">
                <summary className="inline-flex min-h-11 cursor-pointer list-none items-center gap-1.5 text-small font-medium text-royal hover:underline [&::-webkit-details-marker]:hidden">
                  <span className="group-open/full:hidden">Read the full review</span>
                  <span className="hidden group-open/full:inline">Hide the full review</span>
                  <ChevronDown
                    className="h-4 w-4 transition-transform duration-200 group-open/full:rotate-180"
                    aria-hidden="true"
                  />
                </summary>
                <p className="fine mt-2">{t.program}</p>
                <p className="mt-2 text-small leading-relaxed text-muted">{t.quote}</p>
              </details>
            </figure>
          </li>
        ))}
      </Stagger>
    </Section>
  );
}
