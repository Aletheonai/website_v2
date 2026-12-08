import { ArrowLeft, ArrowRight } from 'lucide-react';
import { Section } from '../../app/components/Section';
import { DrawPath, DrawRule, InView } from '../../app/components/motion';
import '../../app/components/visuals/visuals.css';
import { Head } from './Head';

/*
 * A plain system diagram: your system ⇄ Eon ⇄ phone lines, your team under Eon. The connectors draw themselves once,
 * left to right, then down. Generic on purpose: no vendor or system names. Source: DOCS/4_Product_overview (Access,
 * updates written back as a note, Excel export) and the one-pagers (our line or the client's office lines).
 * Wide screens: one row plus the team node under Eon. Phones: a column.
 */

function Node({ eyebrow, title, eon = false }: { eyebrow: string; title: string; eon?: boolean }) {
  return (
    <div className={`eon-node ${eon ? 'eon-node--eon' : ''}`}>
      <p className={`eyebrow ${eon ? '!text-royal-faint' : ''}`}>{eyebrow}</p>
      <h3 className={`mt-1.5 font-semibold ${eon ? 'text-[1.5rem] leading-tight tracking-[-0.02em]' : 'text-[1.0625rem]'}`}>
        {title}
      </h3>
    </div>
  );
}

/** A connector with what passes along it. Horizontal from lg, vertical below. */
function Link({ there, back, delay }: { there: string; back?: string; delay: number }) {
  return (
    <div className="flex items-center gap-4 py-2 pl-6 lg:flex-col lg:items-stretch lg:justify-center lg:gap-2 lg:px-0 lg:py-0">
      <svg aria-hidden="true" viewBox="0 0 2 56" className="h-14 w-0.5 flex-none overflow-visible lg:hidden">
        <DrawPath scoped d="M1 0V56" className="stroke-royal-400" strokeWidth={1.5} delay={delay} />
      </svg>
      <span className="fine flex items-center gap-1.5 lg:justify-center">
        <ArrowRight aria-hidden="true" className="hidden size-3.5 lg:block" />
        {there}
      </span>
      <DrawRule scoped className="hidden h-[1.5px] w-full bg-royal-400 lg:block" delay={delay} />
      {back && (
        <span className="fine hidden items-center gap-1.5 lg:flex lg:justify-center">
          <ArrowLeft aria-hidden="true" className="size-3.5" />
          {back}
        </span>
      )}
      {back && <span className="fine lg:hidden">· {back}</span>}
    </div>
  );
}

export function Integrations() {
  return (
    <Section id="integrations" labelledBy="integrations-title">
      <Head id="integrations-title" eyebrow="Integrations" title="Works inside the systems you already use." />

      <InView className="mt-12 md:mt-16" role="group" aria-label="How Eon connects to your systems">
        <div className="grid lg:grid-cols-[1fr_12rem_1fr_12rem_1fr]">
          <Node eyebrow="Your system" title="CRM or booking system" />
          <Link there="Today's list" back="The result, as a note" delay={0} />
          <Node eon eyebrow="Aletheon AI" title="Eon" />
          <Link there="Calls out" back="On our line or yours" delay={350} />
          <Node eyebrow="Phone lines" title="The people on your list" />
        </div>

        <div className="grid lg:grid-cols-[1fr_12rem_1fr_12rem_1fr]">
          <div className="lg:col-start-3">
            <div className="flex items-center gap-4 py-2 pl-6">
              <svg aria-hidden="true" viewBox="0 0 2 56" className="h-14 w-0.5 flex-none overflow-visible">
                <DrawPath scoped d="M1 0V56" className="stroke-royal-400" strokeWidth={1.5} delay={700} />
              </svg>
              <span className="fine">From Eon: live and in writing</span>
            </div>
            <div className="eon-node">
              <p className="eyebrow">Your team</p>
              <h3 className="mt-1.5 text-[1.0625rem] font-semibold">One web platform</h3>
              <ul className="vx-chips mt-3">
                {['Live view', 'Review', 'Tickets', 'Excel export'].map((item) => (
                  <li key={item} className="vx-chip">
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </InView>
    </Section>
  );
}
