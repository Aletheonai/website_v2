import { ArrowRight } from 'lucide-react';
import { eonHref } from '../../links';
import { CallSnapshot } from '../eon/CallDemo';
import { Reveal } from '../motion';
import { Section } from '../Section';
import { CountTile, LanguageChips } from '../visuals';

/**
 * Home page block for Eon, the phone agent: a line, the languages proven on live calls, a finished call, and a day's
 * figures as the dashboard shows them (marked Example).
 */
export function EonTeaser() {
  return (
    <Section id="eon" labelledBy="eon-title">
      <div className="grid gap-12 lg:grid-cols-12 lg:items-center lg:gap-x-8">
        <div className="lg:col-span-5">
          <p className="eyebrow flex items-center gap-2.5">
            <span className="live-dot" aria-hidden="true" />
            In production
          </p>
          <h2 id="eon-title" className="h-section mt-4">
            Eon, our phone agent
          </h2>
          <p className="lead mt-6">
            Eon calls each business on your list, checks the details and writes the result back to your system.
          </p>

          <p className="fine mt-10">Tested on live calls</p>
          <LanguageChips more="36 languages" label="Languages tested on live calls" className="mt-3" />

          <a href={eonHref()} className="btn btn-ghost mt-10">
            See how Eon works
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>

        <Reveal fade className="lg:col-span-7 lg:flex lg:justify-end">
          <CallSnapshot className="w-full lg:max-w-[35rem]" />
        </Reveal>
      </div>

      <div className="mt-14 border-t border-line pt-8 md:mt-20">
        <p className="vx-example">Example · one day of calls</p>
        <div className="vx-counts mt-4">
          <CountTile label="Bookings called" value="124" sub="at 41 hotels abroad" />
          <CountTile label="Confirmed" value="112" sub="written back" tone="ok" delay={120} />
          <CountTile label="Differences found" value="9" sub="waiting for your review" tone="attn" delay={240} />
          <CountTile label="No answer" value="3" sub="Eon tries again later" delay={360} />
        </div>
      </div>
    </Section>
  );
}
