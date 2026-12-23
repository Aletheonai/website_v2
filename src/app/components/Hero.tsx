import { ArrowRight } from 'lucide-react';
import { eonHref, homeHref } from '../links';
import { CallConsole } from './signature';

/*
 * The first screen, on the page ground: two mono labels, the headline across the page, the lead and the two actions in
 * one row, then Eon's live call on a full-width stage. The section pads its own top by the header's height.
 */
export function Hero() {
  return (
    <section id="hero" aria-labelledby="hero-title" className="paper">
      <div className="hm-hero shell">
        <div className="flex justify-between gap-4">
          <p className="label">Applied AI consulting</p>
          <p className="label label-faint hidden sm:block">Align · Prepare · Operate</p>
        </div>

        <h1 id="hero-title" className="display-hero hm-hero__title">
          Put AI to work.
        </h1>

        <div className="hm-hero__row">
          <p className="lead hm-hero__lead">
            We train your teams, prepare your data and run agents that work inside your tools.
          </p>
          <div className="hm-hero__actions">
            <a href={homeHref('contact')} className="btn btn-primary btn-lg">
              Book a call
            </a>
            <a href={eonHref()} className="btn btn-outline btn-lg">
              See Eon
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </div>

        <div className="hm-hero__stage">
          <CallConsole variant="wide" action={{ label: 'Hear a call', href: eonHref('demo') }} />
        </div>
      </div>
    </section>
  );
}
