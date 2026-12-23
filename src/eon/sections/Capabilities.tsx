import { ChapterHead } from '../../app/components/ChapterHead';
import { Section } from '../../app/components/Section';
import { Stagger } from '../../app/components/motion';
import { LiveDashboard } from '../../app/components/signature';

/*
 * What Eon does on the call and after it: the live operations dashboard as the one big visual, the capabilities as
 * a row of short labels under it. Sources: DOCS/4_Product_overview (Calls, Dashboard, Test mode) and the product
 * brief (phone menus and hold, incoming calls answered, three attempts then flagged, live follow and the written
 * conversation with an English translation, test mode on your own phone, Excel export).
 */
const ITEMS = [
  { title: 'Answers incoming calls', line: 'Picks up, checks the details, writes them back.' },
  { title: 'Phone menus and hold', line: 'Picks the option, waits for a person.' },
  { title: 'Callbacks and retries', line: 'Tries again, calls back when asked.' },
  { title: 'Live and in writing', line: 'Follow live. Kept in writing, in English too.' },
  { title: 'Test mode', line: 'Calls your phone, never the real number.' },
  { title: 'Dashboard and export', line: 'Any period, any team member, to Excel.' },
];

export function Capabilities() {
  return (
    <Section id="capabilities" flush className="eon-sec eon-sec--end" labelledBy="capabilities-title">
      <ChapterHead
        num="04"
        label="Capabilities"
        note="Example data"
        title="On the call, and after it."
        titleId="capabilities-title"
      />

      <LiveDashboard className="mt-9 lg:mt-14" />

      <Stagger as="ul" className="eon-caps">
        {ITEMS.map((item) => (
          <li key={item.title} className="eon-cap">
            <h3 className="eon-cap__title">{item.title}</h3>
            <p className="eon-cap__line">{item.line}</p>
          </li>
        ))}
      </Stagger>
    </Section>
  );
}
