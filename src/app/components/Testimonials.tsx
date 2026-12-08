import { ChevronDown } from 'lucide-react';
import { Section } from './Section';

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

/** Editorial quotes on ivory: one row per client, the company on the left, the quote large on the right. */
export function Testimonials() {
  return (
    <Section id="testimonials" tone="ivory" labelledBy="testimonials-title">
      <p className="eyebrow">Clients</p>
      <h2 id="testimonials-title" className="title mt-5">
        What clients say
      </h2>

      <ul className="mt-14 md:mt-20">
        {testimonials.map((t) => (
          <li key={t.company} className="border-t border-line-strong py-10 md:py-14">
            <figure className="grid gap-6 md:grid-cols-12 md:gap-x-8">
              <figcaption className="md:col-span-4 lg:col-span-3">
                <p className="hm-quote__company">{t.company}</p>
                <p className="mt-1 text-small text-muted">{t.role}</p>
              </figcaption>
              <div className="md:col-span-8 lg:col-span-9">
                <blockquote>
                  <p className="hm-quote">&ldquo;{t.pull}&rdquo;</p>
                </blockquote>
                <details className="group/full mt-6">
                  <summary className="inline-flex min-h-11 cursor-pointer list-none items-center gap-1.5 text-small font-medium text-text underline-offset-4 hover:underline [&::-webkit-details-marker]:hidden">
                    <span className="group-open/full:hidden">Full review</span>
                    <span className="hidden group-open/full:inline">Hide review</span>
                    <ChevronDown
                      className="h-4 w-4 transition-transform duration-200 group-open/full:rotate-180"
                      aria-hidden="true"
                    />
                  </summary>
                  <p className="fine mt-2">{t.program}</p>
                  <p className="mt-2 max-w-[44rem] text-small leading-relaxed text-muted">{t.quote}</p>
                </details>
              </div>
            </figure>
          </li>
        ))}
      </ul>
    </Section>
  );
}
