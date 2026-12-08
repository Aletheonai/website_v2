/*
 * The three consulting stages as large product panels (home page, Approach). Each is a pure function of `t` (0 → 1):
 * in the pinned scroll story `t` is the reader's progress through that stage, so the work happens as they scroll
 * (the coffee-pour idea); in the stacked layout useAutoProgress plays it once when the panel is seen.
 *
 *   <AlignPanel t={…} />     what the stage produces: use cases, trained teams, rules, a plan
 *   <PreparePanel t={…} />   a readiness review: areas are checked; one is amber ("Fix first")
 *   <OperatePanel t={…} />   an agent's tasks: Queued → Working → Done / To approve
 *
 * Kept generic on purpose (owner, 2026-12-08): each panel shows what a stage produces, never a schedule or a plan
 * precise enough to read as one client's. Dark panels (.stage) floating on the ivory section; home.css (.hm-sp*) has the look. Fictional data, "Example"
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

/**
 * One stage's outcomes, worked through in order. Step 2i+1: row i is being worked on; from step 2i+2 it shows its
 * result (blue for done, amber for "a person needs to look").
 */
function WorkList({
  t,
  title,
  rows,
  doneWord,
  workingWord,
  pendingWord,
  srLabel,
  footer,
}: {
  t: number;
  title: string;
  rows: Row[];
  doneWord: string;
  workingWord: string;
  pendingWord: string;
  srLabel: string;
  footer: (finished: number) => ReactNode;
}) {
  const step = stepOf(t, rows.length * 2);
  const finished = Math.min(rows.length, Math.floor(step / 2));
  return (
    <Panel
      title={title}
      meta={`${finished} of ${rows.length} ${doneWord}`}
      progress={finished / rows.length}
      srLabel={srLabel}
      srRows={rows.map((x) => `${x.name}, ${x.sub}: ${x.word}`)}
      footer={footer(finished)}
    >
      {rows.map((x, i) => {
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
                {workingWord}
              </State>
            ) : (
              <State kind="pending">{pendingWord}</State>
            )}
          </li>
        );
      })}
    </Panel>
  );
}

/* ---- Align -------------------------------------------------------------------------------------------------------- */

const outcomes: Row[] = [
  { name: 'Where AI fits', sub: 'Use cases for your work', status: 'confirmed', word: 'Ready' },
  { name: 'Trained teams', sub: 'Hands-on, on real tasks', status: 'confirmed', word: 'Ready' },
  { name: 'Safe use rules', sub: 'What to share and check', status: 'confirmed', word: 'Ready' },
  { name: 'An AI plan', sub: 'Priorities and owners', status: 'confirmed', word: 'Ready' },
];

export function AlignPanel({ t }: { t: number }) {
  return (
    <WorkList
      t={t}
      title="What you get"
      rows={outcomes}
      doneWord="ready"
      workingWord="In progress"
      pendingWord="Next"
      srLabel="Example: what the Align stage produces"
      footer={() => (
        <>
          <span>Workshops for leaders</span>
          <span>Training for teams</span>
        </>
      )}
    />
  );
}

/* ---- Prepare ------------------------------------------------------------------------------------------------------ */

const checks: Row[] = [
  { name: 'Tools', sub: 'What you use today', status: 'confirmed', word: 'Ready' },
  { name: 'Workflows', sub: 'Where the time goes', status: 'confirmed', word: 'Ready' },
  { name: 'Data', sub: 'Quality and access', status: 'mismatch', word: 'Fix first' },
  { name: 'Priorities', sub: 'What to automate first', status: 'confirmed', word: 'Ready' },
];

export function PreparePanel({ t }: { t: number }) {
  return (
    <WorkList
      t={t}
      title="Readiness review"
      rows={checks}
      doneWord="checked"
      workingWord="Checking"
      pendingWord="To check"
      srLabel="Example: what the Prepare stage produces"
      footer={(n) => {
        const seen = checks.slice(0, n);
        return (
          <>
            <span>
              <b>{seen.filter((c) => c.status === 'confirmed').length}</b> ready for AI
            </span>
            <span>
              <b>{seen.filter((c) => c.status === 'mismatch').length}</b> to fix first
            </span>
          </>
        );
      }}
    />
  );
}

/* ---- Operate ------------------------------------------------------------------------------------------------------ */

const tasks: Row[] = [
  { name: 'Update records', sub: 'CRM', status: 'confirmed', word: 'Done' },
  { name: 'Follow-up calls', sub: 'Phone · Eon', status: 'confirmed', word: 'Done' },
  { name: 'Draft replies', sub: 'Email', status: 'mismatch', word: 'To approve' },
  { name: 'Weekly summary', sub: 'Spreadsheet', status: 'confirmed', word: 'Done' },
];

export function OperatePanel({ t }: { t: number }) {
  return (
    <WorkList
      t={t}
      title="Agent tasks"
      rows={tasks}
      doneWord="done"
      workingWord="Working"
      pendingWord="Queued"
      srLabel="Example: an agent's tasks"
      footer={() => (
        <>
          <span>Works in your tools</span>
          <span>Your team approves changes</span>
        </>
      )}
    />
  );
}
