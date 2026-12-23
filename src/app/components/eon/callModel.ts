/*
 * The replay's clock. A scenario becomes a timeline (when each step starts and ends, in replay milliseconds), and
 * `viewAt(timeline, ms)` says what the call screen shows at that moment: the lines so far (a turn's words appear as
 * they are spoken), the details as they stand, who is speaking, the call's own clock. Pure functions: pause, replay,
 * the finished state (reduced motion) are only a different `ms`.
 *
 * One clock for the silent replay and the replay with sound: a turn with a voice clip (demoAudio.ts) lasts exactly
 * the clip; a turn without one lasts its words at speaking pace. Steps start at their own `t` (the call's clock),
 * never before the previous step has ended and never after a long silence (a hold is shown, not waited out).
 */
import type { Check, CheckStatus, EventIcon, Scenario, Settle, Speaker } from './scenarios';

export type Clip = { src: string; ms: number };
export type Clips = Record<number, Clip | undefined>;

/** Ringing, before the first step. */
export const DIAL_MS = 1600;
/** The shortest and the longest silence between two steps. */
const MIN_GAP_MS = 300;
const MAX_GAP_MS = 1400;
/** From the end of the call to the report. */
const REPORT_MS = 700;
/** How long an event line holds the floor. */
const EVENT_MS: Record<EventIcon, number> = { keypad: 1800, language: 1400, hold: 2400, end: 900 };

const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));

/** A turn without a clip: its words at a natural speaking pace (about 15 characters a second). */
const spokenMs = (text: string) => clamp(text.length * 66, 1100, 7000);

export type TimedStep = {
  index: number;
  start: number;
  end: number;
  clip?: Clip;
};

export type Timeline = {
  scenario: Scenario;
  items: TimedStep[];
  /** How many steps make the opening exchange: on screen from the first moment, said or not. */
  opening: number;
  /** When the opening exchange has been said: where a silent replay joins the call. */
  openedAt: number;
  /** The parts of the call: when each starts and ends. The last one runs to the report. */
  chapters: { label: string; start: number; end: number }[];
  /** The call has ended. */
  endedAt: number;
  reportAt: number;
  total: number;
};

export function buildTimeline(scenario: Scenario, clips: Clips = {}): Timeline {
  const items: TimedStep[] = [];
  scenario.steps.forEach((step, index) => {
    const prev = items[index - 1];
    let start = DIAL_MS;
    if (prev) {
      const wanted = prev.start + (step.t - scenario.steps[index - 1].t) * 1000;
      start = clamp(wanted, prev.end + MIN_GAP_MS, prev.end + MAX_GAP_MS);
    }
    const clip = step.kind === 'turn' && clips[index]?.ms ? clips[index] : undefined;
    const length = step.kind === 'turn' ? (clip ? clip.ms : spokenMs(step.text)) : EVENT_MS[step.icon];
    items.push({ index, start: Math.round(start), end: Math.round(start + length), clip });
  });
  const last = items[items.length - 1];
  const endedAt = last ? last.end : DIAL_MS;
  const reportAt = endedAt + REPORT_MS;
  // The opening is the first chapter; its last line has been said when the next chapter begins.
  const opening = scenario.chapters[1]?.step ?? 0;
  const openedAt = items[opening - 1]?.end ?? 0;
  const starts = scenario.chapters.map((c, i) => (i ? (items[c.step]?.start ?? endedAt) : 0));
  const chapters = scenario.chapters.map((c, i) => ({ label: c.label, start: starts[i], end: starts[i + 1] ?? reportAt }));
  return { scenario, items, opening, openedAt, chapters, endedAt, reportAt, total: reportAt };
}

// ---- The view at a moment ------------------------------------------------------------------------------------------

export type LineView =
  | {
      kind: 'turn';
      key: string;
      who: Speaker;
      name: string;
      text: string;
      lang?: string;
      en?: string;
      /** How many characters of `text` have been said (all of them once the turn is over). */
      said: number;
      done: boolean;
    }
  | { kind: 'event'; key: string; icon: EventIcon; text: string; done: boolean }
  /** After a turn that brought up a difference: which detail it is. */
  | { kind: 'flag'; key: string; text: string };

export type CheckView = {
  key: string;
  label: string;
  value: string;
  status: CheckStatus;
  /** What the other side has instead, for a detail that does not match. */
  note: string;
};

export type Phase = 'dialling' | 'live' | 'ended';

export type CallView = {
  phase: Phase;
  lines: LineView[];
  checks: CheckView[];
  /** Details confirmed, and details checked so far (confirmed or different). */
  confirmed: number;
  checked: number;
  /** Who is speaking now, for the voice row; null between turns. */
  speaking: Speaker | null;
  /** The call's own clock, in seconds. */
  callSeconds: number;
  reportShown: boolean;
};

/** "2:04": a length in minutes and seconds. */
export function duration(seconds: number) {
  const s = Math.max(0, Math.floor(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function checkViews(checks: Check[], settled: Map<string, Settle>): CheckView[] {
  return checks.map((check) => {
    const settle = settled.get(check.key);
    if (!settle) return { ...check, status: 'pending', note: '' };
    return {
      ...check,
      value: settle.value ?? check.value,
      status: settle.status,
      note: settle.status === 'mismatch' ? settle.note || 'Differs' : '',
    };
  });
}

/** How long the call lasts, on its own clock, in seconds. */
export const callLength = (timeline: Timeline) => callSecondsAt(timeline, timeline.endedAt);

/** The call's clock at replay time `ms`: linear between the steps' own times, so it never runs backwards. */
function callSecondsAt(timeline: Timeline, ms: number) {
  const { items, scenario } = timeline;
  const anchors: [number, number][] = [[0, 0]];
  for (const item of items) anchors.push([item.start, scenario.steps[item.index].t]);
  const last = items[items.length - 1];
  if (last) {
    const step = scenario.steps[last.index];
    anchors.push([last.end, step.t + (last.end - last.start) / 1000]);
  }
  for (let i = anchors.length - 1; i >= 0; i--) {
    const [at, t] = anchors[i];
    if (ms < at) continue;
    const next = anchors[i + 1];
    if (!next || next[0] === at) return t;
    return t + ((next[1] - t) * (ms - at)) / (next[0] - at);
  }
  return 0;
}

/** Up to the end of the word being said, so words appear whole. */
function saidChars(text: string, share: number) {
  if (share >= 1) return text.length;
  if (share <= 0) return 0;
  const at = Math.ceil(text.length * share);
  const space = text.indexOf(' ', at);
  return space === -1 ? text.length : space;
}

export function viewAt(timeline: Timeline, ms: number): CallView {
  const { scenario, items } = timeline;
  const lines: LineView[] = [];
  const settled = new Map<string, Settle>();
  let speaking: Speaker | null = null;

  for (const item of items) {
    // The opening exchange is on screen from the start (its words not said yet are quiet); the rest arrives as said.
    const upcoming = ms < item.start;
    if (upcoming && item.index >= timeline.opening) break;
    const step = scenario.steps[item.index];
    const key = `${scenario.id}-${item.index}`;
    if (step.kind === 'event') {
      lines.push({ kind: 'event', key, icon: step.icon, text: step.text, done: !upcoming });
      continue;
    }
    const done = ms >= item.end;
    lines.push({
      kind: 'turn',
      key,
      who: step.who,
      name: step.who === 'agent' ? 'Eon' : step.who === 'machine' ? 'Phone menu' : scenario.them,
      text: step.text,
      lang: step.lang,
      en: step.en,
      said: saidChars(step.text, (ms - item.start) / Math.max(1, item.end - item.start)),
      done,
    });
    if (done) {
      for (const s of step.settles ?? []) {
        settled.set(s.key, s);
        const check = scenario.checks.find((c) => c.key === s.key);
        if (s.status === 'mismatch' && check)
          lines.push({ kind: 'flag', key: `${key}-${s.key}`, text: `Difference recorded: ${check.label.toLowerCase()}` });
      }
    } else if (!upcoming) speaking = step.who;
  }

  const checks = checkViews(scenario.checks, settled);
  const phase: Phase = ms < DIAL_MS ? 'dialling' : ms >= timeline.endedAt ? 'ended' : 'live';
  return {
    phase,
    lines,
    checks,
    confirmed: checks.filter((c) => c.status === 'confirmed').length,
    checked: checks.filter((c) => c.status !== 'pending').length,
    speaking: phase === 'live' ? speaking : null,
    callSeconds: callSecondsAt(timeline, ms),
    reportShown: ms >= timeline.reportAt,
  };
}
