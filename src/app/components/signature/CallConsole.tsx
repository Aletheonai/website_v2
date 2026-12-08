/*
 * CallConsole — a large live call panel in the platform's dark mode: header (who Eon calls, city · language, live dot
 * and timer), the conversation with English under each line, the voice waveform, and the six details checked against
 * the record with its segmented bar. Loops one call per scenario.
 * FIXED API:
 *   <CallConsole scenario="hotel-fr" className="…" />
 *   scenario: hotel reconfirmations 'hotel-fr' (Nice) | 'hotel-tr' (Antalya) | 'hotel-it' (Lake Como) | 'hotel-ar'
 *   (Beirut, Lebanese Arabic); a health-claim admission check 'claim-it' (Milan). Default 'hotel-fr'.
 * Sizing: full width of its parent. Side by side from 540px of its own width (square), 16:11 from 700px; stacked
 * below 540px with fixed heights. Nothing changes size while the call runs. It is a .stage (own ink surface).
 * Runs only on screen; reduced motion → the finished call. Placeholder names (consoleData.ts), "Live demo" label.
 */
import { useRef } from 'react';
import { HOLD, RING, SCRIPTS, timeline } from './consoleData';
import { LiveTag, Mark, mmss, useLiveClock } from './shared';
import { WaveCanvas } from './Waveform';

export type CallConsoleScenario = keyof typeof SCRIPTS;

export type CallConsoleProps = {
  className?: string;
  scenario?: CallConsoleScenario;
};

export function CallConsole({ className = '', scenario = 'hotel-fr' }: CallConsoleProps) {
  const ref = useRef<HTMLDivElement>(null);
  const { t, reduced } = useLiveClock(ref, 200);
  const s = SCRIPTS[scenario] ?? SCRIPTS['hotel-fr'];
  const { times, end } = timeline(s.lines);
  const loop = end + HOLD;
  const lt = reduced ? end + 1 : (t + 5.5) % loop;

  const phase = lt < RING ? 'ring' : lt < end ? 'live' : 'ended';
  const shown = s.lines.filter((_, i) => times[i].at <= lt);
  const speaking = s.lines.find((_, i) => lt >= times[i].at && lt < times[i].at + times[i].dur);
  const status: Record<string, { st: 'ok' | 'attn'; value?: string } | undefined> = {};
  s.lines.forEach((l, i) => {
    if (l.set && lt >= times[i].at + times[i].dur * 0.85) for (const [k, st, value] of l.set) status[k] = { st, value };
  });
  const confirmed = s.checks.filter((c) => status[c.key]?.st === 'ok').length;
  const fading = !reduced && lt > loop - 0.7;
  const voice =
    phase === 'ring' ? 'Ringing' : phase === 'ended' ? 'Call ended' : speaking ? (speaking.who === 'eon' ? 'Eon is speaking' : `${s.them} is speaking`) : 'Listening';

  return (
    <div ref={ref} className={`sg-console w-full ${className}`}>
      <div className="stage sg-cc">
        <div className="sg-cc__head">
          <div className="min-w-0">
            <p className="sg-cc__hotel">{s.place}</p>
            <p className="sg-cc__sub">
              {s.city} · {s.language}
            </p>
          </div>
          <div className="sg-cc__state">
            <span className="sg-cc__tag">
              <LiveTag dot={false} />
            </span>
            <span className="sg-cc__live">
              {phase === 'ended' ? (
                <span className="sg-wide text-ink-faint">Call ended</span>
              ) : (
                <>
                  <span className={`live-dot ${phase === 'live' ? 'is-live' : ''}`} aria-hidden="true" />
                  <span className="sg-wide">{phase === 'ring' ? 'Calling…' : 'Live'}</span>
                </>
              )}
              <span className="sg-cc__time">{mmss(phase === 'ring' ? 0 : Math.min(lt, end) - RING)}</span>
            </span>
          </div>
        </div>

        <div className={`sg-cc__body ${fading ? 'is-out' : ''}`} aria-hidden="true">
          <div className="sg-cc__talk">
            <ol className="sg-cc__conv">
              <li className="sg-cc__event">{phase === 'ring' ? `Calling ${s.place}…` : `Connected · ${s.city}`}</li>
              {shown.map((l, i) => (
                <li key={i} className={`sg-turn sg-turn--${l.who}`}>
                  <div className="sg-turn__in">
                    <div className={`sg-turn__box ${speaking === l ? 'is-speaking' : ''}`}>
                      <span className="sg-turn__who">{l.who === 'eon' ? 'Eon' : s.them}</span>
                      <span className="sg-turn__text" lang={s.lang} dir="auto">
                        {l.text}
                      </span>
                      <span className="sg-turn__en">{l.en}</span>
                    </div>
                  </div>
                </li>
              ))}
              {phase === 'ended' && <li className="sg-cc__event">Call ended · {mmss(end - RING)}</li>}
            </ol>
            <div className="sg-cc__voice">
              <span className={`sg-cc__voicelabel ${speaking ? `is-${speaking.who}` : ''}`}>{voice}</span>
              <span className="sg-cc__wave">
                <WaveCanvas speaker={speaking ? (speaking.who === 'eon' ? 'eon' : 'other') : 'idle'} />
              </span>
            </div>
          </div>

          <div className="sg-cc__checks">
            <p className="sg-cc__ctitle">
              <span>{s.checksTitle}</span>
              <span className="sg-cc__count">
                {confirmed} of {s.checks.length} confirmed
              </span>
            </p>
            <div className="sg-segs">
              {s.checks.map((c) => (
                <span key={c.key} className={`sg-seg sg-seg--${status[c.key]?.st ?? 'pending'}`} />
              ))}
            </div>
            <ul className="sg-cc__rows">
              {s.checks.map((c) => {
                const st = status[c.key];
                return (
                  <li key={c.key} className={`sg-row sg-row--${st?.st ?? 'pending'}`}>
                    <Mark status={st?.st ?? 'pending'} />
                    <span className="sg-row__label">{c.label}</span>
                    <span className="sg-row__value">{st?.value ?? c.value}</span>
                    <span className="sg-fold" data-open={st?.st === 'attn'}>
                      <span>{s.note}</span>
                    </span>
                  </li>
                );
              })}
            </ul>
            <div className={`sg-cc__result ${phase === 'ended' ? 'is-on' : ''}`}>
              {phase === 'ended' ? (
                <>
                  <Mark status="attn" />
                  <span>
                    <strong>Confirmed with differences</strong>
                    <span>Written back · waiting for review</span>
                  </span>
                </>
              ) : (
                <span className="sg-cc__wait">The result is written back after the call</span>
              )}
            </div>
          </div>
        </div>
      </div>
      <p className="sr-only">
        Live demo with placeholder names: Eon calls {s.place} in {s.city} in {s.language}, checks six details of{' '}
        {s.what}, confirms five and records one difference ({s.note.toLowerCase()}).
      </p>
    </div>
  );
}
