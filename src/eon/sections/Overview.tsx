import { ArrowRight, Play } from 'lucide-react';
import { playDemoWithSound } from '../../app/components/eon/demoControl';
import { Tilt } from '../../app/components/engine';
import { CallConsole } from '../../app/components/signature';
import { bookDemoHref, playerHref } from '../hrefs';

/*
 * The hero: the name, one promise, two actions and the facts on the left; the live call console (leaning towards the
 * cursor) on the right. Side by side from 740px, so an iPad in portrait reads like a laptop; stacked on phones.
 * "Hear a call" jumps to the call player and starts it with sound (the click is what lets the browser play it).
 * Sources: DOCS/4_Product_overview (36 languages; calling hours, callbacks and the details checked are set per client).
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
    <section id="overview" aria-labelledby="overview-title" className="eon-hero">
      <div className="shell eon-hero__grid">
        <div className="min-w-0">
          <p className="eon-hero__by">Phone agent by Aletheon AI</p>
          <h1 id="overview-title" className="display-name eon-hero__name">
            Eon
          </h1>
          <p className="eon-hero__lead">
            The phone agent that makes and answers your calls, checks every detail and writes the result back.
          </p>
          <div className="eon-hero__actions">
            <a href={bookDemoHref} className="btn btn-primary btn-lg">
              Book a demo
              <ArrowRight className="size-4" aria-hidden="true" />
            </a>
            <a href={playerHref} onClick={playDemoWithSound} className="btn btn-outline btn-lg">
              <Play className="size-3.5" fill="currentColor" aria-hidden="true" />
              Hear a call
            </a>
          </div>

          <dl className="eon-facts">
            {FACTS.map((fact) => (
              <div key={fact.label} className="eon-fact">
                <dt className="label label-faint">{fact.label}</dt>
                <dd className="eon-fact__value">{fact.value}</dd>
                {fact.note && <dd className="eon-fact__note">{fact.note}</dd>}
              </div>
            ))}
          </dl>
        </div>

        <Tilt max={3} className="min-w-0">
          <CallConsole scenario="claim-it" />
        </Tilt>
      </div>
    </section>
  );
}
