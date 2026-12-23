import { ChapterHead } from '../../app/components/ChapterHead';
import { Section } from '../../app/components/Section';
import { Stagger } from '../../app/components/motion';
import { CheckRows, StatusMark, type CheckRow } from '../../app/components/visuals';

/*
 * Use cases: four kinds of calls with what gets checked on each, then the first one worked through (hotel reservation
 * reconfirmation: its eight checks, ticked as the list comes into view, and how each booking ends).
 * Booking words belong to the hotel example only. Sources: DOCS/4_Product_overview (booking checks), the product brief
 * ("Other kinds of calls") and the one-pagers. No client names. Placeholder names only (John Doe, invented references).
 */
const CASES = [
  { who: 'Hotels', call: 'Reservation reconfirmation', checks: ['Guest', 'Dates', 'Room', 'Board'] },
  { who: 'Clinics', call: 'Appointment confirmation', checks: ['Patient', 'Time', 'Doctor', 'Preparation'] },
  { who: 'Health claims', call: 'Admission and claim checks', checks: ['Admission', 'Approval', 'Claim status'] },
  { who: 'Distribution', call: 'Order and delivery checks', checks: ['Order', 'Quantity', 'Delivery window'] },
];

const HOTEL_CHECKS: CheckRow[] = [
  { label: 'Guest name', value: 'John Doe', status: 'confirmed' },
  { label: 'Stay dates', value: '14–17 Nov', status: 'confirmed' },
  { label: 'Adults and children', value: '2 adults', status: 'confirmed' },
  { label: 'Room type', value: 'Deluxe double', status: 'confirmed' },
  { label: 'Board basis', value: 'Breakfast', status: 'mismatch', note: 'Hotel has room only' },
  { label: 'Payment terms', value: 'Prepaid', status: 'confirmed' },
  { label: 'Booking reference', value: 'TAL-40217', status: 'confirmed' },
  { label: 'Hotel confirmation no.', value: '12345', status: 'confirmed' },
];

export function UseCases() {
  return (
    <Section id="use-cases" flush className="eon-sec" labelledBy="use-cases-title">
      <ChapterHead
        num="06"
        label="Use cases"
        note="What gets checked"
        title="Built for calls like these"
        titleId="use-cases-title"
      />

      <Stagger as="ul" className="eon-cases">
        {CASES.map((item) => (
          <li key={item.call} className="eon-case">
            <p className="label label-faint">{item.who}</p>
            <h3 className="eon-case__call">{item.call}</h3>
            <ul className="eon-case__checks" aria-label="What gets checked">
              {item.checks.map((check) => (
                <li key={check} className="eon-chip">
                  {check}
                </li>
              ))}
            </ul>
          </li>
        ))}
      </Stagger>

      <article aria-labelledby="use-case-hotel" className="eon-worked">
        <div>
          <p className="label text-accent">Example · Travel</p>
          <h3 id="use-case-hotel" className="eon-worked__title">
            Hotel reservation reconfirmation
          </h3>
          <p className="lead lead-sm mt-4">Hotels abroad, called before each guest travels.</p>
          <ul className="eon-worked__ends mt-8 flex flex-col gap-3 border-t border-ink-line-strong pt-6" aria-label="Each booking ends">
            <li>
              <StatusMark status="confirmed" label="Confirmed" tone="dark" />
            </li>
            <li>
              <StatusMark status="mismatch" label="Confirmed with differences" tone="dark" />
            </li>
            <li>
              <StatusMark status="pending" label="Waiting for review" tone="dark" />
            </li>
          </ul>
        </div>

        <div className="stage min-w-0">
          <div className="stage-bar">
            <span className="font-semibold">Booking TAL-40217</span>
            <span className="example-tag">Example</span>
          </div>
          <CheckRows
            className="px-4 pb-3 pt-4 md:px-6 md:pb-4 md:pt-5"
            title="Checked against the booking"
            rows={HOTEL_CHECKS}
            tone="dark"
            step={200}
          />
        </div>
      </article>
    </Section>
  );
}
