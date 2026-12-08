import { useEffect, useState, type ReactNode } from 'react';
import { Grid3x3 } from 'lucide-react';
import { Section } from '../../app/components/Section';
import { useInView, usePrefersReducedMotion } from '../../app/components/motion';
import { StatusMark, type MarkStatus } from '../../app/components/visuals';
import '../../app/components/eon/call.css';
import { Head } from './Head';

/*
 * The four steps as four product moments that play in turn, once: the day's list arrives, the call happens, the
 * details are ticked, the note is written back. A step starts when it is on screen and the step before it has
 * finished, so it reads in order on a wide screen (all four at once) and on a phone (one by one as you scroll).
 * Every panel has a fixed height: nothing moves the layout. Reduced motion → the finished state. Fictional names.
 * The panels are hidden from screen readers; the step titles and lines carry the meaning.
 */

/** How long each step plays before the following one may start (ms). */
const PLAY = [1300, 1900, 1900, 1200];

function useSequence(count: number) {
  const reduced = usePrefersReducedMotion();
  const views = [
    useInView<HTMLLIElement>({ threshold: 0.5 }),
    useInView<HTMLLIElement>({ threshold: 0.5 }),
    useInView<HTMLLIElement>({ threshold: 0.5 }),
    useInView<HTMLLIElement>({ threshold: 0.5 }),
  ].slice(0, count);
  const seen = views.map(([, v]) => v);
  const [started, setStarted] = useState(0);

  useEffect(() => {
    if (reduced || started >= count || !seen[started]) return;
    const id = window.setTimeout(() => setStarted((n) => n + 1), started === 0 ? 250 : PLAY[started - 1]);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduced, started, count, ...seen]);

  return { refs: views.map(([ref]) => ref), started: reduced ? count : started, reduced };
}

/** A timer inside a step: true `ms` after the step starts. */
function useAfter(on: boolean, ms: number, reduced: boolean) {
  const [done, setDone] = useState(false);
  useEffect(() => {
    if (!on || done || reduced) return;
    const id = window.setTimeout(() => setDone(true), ms);
    return () => window.clearTimeout(id);
  }, [on, done, ms, reduced]);
  return reduced || done;
}

function Panel({ children }: { children: ReactNode }) {
  return (
    <div aria-hidden="true" className="eon-panel">
      {children}
    </div>
  );
}

type PanelProps = { on: boolean; stage: number; reduced: boolean };

const LIST = ['Hotel Marlowe', 'Hotel Altamar', 'Albergo Olmo', 'Hotel Saphir'];

function ListPanel({ on, stage }: PanelProps) {
  const calling = stage >= 2 && stage < 4;
  const done = stage >= 4;
  return (
    <Panel>
      <div className="vx-list h-full !border-0">
        <div className="vx-list__head">
          <span className="vx-list__title">Today&rsquo;s list</span>
          <span className="vx-list__count">{done ? '1 of 4 done' : '4 bookings'}</span>
        </div>
        <ul className={`vx-list__rows eon-rows ${on ? 'is-in' : ''}`}>
          {LIST.map((name, i) => {
            const status: MarkStatus = i === 0 && done ? 'mismatch' : 'pending';
            return (
              <li key={name} className={`vx-row eon-row ${i === 0 && calling ? 'is-active' : ''}`}>
                <StatusMark status={status} />
                <span className="vx-row__name">{name}</span>
                {i === 0 && calling ? (
                  <span className="vx-row__state vx-row__state--calling">
                    <span key="c" className="inline-flex items-center gap-2">
                      <span className="live-dot is-live" />
                      Calling
                    </span>
                  </span>
                ) : (
                  <span className={`vx-row__state vx-row__state--${status}`}>
                    <span key={status}>{status === 'mismatch' ? '1 difference' : 'Scheduled'}</span>
                  </span>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </Panel>
  );
}

function CallPanel({ on, stage }: PanelProps) {
  const live = stage === 2 || stage === 3;
  return (
    <Panel>
      <div className="eon-panel__head">
        <span className="font-semibold">Hotel Marlowe</span>
        <span className="inline-flex items-center gap-2 text-[0.8125rem] text-muted">
          {live ? <span className="live-dot is-live" /> : <StatusMark status={on ? 'confirmed' : 'pending'} size="sm" />}
          {live ? 'On a call' : on ? 'Call ended' : 'Scheduled'}
        </span>
      </div>
      <ol className={`eon-call ${on ? 'is-in' : ''}`}>
        <li className="ec-event">
          <Grid3x3 className="ec-event__icon" />
          <span>Phone menu: Reservations</span>
        </li>
        <li className="ec-turn ec-turn--them">
          <span className="ec-turn__meta">
            <span className="ec-turn__who">Front desk</span>
          </span>
          <span className="ec-turn__text">Reservations, Maya speaking.</span>
        </li>
        <li className="ec-turn ec-turn--agent">
          <span className="ec-turn__meta">
            <span className="ec-turn__who">Eon</span>
          </span>
          <span className="ec-turn__text">Hi Maya, I&rsquo;m calling about a booking.</span>
        </li>
      </ol>
    </Panel>
  );
}

const CHECKS: { label: string; value: string; status: MarkStatus; note?: string }[] = [
  { label: 'Guest', value: 'Karim Haddad', status: 'confirmed' },
  { label: 'Dates', value: '14–17 Nov', status: 'confirmed' },
  { label: 'Room', value: 'Deluxe double', status: 'confirmed' },
  { label: 'Breakfast', value: 'Included', status: 'mismatch', note: 'Hotel has room only' },
];

function ChecksPanel({ on, reduced }: PanelProps) {
  const [ticked, setTicked] = useState(0);
  useEffect(() => {
    if (!on || reduced || ticked >= CHECKS.length) return;
    const id = window.setTimeout(() => setTicked((n) => n + 1), ticked === 0 ? 200 : 380);
    return () => window.clearTimeout(id);
  }, [on, reduced, ticked]);
  const shown = reduced ? CHECKS.length : ticked;
  const confirmed = CHECKS.slice(0, shown).filter((c) => c.status === 'confirmed').length;

  return (
    <Panel>
      <div className="eon-panel__head">
        <span className="font-semibold">Checked</span>
        <span className="text-[0.8125rem] tabular-nums text-muted">
          {confirmed} of {CHECKS.length}
        </span>
      </div>
      <div className="px-4">
      <ul className="vx-checks__rows">
        {CHECKS.map((c, i) => {
          const status: MarkStatus = i < shown ? c.status : 'pending';
          return (
            <li key={c.label} className="vx-check">
              <StatusMark status={status} />
              <span className="vx-check__label">{c.label}</span>
              <span className="vx-check__value">{c.value}</span>
              {c.note && (
                <span className="vx-check__note" data-open={status === 'mismatch' ? 'true' : 'false'}>
                  <span>{c.note}</span>
                </span>
              )}
            </li>
          );
        })}
      </ul>
      </div>
    </Panel>
  );
}

function NotePanel({ on, reduced }: PanelProps) {
  const written = useAfter(on, 900, reduced);
  return (
    <Panel>
      <div className="vx-note h-full !border-0">
        <div className="vx-note__head">
          <span className="vx-note__record">AT-48213</span>
          <span className="vx-note__state">
            {written ? (
              <StatusMark key="w" status="confirmed" label="Written back" />
            ) : (
              <StatusMark key="p" status="pending" label={on ? 'Writing back…' : 'Waiting'} />
            )}
          </span>
        </div>
        <div className={`vx-note__body eon-note ${on ? 'is-in' : ''}`}>
          <p className="vx-note__meta">Eon · 12 Nov, 10:42</p>
          <p className="vx-note__line">Confirmed with Maya.</p>
          <p className="vx-note__line text-attn-ink">Breakfast: hotel has room only.</p>
        </div>
      </div>
    </Panel>
  );
}

const STEPS = [
  { title: 'Reads your list', text: 'From your CRM or booking system.', Panel: ListPanel },
  { title: 'Makes each call', text: 'Phone menus, hold and callbacks included.', Panel: CallPanel },
  { title: 'Checks every detail', text: 'Confirms only what it is sure of.', Panel: ChecksPanel },
  { title: 'Writes the result back', text: 'A note on the record, after each call.', Panel: NotePanel },
];

export function HowItWorks() {
  const { refs, started, reduced } = useSequence(STEPS.length);

  return (
    <Section id="how-it-works" labelledBy="how-it-works-title">
      <Head id="how-it-works-title" eyebrow="How it works" title="From your list to a written result." />

      <ol className="mt-12 grid gap-x-6 gap-y-12 md:mt-16 md:grid-cols-2 xl:grid-cols-4">
        {STEPS.map(({ title, text, Panel: StepPanel }, i) => {
          const on = started > i;
          return (
            <li key={title} ref={refs[i]} className="flex flex-col">
              <div className="eon-step-rule" aria-hidden="true">
                <span className={`draw-x ${on ? 'is-in' : ''}`} />
              </div>
              <h3 className="mt-5 flex items-baseline gap-3">
                <span className={`eon-step-no ${on ? 'is-on' : ''}`}>{i + 1}</span>
                <span className="h-card">{title}</span>
              </h3>
              <p className="mt-1.5 text-muted xl:min-h-[3.25rem]">{text}</p>
              <div className="mt-6">
                <StepPanel on={on} stage={started} reduced={reduced} />
              </div>
            </li>
          );
        })}
      </ol>
    </Section>
  );
}
