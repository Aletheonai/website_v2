import { Section } from '../../app/components/Section';
import { DrawRule, InView } from '../../app/components/motion';
import { Head } from './Head';

/*
 * The rollout as a timeline: three stages along one gold line, the third split into how much of the list Eon handles
 * alone, then the documented durations as bars on a scale of weeks. Source: the product brief ("Starting with a new
 * client": about six to eight weeks for the same job, three to four months for a new kind of call) and the product
 * overview (Deployment: three stages, each after the last is reviewed with the client).
 */
const STAGES = [
  { title: 'We map your call', text: 'What to check, with your team.' },
  { title: 'We connect and test', text: 'Tested on your own phones.' },
  { title: 'We go live in stages', text: 'Each step after a review with you.' },
];

const LIVE = ['Your team reviews every result', 'Eon alone on part of the list', 'Then on all of it'];

/** Weeks on the scale. */
const SCALE = 18;
const SPANS = [
  { figure: '6–8 weeks', text: 'The same call, for a new client', from: 6, to: 8 },
  { figure: '3–4 months', text: 'A new kind of call, built with you', from: 13, to: 17 },
];

const pct = (weeks: number) => `${(weeks / SCALE) * 100}%`;

export function Rollout() {
  return (
    <Section id="rollout" labelledBy="rollout-title">
      <Head id="rollout-title" eyebrow="How we start" title="From your list to live calls, in stages." />

      <InView as="ol" className="mt-12 grid gap-x-8 gap-y-10 md:mt-16 md:grid-cols-3">
        {STAGES.map((stage, i) => (
          <li key={stage.title}>
            <div className="h-0.5 bg-line" aria-hidden="true">
              <DrawRule scoped className="h-full w-full bg-gold" delay={i * 450} />
            </div>
            <p className="mt-5 text-sm font-semibold tabular-nums text-gold-ink">Stage {i + 1}</p>
            <h3 className="h-card mt-1.5">{stage.title}</h3>
            <p className="mt-1.5 text-muted">{stage.text}</p>
            {i === 2 && (
              <ol className="mt-5 space-y-3">
                {LIVE.map((label, j) => (
                  <li key={label} className="text-sm">
                    <span className="block text-muted">{label}</span>
                    <span className="mt-1.5 grid grid-cols-3 gap-1" aria-hidden="true">
                      {LIVE.map((_, k) => (
                        <span key={k} className="eon-span !h-1.5 block">
                          {k <= j && <DrawRule scoped className="w-full bg-royal" delay={1000 + j * 300 + k * 80} />}
                        </span>
                      ))}
                    </span>
                  </li>
                ))}
              </ol>
            )}
          </li>
        ))}
      </InView>

      <InView className="mt-16 border-t border-line pt-8 md:mt-20" role="group" aria-label="How long a rollout takes">
        <dl className="grid gap-8">
          {SPANS.map((span, i) => (
            <div key={span.figure} className="grid gap-x-8 gap-y-3 md:grid-cols-12 md:items-center">
              <dt className="md:col-span-4">
                <span className="stat block !text-[clamp(1.75rem,1.4rem+1.2vw,2.5rem)]">{span.figure}</span>
                <span className="mt-1 block text-muted">{span.text}</span>
              </dt>
              <dd className="md:col-span-8" aria-hidden="true">
                <span className="eon-span block">
                  <DrawRule scoped className="bg-royal" style={{ width: pct(span.from) }} delay={i * 300} />
                  <DrawRule
                    scoped
                    className="bg-royal-400"
                    style={{ left: pct(span.from), width: pct(span.to - span.from) }}
                    delay={i * 300 + 700}
                  />
                </span>
              </dd>
            </div>
          ))}
        </dl>
          <div aria-hidden="true" className="mt-3 hidden md:grid md:grid-cols-12 md:gap-x-8">
            <div className="fine relative h-5 md:col-span-8 md:col-start-5">
              {[0, 4, 8, 12, 16].map((w) => (
                <span key={w} className="absolute -translate-x-1/2 tabular-nums first:translate-x-0" style={{ left: pct(w) }}>
                  {w === 0 ? 'Start' : `${w} wk`}
                </span>
              ))}
            </div>
          </div>
      </InView>
    </Section>
  );
}
