/*
 * The parts of the Eon call screen (dark, or a white window in light): a header (who is called, for whom, live and
 * the call's clock), the conversation (a script: who and when, the words appearing as they are said, the English under a turn in another
 * language), the voice row, the details "Checked against your booking", and the call report. Used by CallDemo.tsx;
 * styles in call.css.
 */
import { forwardRef, type ReactNode, type UIEvent } from 'react';
import { Clock, Grid3x3, Languages, PhoneOff, type LucideIcon } from 'lucide-react';
import { Waveform } from '../signature/Waveform';
import { StatusMark } from '../visuals/StatusMark';
import type { CallView, CheckView, LineView, PartView, Phase } from './callModel';
import { duration } from './callModel';
import type { EventIcon, Report, Scenario, Speaker } from './scenarios';

// ---- Header ----------------------------------------------------------------------------------------------------------

export function CallHeader({
  scenario,
  phase,
  seconds,
  started,
}: {
  scenario: Scenario;
  phase: Phase;
  seconds: number;
  started: boolean;
}) {
  return (
    <div className="ec-head">
      <div className="ec-head__text">
        <p className="ec-head__name">{scenario.name}</p>
        <p className="ec-head__sub">Eon calling for {scenario.client}</p>
      </div>
      <p className="ec-state">
        {phase === 'ended' ? (
          <>
            <span className="ec-state__word">Call ended</span>
            <span className="ec-state__time">{duration(seconds)}</span>
          </>
        ) : !started ? (
          <span className="ec-state__word">Ready</span>
        ) : (
          <>
            <span className={`live-dot ${phase === 'live' ? 'is-live' : ''}`} aria-hidden="true" />
            <span className="ec-state__word">{phase === 'dialling' ? 'Calling…' : 'Live'}</span>
            <span className="ec-state__time">{duration(phase === 'live' ? seconds : 0)}</span>
          </>
        )}
      </p>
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

function Turn({ line }: { line: Extract<LineView, { kind: 'turn' }> }) {
  const said = line.text.slice(0, line.said);
  const rest = line.text.slice(line.said);
  return (
    <li className={`ec-turn ec-turn--${line.who}${line.done ? '' : ' is-speaking'}`}>
      <span className="ec-turn__meta">
        <span className="ec-turn__who">{line.name}</span>
        <span className="ec-turn__time">{line.time}</span>
      </span>
      {/* The whole line holds its room from the start; the words not said yet are there but unseen. */}
      <span className="ec-turn__text" lang={line.lang} dir="auto">
        {said}
        {rest && (
          <span className="ec-turn__rest" aria-hidden="true">
            {rest}
          </span>
        )}
      </span>
      {line.en && (
        <span className="ec-turn__en" data-shown={line.done ? 'true' : 'false'} aria-hidden={line.done ? undefined : true}>
          <span className="sr-only">English: </span>
          {line.en}
        </span>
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
  onScroll?: (event: UIEvent<HTMLOListElement>) => void;
  onUserScroll?: () => void;
  /** After the last line: the call report, once the call has ended. */
  after?: ReactNode;
  empty?: string;
};

export const Conversation = forwardRef<HTMLOListElement, ConversationProps>(function Conversation(
  { lines, onScroll, onUserScroll, after, empty },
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
      {!lines.length && empty && <li className="ec-empty">{empty}</li>}
      {lines.map((line) => (line.kind === 'turn' ? <Turn key={line.key} line={line} /> : <EventLine key={line.key} line={line} />))}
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

// ---- The details -----------------------------------------------------------------------------------------------------

const statusWords: Record<PartView['status'], string> = {
  pending: 'not checked yet',
  confirmed: 'confirmed',
  mismatch: 'does not match',
};

function Row({ row, part }: { row: PartView; part?: boolean }) {
  return (
    <>
      <StatusMark status={row.status} tone="dark" size={part ? 'sm' : 'md'} className="ec-check__mark" />
      <span className="ec-check__label">{row.label}</span>
      <span className="ec-check__value">
        {row.value}
        {(row.note || row.reserve) && (
          <span className={`ec-check__note${row.note ? '' : ' is-reserve'}`} aria-hidden={row.note ? undefined : true}>
            {row.note || '\u00a0'}
          </span>
        )}
        <span className="sr-only">, {statusWords[row.status]}</span>
      </span>
    </>
  );
}

function CheckRow({ check }: { check: CheckView }) {
  if (!check.parts) {
    return (
      <li className={`ec-check ec-check--${check.status}`}>
        <Row row={check} />
      </li>
    );
  }
  return (
    <li className={`ec-check ec-check--group ec-check--${check.status}`}>
      <span className="ec-check__group">{check.label}</span>
      <ul className="ec-parts">
        {check.parts.map((part) => (
          <li key={part.key} className={`ec-check ec-check--part ec-check--${part.status}`}>
            <Row row={part} part />
          </li>
        ))}
      </ul>
    </li>
  );
}

export function ChecksPanel({ title, view }: { title: string; view: Pick<CallView, 'checks' | 'confirmed' | 'counted'> }) {
  return (
    <div className="ec-checks-panel">
      <p className="ec-side__title">
        <span>{title}</span>
        <span className="ec-side__count">
          {view.confirmed} of {view.counted}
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
    </div>
  );
}

/** The call report: the status (mark and words) and what is written back. */
export function CallReport({ report }: { report: Report }) {
  return (
    <div className="ec-report">
      <p className="ec-report__head">
        <StatusMark status={report.tone === 'ok' ? 'confirmed' : 'mismatch'} tone="dark" size="md" />
        <span className={`ec-report__status ec-report__status--${report.tone}`}>{report.status}</span>
      </p>
      <div className="ec-report__lines">
        {report.lines.map((line) => (
          <p key={line} className="ec-report__line">
            {line}
          </p>
        ))}
      </div>
    </div>
  );
}
