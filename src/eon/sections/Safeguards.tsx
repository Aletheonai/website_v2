import { Section } from '../../app/components/Section';
import { Head } from './Head';

// Source: DOCS/4_Product_overview (Safeguards, Data and privacy) and the pitch deck's safeguards slide.
const rules = [
  'Eon only confirms what it is sure of. A doubtful detail stays open, with the reason.',
  'Asked if it is a person, it says it is an automated assistant.',
  'Calls only between 9:00 and 18:00, local time at the other end, unless your team asks.',
  'No call once the cancellation date on the record has passed.',
  'After a hang-up, no new call unless the other side asked for one.',
  'Countries excluded from calling are never called.',
];

const privacy = [
  'Your records and calls are visible only to your team and Aletheon AI.',
  'Eon reads your records and writes only the outcome of each call.',
  'Calls are not recorded. The written conversation is kept for review.',
];

export function Safeguards() {
  return (
    <Section id="safeguards" tone="ivory" labelledBy="safeguards-title">
      <Head
        id="safeguards-title"
        eyebrow="Safeguards"
        title="The rules every call follows."
        intro="The same rules apply on every call, whoever launched it."
      />

      <div className="mt-12 grid gap-x-8 gap-y-12 md:mt-16 lg:grid-cols-12">
        <ol className="hairlines lg:col-span-7">
          {rules.map((rule, i) => (
            <li key={rule} className="flex gap-5 py-5">
              <span className="w-5 flex-none font-semibold tabular-nums text-royal">{i + 1}</span>
              <span>{rule}</span>
            </li>
          ))}
        </ol>

        <div className="lg:col-span-4 lg:col-start-9">
          <h3 className="h-card">Data and privacy</h3>
          <ul className="mt-4 hairlines">
            {privacy.map((line) => (
              <li key={line} className="py-4 text-muted">
                {line}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Section>
  );
}
