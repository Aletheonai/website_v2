import { Section } from '../../app/components/Section';
import { Stagger } from '../../app/components/motion';
import { CheckRows, StatusMark, type CheckRow } from '../../app/components/visuals';

/*
 * Use cases, editorial on ivory: the call in production (travel: hotel reservation reconfirmation, its eight checks
 * as the call screen shows them, how each booking ends), then the same call applied elsewhere with what gets checked.
 * Sources: DOCS/4_Product_overview (In production, booking checks), the product brief ("Other kinds of calls") and
 * the one-pagers. No status tags and no client names on the other calls. Placeholder names only (John Doe).
 */
const HOTEL_CHECKS: CheckRow[] = [
  { label: 'Guest name', value: 'John Doe', status: 'confirmed' },
  { label: 'Stay dates', value: '14–17 Nov', status: 'confirmed' },
  { label: 'Adults and children', value: '2 adults', status: 'confirmed' },
  { label: 'Room type', value: 'Deluxe double', status: 'confirmed' },
  { label: 'Board basis', value: 'Breakfast', status: 'mismatch', note: 'Hotel has room only' },
  { label: 'Payment terms', value: 'Prepaid', status: 'confirmed' },
  { label: 'Booking reference', value: 'ACME-0001', status: 'confirmed' },
  { label: 'Hotel confirmation no.', value: '12345', status: 'confirmed' },
];

const LIKE_THESE = [
  { who: 'Clinics', call: 'Appointment confirmation', checks: ['Patient', 'Time', 'Doctor', 'Preparation'] },
  { who: 'Health claims', call: 'Admission and claim checks', checks: ['Admission', 'Approval', 'Claim status'] },
  { who: 'Distribution', call: 'Order and delivery checks', checks: ['Order', 'Quantity', 'Delivery window'] },
];

export function UseCases() {
  return (
    <Section id="use-cases" tone="ivory" labelledBy="use-cases-title">
      <article aria-labelledby="use-cases-title" className="grid gap-x-12 gap-y-12 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-5">
          <p className="eon-kicker">
            <span className="live-dot is-live" aria-hidden="true" />
            In production · Travel
          </p>
          <h2 id="use-cases-title" className="title mt-6">
            Hotel reservation reconfirmation.
          </h2>
          <p className="lead mt-6">Hotels abroad, called before each guest travels.</p>
          <ul className="mt-10 flex flex-col gap-3 border-t border-line pt-6" aria-label="Each booking ends">
            <li>
              <StatusMark status="confirmed" label="Confirmed" />
            </li>
            <li>
              <StatusMark status="mismatch" label="Confirmed with differences" />
            </li>
            <li>
              <StatusMark status="pending" label="Waiting for review" />
            </li>
          </ul>
        </div>

        <div className="eon-sheet lg:col-span-7" data-visual>
          <div className="eon-sheet__head">
            <span>Booking ACME-0001</span>
            <span className="example-tag example-tag--light">Example</span>
          </div>
          <CheckRows className="eon-sheet__body" title="Checked against the booking" rows={HOTEL_CHECKS} step={200} />
        </div>
      </article>

      <div className="mt-24 md:mt-32">
        <h3 className="eon-subhead">Built for calls like these</h3>
        <Stagger as="ul" className="eon-like mt-10">
          {LIKE_THESE.map((item, i) => (
            <li key={item.call} className="eon-like__item">
              <p className="chapter">
                <span className="chapter-num">{String(i + 1).padStart(2, '0')}</span>
                {item.who}
              </p>
              <h4 className="eon-like__call">{item.call}</h4>
              <ul className="mt-5 flex flex-wrap gap-1.5" aria-label="What gets checked">
                {item.checks.map((check) => (
                  <li key={check} className="vx-chip !min-h-7 !px-2.5 !text-[0.8125rem]">
                    {check}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </Stagger>
      </div>
    </Section>
  );
}
