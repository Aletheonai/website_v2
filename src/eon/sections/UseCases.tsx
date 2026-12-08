import { Clock } from 'lucide-react';
import { Section } from '../../app/components/Section';
import { Head } from './Head';

// In production: DOCS/4_Product_overview and the travel one-pager. Next: the pitch deck ("Calls Eon can take on
// next"), the one-pager's use-case columns and DOCS/7_Prospecting/research. None of the "next" calls is live.
const hotelChecks = [
  'Guest name',
  'Hotel confirmation number',
  'Adults and children',
  'Stay dates',
  'Room type',
  'Board basis',
  'Payment terms',
  'Booking reference',
];

const nextCalls = [
  { call: 'Appointment confirmation', who: 'Hospitals and clinics', checks: 'Patient, time, doctor. Preparation read out.' },
  { call: 'Admission and claim checks', who: 'Health-claims administrators', checks: 'Admission, approval and claim status, with the hospital.' },
  { call: 'Order and delivery checks', who: 'Distributors and logistics', checks: 'Order, quantity, ship date. Delivery dock and window.' },
  { call: 'Delivery follow-up', who: 'Couriers', checks: 'Address and time slot, when a message got no answer.' },
  { call: 'Pick-up and service reminders', who: 'Car rental firms and dealers', checks: 'Pick-up time and place. Service date.' },
];

export function UseCases() {
  return (
    <Section id="use-cases" labelledBy="use-cases-title">
      <Head
        id="use-cases-title"
        eyebrow="Use cases"
        title="One call in production. More to build."
        intro="Each new kind of call is built with a first client who shapes it."
      />

      {/* In production */}
      <article
        aria-labelledby="use-case-travel"
        className="mt-12 grid gap-x-8 gap-y-8 border border-line bg-page p-6 md:mt-16 md:p-8 lg:grid-cols-12 lg:p-10"
      >
        <div className="lg:col-span-5">
          <p className="flex items-center gap-2 text-sm font-semibold text-text">
            <span className="live-dot" aria-hidden="true" />
            In production
            <span className="font-normal text-faint">· Travel</span>
          </p>
          <h3 id="use-case-travel" className="h-section mt-5 !text-[clamp(1.5rem,1.2rem+1vw,2.125rem)]">
            Hotel reservation reconfirmation
          </h3>
          <p className="mt-4 text-muted">
            For a regional travel wholesaler, Eon calls hotels abroad and reconfirms each booking before the guest
            travels.
          </p>
        </div>
        <div className="lg:col-span-6 lg:col-start-7">
          <h4 className="eyebrow">What it checks</h4>
          <ol className="mt-3 grid border-t border-line sm:grid-cols-2 sm:gap-x-8">
            {hotelChecks.map((check, i) => (
              <li key={check} className="flex gap-3 border-b border-line py-2.5">
                <span className="w-4 flex-none tabular-nums text-faint">{i + 1}</span>
                {check}
              </li>
            ))}
          </ol>
          <p className="fine mt-4">
            Confirmed only with the name of the person spoken to or the hotel's confirmation number.
          </p>
        </div>
      </article>

      {/* Next */}
      <div className="mt-14">
        <div className="hidden grid-cols-12 gap-x-8 pb-3 md:grid">
          <p className="eyebrow col-span-4">The call</p>
          <p className="eyebrow col-span-3">Who makes it today</p>
          <p className="eyebrow col-span-5">What gets checked</p>
        </div>
        <ul className="hairlines">
          {nextCalls.map((item) => (
            <li key={item.call} className="grid gap-x-8 gap-y-1 py-5 md:grid-cols-12 md:items-baseline">
              <h3 className="flex flex-wrap items-center gap-x-3 gap-y-2 font-semibold md:col-span-4">
                {item.call}
                <span className="status status-pending">
                  <Clock aria-hidden="true" />
                  Next
                </span>
              </h3>
              <p className="text-muted md:col-span-3">{item.who}</p>
              <p className="text-muted md:col-span-5">{item.checks}</p>
            </li>
          ))}
        </ul>
        <p className="fine mt-4">Examples of calls Eon can take on next. None is live yet.</p>
      </div>
    </Section>
  );
}
