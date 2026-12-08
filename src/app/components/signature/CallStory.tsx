/*
 * CallStory: the four moments of one call, at a scroll progress: (1) today's list arrives from the client's system
 * (several kinds of calls: a hotel booking, a clinic appointment, a delivery, a hospital admission), (2) one record,
 * the hotel booking, becomes a live call, (3) its details are checked against the booking (one difference), (4) the
 * outcome is written back to the record as a note, with a status and a follow-up. Placeholder names only.
 * FIXED API:
 *   <Pinned length={4}>{(p) => <CallStory progress={p} />}</Pinned>
 *   progress: 0..1 (0–0.25 the list, 0.25–0.5 the call, 0.5–0.75 the checks, 0.75–1 written back).
 * A pure function of progress: no timers, no CSS transitions or animations, so the same progress is always the same
 * frame and scrubbing works both ways. progress={1} is the composed final frame (phones, reduced motion).
 * Sizing: fills its parent (give it a height, e.g. the pinned stage; min 26rem). A .stage on ink.
 * CALL_STORY_STEPS gives a title (≤ 6 words) and a line (≤ 10 words) per moment, for the text beside it.
 */
import type { CSSProperties } from 'react';
import { SCRIPTS } from './consoleData';
import { LiveTag, Mark, clamp, mmss, step, type MarkStatus } from './shared';
import { WaveCanvas } from './Waveform';

export type CallStoryProps = {
  progress: number;
  className?: string;
};

export const CALL_STORY_STEPS: { title: string; line: string }[] = [
  { title: 'Today’s list arrives', line: 'Records to check come from your system.' },
  { title: 'Eon makes the call', line: 'A natural call, in their language.' },
  { title: 'Checked against the record', line: 'Each detail matches, or a difference is recorded.' },
  { title: 'Written back to the record', line: 'A note, a status and a follow-up when needed.' },
];

const S = SCRIPTS['hotel-fr'];
// Today's list: a mix of the calls Eon makes. Ours (the hotel booking) is the call told in moments 2 and 3.
const ROWS: [ref: string, person: string, place: string, when: string, end: MarkStatus, endWord: string][] = [
  ['REC-0101', 'Jane Doe', 'Valmora Clinic, Paris', 'Thu 08:30', 'ok', 'Confirmed'],
  ['REC-0102', 'Richard Roe', 'Corvane Market, Beirut', 'Thu 09–12', 'ok', 'Confirmed'],
  ['REC-0103', 'John Doe', 'Hotel Ostrelle, Nice', '14–17 May', 'attn', 'Confirmed with differences'],
  ['REC-0104', 'Mary Roe', 'Brivenza Hospital, Milan', '12–17 May', 'live', 'Calling'],
  ['REC-0105', 'John Doe', 'Quintar Logistics, Vienna', 'Fri 10–12', 'pending', 'Queued'],
  ['REC-0106', 'Jane Doe', 'Brisande Dental, Istanbul', 'Fri 15:00', 'pending', 'Queued'],
];
const OURS = 2;

// When each line of the call appears (in story units: moment index + local 0..1) and when each check settles.
const LINE_AT = [1.08, 1.38, 1.68, 2.05, 2.32, 2.6, 2.78];
const CHECK_AT: Record<string, number> = { guest: 2.1, dates: 2.16, room: 2.22, party: 2.42, breakfast: 2.48, conf: 2.86 };
const CALL_LEN = 41;

const fade = (o: number, y = 0, s = 1): CSSProperties => ({
  opacity: o,
  transform: `translateY(${y}px) scale(${s})`,
  display: o <= 0.001 ? 'none' : undefined,
});

export function CallStory({ progress, className = '' }: CallStoryProps) {
  const m = clamp(progress) * 4;
  const listO = 1 - step(0.9, 1.08, m) + step(2.9, 3.08, m);
  const callO = step(0.9, 1.08, m) * (1 - step(2.9, 3.08, m));
  const inList = m < 2;
  const l3 = clamp(m - 3);
  const callT = clamp((m - 1.05) / 1.9) * CALL_LEN;

  // Who speaks, for the wave: the most recent line while it is being said.
  const lastLine = LINE_AT.reduce((a, at, i) => (m >= at ? i : a), -1);
  const speaking = lastLine >= 0 && m - LINE_AT[lastLine] < 0.2 && m < 2.95 ? S.lines[lastLine].who : null;

  return (
    <div className={`sg-story relative h-full min-h-[26rem] w-full ${className}`}>
      <div className="stage sg-st">
        <div className="sg-st__rail" aria-hidden="true">
          {CALL_STORY_STEPS.map((s, i) => (
            <span key={s.title} className={m >= i ? 'is-on' : ''}>
              <b>{String(i + 1).padStart(2, '0')}</b>
              <i>
                <i style={{ transform: `scaleX(${clamp(m - i)})` }} />
              </i>
            </span>
          ))}
          <LiveTag dot={false}>Example</LiveTag>
        </div>

        <div className="sg-st__stack">
        {/* 1 and 4: the list. */}
        <div className="sg-st__layer" style={fade(listO, inList ? -8 * step(0.9, 1.08, m) : 8 * (1 - step(2.9, 3.08, m)), inList ? 1 - 0.02 * step(0.9, 1.08, m) : 1)} aria-hidden="true">
          <div className="sg-st__list">
            <div className="sg-st__lhead">
              <div>
                <p className="sg-st__ltitle">Today’s list</p>
                <p className="sg-st__lsub">6 calls to make · 14 May</p>
              </div>
              <span className="sg-st__sync">
                <Mark status={m >= 0.62 ? 'ok' : 'pending'} />
                {m >= 3 ? 'Results written back' : m >= 0.62 ? 'From your system' : 'Syncing from your system'}
              </span>
            </div>
            <ol className="sg-st__rows">
              {ROWS.map((r, i) => {
                const a = inList ? step(0.06 + i * 0.09, 0.2 + i * 0.09, m) : 1;
                const done = m >= 3 && l3 >= 0.05 + (i === OURS ? 0.1 : i * 0.03);
                const st: MarkStatus = done ? r[4] : 'pending';
                const word = done ? r[5] : 'Queued';
                const sel = i === OURS && (inList ? step(0.7, 0.85, m) : 1);
                const noteH = i === OURS && !inList ? step(0.2, 0.5, l3) : 0;
                return (
                  <li
                    key={r[0]}
                    className={`sg-st__row ${i === OURS ? 'is-ours' : ''}`}
                    style={{ ...fade(a, (1 - a) * 10), ['--sel' as string]: sel }}
                  >
                    <div className="sg-st__cells">
                      <span className="sg-st__ref">{r[0]}</span>
                      <span className="sg-st__guest">{r[1]}</span>
                      <span className="sg-st__hotel">{r[2]}</span>
                      <span className="sg-st__stay">{r[3]}</span>
                      <span className={`sg-st__status sg-st__status--${st}`}>
                        <Mark status={st === 'pending' ? 'none' : st} />
                        <span>{word}</span>
                      </span>
                    </div>
                    {i === OURS && (
                      <div className="sg-st__note" style={{ maxHeight: `${noteH * 12}rem`, opacity: noteH }}>
                        <div className="sg-st__notein">
                          <p className="sg-st__nhead">
                            <span>Note from Eon</span>
                            <span>10:43 · call 0:41</span>
                          </p>
                          <p className="sg-st__ntext">
                            Confirmed by phone with the front desk. Breakfast differs: the hotel has room only.
                            Confirmation no. 12345.
                          </p>
                          <p className="sg-st__flag" style={fade(step(0.45, 0.65, l3))}>
                            <Mark status="attn" />
                            Follow-up: check breakfast with the hotel
                          </p>
                        </div>
                      </div>
                    )}
                  </li>
                );
              })}
            </ol>
          </div>
        </div>

        {/* 2 and 3: the call. */}
        <div className="sg-st__layer" style={fade(callO, (1 - step(0.9, 1.1, m)) * 14 - 8 * step(2.9, 3.08, m), 0.97 + 0.03 * step(0.9, 1.15, m))} aria-hidden="true">
          <div className="sg-st__call">
            <div className="sg-cc__head">
              <div className="min-w-0">
                <p className="sg-cc__hotel">{S.place}</p>
                <p className="sg-cc__sub">
                  {S.city} · {S.language} · {ROWS[OURS][0]}
                </p>
              </div>
              <span className="sg-cc__live">
                {m < 2.95 ? (
                  <>
                    <span className="live-dot" aria-hidden="true" />
                    <span>{callT < 2 ? 'Calling…' : 'Live'}</span>
                  </>
                ) : (
                  <span className="text-ink-faint">Call ended</span>
                )}
                <span className="sg-cc__time">{mmss(callT)}</span>
              </span>
            </div>
            <div className="sg-st__cbody">
              <div className="sg-cc__talk">
                <ol className="sg-st__conv">
                  {S.lines.slice(0, LINE_AT.length).map((l, i) => {
                    const a = step(LINE_AT[i], LINE_AT[i] + 0.1, m);
                    if (a <= 0) return null;
                    return (
                      <li key={i} className={`sg-turn sg-turn--${l.who}`} style={{ maxHeight: `${a * 9}rem`, opacity: a }}>
                        <div className="sg-turn__in">
                          <div className="sg-turn__box">
                            <span className="sg-turn__who">{l.who === 'eon' ? 'Eon' : S.them}</span>
                            <span className="sg-turn__text" lang={S.lang}>
                              {l.text}
                            </span>
                            <span className="sg-turn__en">{l.en}</span>
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ol>
                <div className="sg-cc__voice">
                  <span className={`sg-cc__voicelabel ${speaking ? `is-${speaking}` : ''}`}>
                    {speaking === 'eon' ? 'Eon is speaking' : speaking ? 'Front desk is speaking' : m < 2.95 ? 'Listening' : 'Call ended'}
                  </span>
                  <span className="sg-cc__wave">
                    <WaveCanvas speaker={speaking === 'eon' ? 'eon' : speaking ? 'other' : 'idle'} at={m * 6} />
                  </span>
                </div>
              </div>
              <div className="sg-cc__checks">
                <p className="sg-cc__ctitle">
                  <span>Checked against the booking</span>
                  <span className="sg-cc__count">
                    {S.checks.filter((c) => c.key !== 'breakfast' && m >= CHECK_AT[c.key]).length} of 6 confirmed
                  </span>
                </p>
                <div className="sg-segs">
                  {S.checks.map(({ key: k }) => (
                    <span key={k} className={`sg-seg sg-seg--${m >= CHECK_AT[k] ? (k === 'breakfast' ? 'attn' : 'ok') : 'pending'}`} />
                  ))}
                </div>
                <ul className="sg-cc__rows">
                  {S.checks.map(({ key: k, label, value }) => {
                    const st = m >= CHECK_AT[k] ? (k === 'breakfast' ? 'attn' : 'ok') : 'pending';
                    const open = k === 'breakfast' ? step(CHECK_AT[k], CHECK_AT[k] + 0.08, m) : 0;
                    return (
                      <li key={k} className={`sg-row sg-row--${st}`}>
                        <Mark status={st} />
                        <span className="sg-row__label">{label}</span>
                        <span className="sg-row__value">{k === 'conf' && st === 'ok' ? '12345' : value}</span>
                        <span className="sg-st__fold" style={{ maxHeight: `${open * 1.5}rem`, opacity: open }}>
                          {S.note}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>
          </div>
        </div>
        </div>
      </div>
      <p className="sr-only">
        Example with placeholder names, in four steps. One: today’s list of six calls (clinic appointments, a delivery,
        a hotel booking, a hospital admission) arrives from the client’s system. Two: Eon calls {S.place} in {S.city},
        in {S.language}. Three: it checks six details against the booking; five are confirmed and breakfast differs.
        Four: the result is written back to the booking as a note, with the status “Confirmed with differences” and a
        follow-up to check breakfast.
      </p>
    </div>
  );
}
