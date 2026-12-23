import { ChevronDown } from 'lucide-react';
import { ChapterHead } from './ChapterHead';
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

type Testimonial = (typeof testimonials)[number];

/** The whole review, folded under its quote. */
function FullReview({ t }: { t: Testimonial }) {
  return (
    <details className="group/full mt-3">
      <summary
        aria-label={`Full review, ${t.company}`}
        className="inline-flex min-h-11 cursor-pointer list-none items-center gap-1.5 text-small font-medium text-text underline-offset-4 hover:underline [&::-webkit-details-marker]:hidden"
      >
        <span className="group-open/full:hidden">Full review</span>
        <span className="hidden group-open/full:inline">Hide review</span>
        <ChevronDown
          className="h-4 w-4 transition-transform duration-200 group-open/full:rotate-180"
          aria-hidden="true"
        />
      </summary>
      <p className="fine mt-1">{t.program}</p>
      <p className="mt-2 max-w-[44rem] text-small leading-relaxed text-muted">{t.quote}</p>
    </details>
  );
}

/** Chapter 03: one quote large on the left, the two others on the right, a hairline between them. */
export function Testimonials() {
  const [featured, ...others] = testimonials;
  return (
    <Section id="testimonials" tone="page" labelledBy="testimonials-title">
      <ChapterHead
        num="03"
        label="Clients"
        note="Quoted as published"
        title="What clients say"
        titleId="testimonials-title"
      />

      <div className="hm-quotes">
        <figure className="min-w-0">
          <blockquote>
            <p className="hm-quote hm-quote--featured">&ldquo;{featured.pull}&rdquo;</p>
          </blockquote>
          <figcaption className="mt-8 flex items-center gap-4 lg:mt-9">
            <span className="h-0.5 w-8 flex-none bg-accent-ink" aria-hidden="true" />
            <span>
              <strong className="block text-[1.0625rem] font-semibold">{featured.company}</strong>
              <span className="text-[0.9375rem] text-muted">{featured.role}</span>
            </span>
          </figcaption>
          <FullReview t={featured} />
        </figure>

        <div className="hm-quotes__side">
          {others.map((t) => (
            <figure key={t.company}>
              <blockquote>
                <p className="hm-quote">&ldquo;{t.pull}&rdquo;</p>
              </blockquote>
              <figcaption className="mt-4 text-[0.9375rem] text-muted">
                <strong className="font-semibold text-text">{t.company}</strong> · {t.role}
              </figcaption>
              <FullReview t={t} />
            </figure>
          ))}
        </div>
      </div>
    </Section>
  );
}
