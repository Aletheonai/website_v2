/*
 * The Eon call demo: a scripted replay of the platform's call screen (no backend, fictional names).
 *
 * - CallDemo: three example calls behind plain tabs, with pause and replay. It plays once when it scrolls into view;
 *   choosing another call plays that one. With reduced motion it shows each call finished (Replay still plays it).
 * - CallSnapshot: the first call, finished, as a still picture (the home page's Eon teaser).
 *
 * The replay is a clock (callModel.ts) read by the screen's parts (CallScreen.tsx); styles in call.css.
 */
import { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { Check, Pause, Play, PhoneOff, RotateCcw } from 'lucide-react';
import { buildTimeline, duration, viewAt } from './callModel';
import { CallHeader, CallReport, ChecksPanel, Conversation, VoiceRow } from './CallScreen';
import { scenarios } from './scenarios';
import './call.css';

type Props = { className?: string };

const timelines = scenarios.map(buildTimeline);

function usePrefersReducedMotion() {
  const query = '(prefers-reduced-motion: reduce)';
  const [reduced, setReduced] = useState(() => typeof window !== 'undefined' && window.matchMedia(query).matches);
  useEffect(() => {
    const media = window.matchMedia(query);
    const update = () => setReduced(media.matches);
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);
  return reduced;
}

/** A replay clock: `elapsed` ms, advanced while `playing`. */
function useReplayClock(total: number) {
  const [elapsed, setElapsed] = useState(0);
  const [playing, setPlaying] = useState(false);
  const from = useRef({ wall: 0, elapsed: 0 });

  useEffect(() => {
    if (!playing) return;
    from.current = { wall: performance.now(), elapsed: from.current.elapsed };
    const id = window.setInterval(() => {
      const next = Math.min(total, from.current.elapsed + performance.now() - from.current.wall);
      setElapsed(next);
      if (next >= total) {
        from.current.elapsed = total;
        setPlaying(false);
      }
    }, 100);
    return () => {
      window.clearInterval(id);
      from.current.elapsed = Math.min(total, from.current.elapsed + performance.now() - from.current.wall);
    };
  }, [playing, total]);

  const seek = useCallback((ms: number, play: boolean) => {
    from.current = { wall: performance.now(), elapsed: ms };
    setElapsed(ms);
    setPlaying(play);
  }, []);

  return { elapsed, playing, setPlaying, seek };
}

/** Within this many pixels of the end, the conversation keeps following the newest line. */
const FOLLOW_SLACK = 40;

export function CallDemo({ className = '' }: Props) {
  const uid = useId();
  const reduced = usePrefersReducedMotion();
  const [index, setIndex] = useState(0);
  const [started, setStarted] = useState(false);
  const [part, setPart] = useState<'talk' | 'side'>('talk');
  const timeline = timelines[index];
  const scenario = timeline.scenario;
  const { elapsed, playing, setPlaying, seek } = useReplayClock(timeline.total);
  const view = useMemo(() => viewAt(timeline, started ? elapsed : 0), [timeline, elapsed, started]);
  const ended = started && view.phase === 'ended';

  const rootRef = useRef<HTMLDivElement>(null);
  const convRef = useRef<HTMLOListElement>(null);
  const sideRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const following = useRef(true);
  const autoScrollUntil = useRef(0);

  const start = useCallback(
    (i: number, play: boolean) => {
      setIndex(i);
      setStarted(true);
      setPart('talk');
      following.current = true;
      if (convRef.current) convRef.current.scrollTop = 0;
      seek(play ? 0 : timelines[i].total, play);
    },
    [seek],
  );

  // Reduced motion: every call shows finished; it plays only when asked (Replay).
  useEffect(() => {
    if (reduced && !playing) {
      setStarted(true);
      seek(timeline.total, false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduced]);

  // Plays once, the first time the demo comes into view.
  useEffect(() => {
    const el = rootRef.current;
    if (!el || reduced || started) return;
    if (typeof IntersectionObserver === 'undefined') {
      start(index, true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          observer.disconnect();
          start(index, true);
        }
      },
      { threshold: 0.35 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [reduced, started, start, index]);

  // What changes the conversation's height: a line added, a line's words arriving, the closing line.
  const last = view.lines[view.lines.length - 1];
  const linesSignature = `${view.lines.length}:${last?.kind === 'turn' && last.pending ? 'p' : 'd'}:${view.reportShown}`;

  // The newest line comes into view inside the conversation (never the page), unless the reader scrolled up.
  useLayoutEffect(() => {
    const list = convRef.current;
    if (!list || !following.current) return;
    const top = list.scrollHeight - list.clientHeight;
    if (top <= list.scrollTop + 1) return;
    autoScrollUntil.current = performance.now() + 700;
    list.scrollTo({ top, behavior: reduced || !playing ? 'auto' : 'smooth' });
  }, [linesSignature, part, reduced, playing]);

  // The report arrives in its own room; if the details fill the well, the well scrolls down to it.
  useEffect(() => {
    const side = sideRef.current;
    if (!side || !view.reportShown) return;
    side.scrollTo({ top: side.scrollHeight, behavior: reduced ? 'auto' : 'smooth' });
  }, [view.reportShown, reduced]);

  const onConvScroll = useCallback(() => {
    const list = convRef.current;
    if (!list || performance.now() < autoScrollUntil.current) return;
    following.current = list.scrollHeight - list.clientHeight - list.scrollTop <= FOLLOW_SLACK;
  }, []);

  // A wheel, a touch or a key on the list is the reader's own scrolling: it wins over the follow in flight.
  const onUserScroll = useCallback(() => {
    autoScrollUntil.current = 0;
  }, []);

  const onTabKey = (event: KeyboardEvent<HTMLButtonElement>) => {
    const keys: Record<string, number> = { ArrowRight: 1, ArrowLeft: -1 };
    let next: number | null = null;
    if (event.key in keys) next = (index + keys[event.key] + scenarios.length) % scenarios.length;
    if (event.key === 'Home') next = 0;
    if (event.key === 'End') next = scenarios.length - 1;
    if (next === null) return;
    event.preventDefault();
    start(next, !reduced);
    tabRefs.current[next]?.focus();
  };

  const togglePlay = () => {
    if (playing) return setPlaying(false);
    if (!started || elapsed >= timeline.total) return start(index, true);
    setPlaying(true);
  };

  const panelId = `${uid}-panel`;
  const tabId = (i: number) => `${uid}-tab-${i}`;

  return (
    <div ref={rootRef} className={`ec-demo ${className}`}>
      <div className="ec-bar">
        <div className="ec-tabs" role="tablist" aria-label="Example calls">
          {scenarios.map((s, i) => (
            <button
              key={s.id}
              ref={(el) => {
                tabRefs.current[i] = el;
              }}
              id={tabId(i)}
              type="button"
              role="tab"
              className="ec-tab"
              aria-selected={i === index}
              aria-controls={panelId}
              tabIndex={i === index ? 0 : -1}
              onClick={() => start(i, !reduced)}
              onKeyDown={onTabKey}
            >
              <span>{s.tab}</span>
              {s.tabNote && <span className="ec-tab__note">{s.tabNote}</span>}
            </button>
          ))}
        </div>
        <div className="ec-ctrl">
          <button type="button" className="btn btn-secondary ec-ctrl__btn" onClick={togglePlay}>
            {playing ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
            {playing ? 'Pause' : 'Play'}
          </button>
          <button type="button" className="btn btn-secondary ec-ctrl__btn" onClick={() => start(index, true)}>
            <RotateCcw aria-hidden="true" />
            Replay
          </button>
        </div>
      </div>

      <div id={panelId} role="tabpanel" aria-labelledby={tabId(index)} className="ec-wrap">
        <div className={`ec ec--demo${view.phase === 'live' && started ? ' is-live' : ''}`} data-part={part}>
          <CallHeader scenario={scenario} phase={view.phase} seconds={view.callSeconds} started={started} />

          <div className="ec-parts-tabs" role="group" aria-label="Show">
            <button type="button" className="ec-part-tab" aria-pressed={part === 'talk'} onClick={() => setPart('talk')}>
              Conversation
            </button>
            <button type="button" className="ec-part-tab" aria-pressed={part === 'side'} onClick={() => setPart('side')}>
              Checks{' '}
              <span className="ec-part-tab__tally">
                {view.confirmed} of {view.counted}
              </span>
            </button>
          </div>

          <div className="ec-body">
            <div className="ec-talk">
              <Conversation
                key={scenario.id}
                ref={convRef}
                lines={view.lines}
                live={playing}
                onScroll={onConvScroll}
                onUserScroll={onUserScroll}
                empty={started ? undefined : 'The conversation will appear here as it happens.'}
                after={
                  view.reportShown ? (
                    <li className="ec-event ec-to-checks">
                      <span>{scenario.report.status}.</span>
                      <button type="button" className="ec-link" onClick={() => setPart('side')}>
                        See the checks
                      </button>
                    </li>
                  ) : null
                }
              />
              <VoiceRow speaking={view.speaking} scenario={scenario} phase={started ? view.phase : 'dialling'} />
            </div>
            <div className="ec-side" ref={sideRef}>
              <ChecksPanel title={scenario.checksTitle} view={view} />
              <CallReport
                report={scenario.report}
                shown={view.reportShown}
                waiting="The call report appears here when the call ends."
              />
            </div>
          </div>

          <div className="ec-foot">
            {ended ? (
              <>
                <span className="ec-foot__done">
                  <span className="ec-mark ec-mark--confirmed" aria-hidden="true">
                    <Check strokeWidth={3.5} />
                  </span>
                  Call ended after {duration(view.callSeconds)}
                </span>
                <span className="ec-foot__fine">The written conversation is kept. Calls are not recorded.</span>
              </>
            ) : (
              <>
                <button type="button" className="ec-end" disabled title="This is a replay">
                  <PhoneOff aria-hidden="true" />
                  End call
                </button>
                <span className="ec-progress" aria-hidden="true">
                  <span style={{ transform: `scaleX(${started ? view.progress : 0})` }} />
                </span>
              </>
            )}
          </div>

          <p className="sr-only" role="status">
            {ended ? `Call ended. ${scenario.report.status}.` : ''}
          </p>
        </div>
      </div>

      <p className="ec-caption fine">
        Example call with fictional names.{scenario.caption ? ` ${scenario.caption}` : ''}
      </p>
    </div>
  );
}

/** The first call, finished, as a still: the header, five turns, the details with the breakfast difference, the report. */
const snapshot = (() => {
  const timeline = timelines[0];
  const view = viewAt(timeline, timeline.total);
  const turns = view.lines.filter((line) => line.kind === 'turn').slice(0, 5);
  return { scenario: timeline.scenario, view, turns };
})();

export function CallSnapshot({ className = '' }: Props) {
  const { scenario, view, turns } = snapshot;
  return (
    <div className={`ec-wrap ${className}`}>
      <div
        className="ec ec--snap"
        role="img"
        aria-label={`Eon's call screen after a call to ${scenario.name} for ${scenario.client}: ${view.confirmed} of ${view.counted} details confirmed, breakfast differs and needs follow-up. Example with fictional names.`}
      >
        <CallHeader scenario={scenario} phase="ended" seconds={view.callSeconds} />
        <div className="ec-body">
          <div className="ec-talk">
            <Conversation lines={turns} />
          </div>
          <div className="ec-side">
            <ChecksPanel title={scenario.checksTitle} view={view} />
            <CallReport
              report={{ ...scenario.report, lines: ['Breakfast differs: the hotel has room only. Waiting for your review.'] }}
              shown
            />
          </div>
        </div>
      </div>
    </div>
  );
}
