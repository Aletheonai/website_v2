import type { ReactNode } from 'react';
import { Clock, Grid3x3 } from 'lucide-react';
import { Section } from '../../app/components/Section';
import { CountUp, Stagger } from '../../app/components/motion';
import { MiniBars, StatusMark } from '../../app/components/visuals';
import '../../app/components/eon/call.css';
import { Head } from './Head';

/*
 * What Eon does on the call and after it, each card topped by a small piece of the platform's interface.
 * Source: DOCS/4_Product_overview (Calls, Dashboard) and the product brief ("What it can do today").
 * The fragments are decorative (aria-hidden): each card's title and line carry the fact. Fictional data only.
 */

function Card({ title, text, frag, className = '' }: { title: string; text: string; frag: ReactNode; className?: string }) {
  return (
    <li className={`flex flex-col border border-line bg-page ${className}`}>
      <div className="eon-frag" aria-hidden="true">
        {frag}
      </div>
      <div className="p-5 lg:p-6">
        <h3 className="text-[1.0625rem] font-semibold leading-snug tracking-[-0.01em]">{title}</h3>
        <p className="mt-1.5 text-muted">{text}</p>
      </div>
    </li>
  );
}

const menuFrag = (
  <>
    <p className="ec-event !pl-0">
      <Grid3x3 className="ec-event__icon" />
      Phone menu: Reservations
    </p>
    <p className="ec-event !pl-0">
      <Clock className="ec-event__icon" />
      On hold 1:40
    </p>
  </>
);

const retryFrag = (
  <>
    <span className="eon-frag-row">
      <span>No answer</span>
      <StatusMark status="pending" label="Again at 14:30" />
    </span>
    <span className="eon-frag-row">
      <span>Callback asked</span>
      <StatusMark status="pending" label="16:00, new number" />
    </span>
  </>
);

const writtenFrag = (
  <span className="ec-turn ec-turn--them !max-w-full">
    <span className="ec-turn__meta">
      <span className="ec-turn__who">Front desk</span>
      <span className="ec-turn__time">10:41</span>
    </span>
    <span className="ec-turn__text" lang="it">
      Sì, la camera doppia è confermata.
    </span>
    <span className="ec-turn__en">Yes, the double room is confirmed.</span>
  </span>
);

const testFrag = (
  <span className="eon-frag-row">
    <span className="eon-badge">Test mode</span>
    <span className="text-muted">Calling your phone</span>
  </span>
);

const dashboardFrag = (
  <div className="grid items-end gap-x-8 gap-y-4 sm:grid-cols-[auto_1fr]">
    <div>
      <p className="vx-example">Example week</p>
      <dl className="mt-3 flex gap-6">
        <div>
          <dt className="text-[0.8125rem] text-muted">Confirmed</dt>
          <dd className="text-[1.75rem] font-medium leading-tight tracking-[-0.03em] text-ok-ink">
            <CountUp value="276" />
          </dd>
        </div>
        <div>
          <dt className="text-[0.8125rem] text-muted">Differences caught</dt>
          <dd className="text-[1.75rem] font-medium leading-tight tracking-[-0.03em] text-attn-ink">
            <CountUp value="28" />
          </dd>
        </div>
      </dl>
    </div>
    <MiniBars height="4.5rem" legend={false} />
  </div>
);

export function Capabilities() {
  return (
    <Section id="capabilities" tone="ivory" labelledBy="capabilities-title">
      <Head id="capabilities-title" eyebrow="Capabilities" title="On the call, and after it." />

      <Stagger as="ul" className="mt-12 grid gap-4 sm:grid-cols-2 md:mt-16 lg:grid-cols-3 lg:gap-6">
        <Card title="Phone menus and hold" text="Picks the right option, waits for a person." frag={menuFrag} />
        <Card title="Retries and callbacks" text="Three attempts, then flagged. New numbers checked first." frag={retryFrag} />
        <Card
          title="Live, and in writing"
          text="Follow calls live. Each kept in writing, in English too."
          frag={writtenFrag}
        />
        <Card
          className="lg:col-span-2"
          title="Dashboard"
          text="Any period, any team member. Export to Excel."
          frag={dashboardFrag}
        />
        <Card title="Test mode" text="Calls your phone instead. The real number is never dialled." frag={testFrag} />
      </Stagger>
    </Section>
  );
}
