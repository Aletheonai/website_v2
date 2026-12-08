import { Section } from '../../app/components/Section';
import { Head } from './Head';

// Source: the one-pagers ("How we start") and the pitch deck. Timelines as documented.
const steps = [
  {
    title: 'We map your call',
    text: 'The record, its details and the possible answers, with the people who make the call today.',
  },
  {
    title: 'We connect and test',
    text: 'Eon is connected to your system and phone lines, then tested on your own phones.',
  },
  {
    title: 'We go live in stages',
    stages: [
      'Your team reviews every result',
      'Eon works alone on part of the list',
      'Then on all of it',
    ],
  },
];

const timelines = [
  { figure: '6–8 weeks', text: 'Hotel reconfirmation, with a new booking system' },
  { figure: '3–4 months', text: 'A new kind of call, built with you' },
];

export function Rollout() {
  return (
    <Section id="rollout" labelledBy="rollout-title">
      <Head
        id="rollout-title"
        eyebrow="How we start"
        title="From your list to live calls, in stages."
        intro="We build each rollout with your team. Each stage starts only after the last one is reviewed with you."
      />

      <ol className="mt-12 grid gap-x-8 md:mt-16 md:grid-cols-3">
        {steps.map((step, i) => (
          <li key={step.title} className="border-t-2 border-royal pb-8 pt-6 md:pb-0">
            <span className="stat block text-royal">{i + 1}</span>
            <h3 className="h-card mt-6">{step.title}</h3>
            {step.text && <p className="mt-2 text-muted">{step.text}</p>}
            {step.stages && (
              <ol className="mt-3 hairlines">
                {step.stages.map((stage, j) => (
                  <li key={stage} className="flex gap-3 py-2.5 text-muted">
                    <span className="w-4 flex-none tabular-nums text-faint">{String.fromCharCode(97 + j)}</span>
                    {stage}
                  </li>
                ))}
              </ol>
            )}
          </li>
        ))}
      </ol>

      <dl className="mt-12 grid gap-x-8 gap-y-6 border-t border-line pt-8 md:mt-16 md:grid-cols-2 lg:grid-cols-3">
        {timelines.map((t) => (
          <div key={t.figure}>
            <dt>
              <span className="eyebrow block">About</span>
              <span className="stat mt-2 block">{t.figure}</span>
            </dt>
            <dd className="mt-3 text-muted">{t.text}</dd>
          </div>
        ))}
      </dl>
    </Section>
  );
}
