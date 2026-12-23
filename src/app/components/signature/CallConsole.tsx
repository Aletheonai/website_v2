/*
 * CallConsole: one live call on a stage (a white card in light, graphite in dark): who Eon calls, the conversation
 * with English under each line, the voice waveform, and six details checked against the record. It loops one call per
 * scenario.
 *
 *   <CallConsole scenario="claim-it" />
 *   <CallConsole variant="wide" action={{ label: 'Hear this call', href: eonHref('demo') }} />
 *
 * - scenario: hotel reconfirmations 'hotel-fr' (Nice, default) | 'hotel-tr' (Antalya) | 'hotel-it' (Lake Como) |
 *   'hotel-ar' (Beirut, Arabic); a health-claim admission check 'claim-it' (Milan).
 * - variant 'panel' (default): the call and its checks. Side by side from 560px of its own width; narrower, the checks
 *   go below, as a grid of two columns on a tablet and as rows on a phone.
 * - variant 'wide': the same call inside "Today's calls", for a full-width stage. From 1024px three columns (today's
 *   list, the call, the checks); 768 to 1023px the list becomes a strip of four counts above two columns; below 768px
 *   the call and its checks, stacked.
 * - action: a gold pill in the bar ("Hear this call"): a link (href) or a button (onClick).
 *
 * Never half-empty: it starts, and restarts, with the first exchange on screen. The panel keeps its height while the
 * call runs: the transcript is a fixed window with the newest message at its foot. Runs only on screen; reduced
 * motion shows the finished call. Placeholder names (consoleData.ts), "Example" tag, a text alternative.
 * Styles: "CallConsole" in signature.css (.cc-*), .stage and .stage-* in cinematic.css.
 */
import { useLayoutEffect, useRef, type RefObject } from 'react';
import {
  HOLD,
  LIVE_ROW,
  OPENING_LINES,
  RING,
  SCRIPTS,
  TODAY,
  TODAY_NOTE,
  timeline,
  type Line,
  type Script,
} from './consoleData';
import { LiveTag, Mark, mmss, useLiveClock, type MarkStatus } from './shared';
import { WaveCanvas } from './Waveform';

export type CallConsoleScenario = keyof typeof SCRIPTS;

export type CallConsoleAction = {
  label: string;
  /** A link… */
  href?: string;
  /** …or a button. */
  onClick?: () => void;
};

export type CallConsoleProps = {
  className?: string;
  scenario?: CallConsoleScenario;
  variant?: 'panel' | 'wide';
  action?: CallConsoleAction;
};

type Settled = Record<string, { st: 'ok' | 'attn'; value?: string } | undefined>;

export function CallConsole({ className = '', scenario = 'hotel-fr', variant = 'panel', action }: CallConsoleProps) {
  const ref = useRef<HTMLDivElement>(null);
  const { t, reduced } = useLiveClock(ref, 200);
  const s = SCRIPTS[scenario] ?? SCRIPTS['hotel-fr'];
  const { times, end } = timeline(s.lines);
  // The loop opens on the answer to Eon's first question, with the exchange before it already in the transcript.
  const start = times[OPENING_LINES - 1].at;
  const loop = end + HOLD - start;
  const lt = reduced ? end + 1 : start + (t % loop);

  const ended = lt >= end;
  const count = s.lines.filter((_, i) => times[i].at <= lt).length;
  const speaking = s.lines.find((_, i) => lt >= times[i].at && lt < times[i].at + times[i].dur);
  // The details a line settles are ticked one after the other while it is being said.
  const settled: Settled = {};
  s.lines.forEach((l, i) => {
    l.set?.forEach(([key, st, value], j, all) => {
      if (lt >= times[i].at + times[i].dur * (0.4 + (0.5 * (j + 1)) / all.length)) settled[key] = { st, value };
    });
  });
  const fading = !reduced && lt > start + loop - 0.7;
  const time = mmss(Math.min(lt, end) - RING);
  const voice = ended
    ? 'Call ended'
    : speaking
      ? `${speaking.who === 'eon' ? 'Eon' : s.them} is speaking`
      : 'Listening';

  const pill = (
    <span className="stage-pill">
      {ended ? (
        'Call ended'
      ) : (
        <>
          <span className="live-dot" aria-hidden="true" />
          On a call
        </>
      )}
      <span className="stage-pill__time">{time}</span>
    </span>
  );
  const who = (
    <div className="cc-who">
      <p className="cc-who__place">{s.place}</p>
      <p className="cc-who__sub">
        {s.city} · {s.language}
        <span className="cc-who__purpose"> · {s.purpose}</span>
      </p>
    </div>
  );
  const wide = variant === 'wide';

  return (
    <div ref={ref} className={`sg-console w-full ${className}`}>
      <div className={`stage cc cc--${wide ? 'wide' : 'panel'}`}>
        <div className="stage-bar cc-bar">
          {wide && (
            <p className="cc-bar__title" aria-hidden="true">
              <span className="live-dot" />
              <strong>Eon</strong>
              <span className="text-ink-faint">/</span>
              <span className="text-ink-muted">Today&apos;s calls</span>
            </p>
          )}
          <div className="cc-bar__who" aria-hidden="true">
            {who}
          </div>
          <div className="cc-bar__end">
            <span className="cc-bar__tag">
              <LiveTag />
            </span>
            {(!wide || !action) && (
              <span className={wide ? 'cc-bar__pill' : undefined} aria-hidden="true">
                {pill}
              </span>
            )}
            {action && <ActionPill action={action} />}
          </div>
        </div>

        {wide && <ListStrip ended={ended} />}

        <div className="cc-body" aria-hidden="true">
          {wide && <TodayList script={s} ended={ended} />}

          <div className={`cc-talk cc-fade ${fading ? 'is-out' : ''}`}>
            {wide && (
              <div className="cc-talk__head">
                {who}
                {pill}
              </div>
            )}
            <Transcript script={s} lines={s.lines.slice(0, count)} speaking={speaking} />
            <div className="cc-voice">
              <span className={`cc-voice__label ${speaking ? `is-${speaking.who}` : ''}`}>{voice}</span>
              <span className="cc-voice__wave">
                <WaveCanvas speaker={speaking ? (speaking.who === 'eon' ? 'eon' : 'other') : 'idle'} />
              </span>
            </div>
          </div>

          <div className="cc-checks">
            <div className={`cc-checks__in cc-fade ${fading ? 'is-out' : ''}`}>
              <Checks script={s} settled={settled} ended={ended} />
            </div>
          </div>
        </div>
      </div>
      <p className="sr-only">
        Example with placeholder names: Eon calls {s.place} in {s.city} in {s.language}, checks six details of {s.what},
        confirms five and records one difference ({s.note.toLowerCase()}).
      </p>
    </div>
  );
}

function ActionPill({ action }: { action: CallConsoleAction }) {
  const inner = (
    <>
      <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
        <path d="M2.5 1.2v9.6L11 6z" fill="currentColor" />
      </svg>
      {action.label}
    </>
  );
  return action.href ? (
    <a href={action.href} onClick={action.onClick} className="btn btn-stage cc-action">
      {inner}
    </a>
  ) : (
    <button type="button" onClick={action.onClick} className="btn btn-stage cc-action">
      {inner}
    </button>
  );
}

/* ---- Today's list ------------------------------------------------------------------------------------------------ */

/** The live row's own person and place, for when another row is the call in progress. */
const IDLE_ROW = { person: TODAY[LIVE_ROW].person, place: TODAY[LIVE_ROW].place };

/** The list with the call in progress in its row: "On a call", then "Differences" once it has ended. */
function TodayList({ script, ended }: { script: Script; ended: boolean }) {
  return (
    <div className="cc-list">
      <p className="cc-title">
        <strong>Today&apos;s list</strong>
        <span className="cc-mono">{TODAY_NOTE}</span>
      </p>
      <ul className="cc-list__rows">
        {TODAY.map((item, i) => {
          const ours = i === LIVE_ROW;
          // The scenario may be one of the other rows (Brivenza Hospital): never list the same place twice.
          const row = item.place === `${script.place}, ${script.city}` ? { ...item, ...IDLE_ROW } : item;
          const status: MarkStatus = ours ? (ended ? 'attn' : 'live') : row.status;
          const word = ours ? (ended ? 'Differences' : 'On a call') : row.word;
          return (
            <li key={i} className={`cc-item ${ours ? 'is-on' : ''}`}>
              <Mark status={status} />
              <span className="cc-item__main">
                <span className="cc-item__name">{ours ? script.checks[0].value : row.person}</span>
                <span className="cc-item__place">{ours ? `${script.place}, ${script.city}` : row.place}</span>
              </span>
              <span className={`cc-item__word cc-item__word--${status}`}>{word}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/** The same list on a tablet: one strip with a count per status. */
function ListStrip({ ended }: { ended: boolean }) {
  const others = TODAY.filter((_, i) => i !== LIVE_ROW);
  const n = (st: string) => others.filter((r) => r.status === st).length;
  const counts: [MarkStatus, string][] = [
    ['ok', `${n('ok')} confirmed`],
    ['attn', `${n('attn') + (ended ? 1 : 0)} with differences`],
    ['live', `${ended ? 0 : 1} on a call`],
    ['pending', `${n('pending')} waiting`],
  ];
  return (
    <div className="cc-strip" aria-hidden="true">
      <strong>Today&apos;s list</strong>
      <ul>
        {counts.map(([status, words]) => (
          <li key={status} className={status === 'live' && !ended ? 'is-on' : ''}>
            <Mark status={status} />
            {words}
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ---- Transcript -------------------------------------------------------------------------------------------------- */

function Transcript({ script, lines, speaking }: { script: Script; lines: Line[]; speaking?: Line }) {
  const windowRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLOListElement>(null);
  useNewestInView(windowRef, listRef, lines.length);

  return (
    <div ref={windowRef} className="cc-conv">
      <ol ref={listRef} className="cc-conv__list">
        {lines.map((l, i) => (
          <li key={i} className={`sg-turn sg-turn--${l.who} ${i >= OPENING_LINES ? 'is-new' : ''}`}>
            <div className={`sg-turn__box ${speaking === l ? 'is-speaking' : ''}`}>
              <span className="sg-turn__who">{l.who === 'eon' ? 'Eon' : script.them}</span>
              <span className="sg-turn__text" lang={script.lang} dir="auto">
                {l.text}
              </span>
              <span className="sg-turn__en">{l.en}</span>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}

/**
 * Keeps the newest message at the foot of the window once the conversation is longer than it; older messages leave
 * under a soft top edge. The window is therefore always full. Written straight to the DOM, only when a message arrives
 * or a size changes.
 */
function useNewestInView(windowRef: RefObject<HTMLElement>, listRef: RefObject<HTMLElement>, count: number) {
  const seen = useRef(count);

  useLayoutEffect(() => {
    const win = windowRef.current;
    const list = listRef.current;
    if (!win || !list) return;

    const place = () => {
      const over = Math.max(0, list.offsetHeight - win.clientHeight);
      win.classList.toggle('is-long', over > 0);
      list.style.transform = `translateY(${-over}px)`;
    };

    // A new loop starts from the top at once (it happens while the panel is faded out).
    if (count < seen.current) {
      list.style.transition = 'none';
      place();
      void list.offsetHeight;
      list.style.transition = '';
    } else {
      place();
    }
    seen.current = count;

    const ro = new ResizeObserver(place);
    ro.observe(win);
    ro.observe(list);
    return () => ro.disconnect();
  }, [windowRef, listRef, count]);
}

/* ---- Checks ------------------------------------------------------------------------------------------------------ */

function Checks({ script: s, settled, ended }: { script: Script; settled: Settled; ended: boolean }) {
  const done = s.checks.filter((c) => settled[c.key]).length;
  return (
    <>
      <p className="cc-title">
        <strong>{s.checksTitle}</strong>
        <span className="cc-mono">
          {done} of {s.checks.length}
        </span>
      </p>
      <div className="sg-segs">
        {s.checks.map((c) => (
          <span key={c.key} className={`sg-seg sg-seg--${settled[c.key]?.st ?? 'pending'}`} />
        ))}
      </div>
      <ul className="cc-rows">
        {s.checks.map((c) => {
          const st = settled[c.key];
          return (
            <li key={c.key} className={`sg-row sg-row--${st?.st ?? 'pending'}`}>
              <Mark status={st?.st ?? 'pending'} />
              <span className="sg-row__label">{c.label}</span>
              <span className="sg-row__value">{st?.value ?? c.value}</span>
              {st?.st === 'attn' && <span className="cc-found">{s.found}</span>}
              <span className="sg-fold" data-open={st?.st === 'attn'}>
                <span>{s.note}</span>
              </span>
            </li>
          );
        })}
      </ul>
      {/* Side by side: a note under the checks. Stacked: one line with the Example tag. */}
      <div className={`cc-result ${ended ? 'is-on' : ''}`}>
        <span className="cc-result__tag">
          <LiveTag />
        </span>
        {ended ? (
          <span className="cc-result__done">
            <Mark status="attn" />
            <span>
              <strong>{s.result}</strong>
              <span className="cc-result__more">Written back, waiting for review</span>
            </span>
          </span>
        ) : (
          <span>
            <span className="cc-result__long">The result is written back after the call.</span>
            <span className="cc-result__short">Written back after the call</span>
          </span>
        )}
      </div>
    </>
  );
}
