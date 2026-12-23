import type { ReactNode } from 'react';
import { ArrowRight } from 'lucide-react';
import { eonHref } from '../../links';
import { ChapterHead } from '../ChapterHead';
import { CountUp } from '../motion';
import { Section } from '../Section';
import { LiveCallMap } from '../signature';

const facts: { label: string; value: ReactNode; line: string; figure?: boolean }[] = [
  { label: 'Languages', value: <CountUp value="36" />, line: 'Calls in the local language.', figure: true },
  { label: 'Calls', value: 'In and out', line: 'It makes calls and answers them.' },
  { label: 'Your rules', value: 'Customizable', line: 'Calling hours, callbacks, the details it checks.' },
  { label: 'Result', value: 'Written back', line: 'A note, a status and a follow-up when needed.' },
];

/** The Eon band: the title and one line, calls going out on the live world map, four facts. The Eon page tells the rest. */
export function EonProof() {
  return (
    <Section id="eon" tone="band" labelledBy="eon-title">
      <ChapterHead num="02" label="Product" note="Phone agent" />

      <div className="hm-eon__head">
        <h2 id="eon-title" className="title">
          Eon, our phone agent
        </h2>
        <div className="hm-eon__intro">
          <p className="lead lead-sm">It calls and answers for you, checks the details and writes the result back.</p>
          <a href={eonHref()} className="link-action link-gold mt-2">
            See how Eon works
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>
      </div>

      <div className="hm-eon__map">
        <LiveCallMap density="section" className="lg:aspect-[5/2]" />
      </div>

      <dl className="hm-facts">
        {facts.map((fact) => (
          <div key={fact.label} className="hm-fact">
            <dt className="label label-faint">{fact.label}</dt>
            <dd className={`hm-fact__value ${fact.figure ? 'hm-fact__value--figure' : ''}`}>{fact.value}</dd>
            <dd className="hm-fact__line">{fact.line}</dd>
          </div>
        ))}
      </dl>
    </Section>
  );
}
