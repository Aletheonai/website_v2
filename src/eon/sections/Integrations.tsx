import { Section } from '../../app/components/Section';
import { Head } from './Head';

/*
 * A plain system diagram: your system <-> Eon <-> the phone network, with your team below Eon. Each node says what it
 * is; each connector says what passes along it. Desktop: one row plus the team node under Eon. Phones: a column.
 */

type NodeProps = { label: string; title: string; text: string; strong?: boolean };

function Node({ label, title, text, strong = false }: NodeProps) {
  return (
    <div className={`border p-5 lg:p-6 ${strong ? 'border-royal bg-page' : 'border-line bg-page'}`}>
      <p className="eyebrow">{label}</p>
      <h3 className={`h-card mt-2 ${strong ? 'text-royal' : ''}`}>{title}</h3>
      <p className="mt-2 text-muted">{text}</p>
    </div>
  );
}

/** A two-way arrow drawn in SVG; `stroke` uses the line-strong token through currentColor. */
function TwoWay({ vertical }: { vertical: boolean }) {
  return vertical ? (
    <svg aria-hidden="true" viewBox="0 0 12 48" className="h-12 w-3 flex-none text-line-strong" fill="none">
      <path d="M6 1v46M1.5 5.5 6 1l4.5 4.5M1.5 42.5 6 47l4.5-4.5" stroke="currentColor" strokeWidth="1" />
    </svg>
  ) : (
    <svg aria-hidden="true" viewBox="0 0 100 12" preserveAspectRatio="none" className="h-3 w-full text-line-strong" fill="none">
      <path d="M1 6h98" stroke="currentColor" strokeWidth="1" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

/** A connector with its labels: horizontal from lg (between two nodes in a row), vertical below. */
function Link({ top, bottom, vertical = false }: { top: string; bottom?: string; vertical?: boolean }) {
  return (
    <div className={`flex items-center gap-4 py-3 pl-6 ${vertical ? '' : 'lg:flex-col lg:justify-center lg:gap-2 lg:px-3 lg:py-0'}`}>
      <span className={vertical ? 'contents' : 'contents lg:hidden'}>
        <TwoWay vertical />
      </span>
      {!vertical && (
        <span className="hidden w-full items-center lg:flex" aria-hidden="true">
          <span className="size-2 flex-none -mr-1.5 rotate-45 border-b border-l border-line-strong" />
          <TwoWay vertical={false} />
          <span className="size-2 flex-none -ml-1.5 rotate-45 border-r border-t border-line-strong" />
        </span>
      )}
      <span className={`fine ${vertical ? '' : 'lg:text-center'}`}>
        <span className="block">{top}</span>
        {bottom && <span className="block">{bottom}</span>}
      </span>
      {!vertical && <span className="hidden h-3 lg:block" aria-hidden="true" />}
    </div>
  );
}

export function Integrations() {
  return (
    <Section id="integrations" labelledBy="integrations-title">
      <Head
        id="integrations-title"
        eyebrow="Integrations"
        title="Works inside the systems you already use."
        intro="Eon connects to your CRM or booking system and to your phone lines. Your team works from one web platform."
      />

      <div className="mt-12 md:mt-16" role="group" aria-label="How Eon connects to your systems">
        <div className="grid lg:grid-cols-[1fr_11rem_1fr_11rem_1fr]">
          <Node
            label="Your system"
            title="CRM or booking system"
            text="Holds the records Eon calls about, with the details to check."
          />
          <Link top="Reads the day's list" bottom="Writes the outcome as a note" />
          <Node
            strong
            label="Aletheon AI"
            title="Eon"
            text="Places the calls, checks the details, keeps every conversation in writing."
          />
          <Link top="Calls out on our line" bottom="or through your office lines" />
          <Node
            label="The phone network"
            title="The people you call"
            text="The businesses or people on your list, each called in their own language."
          />
        </div>

        <div className="grid lg:grid-cols-[1fr_11rem_1fr_11rem_1fr]">
          <div className="lg:col-start-3">
            <Link vertical top="Live follow, review, tickets" bottom="Dashboard and Excel export" />
            <Node
              label="Your team"
              title="Admin and personal accounts"
              text="An administrator account, and a personal account for each team member."
            />
          </div>
          <p className="fine mt-8 lg:col-start-1 lg:row-start-1 lg:mt-0 lg:self-end lg:pr-6">
            More systems on request: a new one is connected as part of the rollout.
          </p>
        </div>
      </div>
    </Section>
  );
}
