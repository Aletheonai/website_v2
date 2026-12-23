/*
 * The parts of the Eon call player: the header (who is called, for whom, the call's clock), the chapter bar, the
 * conversation (the words filling in as they are said, the English under a turn in another language), the voice row,
 * the details "Checked against…", the note Eon writes, and the call report. Used by CallDemo.tsx, inside a .stage;
 * styles in call.css.
 */
import { forwardRef, type ReactNode, type UIEvent } from 'react';
import { Clock, Grid3x3, Languages, PhoneOff, type LucideIcon } from 'lucide-react';
import { LiveTag, Mark } from '../signature';
import { Waveform } from '../signature/Waveform';
import type { CallView, CheckView, LineView, Phase, Timeline } from './callModel';
import { duration } from './callModel';
import type { EventIcon, Report, Scenario, Speaker } from './scenarios';

// ---- Header ----------------------------------------------------------------------------------------------------------

export function CallHeader({ scenario, phase, seconds, length }: { scenario: Scenario; phase: Phase; seconds: number; length: number }) {
  return (
    <div className="ec-head">
      <div className="min-w-0">
        <h3 className="ec-head__name">{scenario.name}</h3>
        <p className="ec-head__sub">Eon calling for {scenario.client}</p>
      </div>
      <div className="ec-head__end">
        <span className="ec-head__tag">
          <LiveTag />
        </span>
        <p className="ec-head__time">
          <span className="sr-only">Time in the call: </span>
          {duration(phase === 'dialling' ? 0 : seconds)} / {duration(length)}
        </p>
      </div>
    </div>
  );
}

// ---- The chapter bar -------------------------------------------------------------------------------------------------

/** The parts of the call: each fills as it plays, and is a button that jumps to it. */
export function Chapters({ timeline, elapsed, onJump }: { timeline: Timeline; elapsed: number; onJump: (chapter: number) => void }) {
  const { chapters } = timeline;
  let current = 0;
  chapters.forEach((c, i) => {
    if (elapsed >= c.start) current = i;
  });
  return (
    <div className="ec-chapters" role="group" aria-label="Jump to a part of the call">
      {chapters.map((c, i) => {
        const share = Math.min(1, Math.max(0, (elapsed - c.start) / Math.max(1, c.end - c.start)));
        return (
          <button
            key={c.label}
            type="button"
            className="ec-chapter"
            data-state={i === current ? 'on' : i < current ? 'done' : 'off'}
            aria-current={i === current ? 'step' : undefined}
            onClick={() => onJump(i)}
          >
            <span className="ec-chapter__bar" aria-hidden="true">
              <span style={{ transform: `scaleX(${share})` }} />
            </span>
            <span>{c.label}</span>
          </button>
        );
      })}
    </div>
  );
}

// ---- The conversation ------------------------------------------------------------------------------------------------

const eventIcons: Record<EventIcon, LucideIcon> = {
  keypad: Grid3x3,
  language: Languages,
  hold: Clock,
  end: PhoneOff,
};

function Line({ line }: { line: LineView }) {
  if (line.kind === 'event') {
    const Icon = eventIcons[line.icon];
    return (
      <li className="ec-event" data-said={line.done || undefined}>
        <Icon className="ec-event__icon" aria-hidden="true" />
        <span>{line.text}</span>
      </li>
    );
  }
  if (line.kind === 'flag') {
    return (
      <li className="ec-flag">
        <Mark status="attn" />
        <span>{line.text}</span>
      </li>
    );
  }
  return (
    <li className={`ec-turn ec-turn--${line.who}`}>
      <span className="ec-turn__who">{line.name}</span>
      {/* The whole line is there from the start; the words not said yet are quiet. */}
      <span className="ec-turn__text" lang={line.lang} dir="auto">
        {line.text.slice(0, line.said)}
        {line.said < line.text.length && <span className="ec-turn__rest">{line.text.slice(line.said)}</span>}
      </span>
      {line.en && (
        <span className="ec-turn__en">
          <span className="sr-only">English: </span>
          {line.en}
        </span>
      )}
    </li>
  );
}

type ConversationProps = {
  lines: LineView[];
  onScroll?: (event: UIEvent<HTMLOListElement>) => void;
  onUserScroll?: () => void;
  /** After the last line: the call report, once the call has ended. */
  after?: ReactNode;
};

export const Conversation = forwardRef<HTMLOListElement, ConversationProps>(function Conversation(
  { lines, onScroll, onUserScroll, after },
  ref,
) {
  return (
    <ol
      ref={ref}
      className="ec-conv"
      aria-label="The conversation"
      tabIndex={0}
      onScroll={onScroll}
      onWheel={onUserScroll}
      onTouchStart={onUserScroll}
      onKeyDown={onUserScroll}
    >
      {lines.map((line) => (
        <Line key={line.key} line={line} />
      ))}
      {after}
    </ol>
  );
});

/** Who is speaking, in words, and the waveform that moves while they speak. */
export function VoiceRow({ speaking, scenario, phase }: { speaking: Speaker | null; scenario: Scenario; phase: Phase }) {
  const label =
    phase === 'ended'
      ? 'Call ended'
      : speaking === 'agent'
        ? 'Eon is speaking'
        : speaking === 'machine'
          ? 'Phone menu'
          : speaking
            ? `${scenario.them} is speaking`
            : phase === 'dialling'
              ? 'Ringing'
              : 'Listening';
  return (
    <div className={`ec-voice${speaking === 'agent' ? ' is-agent' : speaking ? ' is-them' : ''}`} aria-hidden="true">
      <span className="ec-voice__label">{label}</span>
      <Waveform className="ec-voice__wave" speaker={speaking === 'agent' ? 'eon' : speaking ? 'other' : 'idle'} />
    </div>
  );
}

// ---- The details and the note ----------------------------------------------------------------------------------------

const STATUS = {
  pending: { mark: 'pending', word: 'not checked yet' },
  confirmed: { mark: 'ok', word: 'confirmed' },
  mismatch: { mark: 'attn', word: 'does not match' },
} as const;

export function ChecksPanel({ title, view }: { title: string; view: Pick<CallView, 'checks' | 'checked'> }) {
  return (
    <div>
      <p className="ec-side__title">
        <span>{title}</span>
        <span className="ec-side__count">
          {view.checked} of {view.checks.length}
        </span>
      </p>
      <div className="sg-segs" aria-hidden="true">
        {view.checks.map((check) => (
          <span key={check.key} className={`sg-seg sg-seg--${STATUS[check.status].mark}`} />
        ))}
      </div>
      <ul className="ec-checks" aria-label={title}>
        {view.checks.map((check) => (
          <li key={check.key} className={`ec-check ec-check--${check.status}`}>
            <Mark status={STATUS[check.status].mark} />
            <span className="ec-check__label">{check.label}</span>
            <span className="ec-check__value">
              {check.note || check.value || 'Pending'}
              <span className="sr-only">, {STATUS[check.status].word}</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

const lowerFirst = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);

/** What the note says while the call goes on, from the details as they stand. */
function draft(checks: CheckView[], confirmed: number) {
  if (!checks.some((c) => c.status !== 'pending')) return 'Eon writes this as the details are checked.';
  const parts = [];
  if (confirmed) parts.push(`${confirmed} ${confirmed === 1 ? 'detail' : 'details'} confirmed.`);
  for (const c of checks) if (c.status === 'mismatch') parts.push(`${c.label} differs: ${lowerFirst(c.note)}.`);
  return parts.join(' ');
}

/** "Note from Eon": a draft during the call, the written result once it has ended. Its box never changes size. */
export function EonNote({ view, report }: { view: CallView; report: Report }) {
  return (
    <div className="ec-note">
      <p className="ec-note__head">
        <span>Note from Eon</span>
        <span className="ec-note__state">{view.reportShown ? 'Written back' : 'Draft'}</span>
      </p>
      <p className="ec-note__text">{view.reportShown ? report.lines[0] : draft(view.checks, view.confirmed)}</p>
    </div>
  );
}

/** The call report: the status (mark and words) and what is written back. */
export function CallReport({ report }: { report: Report }) {
  return (
    <div className="ec-report">
      <p className={`ec-report__head ec-report__head--${report.tone}`}>
        <Mark status={report.tone === 'ok' ? 'ok' : 'attn'} />
        {report.status}
      </p>
      {report.lines.map((line) => (
        <p key={line} className="ec-report__line">
          {line}
        </p>
      ))}
    </div>
  );
}
