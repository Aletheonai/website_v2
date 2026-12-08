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
  /** The details that differ at some point of the call: their rows keep a line for the difference from the start. */
  differs: Set<string>;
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
  const differs = new Set<string>();
  for (const step of scenario.steps)
    if (step.kind === 'turn') for (const s of step.settles ?? []) if (s.status === 'mismatch') differs.add(s.key);
  return { scenario, items, differs, endedAt, reportAt, total: reportAt };
}

// ---- The view at a moment ------------------------------------------------------------------------------------------

export type LineView =
  | {
      kind: 'turn';
      key: string;
      who: Speaker;
      name: string;
      time: string;
      text: string;
      lang?: string;
      en?: string;
      /** How many characters of `text` have been said (all of them once the turn is over). */
      said: number;
      done: boolean;
    }
  | { kind: 'event'; key: string; icon: EventIcon; text: string };

export type PartView = {
  key: string;
  label: string;
  value: string;
  status: CheckStatus;
  /** The difference, under the value of a detail that does not match. */
  note: string;
  /** Keep a line for a difference that comes later in the call. */
  reserve: boolean;
};

export type CheckView = PartView & { parts?: PartView[] };

export type Phase = 'dialling' | 'live' | 'ended';

export type CallView = {
  phase: Phase;
  lines: LineView[];
  checks: CheckView[];
  confirmed: number;
  counted: number;
  /** Who is speaking now, for the voice row; null between turns. */
  speaking: Speaker | null;
  /** The call's own clock, in seconds. */
  callSeconds: number;
  reportShown: boolean;
  /** 0 to 1: how far the replay has played. */
  progress: number;
};

function toSeconds(clock: string) {
  const [h = 0, m = 0, s = 0] = clock.split(':').map(Number);
  return h * 3600 + m * 60 + s;
}

/** "10:02": the wall clock at `t` seconds into the call. */
export function clockAt(start: string, t: number) {
  const total = toSeconds(start) + t;
  const h = Math.floor(total / 3600) % 24;
  const m = Math.floor(total / 60) % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

/** "2:04": a length in minutes and seconds. */
export function duration(seconds: number) {
  const s = Math.max(0, Math.floor(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function settleRow(base: { key: string; label: string; value: string }, settle: Settle | undefined, differs: Set<string>): PartView {
  const reserve = differs.has(base.key);
  if (!settle) return { ...base, status: 'pending', note: '', reserve };
  return {
    ...base,
    reserve,
    value: settle.value ?? base.value,
    status: settle.status,
    note: settle.status === 'mismatch' ? settle.note || 'Differs' : '',
  };
}

function checkViews(checks: Check[], settled: Map<string, Settle>, differs: Set<string>): CheckView[] {
  return checks.map((check) => {
    if (!check.parts) return settleRow(check, settled.get(check.key), differs);
    // A detail made of parts says its state through them; its own row says the sum.
    const parts = check.parts.map((part) => settleRow(part, settled.get(part.key), differs));
    const status: CheckStatus = parts.some((p) => p.status === 'mismatch')
      ? 'mismatch'
      : parts.every((p) => p.status === 'confirmed')
        ? 'confirmed'
        : 'pending';
    return { key: check.key, label: check.label, value: '', status, note: '', reserve: false, parts };
  });
}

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
    if (ms < item.start) break;
    const step = scenario.steps[item.index];
    const key = `${scenario.id}-${item.index}`;
    if (step.kind === 'event') {
      lines.push({ kind: 'event', key, icon: step.icon, text: step.text });
      continue;
    }
    const done = ms >= item.end;
    lines.push({
      kind: 'turn',
      key,
      who: step.who,
      name: step.who === 'agent' ? 'Eon' : step.who === 'machine' ? 'Phone menu' : scenario.them,
      time: clockAt(scenario.start, step.t),
      text: step.text,
      lang: step.lang,
      en: step.en,
      said: saidChars(step.text, (ms - item.start) / Math.max(1, item.end - item.start)),
      done,
    });
    if (done) for (const s of step.settles ?? []) settled.set(s.key, s);
    else speaking = step.who;
  }

  const checks = checkViews(scenario.checks, settled, timeline.differs);
  const phase: Phase = ms < DIAL_MS ? 'dialling' : ms >= timeline.endedAt ? 'ended' : 'live';
  return {
    phase,
    lines,
    checks,
    confirmed: checks.filter((c) => c.status === 'confirmed').length,
    counted: checks.length,
    speaking: phase === 'live' ? speaking : null,
    callSeconds: callSecondsAt(timeline, ms),
    reportShown: ms >= timeline.reportAt,
    progress: timeline.total ? Math.min(1, ms / timeline.total) : 1,
  };
}
