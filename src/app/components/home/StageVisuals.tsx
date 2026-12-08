/*
 * The three consulting stages as large product panels (home page, Approach). Each is a pure function of `t` (0 → 1):
 * in the pinned scroll story `t` is the reader's progress through that stage, so the work happens as they scroll
 * (the coffee-pour idea); in the stacked layout useAutoProgress plays it once when the panel is seen.
 *
 *   <AlignPanel t={…} />     a workshop day: sessions pass from upcoming → now → done
 *   <PreparePanel t={…} />   an operations audit: checks are ticked; one is amber ("Fix first")
 *   <OperatePanel t={…} />   an agent's day: tasks go Queued → Working → Done / To approve
 *
 * Dark panels (.stage) floating on the ivory section; home.css (.hm-sp*) has the look. Fictional data, "Example"
 * tag. The moving rows are aria-hidden; screen readers get the finished list (sr-only).
 */
import { useEffect, useState, type ReactNode } from 'react';
import { useInView } from '../motion/useInView';
import { usePrefersReducedMotion } from '../motion/usePrefersReducedMotion';
import { StatusMark, type MarkStatus } from '../visuals/StatusMark';

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);

/** 0 → 1 over `duration` ms once the element is seen (reduced motion: 1 at once). For the stacked layout. */
export function useAutoProgress(duration = 2600) {
  const reduced = usePrefersReducedMotion();
  const [ref, seen] = useInView<HTMLDivElement>({ threshold: 0.35 });
  const [t, setT] = useState(0);

  useEffect(() => {
    if (reduced || !seen) return;
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const v = clamp01((now - start) / duration);
      setT(v);
      if (v < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [reduced, seen, duration]);

  return [ref, reduced ? 1 : t] as const;
}

/** Which of `n` steps `t` has reached: steps run from 6% to 76% of the stage, so its start and end hold still. */
const stepOf = (t: number, n: number) => Math.floor(clamp01((t - 0.06) / 0.7) * n + 1e-6);

type Row = { name: string; sub: string; status: Exclude<MarkStatus, 'pending' | 'failed'>; word: string };

function Panel({
  title,
  meta,
  progress,
  srLabel,
  srRows,
  footer,
  children,
}: {
  title: string;
  meta: string;
  progress: number;
  srLabel: string;
  srRows: string[];
  footer: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="hm-sp stage">
      <div className="hm-sp__head">
        <span className="hm-sp__title">{title}</span>
        <span className="flex items-center gap-3">
          <span className="hm-sp__meta" aria-hidden="true">
            {meta}
          </span>
          <span className="example-tag">Example</span>
        </span>
      </div>
      <div className="hm-sp__bar" aria-hidden="true">
        <span style={{ transform: `scaleX(${progress})` }} />
      </div>
      <ul className="hm-sp__rows" aria-hidden="true">
        {children}
      </ul>
      <div className="hm-sp__foot" aria-hidden="true">
        {footer}
      </div>
      <ul className="sr-only" aria-label={srLabel}>
        {srRows.map((r) => (
          <li key={r}>{r}</li>
        ))}
      </ul>
    </div>
  );
}

function State({ kind, children }: { kind: 'pending' | 'working' | 'confirmed' | 'mismatch'; children: ReactNode }) {
  return <span className={`hm-sp__state hm-sp__state--${kind}`}>{children}</span>;
}

/* ---- Align -------------------------------------------------------------------------------------------------------- */

const sessions = [
  { time: '09:00', name: 'Where AI fits', who: 'Leaders' },
  { time: '11:00', name: 'Hands-on practice', who: 'Teams' },
  { time: '14:00', name: 'Safe use rules', who: 'Everyone' },
  { time: '16:00', name: 'Your AI plan', who: 'Leaders' },
];

export function AlignPanel({ t }: { t: number }) {
  // Step s: sessions before s are done, session s is on now (4 = the day is over).
  const s = stepOf(t, sessions.length + 1) - 1;
  const done = Math.max(0, Math.min(sessions.length, s));
  return (
    <Panel
      title="Workshop · day 1"
      meta={`${done} of ${sessions.length} sessions`}
      progress={done / sessions.length}
      srLabel="Example workshop day"
      srRows={sessions.map((x) => `${x.time} ${x.name}, for ${x.who}`)}
      footer={
        <>
          <span>
            <b>24</b> people
          </span>
          <span>
            <b>2</b> days
          </span>
          <span>
            <b>1</b> AI plan
          </span>
        </>
      }
    >
      {sessions.map((x, i) => {
        const state = i < s ? 'done' : i === s ? 'now' : 'next';
        return (
          <li key={x.time} className={`hm-sp__row ${state === 'now' ? 'is-active' : ''}`}>
            <span className="hm-sp__time">{x.time}</span>
            <span className="min-w-0">
              <span className="hm-sp__name">{x.name}</span>
              <span className="hm-sp__sub">{x.who}</span>
            </span>
            {state === 'done' ? (
              <State kind="confirmed">
                <StatusMark status="confirmed" tone="dark" size="sm" />
                Done
              </State>
            ) : state === 'now' ? (
              <State kind="working">
                <span className="live-dot is-live" />
                Now
              </State>
            ) : (
              <State kind="pending">Next</State>
            )}
          </li>
        );
      })}
    </Panel>
  );
}

/* ---- Prepare ------------------------------------------------------------------------------------------------------ */

const checks: Row[] = [
  { name: 'Tools', sub: '12 reviewed', status: 'confirmed', word: 'Ready' },
  { name: 'Workflows', sub: '8 mapped', status: 'confirmed', word: 'Ready' },
  { name: 'Data', sub: 'Customer records', status: 'mismatch', word: 'Fix first' },
  { name: 'Access', sub: 'Roles, approvals', status: 'confirmed', word: 'Ready' },
];

export function PreparePanel({ t }: { t: number }) {
  const n = stepOf(t, checks.length);
  const ready = checks.slice(0, n).filter((c) => c.status === 'confirmed').length;
  return (
    <Panel
      title="Operations audit"
      meta={`${ready} of ${checks.length} ready`}
      progress={n / checks.length}
      srLabel="Example operations audit"
      srRows={checks.map((c) => `${c.name}, ${c.sub}: ${c.word}`)}
      footer={
        <>
          <span>
            <b>{ready}</b> ready for AI
          </span>
          <span>
            <b>{n > 2 ? 1 : 0}</b> to fix first
          </span>
        </>
      }
    >
      {checks.map((c, i) => {
        const done = i < n;
        return (
          <li key={c.name} className={`hm-sp__row hm-sp__row--mark ${i === n ? 'is-active' : ''}`}>
            <StatusMark status={done ? c.status : 'pending'} tone="dark" size="lg" />
            <span className="min-w-0">
              <span className="hm-sp__name">{c.name}</span>
              <span className="hm-sp__sub">{c.sub}</span>
            </span>
            {done ? (
              <State kind={c.status}>{c.word}</State>
            ) : i === n ? (
              <State kind="working">
                <span className="live-dot is-live" />
                Checking
              </State>
            ) : (
              <State kind="pending">To check</State>
            )}
          </li>
        );
      })}
    </Panel>
  );
}

/* ---- Operate ------------------------------------------------------------------------------------------------------ */

const tasks: Row[] = [
  { name: 'Update records', sub: 'CRM', status: 'confirmed', word: 'Done' },
  { name: 'Reconfirm bookings', sub: 'Phone · Eon', status: 'confirmed', word: 'Done' },
  { name: 'Supplier replies', sub: 'Email · drafts', status: 'mismatch', word: 'To approve' },
  { name: 'Confirm appointments', sub: 'Phone · Eon', status: 'confirmed', word: 'Done' },
];

export function OperatePanel({ t }: { t: number }) {
  // Step 2i+1: task i is being worked on; from 2i+2 it has its result.
  const step = stepOf(t, tasks.length * 2);
  const finished = Math.min(tasks.length, Math.floor(step / 2));
  return (
    <Panel
      title="Agent · today"
      meta={`${finished} of ${tasks.length} done`}
      progress={finished / tasks.length}
      srLabel="Example: an agent's tasks today"
      srRows={tasks.map((x) => `${x.name}, ${x.sub}: ${x.word}`)}
      footer={
        <>
          <span>Works in your tools</span>
          <span>Your team approves changes</span>
        </>
      }
    >
      {tasks.map((x, i) => {
        const state = step >= i * 2 + 2 ? 'result' : step === i * 2 + 1 ? 'working' : 'pending';
        return (
          <li key={x.name} className={`hm-sp__row hm-sp__row--mark ${state === 'working' ? 'is-active' : ''}`}>
            <StatusMark status={state === 'result' ? x.status : 'pending'} tone="dark" size="lg" />
            <span className="min-w-0">
              <span className="hm-sp__name">{x.name}</span>
              <span className="hm-sp__sub">{x.sub}</span>
            </span>
            {state === 'result' ? (
              <State kind={x.status}>{x.word}</State>
            ) : state === 'working' ? (
              <State kind="working">
                <span className="live-dot is-live" />
                Working
              </State>
            ) : (
              <State kind="pending">Queued</State>
            )}
          </li>
        );
      })}
    </Panel>
  );
}
