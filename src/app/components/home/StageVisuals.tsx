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
 * precise enough to read as one client's. White cards on the page in light, graphite in dark (not .stage panels):
 * home.css (.hm-sp*) has the look. Each card carries the "Example" tag. The moving parts are aria-hidden; screen readers
 * get the finished list (sr-only).
 */
import { useEffect, useState, type ReactNode } from 'react';
import { useInView } from '../motion/useInView';
import { usePrefersReducedMotion } from '../motion/usePrefersReducedMotion';
import { Mark } from '../signature';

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

type Row = { name: string; sub: string; status: 'ok' | 'attn'; word: string };

/**
 * One stage's outcomes, worked through in order. Step 2i+1: row i is being worked on; from step 2i+2 it shows its
 * result (blue for done, amber for "a person needs to look"). `footer` gets the number of finished rows.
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
    <div className="hm-sp">
      <div className="hm-sp__head">
        <span className="hm-sp__title">{title}</span>
        <span className="hm-sp__meta" aria-hidden="true">
          {finished} of {rows.length} {doneWord}
        </span>
        <span className="example-tag">Example</span>
      </div>
      <div className="hm-sp__bar" aria-hidden="true">
        <span style={{ transform: `scaleX(${finished / rows.length})` }} />
      </div>
      <ul className="hm-sp__rows" aria-hidden="true">
        {rows.map((x, i) => {
          const state = step >= i * 2 + 2 ? x.status : step === i * 2 + 1 ? 'live' : 'pending';
          const word = state === 'live' ? workingWord : state === 'pending' ? pendingWord : x.word;
          return (
            <li key={x.name} className={`hm-sp__row ${state === 'live' ? 'is-active' : ''}`}>
              <Mark status={state === 'live' ? 'pending' : state} />
              <span className="min-w-0">
                <span className="hm-sp__name">{x.name}</span>
                <span className="hm-sp__sub">{x.sub}</span>
              </span>
              <span className={`hm-sp__state hm-sp__state--${state}`}>
                {state === 'live' && <span className="live-dot is-live" />}
                {word}
              </span>
            </li>
          );
        })}
      </ul>
      <div className="hm-sp__foot" aria-hidden="true">
        {footer(finished)}
      </div>
      <ul className="sr-only" aria-label={srLabel}>
        {rows.map((x) => (
          <li key={x.name}>{`${x.name}, ${x.sub}: ${x.word}`}</li>
        ))}
      </ul>
    </div>
  );
}

/* ---- Align -------------------------------------------------------------------------------------------------------- */

const outcomes: Row[] = [
  { name: 'Where AI fits', sub: 'Use cases for your work', status: 'ok', word: 'Ready' },
  { name: 'Trained teams', sub: 'Hands-on, on real tasks', status: 'ok', word: 'Ready' },
  { name: 'Safe use rules', sub: 'What to share and check', status: 'ok', word: 'Ready' },
  { name: 'An AI plan', sub: 'Priorities and owners', status: 'ok', word: 'Ready' },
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
  { name: 'Tools', sub: 'What you use today', status: 'ok', word: 'Ready' },
  { name: 'Workflows', sub: 'Where the time goes', status: 'ok', word: 'Ready' },
  { name: 'Data', sub: 'Quality and access', status: 'attn', word: 'Fix first' },
  { name: 'Priorities', sub: 'What to automate first', status: 'ok', word: 'Ready' },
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
      footer={(finished) => {
        const seen = checks.slice(0, finished);
        return (
          <>
            <span>
              <b>{seen.filter((c) => c.status === 'ok').length}</b> ready for AI
            </span>
            <span>
              <b>{seen.filter((c) => c.status === 'attn').length}</b> to fix first
            </span>
          </>
        );
      }}
    />
  );
}

/* ---- Operate ------------------------------------------------------------------------------------------------------ */

const tasks: Row[] = [
  { name: 'Update records', sub: 'CRM', status: 'ok', word: 'Done' },
  { name: 'Follow-up calls', sub: 'Phone · Eon', status: 'ok', word: 'Done' },
  { name: 'Draft replies', sub: 'Email', status: 'attn', word: 'To approve' },
  { name: 'Weekly summary', sub: 'Spreadsheet', status: 'ok', word: 'Done' },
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
