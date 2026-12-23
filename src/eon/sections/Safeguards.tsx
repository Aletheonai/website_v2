import { ChapterHead } from '../../app/components/ChapterHead';
import { Section } from '../../app/components/Section';
import { Stagger } from '../../app/components/motion';

/*
 * Safeguards and data as the platform's settings rows: what the rule is about, and its state. Sources:
 * DOCS/4_Product_overview (Safeguards, Data and privacy) and the product brief ("Never"; a detail is recorded only
 * when the person confirmed it; says it is an automated assistant if asked; calling hours local to the person called).
 * Generic on purpose: no rule that belongs to one kind of call.
 */
const RULES: { label: string; state: string }[] = [
  { label: 'Call recording', state: 'Off' },
  { label: 'Written conversation', state: 'Kept' },
  { label: 'An unclear answer', state: 'Left open' },
  { label: 'Asked if it is automated', state: 'Says so' },
  { label: 'Calling hours', state: 'Local, set by you' },
  { label: 'Asked not to be called again', state: 'Never called again' },
];

export function Safeguards() {
  return (
    <Section
      id="safeguards"
      flush
      className="eon-sec eon-sec--end"
      innerClassName="eon-safe"
      labelledBy="safeguards-title"
    >
      <div>
        <ChapterHead num="07" label="Safeguards" title="The rules every call follows." titleId="safeguards-title" />
        <p className="lead lead-sm mt-6">Writes back only what it is sure of.</p>
      </div>

      <div className="eon-rules">
        <div className="eon-rules__head">
          <span className="font-semibold text-ink-text">Call rules</span>
          <span className="font-mono text-micro">Every call</span>
        </div>
        <Stagger as="ul">
          {RULES.map(({ label, state }) => (
            <li key={label} className="eon-rule">
              <span className="min-w-0 flex-1">{label}</span>
              <span className="eon-chip font-medium">{state}</span>
            </li>
          ))}
        </Stagger>
      </div>
    </Section>
  );
}
