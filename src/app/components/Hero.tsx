import { ArrowRight } from 'lucide-react';
import { eonHref, homeHref } from '../links';
import { CallTicker } from './eon/CallTicker';
import { Reveal } from './motion';

/** A deep-ink band: the headline at once, and Eon's call card looping beside it as the proof that it is live. */
export function Hero() {
  return (
    <section id="hero" aria-labelledby="hero-title" className="on-dark">
      <div className="shell grid gap-12 pb-16 pt-14 md:pb-24 md:pt-20 lg:grid-cols-12 lg:items-center lg:gap-x-8 lg:pb-28 lg:pt-24">
        <div className="lg:col-span-7">
          <p className="eyebrow">Applied AI consulting</p>
          <h1 id="hero-title" className="h-display mt-6 max-w-[14ch]">
            Put AI to work in your operations.
          </h1>
          <span className="rule-gold mt-10" aria-hidden="true" />
          <p className="lead mt-6 max-w-[32rem]">
            We train your teams, prepare your tools and data, and run agents that do real work.
          </p>
          <div className="mt-10 flex flex-col gap-3 sm:flex-row">
            <a href={homeHref('contact')} className="btn btn-light btn-lg">
              Book a call
            </a>
            <a href={eonHref()} className="btn btn-on-dark btn-lg">
              See Eon
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </div>

        <div className="w-full max-w-[28rem] lg:col-span-5 lg:justify-self-end">
          <div className="mb-3 flex items-center justify-between gap-4" data-tone="dark">
            <p className="flex items-center gap-2.5 text-small font-medium text-gold-light">
              <span className="live-dot" aria-hidden="true" />
              Eon, in production
            </p>
            <p className="vx-example">
              Example
            </p>
          </div>
          <Reveal fade>
            <CallTicker variant="light" />
          </Reveal>
        </div>
      </div>
    </section>
  );
}
