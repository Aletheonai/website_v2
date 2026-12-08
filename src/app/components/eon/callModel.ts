/*
 * The replay's clock. A scenario becomes a timeline (when each step starts, when its words show, when the next step
 * may start), and `viewAt(timeline, ms)` says what the call screen shows at any moment of the replay: the lines so far,
 * the details as they stand, who is speaking, the call's own clock. Pure functions: pause, replay and the finished
 * state (reduced motion, the snapshot) are only a different `ms`.
 */
import type { Check, CheckStatus, EventIcon, Scenario, Settle, Speaker, Step } from './scenarios';

/** Ringing, before the first step. */
const DIAL_MS = 1400;
/** Between the end of one step and the start of the next. */
const GAP_MS = 350;
/** From the last step to the report. */
const REPORT_MS = 700;

const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));

/** The "speaking" moment before a turn's words show, then the time to read them. */
function turnTiming(text: string, en = '') {
  const len = Math.max(text.length, en.length);
  return { speak: clamp(500 + len * 5, 750, 1300), read: clamp(1000 + len * 32, 1700, 4800) };
}

export type TimedStep = {
  step: Step;
  index: number;
  /** The step enters the conversation (a turn as "speaking"). */
  start: number;
  /** Its words show; the details it settles change. */
  shown: number;
  /** The next step may start. */
  end: number;
};

export type Timeline = {
  scenario: Scenario;
  items: TimedStep[];
  /** The call has ended (the last step's words show). */
  endedAt: number;
  reportAt: number;
  total: number;
};

export function buildTimeline(scenario: Scenario): Timeline {
  let at = DIAL_MS;
  const items = scenario.steps.map((step, index) => {
    const start = at;
    let shown = start;
    let end: number;
    if (step.kind === 'turn') {
      const { speak, read } = turnTiming(step.text, step.en);
      shown = start + speak;
      end = shown + read;
    } else {
      end = start + (step.icon === 'hold' ? 2000 : step.icon === 'end' ? 600 : 1600);
    }
    at = end + GAP_MS;
    return { step, index, start, shown, end };
  });
  const last = items[items.length - 1];
  const endedAt = last ? last.shown : DIAL_MS;
  const reportAt = endedAt + REPORT_MS;
  return { scenario, items, endedAt, reportAt, total: reportAt };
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
      /** Speaking: the words have not shown yet. */
      pending: boolean;
    }
  | { kind: 'event'; key: string; icon: EventIcon; text: string };

export type PartView = {
  key: string;
  label: string;
  value: string;
  status: CheckStatus;
  note: string;
  noteTone: 'tag' | 'attn';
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

const NOT_CHECKED = 'Not checked yet';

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

function settleRow(base: { key: string; label: string; value: string }, settle?: Settle): PartView {
  if (!settle) return { ...base, status: 'pending', note: NOT_CHECKED, noteTone: 'tag' };
  return {
    ...base,
    value: settle.value ?? base.value,
    status: settle.status,
    note: settle.status === 'mismatch' ? settle.note || 'Differs' : '',
    noteTone: 'attn',
  };
}

function checkViews(checks: Check[], settled: Map<string, Settle>): CheckView[] {
  return checks.map((check) => {
    if (!check.parts) return settleRow(check, settled.get(check.key));
    // A detail made of parts says its state through them; its own row says the sum.
    const parts = check.parts.map((part) => settleRow(part, settled.get(part.key)));
    const status: CheckStatus = parts.some((p) => p.status === 'mismatch')
      ? 'mismatch'
      : parts.every((p) => p.status === 'confirmed')
        ? 'confirmed'
        : 'pending';
    const value = status === 'confirmed' ? 'Confirmed' : status === 'mismatch' ? 'Differs' : '';
    return { key: check.key, label: check.label, value, status, note: '', noteTone: 'tag', parts };
  });
}

/** The call's clock at replay time `ms`: linear between the steps' own times, so it never runs backwards. */
function callSecondsAt(timeline: Timeline, ms: number) {
  const anchors: [number, number][] = [[0, 0]];
  for (const item of timeline.items) anchors.push([item.shown, item.step.t]);
  for (let i = anchors.length - 1; i >= 0; i--) {
    const [at, t] = anchors[i];
    if (ms < at) continue;
    const next = anchors[i + 1];
    if (!next) return t;
    return t + ((next[1] - t) * (ms - at)) / (next[0] - at);
  }
  return 0;
}

export function viewAt(timeline: Timeline, ms: number): CallView {
  const { scenario, items } = timeline;
  const lines: LineView[] = [];
  const settled = new Map<string, Settle>();
  let speaking: Speaker | null = null;

  for (const item of items) {
    if (ms < item.start) break;
    const { step } = item;
    const key = `${scenario.id}-${item.index}`;
    if (step.kind === 'event') {
      lines.push({ kind: 'event', key, icon: step.icon, text: step.text });
      continue;
    }
    const pending = ms < item.shown;
    lines.push({
      kind: 'turn',
      key,
      who: step.who,
      name: step.who === 'agent' ? 'Eon' : step.who === 'machine' ? 'Phone menu' : scenario.them,
      time: clockAt(scenario.start, step.t),
      text: step.text,
      lang: step.lang,
      en: step.en,
      pending,
    });
    if (!pending) for (const s of step.settles ?? []) settled.set(s.key, s);
    if (ms < item.end) speaking = step.who;
  }

  const checks = checkViews(scenario.checks, settled);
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
