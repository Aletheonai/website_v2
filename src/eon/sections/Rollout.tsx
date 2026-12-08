import { Section } from '../../app/components/Section';
import { DrawRule, Stagger } from '../../app/components/motion';

/*
 * The rollout in three numbered chapters, then the two documented durations as big figures. Source: the product
 * brief ("Starting with a new client": we map the call with the client's team, connect and test on their own phones,
 * go live in stages, each after a review together; about six to eight weeks for the same job, three to four months
 * for a new kind of call, built with a first client).
 */
const CHAPTERS = [
  { title: 'We map your call', line: 'What to check and in which order, with your team.' },
  { title: 'We connect and test', line: 'On your system, then on your own phones.' },
  { title: 'We go live in stages', line: 'Your team reviews every result, then Eon takes more of the list.' },
];

const SPANS = [
  { figure: '6–8', unit: 'weeks', line: 'The same call, for a new client' },
  { figure: '3–4', unit: 'months', line: 'A new kind of call, built with you' },
];

export function Rollout() {
  return (
    <Section id="rollout" tone="ivory" divided labelledBy="rollout-title">
      <h2 id="rollout-title" className="title max-w-[15ch]">
        From your list to live calls, in stages.
      </h2>

      <Stagger as="ol" className="mt-14 grid gap-x-10 gap-y-12 md:mt-20 md:grid-cols-3">
        {CHAPTERS.map((chapter, i) => (
          <li key={chapter.title} className="border-t border-line pt-6">
            <p className="numeral eon-chapter-numeral" aria-hidden="true">
              {String(i + 1).padStart(2, '0')}
            </p>
            <h3 className="h-card mt-6">{chapter.title}</h3>
            <p className="mt-2 max-w-[22rem] text-muted">{chapter.line}</p>
          </li>
        ))}
      </Stagger>

      <div className="mt-16 grid gap-x-10 gap-y-10 border-t border-line pt-10 md:mt-24 md:grid-cols-3 md:pt-14">
        <dl className="grid gap-x-10 gap-y-10 sm:grid-cols-2 md:col-span-2">
        {SPANS.map((span) => (
          <div key={span.unit}>
            <dt className="sr-only">{span.line}</dt>
            <dd>
              <span className="flex items-baseline gap-3">
                <span className="numeral">{span.figure}</span>
                <span className="eon-numeral-label">{span.unit}</span>
              </span>
              <DrawRule className="mt-5 h-0.5 w-8 bg-accent-fill" />
              <span aria-hidden="true" className="mt-4 block text-muted">
                {span.line}
              </span>
            </dd>
          </div>
        ))}
        </dl>
        <p className="fine max-w-[18rem] self-end">Each stage starts after we review the last one together.</p>
      </div>
    </Section>
  );
}
