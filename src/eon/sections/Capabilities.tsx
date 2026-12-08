import { Clock } from 'lucide-react';
import { Section } from '../../app/components/Section';
import { Head } from './Head';

const capabilities = [
  { title: 'Phone menus and hold', text: 'Picks the right menu option, waits on hold, speaks once a person answers.' },
  { title: 'Callbacks', text: 'Calls back at the time or number given. Checks each number before dialling.' },
  { title: 'Retries', text: 'After voicemail or no answer, it tries again later. Three attempts, then flagged.' },
  { title: 'Your questions', text: 'Asks your extra questions at the end of the call and records each answer.' },
  { title: 'Live and in writing', text: 'Follow a call as it is spoken. Every call kept in writing, translated to English.' },
  { title: 'Test mode', text: 'Calls a phone of your choice instead. The real number is never dialled.' },
  { title: 'Dashboard', text: 'Calls, confirmations, issues found and cases waiting, for any period. Export to Excel.' },
  { title: 'Tickets', text: 'Open a ticket from any call for your team to follow up.' },
];

const inDevelopment = [
  'An emergency stop for all calls',
  'Several calls at once, for peak season',
  'Phone menus in every language',
  'Smoother language changes during a call',
];

export function Capabilities() {
  return (
    <Section id="capabilities" tone="ivory" labelledBy="capabilities-title">
      <Head
        id="capabilities-title"
        eyebrow="Capabilities"
        title="On the call, and after it."
        intro="What Eon handles in production today, and what your team sees."
      />

      <ul className="mt-12 grid border-l border-t border-line sm:grid-cols-2 md:mt-16 lg:grid-cols-4">
        {capabilities.map((item) => (
          <li key={item.title} className="border-b border-r border-line bg-page p-6 lg:min-h-48 lg:p-7">
            <h3 className="text-[1.0625rem] font-semibold leading-snug tracking-[-0.01em]">{item.title}</h3>
            <p className="mt-2 text-muted">{item.text}</p>
          </li>
        ))}
      </ul>

      <div className="mt-10 grid gap-x-8 gap-y-4 lg:grid-cols-12 lg:items-baseline">
        <h3 className="lg:col-span-3">
          <span className="status status-pending">
            <Clock aria-hidden="true" />
            In development
          </span>
        </h3>
        <ul className="flex flex-wrap gap-x-6 gap-y-2 text-muted lg:col-span-9">
          {inDevelopment.map((item) => (
            <li key={item} className="flex items-baseline gap-2">
              <span aria-hidden="true" className="text-faint">
                –
              </span>
              {item}
            </li>
          ))}
        </ul>
      </div>
    </Section>
  );
}
