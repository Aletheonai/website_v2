import { ChapterHead } from '../../app/components/ChapterHead';
import { Section } from '../../app/components/Section';
import { Reveal } from '../../app/components/motion';

/*
 * A system diagram: your CRM and tools ⇄ Eon ⇄ phone lines (calls made and answered), your team under Eon. Each
 * connector is a hairline with small pulses travelling along it (what passes between the two), labelled in words.
 * Generic on purpose: no vendor or system names. Sources: DOCS/4_Product_overview (the list read from the client's
 * system, the result written back as a note, Excel export) and the one-pagers (our line or the client's office lines).
 * From 768px: one row with the team under Eon. On phones: a column. Reduced motion: the pulses rest on the line.
 */

type Dir = 'out' | 'back' | 'both';

function Wire({ label, back, dir = 'both', vertical = false }: { label: string; back?: string; dir?: Dir; vertical?: boolean }) {
  return (
    <div className={`eon-link ${vertical ? 'eon-link--v' : ''}`}>
      <span className="eon-link__label">{label}</span>
      <span className="eon-wire" data-dir={dir} aria-hidden="true">
        <span className="eon-wire__pulse" />
        <span className="eon-wire__pulse eon-wire__pulse--2" />
      </span>
      {back && <span className="eon-link__label eon-link__label--back">{back}</span>}
    </div>
  );
}

function Node({ kicker, title, note, eon = false }: { kicker: string; title: string; note?: string; eon?: boolean }) {
  return (
    <div className={eon ? 'stage eon-node eon-node--eon' : 'eon-node'}>
      <p className="label eon-node__kicker">
        {eon && <span className="live-dot is-live" aria-hidden="true" />}
        {kicker}
      </p>
      <h3 className="eon-node__title">{title}</h3>
      {note && <p className="eon-node__note">{note}</p>}
    </div>
  );
}

export function Integrations() {
  return (
    <Section id="integrations" flush className="eon-sec" labelledBy="integrations-title">
      <ChapterHead
        num="03"
        label="Integrations"
        note="Lists in, results back"
        title="Works inside the systems you already use."
        titleId="integrations-title"
        titleClassName="max-w-[20ch]"
      />

      <Reveal fade className="mt-10 lg:mt-16">
        <div role="group" aria-label="How Eon connects to your systems" className="eon-diagram">
          <Node kicker="Your systems" title="CRM, spreadsheets or your API" note="Email · Ticketing · Your database" />
          <Wire label="Today’s list" back="The result, written back" />
          <Node eon kicker="Aletheon AI" title="Eon" />
          <Wire label="Calls in and out" back="On our line or yours" />
          <Node kicker="Phone lines" title="The people you work with" />

          <div className="eon-diagram__team">
            <Wire vertical label="From Eon: live and in writing" dir="out" />
            <Node kicker="Your team" title="One web platform" note="Live view · Review · Excel export" />
          </div>
        </div>
      </Reveal>
    </Section>
  );
}
