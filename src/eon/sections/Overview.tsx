import { ArrowRight, Play } from 'lucide-react';
import { Tilt } from '../../app/components/engine';
import { CallConsole } from '../../app/components/signature';
import { bookDemoHref, demoHref } from '../hrefs';

/*
 * The hero: a full-viewport night band. The name, one promise, two pill actions, and a call in Turkish (the
 * CallConsole, leaning towards the cursor) as the dominant visual. The facts sit under the actions as a strip of the
 * platform's figures. Sources: DOCS/4_Product_overview (36 languages; calling hours, callbacks and the details checked
 * are set per client).
 */
const FACTS: { value: string; label: string; note?: string }[] = [
  { value: '36', label: 'Languages' },
  {
    value: 'Highly customizable',
    label: 'Your rules',
    note: 'Local calling hours, calling back when asked, the details it checks.',
  },
];

export function Overview() {
  return (
    <section
      id="overview"
      aria-labelledby="overview-title"
      className="eon-hero on-dark on-night relative flex min-h-svh items-center pb-14 pt-28 md:pb-20 lg:pt-24"
    >
      <div className="shell grid w-full gap-x-10 gap-y-14 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-5">
          <p className="text-sm font-medium text-accent">Phone agent by Aletheon AI</p>
          <h1 id="overview-title" className="display eon-hero__name mt-4 text-ink-text">
            Eon
          </h1>
          <p className="lead mt-6 max-w-[27rem]">
            The phone agent that makes and answers your calls, checks every detail and writes the result back.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <a href={bookDemoHref} className="btn btn-light btn-pill nudge">
              Book a demo
              <ArrowRight className="size-4" aria-hidden="true" />
            </a>
            <a href={demoHref} className="btn btn-on-dark btn-pill">
              <Play className="size-3.5" aria-hidden="true" />
              Watch a call
            </a>
          </div>

          <dl className="eon-facts mt-12 lg:mt-16">
            {FACTS.map((fact) => (
              <div key={fact.label} className="eon-fact">
                <dt className="eon-fact__label">{fact.label}</dt>
                <dd className="eon-fact__value">{fact.value}</dd>
                {fact.note && <dd className="eon-fact__note">{fact.note}</dd>}
              </div>
            ))}
          </dl>
        </div>

        <div className="lg:col-span-7">
          <Tilt max={3} className="eon-hero__console">
            <CallConsole scenario="claim-it" />
          </Tilt>
        </div>
      </div>
    </section>
  );
}
