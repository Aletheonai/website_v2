import { Section } from '../../app/components/Section';
import { CallTicker } from '../../app/components/eon/CallTicker';
import { CountTile } from '../../app/components/visuals';
import { bookDemoHref, demoHref } from '../hrefs';

/*
 * The hero: a deep-ink band. Name, one line, the two actions, and a call going on beside them (CallTicker, the page's
 * one looping moment). Under it the facts as the platform's dashboard figures. Sources: DOCS/4_Product_overview
 * (in production, 36 languages / 5 on live calls, the eight booking checks, 9:00–18:00 local time).
 */
export function Overview() {
  return (
    <Section id="overview" tone="dark" labelledBy="overview-title" className="!pb-12 md:!pb-16 !pt-14 md:!pt-20">
      <div className="grid gap-x-8 gap-y-12 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-6 xl:col-span-7">
          <p className="flex items-center gap-2.5 text-sm font-semibold text-gold-light">
            <span className="live-dot is-live" aria-hidden="true" />
            In production
          </p>
          <h1 id="overview-title" className="mt-6">
            <span className="h-display block text-white">Eon</span>
            <span className="h-section mt-3 block max-w-[18ch] text-menu-text">
              The phone agent that checks the details for you.
            </span>
          </h1>
          <p className="lead mt-6">Eon calls everyone on your list, confirms only what it is sure of, and writes the result back.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href={bookDemoHref} className="btn btn-light">
              Book a demo
            </a>
            <a href={demoHref} className="btn btn-on-dark">
              Watch a call
            </a>
          </div>
        </div>

        <div className="lg:col-span-6 xl:col-span-5">
          <CallTicker className="mx-auto lg:mr-0" />
        </div>
      </div>

      <div className="vx-counts eon-hero-counts mt-12 border-t border-menu-line pt-4 md:mt-20 md:pt-8" data-tone="dark">
        <CountTile theme="dark" label="Languages" value="36" sub="5 proven on live calls" />
        <CountTile theme="dark" label="Details checked" value="8" sub="On every booking" delay={120} />
        <div className="vx-count" data-tone="dark">
          <p className="vx-count__label">Calling hours</p>
          <p className="vx-count__value tabular-nums">9:00–18:00</p>
          <p className="vx-count__sub">Local time where it calls</p>
        </div>
      </div>
    </Section>
  );
}
