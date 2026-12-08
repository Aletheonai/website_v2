/*
 * The three consulting stages as pieces of a working tool (home page, Approach). Each card reuses the platform's list
 * look (visuals.css: .vx-list head, gold progress line, rows with a status mark) at a column's width (home.css).
 *
 *   <AgendaCard />   Align: a workshop's sessions arrive one after another; the gold line draws under the head.
 *   <AuditCard />    Prepare: the audit's checks are ticked one by one; one is amber ("Fix first").
 *   <TasksCard />    Operate: an agent works through its tasks (Working → Done / To approve).
 *
 * Each plays once when it reaches the reader (`delay` lets the three start in turn). Reduced motion → finished.
 * Screen readers get the finished list; the moving parts are hidden from them. Fixed row heights: nothing jumps.
 */
import { useEffect, useState } from 'react';
import { Stagger } from '../motion/Reveal';
import { useInView } from '../motion/useInView';
import { usePrefersReducedMotion } from '../motion/usePrefersReducedMotion';
import { StatusMark, type MarkStatus } from '../visuals/StatusMark';
import '../visuals/visuals.css';
import './home.css';

/** Counts 0 → `steps` once the element is seen: first step after `delay`, then one every `step` ms. */
function useSequence(steps: number, delay: number, step: number) {
  const reduced = usePrefersReducedMotion();
  const [ref, seen] = useInView<HTMLDivElement>({ threshold: 0.4 });
  const [n, setN] = useState(0);

  useEffect(() => {
    if (reduced || !seen || n >= steps) return;
    const id = window.setTimeout(() => setN((v) => v + 1), n === 0 ? delay : step);
    return () => window.clearTimeout(id);
  }, [reduced, seen, n, steps, delay, step]);

  return [ref, reduced ? steps : n] as const;
}

function Head({ title, count, progress }: { title: string; count: string; progress: number }) {
  return (
    <>
      <div className="vx-list__head">
        <span className="vx-list__title">{title}</span>
        <span className="vx-list__count" aria-hidden="true">
          {count}
        </span>
      </div>
      <div className="vx-list__bar" aria-hidden="true">
        <span style={{ transform: `scaleX(${progress})` }} />
      </div>
    </>
  );
}

/* ---- Align ------------------------------------------------------------------------------------------------------- */

const sessions = [
  { time: '09:00', name: 'Where AI fits', who: 'Leaders' },
  { time: '11:00', name: 'Hands-on practice', who: 'Teams' },
  { time: '14:00', name: 'Safe use rules', who: 'Everyone' },
  { time: '16:00', name: 'Your AI plan', who: 'Leaders' },
];

export function AgendaCard({ delay = 0 }: { delay?: number }) {
  const [ref, n] = useSequence(1, delay + 250, 0);
  return (
    <div ref={ref} className="vx-list hm-card">
      <Head title="Workshop · day 1" count={`${sessions.length} sessions`} progress={n} />
      <Stagger as="ul" delay={delay} step={110} className="vx-list__rows" aria-label="Workshop sessions">
        {sessions.map((s) => (
          <li key={s.time} className="hm-row">
            <span className="hm-row__time">{s.time}</span>
            <span className="hm-row__name">{s.name}</span>
            <span className="hm-chip">{s.who}</span>
          </li>
        ))}
      </Stagger>
    </div>
  );
}

/* ---- Prepare ----------------------------------------------------------------------------------------------------- */

type Check = { name: string; sub: string; status: Exclude<MarkStatus, 'pending' | 'failed'>; word: string };

const checks: Check[] = [
  { name: 'Tools', sub: '12 reviewed', status: 'confirmed', word: 'Ready' },
  { name: 'Workflows', sub: '8 mapped', status: 'confirmed', word: 'Ready' },
  { name: 'Data', sub: 'Customer records', status: 'mismatch', word: 'Fix first' },
  { name: 'Access', sub: 'Roles, approvals', status: 'confirmed', word: 'Ready' },
];

export function AuditCard({ delay = 0 }: { delay?: number }) {
  const [ref, n] = useSequence(checks.length, delay + 300, 380);
  const ready = checks.slice(0, n).filter((c) => c.status === 'confirmed').length;
  return (
    <div ref={ref} className="vx-list hm-card">
      <Head title="Operations audit" count={`${ready} of ${checks.length} ready`} progress={n / checks.length} />
      <ul className="vx-list__rows" aria-hidden="true">
        {checks.map((c, i) => {
          const done = i < n;
          return (
            <li key={c.name} className="hm-row hm-row--mark">
              <StatusMark status={done ? c.status : 'pending'} />
              <span className="min-w-0">
                <span className="hm-row__name block">{c.name}</span>
                <span className="hm-row__sub block">{c.sub}</span>
              </span>
              <span className={`hm-row__state hm-row__state--${done ? c.status : 'pending'}`}>
                {done ? <span key="done">{c.word}</span> : <span key="wait">To check</span>}
              </span>
            </li>
          );
        })}
      </ul>
      <ul className="sr-only" aria-label="Operations audit">
        {checks.map((c) => (
          <li key={c.name}>
            {c.name}, {c.sub}: {c.word}
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ---- Operate ----------------------------------------------------------------------------------------------------- */

const tasks: Check[] = [
  { name: 'Update records', sub: 'CRM', status: 'confirmed', word: 'Done' },
  { name: 'Reconfirm bookings', sub: 'Phone · Eon', status: 'confirmed', word: 'Done' },
  { name: 'Supplier replies', sub: 'Email · drafts', status: 'mismatch', word: 'To approve' },
  { name: 'Weekly report', sub: 'Shared drive', status: 'confirmed', word: 'Done' },
];

export function TasksCard({ delay = 0 }: { delay?: number }) {
  // Step 2i+1: task i is being worked on; from 2i+2 it has its result.
  const [ref, step] = useSequence(tasks.length * 2, delay + 300, 520);
  const finished = Math.min(tasks.length, Math.floor(step / 2));
  return (
    <div ref={ref} className="vx-list hm-card">
      <Head title="Agent · today" count={`${finished} of ${tasks.length} done`} progress={finished / tasks.length} />
      <ul className="vx-list__rows" aria-hidden="true">
        {tasks.map((t, i) => {
          const state = step >= i * 2 + 2 ? 'result' : step === i * 2 + 1 ? 'working' : 'pending';
          const status: MarkStatus = state === 'result' ? t.status : 'pending';
          return (
            <li key={t.name} className={`hm-row hm-row--mark ${state === 'working' ? 'is-active' : ''}`}>
              <StatusMark status={status} />
              <span className="min-w-0">
                <span className="hm-row__name block">{t.name}</span>
                <span className="hm-row__sub block">{t.sub}</span>
              </span>
              <span className={`hm-row__state hm-row__state--${state === 'working' ? 'working' : status}`}>
                {state === 'working' ? (
                  <span key="working" className="inline-flex items-center gap-2">
                    <span className="live-dot" />
                    Working
                  </span>
                ) : state === 'result' ? (
                  <span key="result">{t.word}</span>
                ) : (
                  <span key="pending">Queued</span>
                )}
              </span>
            </li>
          );
        })}
      </ul>
      <ul className="sr-only" aria-label="An agent's tasks today">
        {tasks.map((t) => (
          <li key={t.name}>
            {t.name}, {t.sub}: {t.word}
          </li>
        ))}
      </ul>
    </div>
  );
}
