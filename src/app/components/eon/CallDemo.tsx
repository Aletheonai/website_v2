/*
 * The Eon call demo: a scripted replay of the platform's call screen (no backend, fictional names). Dark, or a white
 * product window in the light theme: call.css uses surface tokens only, so the theme changes nothing here.
 *
 * It plays on its own, muted, while it is on screen, and moves to the next call a few seconds after one ends. A small
 * switch picks one of the calls (labelled from the scenarios), "Play with sound" restarts the call with Eon's voice
 * and keeps sound on for the next calls (the same button mutes), and a quiet Replay shows when a call has ended.
 * Reduced motion: nothing plays by itself; each call shows finished, and "Play with sound" still plays it.
 *
 * Sound: one HTMLAudioElement, unlocked by the visitor's click (browsers block sound before one). The clips of the
 * current call (and the next) are fetched once into memory when sound is on. The replay clock (callModel.ts) is the
 * same with and without sound; while a turn's clip plays, the clip leads the clock (a late clip holds it at the turn's
 * start; a long one holds it at the turn's end), so the words, the details and the voice stay together, and a new
 * clip replaces the last one on the same element, so two never overlap. Audio stops when the demo leaves the screen
 * or the tab is hidden. Manifest: demoAudio.ts (a step without a clip is silent).
 */
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { usePageVisible } from '../motion/useInView';
import { usePrefersReducedMotion } from '../motion/usePrefersReducedMotion';
import { buildTimeline, viewAt, type Timeline } from './callModel';
import { CallHeader, CallReport, ChecksPanel, Conversation, VoiceRow } from './CallScreen';
import { DEMO_AUDIO } from './demoAudio';
import { scenarios } from './scenarios';
import './call.css';

type Props = { className?: string };

const timelines = scenarios.map((s) => buildTimeline(s, DEMO_AUDIO[s.id] ?? {}));

/** After a call ends, the next one starts after this long (while the demo is on screen). */
const NEXT_MS = 6500;
/** A clip that has not started after this long is skipped (the replay goes on without it). */
const CLIP_WAIT_MS = 5000;
/** Within this many pixels of the end, the conversation keeps following the newest line. */
const FOLLOW_SLACK = 40;

/** "Hotel, English" → ["Hotel", "English"]: the use case and the language. */
const splitTab = (tab: string) => tab.split(/\s*[,·]\s*/).filter(Boolean);

/** A tiny silent WAV, played inside the visitor's click so the audio element may play later on its own. */
const SILENT = (() => {
  const samples = 80;
  const bytes = new Uint8Array(44 + samples);
  const view = new DataView(bytes.buffer);
  const text = (at: number, s: string) => [...s].forEach((c, i) => view.setUint8(at + i, c.charCodeAt(0)));
  text(0, 'RIFF');
  view.setUint32(4, 36 + samples, true);
  text(8, 'WAVEfmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, 8000, true);
  view.setUint32(28, 8000, true);
  view.setUint16(32, 1, true);
  view.setUint16(34, 8, true);
  text(36, 'data');
  view.setUint32(40, samples, true);
  bytes.fill(128, 44);
  let bin = '';
  bytes.forEach((b) => (bin += String.fromCharCode(b)));
  return `data:audio/wav;base64,${typeof btoa === 'function' ? btoa(bin) : ''}`;
})();

type ClipState = 'waiting' | 'playing' | 'done' | 'failed';

function useOnScreen<T extends Element>(threshold: number) {
  const ref = useRef<T>(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === 'undefined') return setOn(true);
    // Several crossings may arrive in one batch: the last one is the truth.
    const io = new IntersectionObserver((entries) => setOn(entries[entries.length - 1].isIntersecting), { threshold });
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);
  return [ref, on] as const;
}

export function CallDemo({ className = '' }: Props) {
  const reduced = usePrefersReducedMotion();
  const pageVisible = usePageVisible();
  const [rootRef, onScreen] = useOnScreen<HTMLDivElement>(0.35);

  const [index, setIndex] = useState(0);
  const [elapsed, setElapsed] = useState(() => (reduced ? timelines[0].total : 0));
  const [playing, setPlaying] = useState(false);
  const [started, setStarted] = useState(reduced);
  const [sound, setSound] = useState(false);

  const timeline = timelines[index];
  const scenario = timeline.scenario;
  const view = useMemo(() => viewAt(timeline, elapsed), [timeline, elapsed]);
  const ended = started && elapsed >= timeline.total;
  const active = playing && onScreen && pageVisible;

  // ---- The engine: the clock and the audio element --------------------------------------------------------------------

  const clock = useRef(elapsed);
  const soundOn = useRef(sound);
  soundOn.current = sound;
  const audioRef = useRef<HTMLAudioElement | null>(null);
  /** Per step of the current call: where its clip is. Reset with every seek. */
  const clips = useRef(new Map<number, ClipState>());
  const clipSince = useRef(0);
  const blobs = useRef(new Map<string, string>());

  const convRef = useRef<HTMLOListElement>(null);
  const following = useRef(true);
  const autoScrollUntil = useRef(0);

  const audio = () => {
    if (!audioRef.current) {
      const el = new Audio();
      el.preload = 'auto';
      audioRef.current = el;
    }
    return audioRef.current;
  };

  /** Show call `i` at `ms`, playing or not. */
  const go = useCallback((i: number, ms: number, play: boolean) => {
    audioRef.current?.pause();
    clips.current = new Map();
    clock.current = ms;
    following.current = true;
    if (convRef.current) convRef.current.scrollTop = 0;
    setIndex(i);
    setElapsed(ms);
    setStarted(true);
    setPlaying(play);
  }, []);

  /** One step of the clock with sound: a clip leads it while it plays. */
  const advanceWithSound = useCallback((tl: Timeline, from: number, dt: number, now: number) => {
    const el = audio();
    let e = from;
    for (const item of tl.items) {
      if (!item.clip || item.end <= e) continue;
      if (item.start > e + dt) break;
      const state = clips.current.get(item.index);
      if (state === 'done' || state === 'failed') continue;
      e = Math.max(e, item.start);

      if (!state) {
        // Its turn: the clip replaces whatever the element held.
        const src = blobs.current.get(item.clip.src) ?? item.clip.src;
        const map = clips.current;
        map.set(item.index, 'waiting');
        clipSince.current = now;
        el.src = src;
        el.play().catch(() => {
          if (map === clips.current && map.get(item.index) === 'waiting') map.set(item.index, 'failed');
        });
        return item.start;
      }
      if (state === 'waiting') {
        if (!el.paused && el.currentTime > 0) {
          clips.current.set(item.index, 'playing');
        } else if (now - clipSince.current > CLIP_WAIT_MS) {
          clips.current.set(item.index, 'failed');
          el.pause();
          continue;
        } else {
          return item.start;
        }
      }
      if (el.ended) {
        clips.current.set(item.index, 'done');
        continue;
      }
      if (el.paused) el.play().catch(() => clips.current.set(item.index, 'failed'));
      return Math.min(item.end - 1, item.start + el.currentTime * 1000);
    }
    return Math.min(tl.total, e + dt);
  }, []);

  // The clock runs while the call plays, the demo is on screen and the tab is visible.
  useEffect(() => {
    if (!active) return;
    const tl = timelines[index];
    clipSince.current = performance.now();
    let last = performance.now();
    let shown = clock.current;
    let raf = 0;
    const frame = (now: number) => {
      const dt = Math.min(250, now - last);
      last = now;
      const e = soundOn.current ? advanceWithSound(tl, clock.current, dt, now) : Math.min(tl.total, clock.current + dt);
      clock.current = e;
      if (Math.abs(e - shown) >= 50 || e >= tl.total) {
        shown = e;
        setElapsed(e);
      }
      if (e >= tl.total) {
        setPlaying(false);
        return;
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      audioRef.current?.pause();
    };
  }, [active, index, sound, advanceWithSound]);

  // With sound on, the clips of this call and the next are fetched once, into memory.
  useEffect(() => {
    if (!sound || typeof fetch === 'undefined') return;
    for (const tl of [timelines[index], timelines[(index + 1) % timelines.length]]) {
      for (const item of tl.items) {
        const src = item.clip?.src;
        if (!src || blobs.current.has(src)) continue;
        blobs.current.set(src, src);
        fetch(src)
          .then((r) => (r.ok ? r.blob() : null))
          .then((b) => b && blobs.current.set(src, URL.createObjectURL(b)))
          .catch(() => {});
      }
    }
  }, [sound, index]);

  // Unmounted: the audio stops and the clips are let go.
  useEffect(
    () => () => {
      audioRef.current?.pause();
      blobs.current.forEach((url) => url.startsWith('blob:') && URL.revokeObjectURL(url));
    },
    [],
  );

  // The first time it comes on screen, the first call plays (muted).
  useEffect(() => {
    if (onScreen && !started && !reduced) go(index, 0, true);
  }, [onScreen, started, reduced, index, go]);

  // Reduced motion switched on: what plays by itself stops, finished.
  useEffect(() => {
    if (reduced && !sound) go(index, timelines[index].total, false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduced]);

  // A call that has ended gives way to the next one after a pause (never with reduced motion).
  useEffect(() => {
    if (!ended || reduced || !onScreen || !pageVisible) return;
    const id = window.setTimeout(() => go((index + 1) % timelines.length, 0, true), NEXT_MS);
    return () => window.clearTimeout(id);
  }, [ended, reduced, onScreen, pageVisible, index, go]);

  // ---- The visitor's controls -----------------------------------------------------------------------------------------

  const choose = (i: number) => (reduced && !sound ? go(i, timelines[i].total, false) : go(i, 0, true));

  const toggleSound = () => {
    if (sound) {
      setSound(false);
      audioRef.current?.pause();
      return;
    }
    go(index, 0, true);
    // Inside the click: the element may play from now on.
    const el = audio();
    el.src = SILENT;
    el.play().catch(() => {});
    setSound(true);
  };

  // ---- The conversation follows its newest line -----------------------------------------------------------------------

  useLayoutEffect(() => {
    const list = convRef.current;
    if (!list || !following.current) return;
    const top = list.scrollHeight - list.clientHeight;
    if (top <= list.scrollTop + 1) return;
    autoScrollUntil.current = performance.now() + 700;
    list.scrollTo({ top, behavior: reduced || !playing ? 'auto' : 'smooth' });
  }, [view.lines.length, view.reportShown, index, reduced, playing]);

  const onConvScroll = useCallback(() => {
    const list = convRef.current;
    if (!list || performance.now() < autoScrollUntil.current) return;
    following.current = list.scrollHeight - list.clientHeight - list.scrollTop <= FOLLOW_SLACK;
  }, []);

  const onUserScroll = useCallback(() => {
    autoScrollUntil.current = 0;
  }, []);

  // ---- Drawing --------------------------------------------------------------------------------------------------------

  const next = timelines[(index + 1) % timelines.length].scenario;
  const nextLabel = splitTab(next.tab).join(' · ');
  const playingSound = sound && playing && view.speaking !== null;

  return (
    <div ref={rootRef} className={`ec-demo ${className}`}>
      <div className="ec-bar">
        <div className="ec-switch" role="group" aria-label="Example calls">
          {scenarios.map((s, i) => {
            const [use, ...rest] = splitTab(s.tab);
            return (
              <button
                key={s.id}
                type="button"
                className="ec-switch__btn"
                aria-pressed={i === index}
                onClick={() => choose(i)}
              >
                <span className="ec-switch__use">{use}</span>
                {rest.length > 0 && (
                  <>
                    <span className="ec-switch__sep" aria-hidden="true">
                      ·
                    </span>
                    <span className="ec-switch__lang">
                      {rest.join(' · ')}
                      {s.tabNote && <span className="ec-switch__note"> ({s.tabNote})</span>}
                    </span>
                  </>
                )}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          className={`ec-sound${sound ? ' is-on' : ''}${playingSound ? ' is-playing' : ''}`}
          aria-pressed={sound}
          title={sound ? 'Mute' : 'Restart this call with sound'}
          onClick={toggleSound}
        >
          {sound ? <Volume2 aria-hidden="true" /> : <VolumeX aria-hidden="true" />}
          <span>{sound ? 'Sound on' : 'Play with sound'}</span>
          {sound && (
            <span className="ec-sound__bars" aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
          )}
        </button>
      </div>

      <div className={`ec${view.phase === 'live' && started ? ' is-live' : ''}`}>
        <CallHeader scenario={scenario} phase={started ? view.phase : 'dialling'} seconds={view.callSeconds} started={started} />
        <span className="ec-progress" aria-hidden="true">
          <span style={{ transform: `scaleX(${started ? view.progress : 0})` }} />
        </span>

        <div className="ec-body">
          <div className="ec-talk">
            <Conversation
              key={scenario.id}
              ref={convRef}
              lines={view.lines}
              onScroll={onConvScroll}
              onUserScroll={onUserScroll}
              empty={started ? undefined : 'The conversation appears here as it happens.'}
              after={
                view.reportShown ? (
                  <li className="ec-done">
                    <CallReport report={scenario.report} />
                    <div className="ec-done__actions">
                      <button type="button" className="ec-quiet" onClick={() => go(index, 0, true)}>
                        <RotateCcw aria-hidden="true" />
                        Replay
                      </button>
                      <button type="button" className="ec-quiet" onClick={() => choose((index + 1) % timelines.length)}>
                        Next: {nextLabel}
                        <ArrowRight aria-hidden="true" />
                      </button>
                    </div>
                  </li>
                ) : null
              }
            />
            <VoiceRow speaking={view.speaking} scenario={scenario} phase={started ? view.phase : 'dialling'} />
          </div>
          <div className="ec-side">
            <ChecksPanel title={scenario.checksTitle} view={view} />
          </div>
        </div>

        <p className="sr-only" role="status">
          {ended ? `Call ended. ${scenario.report.status}.` : ''}
        </p>
      </div>

      {scenario.caption && <p className="ec-caption">{scenario.caption}</p>}
    </div>
  );
}
