/*
 * CallTicker: a small "live" call card for a hero. It loops quietly through four fictional calls: the header (place,
 * language, gold live dot and the call's clock), two turns of the conversation, the checks bar filling, then the
 * result landing (Confirmed / 1 difference / Waiting for review). About 9 seconds a call.
 *
 *   <CallTicker />                       the product look: ink header band, white body (on light or dark grounds)
 *   <CallTicker variant="dark" />        all ink, for a dark band (Section tone="dark" or "royal")
 *   <CallTicker className="mx-auto" />   it is w-full, max 28rem (448px) wide; its height never changes
 *
 * It runs only while on screen and while the tab is visible. Reduced motion → one finished call, still.
 * Screen readers get one sentence (role="img"); the moving card is hidden from them. Fictional names only.
 * Styles: call.css (the call screen's own classes) + callticker.css.
 */
import { useEffect, useState } from 'react';
import { useActive } from '../motion/useInView';
import { usePrefersReducedMotion } from '../motion/usePrefersReducedMotion';
import { StatusMark, type MarkStatus } from '../visuals/StatusMark';
import { duration } from './callModel';
import './call.css';
import './callticker.css';

type Seg = 'pending' | 'confirmed' | 'mismatch';

type TickerTurn = { who: 'agent' | 'them'; text: string; lang: string; en: string };

type TickerCall = {
  name: string;
  place: string;
  language: string;
  them: string;
  /** The call's clock when the card joins it, and when it ends (seconds). */
  from: number;
  ends: number;
  /** The four checks as the card joins, after the first turn, and after the second (the last ones land in turn). */
  segs: [Seg[], Seg[], Seg[]];
  turns: [TickerTurn, TickerTurn];
  result: { status: Exclude<MarkStatus, 'pending' | 'failed'>; word: string; line: string };
};

const CALLS: TickerCall[] = [
  {
    name: 'Hotel Lumière',
    place: 'Nice',
    language: 'French',
    them: 'Front desk',
    from: 41,
    ends: 74,
    segs: [
      ['pending', 'pending', 'pending', 'pending'],
      ['confirmed', 'confirmed', 'pending', 'pending'],
      ['confirmed', 'confirmed', 'confirmed', 'confirmed'],
    ],
    turns: [
      {
        who: 'agent',
        lang: 'fr',
        text: 'Je confirme la réservation de M. Haddad, du 14 au 16 mai.',
        en: 'Confirming Mr Haddad’s booking, 14 to 16 May.',
      },
      {
        who: 'them',
        lang: 'fr',
        text: 'Oui, chambre double, petit-déjeuner inclus.',
        en: 'Yes, double room, breakfast included.',
      },
    ],
    result: { status: 'confirmed', word: 'Confirmed', line: 'Written back to the booking' },
  },
  {
    name: 'Hotel Saphir',
    place: 'Antalya',
    language: 'Turkish',
    them: 'Reception',
    from: 63,
    ends: 98,
    segs: [
      ['confirmed', 'pending', 'pending', 'pending'],
      ['confirmed', 'confirmed', 'pending', 'pending'],
      ['confirmed', 'confirmed', 'confirmed', 'mismatch'],
    ],
    turns: [
      {
        who: 'agent',
        lang: 'tr',
        text: 'İki yetişkin için, kahvaltı dahil, doğru mu?',
        en: 'For two adults, breakfast included, correct?',
      },
      {
        who: 'them',
        lang: 'tr',
        text: 'İki yetişkin, evet. Ama kahvaltı dahil değil.',
        en: 'Two adults, yes. But breakfast is not included.',
      },
    ],
    result: { status: 'mismatch', word: '1 difference', line: 'Breakfast: the hotel has room only' },
  },
  {
    name: 'Albergo Olmo',
    place: 'Rome',
    language: 'Italian',
    them: 'Front desk',
    from: 37,
    ends: 61,
    segs: [
      ['confirmed', 'pending', 'pending', 'pending'],
      ['confirmed', 'pending', 'pending', 'pending'],
      ['confirmed', 'pending', 'pending', 'pending'],
    ],
    turns: [
      {
        who: 'agent',
        lang: 'it',
        text: 'Mi conferma l’arrivo il 3 giugno, per due notti?',
        en: 'Can you confirm arrival on 3 June, for two nights?',
      },
      {
        who: 'them',
        lang: 'it',
        text: 'Devo verificare con il responsabile.',
        en: 'I need to check with the manager.',
      },
    ],
    result: { status: 'mismatch', word: 'Waiting for review', line: 'Sent to your team to follow up' },
  },
  {
    name: 'Hotel Aldana',
    place: 'Beirut',
    language: 'Arabic',
    them: 'Reception',
    from: 22,
    ends: 49,
    segs: [
      ['pending', 'pending', 'pending', 'pending'],
      ['confirmed', 'pending', 'pending', 'pending'],
      ['confirmed', 'confirmed', 'confirmed', 'confirmed'],
    ],
    turns: [
      {
        who: 'agent',
        lang: 'ar',
        text: 'مرحبا، عم بتّصل لأكّد حجز السيد خوري.',
        en: 'Hello, I’m calling to confirm Mr Khoury’s booking.',
      },
      {
        who: 'them',
        lang: 'ar',
        text: 'أكيد، الحجز موجود، ليلتين.',
        en: 'Sure, the booking is here, two nights.',
      },
    ],
    result: { status: 'confirmed', word: 'Confirmed', line: 'Written back to the booking' },
  },
];

/* The beats of one call (ms from its start). */
const LIVE = 900; // ringing → live
const T1 = 1300; // first turn: speaking
const T1_SHOWN = 2100; // its words
const T2 = 4000;
const T2_SHOWN = 4800;
const SEG_GAP = 260; // the last checks land one after another
const ENDED = 6300; // call ended, the result lands
const LEAVE = 9200; // fade out
const CYCLE = 9600;
const TICK = 100;

/** The finished state of a call (reduced motion). */
const STILL = LEAVE - 200;

type Variant = 'dark' | 'light';

export function CallTicker({ className = '', variant = 'light' }: { className?: string; variant?: Variant }) {
  const reduced = usePrefersReducedMotion();
  const [ref, active] = useActive<HTMLDivElement>();
  const [{ index, t }, setClock] = useState({ index: 0, t: 0 });

  useEffect(() => {
    if (reduced || !active) return;
    const id = window.setInterval(() => {
      setClock((prev) =>
        prev.t + TICK < CYCLE ? { index: prev.index, t: prev.t + TICK } : { index: (prev.index + 1) % CALLS.length, t: 0 },
      );
    }, TICK);
    return () => window.clearInterval(id);
  }, [reduced, active]);

  const call = CALLS[reduced ? 0 : index];
  const at = reduced ? STILL : t;
  const phase = at < LIVE ? 'dialling' : at < ENDED ? 'live' : 'ended';
  const clock = phase === 'ended' ? call.ends : Math.min(call.ends, call.from + Math.floor(Math.max(0, at - LIVE) / 1000));

  // The checks: as joined, after turn 1, then the rest of turn 2 one by one.
  let segs = call.segs[0];
  if (at >= T1_SHOWN) segs = call.segs[1];
  if (at >= T2_SHOWN) {
    const landed = Math.floor((at - T2_SHOWN) / SEG_GAP) + 1;
    let changed = 0;
    segs = call.segs[2].map((s, i) => {
      if (s === call.segs[1][i]) return s;
      changed += 1;
      return changed <= landed ? s : call.segs[1][i];
    });
  }
  const confirmed = segs.filter((s) => s === 'confirmed').length;

  const turns = call.turns
    .map((turn, i) => {
      const start = i === 0 ? T1 : T2;
      const shown = i === 0 ? T1_SHOWN : T2_SHOWN;
      if (at < start) return null;
      return { ...turn, key: `${index}-${i}`, pending: at < shown, time: duration(call.from + Math.floor((start - LIVE) / 1000)) };
    })
    .filter(Boolean) as (TickerTurn & { key: string; pending: boolean; time: string })[];

  const summary = `Example: Eon calls ${call.name} in ${call.place} in ${call.language}, checks four details of a booking and records the result.`;
  const tone = variant === 'dark' ? 'dark' : 'light';

  return (
    <div
      ref={ref}
      role="img"
      aria-label={reduced ? summary : 'Example: Eon calls four hotels abroad in turn, checks each booking and records the result.'}
      className={`ct ct--${variant} w-full max-w-[28rem] ${className}`}
    >
      <div className={`ec ct-card ${phase === 'live' ? 'is-live' : ''} ${at >= LEAVE ? 'is-leaving' : ''}`} aria-hidden="true">
        <div className="ec-head ct-head">
          <div className="ec-head__text">
            <p className="ec-head__name">{call.name}</p>
            <p className="ec-head__sub">
              {call.place} · {call.language}
            </p>
          </div>
          <p className="ec-state">
            {phase === 'ended' ? (
              <>
                <span>Call ended</span>
                <span className="ec-state__time">{duration(clock)}</span>
              </>
            ) : (
              <>
                <span className={`live-dot ${phase === 'live' ? 'is-live' : ''}`} />
                <span>{phase === 'dialling' ? 'Calling…' : 'Live'}</span>
                {phase === 'live' && <span className="ec-state__time">{duration(clock)}</span>}
              </>
            )}
          </p>
        </div>

        <ol className="ct-conv">
          {turns.map((turn) => (
            <li key={turn.key} className={`ec-turn ec-turn--${turn.who}${turn.pending ? ' is-pending' : ''}`}>
              <span className="ec-turn__meta">
                <span className="ec-turn__who">{turn.who === 'agent' ? 'Eon' : call.them}</span>
                <span className="ec-turn__time">{turn.time}</span>
              </span>
              {turn.pending ? (
                <span className="ec-turn__dots">
                  <i />
                  <i />
                  <i />
                </span>
              ) : (
                <>
                  <span className="ec-turn__text" lang={turn.lang} dir="auto">
                    {turn.text}
                  </span>
                  <span className="ec-turn__en">{turn.en}</span>
                </>
              )}
            </li>
          ))}
        </ol>

        <div className="ct-checks">
          <p className="ct-checks__title">
            <span>Checked against the booking</span>
            <span className="ct-checks__count">{confirmed} of 4 confirmed</span>
          </p>
          <div className="ec-segs ct-segs">
            {segs.map((s, i) => (
              <span key={i} className={`ec-seg ec-seg--${s}`} />
            ))}
          </div>
          <div className="ct-result" data-shown={phase === 'ended' ? 'true' : 'false'}>
            <p className="ct-result__wait">The result comes when the call ends</p>
            {phase === 'ended' && (
              <div className="ct-result__body">
                <StatusMark status={call.result.status} label={call.result.word} tone={tone} />
                <p className="ct-result__line">{call.result.line}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
