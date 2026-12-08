import type { ReactNode } from 'react';
import { AlertTriangle, Check } from 'lucide-react';
import { Section } from '../../app/components/Section';
import { Head } from './Head';

/*
 * The four steps as a left-to-right diagram (stacked on phones). Each step has a small, schematic panel drawn in
 * HTML (after DOCS/5_Pictures_and_screens/eon_how_it_works.svg); the panels are decorative, the step text carries
 * the meaning.
 */

function Panel({ title, live = false, children }: { title: string; live?: boolean; children: ReactNode }) {
  return (
    <div aria-hidden="true" className="flex h-52 flex-col border border-line bg-page">
      <div className="flex h-9 items-center gap-2 border-b border-line bg-pane px-3 text-[0.8125rem] font-semibold">
        {live && <span className="live-dot" />}
        {title}
      </div>
      <div className="flex-1 overflow-hidden p-3">{children}</div>
    </div>
  );
}

/** A grey placeholder line, standing in for text in the schematic panels. */
function Bar({ w, dark = false }: { w: string; dark?: boolean }) {
  return <span className={`block h-1.5 rounded-full ${dark ? 'bg-text' : 'bg-line-strong'}`} style={{ width: w }} />;
}

function ListPanel() {
  const rows = [
    ['60%', '80%', '70%'],
    ['45%', '65%', '60%'],
    ['70%', '90%', '75%'],
    ['50%', '70%', '55%'],
  ];
  return (
    <Panel title="Your list">
      <div className="-mx-3 -mt-3">
        <div className="fine grid grid-cols-[1fr_1.4fr_0.8fr] gap-3 border-b border-line px-3 py-1.5 text-[0.6875rem] font-semibold uppercase tracking-[0.06em]">
          <span>Record</span>
          <span>Details</span>
          <span>Due</span>
        </div>
        {rows.map((row, i) => (
          <div
            key={i}
            className={`grid grid-cols-[1fr_1.4fr_0.8fr] items-center gap-3 border-b border-line px-3 py-3 ${
              i === 2 ? 'border-l-2 border-l-gold bg-ivory' : ''
            }`}
          >
            {row.map((w, j) => (
              <Bar key={j} w={w} dark={i === 2} />
            ))}
          </div>
        ))}
      </div>
    </Panel>
  );
}

function CallPanel() {
  return (
    <Panel title="Live call" live>
      <p className="fine text-[0.75rem] italic">Phone menu: pressed 1 for reservations</p>
      <div className="mt-2.5 w-4/5 border-l-2 border-line-strong bg-well px-2.5 py-2">
        <Bar w="85%" />
        <span className="mt-1.5 block">
          <Bar w="55%" />
        </span>
      </div>
      <div className="ml-auto mt-2.5 w-4/5 border-r-2 border-royal bg-well px-2.5 py-2 text-right">
        <span className="text-[0.75rem] font-semibold text-royal">Eon</span>
        <span className="mt-1 block">
          <Bar w="100%" dark />
        </span>
        <span className="mt-1.5 block">
          <Bar w="70%" dark />
        </span>
      </div>
    </Panel>
  );
}

function ChecksPanel() {
  const checks: { label: string; ok: boolean; word: string }[] = [
    { label: 'Name', ok: true, word: 'confirmed' },
    { label: 'Dates', ok: true, word: 'confirmed' },
    { label: 'Room', ok: false, word: 'differs' },
    { label: 'Amount', ok: false, word: 'left open' },
  ];
  return (
    <Panel title="Checked against your record">
      <div className="grid grid-cols-4 gap-1">
        {checks.map((c) => (
          <span key={c.label} className={`h-1 ${c.ok ? 'bg-ok' : 'bg-attn'}`} />
        ))}
      </div>
      <ul className="mt-2">
        {checks.map((c) => (
          <li key={c.label} className="flex items-center gap-2 border-b border-line py-[0.4375rem] text-[0.8125rem] last:border-b-0">
            {c.ok ? (
              <span className="flex size-4 items-center justify-center rounded-full bg-ok text-white">
                <Check className="size-3" strokeWidth={3} />
              </span>
            ) : (
              <span className="flex size-4 items-center justify-center rounded-full bg-attn text-text">
                <AlertTriangle className="size-2.5" strokeWidth={3} />
              </span>
            )}
            <span className="font-medium">{c.label},</span>
            <span className={c.ok ? 'text-muted' : 'text-attn-ink'}>{c.word}</span>
          </li>
        ))}
      </ul>
    </Panel>
  );
}

function WriteBackPanel() {
  return (
    <Panel title="Note on the record">
      <p className="text-[0.8125rem] font-semibold">Confirmed with differences</p>
      <div className="mt-2 space-y-1.5">
        <Bar w="90%" />
        <Bar w="75%" />
        <Bar w="60%" />
      </div>
      <p className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-attn-soft px-2.5 py-1 text-[0.75rem] font-medium text-attn-ink">
        <AlertTriangle className="size-3" strokeWidth={2.5} />
        Follow-up: room differs
      </p>
    </Panel>
  );
}

const steps = [
  {
    title: 'Takes your list',
    text: "The day's records, read from your CRM or booking system.",
    panel: <ListPanel />,
  },
  {
    title: 'Makes each call',
    text: 'Gets past phone menus, waits on hold, calls back when asked.',
    panel: <CallPanel />,
  },
  {
    title: 'Checks each detail',
    text: 'Confirms only what it is sure of. When an answer differs, it records both.',
    panel: <ChecksPanel />,
  },
  {
    title: 'Writes the result back',
    text: 'A note on the record right after the call. Follow-ups flagged with the reason.',
    panel: <WriteBackPanel />,
  },
];

export function HowItWorks() {
  return (
    <Section id="how-it-works" labelledBy="how-it-works-title">
      <Head
        id="how-it-works-title"
        eyebrow="How it works"
        title="From your list to a written result."
        intro="Your team handles the exceptions. Eon handles the rest of the list."
      />

      <ol className="mt-12 grid gap-8 md:mt-16 md:grid-cols-2 md:gap-x-8 md:gap-y-12 xl:grid-cols-4 xl:gap-x-10">
        {steps.map((step, i) => (
          <li key={step.title} className="relative">
            <div className="relative">
              {step.panel}
              {/* Connector to the next panel: in the same row only (pairs from md, all four from xl). */}
              {i < steps.length - 1 && (
                <span
                  aria-hidden="true"
                  className={`absolute left-full top-1/2 hidden h-px w-8 bg-line-strong xl:block xl:w-10 ${
                    i === 1 ? '' : 'md:block'
                  }`}
                >
                  <span className="absolute -top-[3.5px] right-0 size-2 rotate-45 border-r border-t border-line-strong" />
                </span>
              )}
            </div>
            <p className="eyebrow mt-6 tabular-nums">Step {i + 1}</p>
            <h3 className="h-card mt-2">{step.title}</h3>
            <p className="mt-2 text-muted">{step.text}</p>
          </li>
        ))}
      </ol>
    </Section>
  );
}
