import { Section } from '../../app/components/Section';
import { Stagger } from '../../app/components/motion';
import { CheckRows, StatusMark, type CheckRow } from '../../app/components/visuals';
import { Head } from './Head';

/*
 * The call in production (travel: hotel reservation reconfirmation, its eight checks as the call screen shows them),
 * then the same call applied elsewhere. Sources: DOCS/4_Product_overview (Booking checks), the product brief ("Other
 * kinds of calls") and the one-pagers. No status tags and no client names on the other calls.
 */
const HOTEL_CHECKS: CheckRow[] = [
  { label: 'Guest name', value: 'Karim Haddad', status: 'confirmed' },
  { label: 'Stay dates', value: '14–17 Nov', status: 'confirmed' },
  { label: 'Adults and children', value: '2 adults', status: 'confirmed' },
  { label: 'Room type', value: 'Deluxe double', status: 'confirmed' },
  { label: 'Board basis', value: 'Breakfast', status: 'mismatch', note: 'Hotel has room only' },
  { label: 'Payment terms', value: 'Prepaid', status: 'confirmed' },
  { label: 'Booking reference', value: 'AT-48213', status: 'confirmed' },
  { label: 'Hotel confirmation no.', value: 'M4821', status: 'confirmed' },
];

const LIKE_THESE = [
  { who: 'Clinics', call: 'Appointment confirmation', checks: ['Patient', 'Time', 'Doctor', 'Preparation'] },
  { who: 'Health claims', call: 'Admission and claim checks', checks: ['Admission', 'Approval', 'Claim status'] },
  { who: 'Distribution', call: 'Order and delivery checks', checks: ['Order', 'Quantity', 'Delivery window'] },
];

export function UseCases() {
  return (
    <Section id="use-cases" labelledBy="use-cases-title">
      <Head id="use-cases-title" eyebrow="Use cases" title="One call in production. Built for many." />

      <article
        aria-labelledby="use-case-travel"
        className="mt-12 grid border border-line md:mt-16 lg:grid-cols-12"
      >
        <div className="flex flex-col p-6 md:p-8 lg:col-span-5 lg:p-10">
          <p className="flex items-center gap-2 text-sm font-semibold">
            <span className="live-dot is-live" aria-hidden="true" />
            In production
            <span className="font-normal text-muted">· Travel</span>
          </p>
          <h3 id="use-case-travel" className="h-section mt-5 !text-[clamp(1.5rem,1.2rem+1vw,2.125rem)]">
            Hotel reservation reconfirmation
          </h3>
          <p className="mt-4 text-muted">Hotels abroad, called before each guest travels.</p>
          <ul className="mt-8 space-y-2.5 border-t border-line pt-6 lg:mt-auto" aria-label="Each booking ends">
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
        <div className="border-t border-line bg-royal-50 p-6 md:p-8 lg:col-span-7 lg:border-l lg:border-t-0 lg:p-10">
          <p className="vx-example">Example</p>
          <CheckRows className="mt-3" title="Checked against the booking" rows={HOTEL_CHECKS} step={220} />
        </div>
      </article>

      <h3 className="h-card mt-16 md:mt-20">Built for calls like these</h3>
      <Stagger as="ul" className="mt-6 grid border-l border-t border-line md:grid-cols-3">
        {LIKE_THESE.map((item) => (
          <li key={item.call} className="border-b border-r border-line p-6">
            <p className="eyebrow">{item.who}</p>
            <h4 className="mt-2 font-semibold">{item.call}</h4>
            <ul className="mt-4 flex flex-wrap gap-1.5" aria-label="What gets checked">
              {item.checks.map((check) => (
                <li key={check} className="vx-chip !min-h-6 !px-2 !text-[0.8125rem]">
                  {check}
                </li>
              ))}
            </ul>
          </li>
        ))}
      </Stagger>
    </Section>
  );
}
