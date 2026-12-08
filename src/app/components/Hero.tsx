import { ArrowRight } from 'lucide-react';
import { eonHref, homeHref } from '../links';
import { Tilt } from './engine';
import { CallConsole, LiveCallMap } from './signature';

/*
 * The first screen (night, full viewport; the light page in the light theme): calls going out on a map behind the
 * console; the headline sits on the plain ground (on phones and tablets, a flat veil over the map) so it reads
 * perfectly; Eon's live call console floats on the right, leaning towards the cursor. Below xl the console moves under
 * the headline.
 */
export function Hero() {
  return (
    <section
      id="hero"
      aria-labelledby="hero-title"
      className="hm-hero on-dark on-night grain relative isolate overflow-hidden"
    >
      {/* The living backdrop. Decorative here: the console and the line carry the meaning. */}
      <div className="hm-hero__map" aria-hidden="true">
        <LiveCallMap density="hero" className="aspect-auto h-full" />
      </div>
      <div className="hm-hero__scrim" aria-hidden="true" />

      <div className="hm-hero__content shell relative grid min-h-[100svh] content-center gap-12 pb-16 pt-28 md:gap-16 md:pb-20 xl:grid-cols-12 xl:items-center xl:gap-x-8 xl:pt-24">
        <div className="xl:col-span-5">
          <p className="eyebrow">Applied AI consulting</p>
          <h1 id="hero-title" className="display mt-6">
            Put AI to work.
          </h1>
          <p className="lead mt-8 max-w-[30rem]">
            We train your teams, prepare your data and run agents that work inside your tools.
          </p>
          <div className="mt-10 flex flex-col gap-3 sm:flex-row">
            <a href={homeHref('contact')} className="btn btn-light btn-lg btn-pill">
              Book a call
            </a>
            <a href={eonHref()} className="btn btn-on-dark btn-lg btn-pill">
              See Eon
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </div>

        <figure className="w-full max-w-[46rem] xl:col-span-7 xl:max-w-none xl:pl-6">
          <figcaption className="mb-4 flex items-center gap-2.5 text-small font-medium text-gold-light">
            <span className="live-dot is-live" aria-hidden="true" />
            Eon, in production
          </figcaption>
          <Tilt max={3} className="hm-hero__console">
            <CallConsole scenario="hotel-fr" />
          </Tilt>
        </figure>
      </div>
    </section>
  );
}
