/*
 * The parts of the Eon call screen, drawn as the platform draws them (its templates _console.html, _call_turn.html and
 * _call_checks.html): a header band, the conversation as a script beside the details "Checked against your booking",
 * the call report under them. Shared by the playable demo and the still snapshot (CallDemo.tsx). Styles: call.css.
 */
import { forwardRef, type ReactNode, type UIEvent } from 'react';
import { Check, Clock, Grid3x3, Languages, PhoneOff } from 'lucide-react';
import type { CallView, CheckView, LineView, PartView, Phase } from './callModel';
import { duration } from './callModel';
import type { EventIcon, Report, Scenario, Speaker } from './scenarios';

// ---- Header band ---------------------------------------------------------------------------------------------------

export function CallHeader({
  scenario,
  phase,
  seconds,
  started = true,
}: {
  scenario: Scenario;
  phase: Phase;
  seconds: number;
  started?: boolean;
}) {
  return (
    <div className="ec-head">
      <div className="ec-head__text">
        <p className="ec-head__name">{scenario.name}</p>
        <p className="ec-head__sub">Eon calling for {scenario.client}</p>
      </div>
      <p className="ec-state">
        {!started ? (
          <span>Ready to call</span>
        ) : phase === 'ended' ? (
          <>
            <span>Call ended</span>
            <span className="ec-state__time">{duration(seconds)}</span>
          </>
        ) : (
          <>
            <span className={`live-dot ${phase === 'live' ? 'is-live' : ''}`} aria-hidden="true" />
            <span>{phase === 'dialling' ? 'Calling…' : 'Live'}</span>
            {phase === 'live' && <span className="ec-state__time">{duration(seconds)}</span>}
          </>
        )}
      </p>
    </div>
  );
}

// ---- The conversation ----------------------------------------------------------------------------------------------

const eventIcons: Record<EventIcon, typeof Check> = {
  keypad: Grid3x3,
  language: Languages,
  hold: Clock,
  end: PhoneOff,
};

function Turn({ line }: { line: Extract<LineView, { kind: 'turn' }> }) {
  return (
    <li className={`ec-turn ec-turn--${line.who}${line.pending ? ' is-pending' : ''}`}>
      <span className="ec-turn__meta">
        <span className="ec-turn__who">{line.name}</span>
        <span className="ec-turn__time">{line.time}</span>
      </span>
      {line.pending ? (
        <span className="ec-turn__dots" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
      ) : (
        <>
          <span className="ec-turn__text" lang={line.lang} dir="auto">
            {line.text}
          </span>
          {line.en && (
            <span className="ec-turn__en">
              <span className="sr-only">English: </span>
              {line.en}
            </span>
          )}
        </>
      )}
    </li>
  );
}

function EventLine({ line }: { line: Extract<LineView, { kind: 'event' }> }) {
  const Icon = eventIcons[line.icon];
  return (
    <li className="ec-event">
      <Icon className="ec-event__icon" aria-hidden="true" />
      <span>{line.text}</span>
    </li>
  );
}

type ConversationProps = {
  lines: LineView[];
  /** A live log for assistive technology (the playable demo); a still list otherwise. */
  live?: boolean;
  label?: string;
  onScroll?: (event: UIEvent<HTMLOListElement>) => void;
  onUserScroll?: () => void;
  /** After the last line (the demo's "See the checks" on a phone). */
  after?: ReactNode;
  empty?: string;
};

export const Conversation = forwardRef<HTMLOListElement, ConversationProps>(function Conversation(
  { lines, live, label = 'The conversation', onScroll, onUserScroll, after, empty },
  ref,
) {
  return (
    <ol
      ref={ref}
      className="ec-conv"
      aria-label={label}
      role={live === undefined ? undefined : 'log'}
      aria-live={live === undefined ? undefined : live ? 'polite' : 'off'}
      tabIndex={live === undefined ? undefined : 0}
      onScroll={onScroll}
      onWheel={onUserScroll}
      onTouchStart={onUserScroll}
      onKeyDown={onUserScroll}
    >
      {!lines.length && empty && <li className="ec-empty">{empty}</li>}
      {lines.map((line) => (line.kind === 'turn' ? <Turn key={line.key} line={line} /> : <EventLine key={line.key} line={line} />))}
      {after}
    </ol>
  );
});

/** Who is speaking, in words, and the bars that move while they speak (the platform's voice row). */
const PEAKS = [
  0.35, 0.6, 0.9, 0.5, 0.75, 0.4, 0.95, 0.55, 0.3, 0.7, 0.85, 0.45, 0.6, 1, 0.5, 0.35, 0.8, 0.65, 0.4, 0.9, 0.55, 0.3,
  0.7, 0.5,
];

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
  const tone = speaking === 'agent' ? 'is-agent' : speaking ? 'is-them' : '';
  return (
    <div className={`ec-voice ${tone}`} aria-hidden="true">
      <span className="ec-voice__label">{label}</span>
      <span className="ec-wave">
        {[...PEAKS, ...PEAKS, ...PEAKS, ...PEAKS, ...PEAKS, ...PEAKS].map((peak, i) => (
          <span key={i} style={{ ['--peak' as string]: peak, animationDelay: `${(i % 7) * -0.11}s` }} />
        ))}
      </span>
    </div>
  );
}

// ---- The details ---------------------------------------------------------------------------------------------------

function Mark({ status, small }: { status: PartView['status']; small?: boolean }) {
  return (
    <span className={`ec-mark ec-mark--${status}${small ? ' ec-mark--small' : ''}`} aria-hidden="true">
      {status === 'confirmed' && <Check strokeWidth={3.5} />}
      {status === 'mismatch' && '!'}
    </span>
  );
}

const statusWords: Record<PartView['status'], string> = {
  pending: 'not checked yet',
  confirmed: 'confirmed',
  mismatch: 'does not match',
};

/** A note that folds away when it is no longer needed (a detail confirmed), so the rows close up smoothly. */
function Note({ text, tone, className }: { text: string; tone: PartView['noteTone']; className: string }) {
  return (
    <span className={`ec-fold ${className}`} data-open={text ? 'true' : 'false'} aria-hidden={text ? undefined : true}>
      <span className={`ec-fold__inner ec-note--${tone}`}>{text || ' '}</span>
    </span>
  );
}

function CheckRow({ check }: { check: CheckView }) {
  const unchecked = check.status === 'pending' && !check.parts;
  return (
    <li className={`ec-check ec-check--${check.status}${unchecked ? ' is-unchecked' : ''}`}>
      <Mark status={check.status} />
      <span className="ec-check__label">{check.label}</span>
      <span className="ec-check__value">{check.value}</span>
      {!check.parts && (
        <Note text={check.note} tone={check.noteTone} className="ec-check__note" />
      )}
      {!check.parts && check.status !== 'pending' && <span className="sr-only">, {statusWords[check.status]}</span>}
      {check.parts && (
        <ul className="ec-parts">
          {check.parts.map((part) => (
            <li key={part.key} className={`ec-part ec-check--${part.status}`}>
              <Mark status={part.status} small />
              <span className="ec-part__label">{part.label}</span>
              <span className="ec-part__value">{part.value}</span>
              <Note text={part.note} tone={part.noteTone} className="ec-part__note" />
              {part.status !== 'pending' && <span className="sr-only">, {statusWords[part.status]}</span>}
            </li>
          ))}
        </ul>
      )}
    </li>
  );
}

export function ChecksPanel({ title, view }: { title: string; view: Pick<CallView, 'checks' | 'confirmed' | 'counted'> }) {
  return (
    <>
      <p className="ec-side__title">
        <span>{title}</span>
        <span className="ec-side__count">
          {view.confirmed} of {view.counted} confirmed
        </span>
      </p>
      <div className="ec-segs" aria-hidden="true">
        {view.checks.map((check) => (
          <span key={check.key} className={`ec-seg ec-seg--${check.status}`} />
        ))}
      </div>
      <ul className="ec-checks" aria-label={title}>
        {view.checks.map((check) => (
          <CheckRow key={check.key} check={check} />
        ))}
      </ul>
    </>
  );
}

/** The call report, in room kept for it from the start: nothing moves when it arrives. */
export function CallReport({ report, shown, waiting }: { report: Report; shown: boolean; waiting?: string }) {
  return (
    <div className="ec-report" data-shown={shown ? 'true' : 'false'}>
      {waiting && (
        <p className="ec-report__wait" aria-hidden={shown ? true : undefined}>
          {waiting}
        </p>
      )}
      <div className="ec-report__body" aria-hidden={shown ? undefined : true}>
        <p className="ec-report__head">
          <span className="ec-report__title">Call report</span>
          <span className={`ec-flag ec-flag--${report.tone}`}>
            <span className="ec-flag__mark" aria-hidden="true" />
            {report.status}
          </span>
        </p>
        {report.lines.map((line) => (
          <p key={line} className="ec-report__line">
            {line}
          </p>
        ))}
      </div>
    </div>
  );
}
