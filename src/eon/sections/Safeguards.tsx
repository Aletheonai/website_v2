import type { ReactNode } from 'react';
import { Check, EyeOff, FileText, MicOff, PenLine } from 'lucide-react';
import { Section } from '../../app/components/Section';
import { Stagger } from '../../app/components/motion';
import { Head } from './Head';

// Source: DOCS/4_Product_overview (Safeguards, Data and privacy) and the product brief ("Never", honest on the phone).
const RULES = [
  'Confirms only what it is sure of',
  'Says it is automated, if asked',
  'Calls 9:00–18:00, local time',
  'No call after the cancellation date',
  'No new call after a hang-up',
  'Never calls an excluded country',
];

const DATA: { icon: typeof Check; text: string }[] = [
  { icon: MicOff, text: 'Calls are not recorded' },
  { icon: FileText, text: 'The written conversation is kept' },
  { icon: PenLine, text: "Eon writes only the call's outcome" },
  { icon: EyeOff, text: 'Seen only by your team and Aletheon AI' },
];

function Panel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="border border-line bg-page">
      <h3 className="flex min-h-11 items-center border-b border-line bg-pane px-5 font-semibold">{title}</h3>
      {children}
    </div>
  );
}

export function Safeguards() {
  return (
    <Section id="safeguards" tone="ivory" labelledBy="safeguards-title">
      <Head id="safeguards-title" eyebrow="Safeguards" title="The rules every call follows." />

      <div className="mt-12 grid gap-6 md:mt-16 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <Panel title="On every call">
            <Stagger as="ul" className="px-5">
              {RULES.map((rule) => (
                <li key={rule} className="flex items-center gap-3 border-b border-line py-3.5 last:border-b-0">
                  <Check aria-hidden="true" className="size-4 flex-none text-royal" strokeWidth={2.5} />
                  {rule}
                </li>
              ))}
            </Stagger>
          </Panel>
        </div>
        <div className="lg:col-span-5">
          <Panel title="Your data">
            <Stagger as="ul" className="px-5" delay={200}>
              {DATA.map(({ icon: Icon, text }) => (
                <li key={text} className="flex items-center gap-3 border-b border-line py-3.5 last:border-b-0">
                  <Icon aria-hidden="true" className="size-4 flex-none text-royal" />
                  {text}
                </li>
              ))}
            </Stagger>
          </Panel>
        </div>
      </div>
    </Section>
  );
}
