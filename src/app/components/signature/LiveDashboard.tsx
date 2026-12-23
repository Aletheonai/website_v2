/*
 * LiveDashboard: an Eon operations view that is running: KPI tiles that tick, a 14-day stacked bar chart
 * (handled / differences / no answer) with a crosshair and tooltip on hover, a live call feed where new rows slide
 * in, and today's languages.
 * FIXED API:
 *   <LiveDashboard className="…" />
 * Sizing (by its own width): ≥ 900px a sidebar (a .stage; 45rem tall from 1100px); 600–900px no sidebar, height by content;
 * < 600px KPIs (2 × 2), the chart and the feed only.
 * State is a pure function of a clock that runs only on screen (a new call every 2.6s); reduced motion → still.
 * Fictional data, placeholder names (the feed's invented businesses come from cities.ts: clinics, hotels, stores, logistics firms, insurers),
 * "Example" label; the feed is not announced (aria-hidden), a text summary stands in.
 */
import { useEffect, useMemo, useRef, useState, type PointerEvent } from 'react';
import { crisp, useCanvas, withAlpha } from '@/app/components/engine';
import { PLACES } from './cities';
import { LiveTag, Mark, hash, mmss, sansFont, useLiveClock, type MarkStatus } from './shared';

export type LiveDashboardProps = {
  className?: string;
};

const EVERY = 2.6;
/** Rows in the feed: enough to fill it at its tallest (the panel cuts what does not fit). */
const FEED = 12;
// Today's five busiest languages (of the feed's places; calls in the others still count in "Calls today").
const LANGS = ['English', 'Arabic', 'French', 'Spanish', 'German'];
const LANG_BASE = [41, 33, 26, 21, 17];
const DAYS = ['Fri', 'Sat', 'Sun', 'Mon', 'Tue', 'Wed', 'Thu'];
// 13 past days (1 to 13 May; 14 May is today, a Thursday): [handled, differences, no answer]. Weekends are quieter.
const PAST: [number, number, number][] = [
  [118, 9, 4], [74, 6, 3], [61, 4, 2], [131, 11, 5], [126, 8, 4], [138, 10, 6], [129, 7, 3],
  [121, 9, 5], [80, 5, 2], [66, 5, 3], [134, 12, 4], [141, 9, 5], [133, 8, 4],
];

type Outcome = 'ok' | 'attn' | 'none';
const outcome = (k: number): Outcome => {
  const r = hash(k + 0.5);
  return r < 0.12 ? 'attn' : r < 0.17 ? 'none' : 'ok';
};
const placeOf = (k: number) => PLACES[(k * 8 + 5) % PLACES.length];

function stateAt(e: number) {
  // Calls resolve two beats after they start.
  const resolved = Math.max(0, e - 1);
  let ok = 0;
  let attn = 0;
  let none = 0;
  const lang = [...LANG_BASE];
  for (let k = 0; k < resolved; k++) {
    const o = outcome(k);
    if (o === 'ok') ok++;
    else if (o === 'attn') attn++;
    else none++;
    const li = LANGS.indexOf(placeOf(k).language);
    if (li >= 0) lang[li]++;
  }
  return {
    calls: 128 + resolved,
    ok: 117 + ok,
    attn: 8 + attn,
    none: 3 + none,
    waiting: Math.max(1, 3 + attn - Math.floor(resolved / 6)),
    lang,
  };
}

/** A number that counts to its new value. */
function Num({ v }: { v: number }) {
  const [shown, setShown] = useState(v);
  const from = useRef(v);
  useEffect(() => {
    const a = from.current;
    if (a === v) return;
    let raf = 0;
    const t0 = performance.now();
    const tick = (now: number) => {
      const x = Math.min(1, (now - t0) / 600);
      const val = Math.round(a + (v - a) * (1 - Math.pow(1 - x, 3)));
      from.current = val;
      setShown(val);
      if (x < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [v]);
  return <>{shown}</>;
}

function Spark({ seed, tone }: { seed: number; tone: string }) {
  const pts = useMemo(
    () =>
      Array.from({ length: 18 }, (_, i) => {
        const y = 0.5 + 0.3 * Math.sin(i * 0.7 + seed) + 0.18 * (hash(i + seed) - 0.5) - i * 0.012;
        return `${(i / 17) * 100},${(1 - Math.min(0.95, Math.max(0.05, y))) * 24}`;
      }).join(' '),
    [seed],
  );
  return (
    <svg className={`sg-spark sg-spark--${tone}`} viewBox="0 0 100 24" preserveAspectRatio="none" aria-hidden="true">
      <polyline points={pts} vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

const STATUS: Record<Outcome | 'live', [MarkStatus, string]> = {
  live: ['live', 'Live'],
  ok: ['ok', 'Handled'],
  attn: ['attn', 'Difference'],
  none: ['none', 'No answer'],
};

const LANG_CODE: Record<string, string> = {
  English: 'EN',
  Arabic: 'AR',
  French: 'FR',
  Spanish: 'ES',
  German: 'DE',
  Italian: 'IT',
  Turkish: 'TR',
  Greek: 'EL',
  Portuguese: 'PT',
  Hindi: 'HI',
  Mandarin: 'ZH',
  Japanese: 'JA',
};

export function LiveDashboard({ className = '' }: LiveDashboardProps) {
  const root = useRef<HTMLDivElement>(null);
  const { t, reduced } = useLiveClock(root, 250);
  // The day opens with a full feed behind it; the counters start from their base.
  const e = (reduced ? 0 : Math.floor(t / EVERY)) + FEED;
  const s = useMemo(() => stateAt(e - FEED + 4), [e]);
  const clock = 10 * 60 + 41 + Math.floor(((e - FEED + 4) * EVERY * 6) / 60);
  const hhmm = (m: number) => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`;

  const days = useMemo(
    () => [...PAST.map((d, i) => ({ d, label: `${DAYS[i % 7]} ${i + 1} May` })), { d: [s.ok, s.attn, s.none] as [number, number, number], label: 'Today, 14 May' }],
    [s],
  );

  // ---- Chart --------------------------------------------------------------------------------------------------
  const [hover, setHover] = useState(-1);
  const hoverRef = useRef(-1);
  hoverRef.current = hover;
  const layout = useRef({ x0: 0, bw: 0, pitch: 0, top: 0, base: 0 });
  const daysRef = useRef(days);
  daysRef.current = days;

  const { ref: chartRef, invalidate } = useCanvas(
    ({ ctx, width: w, height: h, px, palette: p }) => {
      const list = daysRef.current;
      const left = 34;
      const right = 6;
      const top = 8;
      const base = h - 22;
      const max = 160;
      const Y = (v: number) => base - (v / max) * (base - top);
      ctx.font = `400 12px ${sansFont()}`;
      ctx.textBaseline = 'middle';
      ctx.textAlign = 'right';
      for (const v of [0, 50, 100, 150]) {
        const y = crisp(Y(v), px);
        ctx.fillStyle = withAlpha(p.inkText, v ? 0.06 : 0.14);
        ctx.fillRect(left, y - px / 2, w - left - right, px);
        ctx.fillStyle = p.inkFaint;
        ctx.fillText(String(v), left - 8, y);
      }
      const n = list.length;
      const pitch = (w - left - right) / n;
      const bw = Math.max(4, Math.min(26, pitch * 0.56));
      layout.current = { x0: left, bw, pitch, top, base };
      const hv = hoverRef.current;
      ctx.textAlign = 'center';
      // The blue of a day at rest: 3:1 on the panel in both themes (a light panel needs more of it).
      const rest = p.theme === 'light' ? 0.78 : 0.62;
      list.forEach(({ d }, i) => {
        const x = Math.round((left + pitch * i + (pitch - bw) / 2) / px) * px;
        const dim = hv >= 0 && hv !== i ? 0.42 : 1;
        let acc = 0;
        const parts: [number, string][] = [
          [d[0], p.okBright],
          [d[1], p.attnMark], // amber on its own, no glyph on it
          [d[2], p.neutral],
        ];
        parts.forEach(([v, c], j) => {
          const y1 = Y(acc);
          const y0 = Y(acc + v);
          acc += v;
          ctx.fillStyle = withAlpha(c, (j === 0 ? (hv === i ? 0.95 : rest) : 0.92) * dim);
          ctx.beginPath();
          const r = j === 2 ? Math.min(3, bw / 3) : 0;
          const gap = j ? 1 : 0;
          if (ctx.roundRect) ctx.roundRect(x, y0, bw, Math.max(0, y1 - y0 - gap), [r, r, 0, 0]);
          else ctx.rect(x, y0, bw, Math.max(0, y1 - y0 - gap));
          ctx.fill();
        });
        // Top highlight on each bar.
        ctx.fillStyle = withAlpha(p.inkText, 0.18 * dim);
        ctx.fillRect(x, Y(acc), bw, px);
        if (i === n - 1) {
          // Today: still filling; an accent cap.
          ctx.fillStyle = p.accent;
          ctx.fillRect(x - 2, Y(acc) - 5, bw + 4, 2);
        }
        if (i === n - 1 || pitch > 30 || i % 2 === 1) {
          ctx.fillStyle = i === n - 1 ? p.accent : p.inkFaint;
          ctx.fillText(i === n - 1 ? (pitch > 30 ? 'Today' : 'Now') : String(i + 1), x + bw / 2, base + 12);
        }
      });
      if (hv >= 0) {
        const cx = crisp(left + pitch * hv + pitch / 2, px);
        ctx.strokeStyle = withAlpha(p.inkText, 0.35);
        ctx.lineWidth = px;
        ctx.setLineDash([3, 3]);
        ctx.beginPath();
        ctx.moveTo(cx, top);
        ctx.lineTo(cx, base);
        ctx.stroke();
        ctx.setLineDash([]);
      }
    },
    { animate: false },
  );

  useEffect(() => invalidate(), [days, hover, invalidate]);

  const onChartMove = (ev: PointerEvent<HTMLDivElement>) => {
    const r = ev.currentTarget.getBoundingClientRect();
    const L = layout.current;
    const i = Math.floor((ev.clientX - r.left - L.x0) / L.pitch);
    setHover(i >= 0 && i < days.length ? i : -1);
  };

  const hd = hover >= 0 ? days[hover] : null;
  const tipLeft = hover >= 0 ? layout.current.x0 + layout.current.pitch * (hover + 0.5) : 0;

  // ---- Feed ---------------------------------------------------------------------------------------------------
  const rows = Array.from({ length: FEED }, (_, j) => e - j);
  const langMax = Math.max(...s.lang);

  return (
    <div ref={root} className={`sg-dash w-full ${className}`}>
      <div className="stage sg-db">
        <aside className="sg-db__side" aria-hidden="true">
          <p className="sg-db__brand">
            <span className="sg-db__logo" />
            Eon
          </p>
          <nav className="sg-db__nav">
            <span className="is-on">Overview</span>
            <span>Live calls</span>
            <span>Lists</span>
            <span>
              Review <b>{s.waiting}</b>
            </span>
            <span>Settings</span>
          </nav>
          <p className="sg-db__ws">
            Kestro
            <span>4 call lists</span>
          </p>
        </aside>

        <div className="sg-db__main">
          <header className="sg-db__top">
            <div>
              <p className="sg-db__title">Overview</p>
              <p className="sg-db__date">Thursday 14 May</p>
            </div>
            <div className="sg-db__topr">
              <LiveTag dot={false}>Example</LiveTag>
              <span className="sg-db__clock">
                <span className="live-dot is-live" aria-hidden="true" />
                <span className="sg-wide">Live · </span>
                {hhmm(clock)}
              </span>
            </div>
          </header>

          <div className="sg-db__kpis" aria-hidden="true">
            {(
              [
                ['Calls today', s.calls, 'accent', `${s.calls - 128 + 9} this hour`],
                ['Handled', s.ok, 'ok', `${Math.round((s.ok / s.calls) * 100)}% of calls`],
                ['Differences', s.attn, 'attn', 'Written back'],
                ['Waiting for review', s.waiting, 'muted', 'Oldest 12 min'],
              ] as const
            ).map(([label, v, tone, sub], i) => (
              <div key={label} className="sg-kpi">
                <p className="sg-kpi__label">
                  <span className={`sg-kpi__dot sg-kpi__dot--${tone}`} />
                  {label}
                </p>
                <p className="sg-kpi__value">
                  <Num v={v} />
                </p>
                <p className="sg-kpi__sub">{sub}</p>
                <Spark seed={i * 1.7 + 0.4} tone={tone} />
              </div>
            ))}
          </div>

          <div className="sg-db__grid">
            <section className="sg-panel sg-db__chart" aria-hidden="true">
              <div className="sg-panel__head">
                <p>Calls, last 14 days</p>
                <p className="sg-legend">
                  <span className="sg-legend__i sg-legend__i--ok">Handled</span>
                  <span className="sg-legend__i sg-legend__i--attn">Differences</span>
                  <span className="sg-legend__i sg-legend__i--none">No answer</span>
                </p>
              </div>
              <div className="sg-chart" onPointerMove={onChartMove} onPointerLeave={() => setHover(-1)}>
                <canvas ref={chartRef} className="canvas-fill" />
                {hd && (
                  <div
                    className="panel-popover sg-tip"
                    style={{ left: tipLeft, transform: `translateX(${tipLeft > 220 ? 'calc(-100% - 12px)' : '12px'})` }}
                  >
                    <p className="sg-tip__title">{hd.label}</p>
                    {(
                      [
                        ['ok', 'Handled', hd.d[0]],
                        ['attn', 'Differences', hd.d[1]],
                        ['none', 'No answer', hd.d[2]],
                      ] as const
                    ).map(([k, l, v]) => (
                      <p key={k} className={`sg-tip__row sg-legend__i--${k}`}>
                        <span>{l}</span>
                        <b>{v}</b>
                      </p>
                    ))}
                    <p className="sg-tip__total">
                      <span>Calls</span>
                      <b>{hd.d[0] + hd.d[1] + hd.d[2]}</b>
                    </p>
                  </div>
                )}
              </div>
            </section>

            <section className="sg-panel sg-db__feed" aria-hidden="true">
              <div className="sg-panel__head">
                <p>Live calls</p>
                <p className="sg-db__now">
                  <span className="sg-mark sg-mark--live" />
                  {rows.filter((k) => e - k < 2).length} on the line
                </p>
              </div>
              <ol className="sg-feed">
                {rows.map((k) => {
                  const live = e - k < 2;
                  const st = STATUS[live ? 'live' : outcome(k)];
                  const h = placeOf(k);
                  return (
                    <li key={k} className={`sg-feed__row ${live ? 'is-live' : ''}`}>
                      <div className="sg-feed__in">
                        <Mark status={st[0]} />
                        <span className="sg-feed__main">
                          <span className="sg-feed__hotel">{h.place}</span>
                          <span className="sg-feed__city">{h.city}</span>
                        </span>
                        <span className="sg-feed__lang">{LANG_CODE[h.language]}</span>
                        <span className={`sg-feed__st sg-feed__st--${st[0]}`}>
                          {live ? mmss(((t % EVERY) + (e - k) * EVERY) * 1.6 + 8) : st[1]}
                        </span>
                      </div>
                    </li>
                  );
                })}
              </ol>
            </section>

            <section className="sg-panel sg-db__langs" aria-hidden="true">
              <div className="sg-panel__head">
                <p>Languages today</p>
                <p className="sg-db__now">36 languages</p>
              </div>
              <ul className="sg-langs">
                {LANGS.map((l, i) => (
                  <li key={l}>
                    <span className="sg-langs__name">{l}</span>
                    <span className="sg-langs__bar">
                      <span style={{ transform: `scaleX(${s.lang[i] / langMax})` }} />
                    </span>
                    <span className="sg-langs__n">{s.lang[i]}</span>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </div>
      </div>
      <p className="sr-only">
        Example operations dashboard with fictional data: {s.calls} calls today, {s.ok} handled, {s.attn} with a
        difference, {s.waiting} waiting for review. A chart shows calls over the last 14 days and a feed lists calls to
        clinics, hotels, stores, logistics firms and insurers as they happen, each in the local language.
      </p>
    </div>
  );
}
