import { Check, Clock, FileText, Lock, MicOff, ShieldCheck, type LucideIcon } from 'lucide-react';
import { Section } from '../../app/components/Section';
import { Stagger } from '../../app/components/motion';

/*
 * Safeguards and data as the platform's settings rows: what the rule is about, and its state. Sources:
 * DOCS/4_Product_overview (Safeguards, Data and privacy) and the product brief ("Never"; a detail is confirmed only
 * when the person confirmed it; says it is an automated assistant if asked; 9:00–18:00 at the destination).
 */
const RULES: { icon: LucideIcon; label: string; state: string }[] = [
  { icon: MicOff, label: 'Call recording', state: 'Off' },
  { icon: FileText, label: 'Written conversation', state: 'Kept' },
  { icon: ShieldCheck, label: 'An unclear answer', state: 'Left open' },
  { icon: Check, label: 'Asked if it is automated', state: 'Says so' },
  { icon: Clock, label: 'Calling hours', state: '9:00–18:00 local' },
  { icon: Lock, label: 'After the cancellation date', state: 'No call' },
];

export function Safeguards() {
  return (
    <Section id="safeguards" tone="night" divided labelledBy="safeguards-title">
      <div className="grid gap-x-12 gap-y-12 lg:grid-cols-12 lg:items-start">
        <div className="lg:col-span-5 xl:col-span-4">
          <h2 id="safeguards-title" className="title text-ink-text">
            The rules every call follows.
          </h2>
          <p className="lead mt-6">Confirms only what it is sure of.</p>
        </div>

        <div className="panel lg:col-span-7 xl:col-span-8">
          <div className="panel-head">
            <span className="font-medium text-ink-text">Call rules</span>
            <span>Every call</span>
          </div>
          <Stagger as="ul" className="eon-rules">
            {RULES.map(({ icon: Icon, label, state }) => (
              <li key={label} className="eon-rule">
                <Icon className="eon-rule__icon" aria-hidden="true" />
                <span className="eon-rule__label">{label}</span>
                <span className="eon-rule__state">{state}</span>
              </li>
            ))}
          </Stagger>
        </div>
      </div>
    </Section>
  );
}
