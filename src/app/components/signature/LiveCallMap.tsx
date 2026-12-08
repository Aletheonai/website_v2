/*
 * LiveCallMap — calls going out in real time on a calm dotted map (canvas).
 * FIXED API:
 *   <LiveCallMap className="…" density="hero" />   hero: Europe, the Mediterranean and the Gulf, 16:10, busier
 *   <LiveCallMap density="section" />             section: wider (to the Maldives and Bangkok), 2:1, calmer
 * Sizing: fills its parent's width at its aspect; pass className to override (e.g. "aspect-auto h-full"): the map
 * covers any box, centred on its region. Transparent: sits on ink.
 *
 * From one origin, a call draws an arc to a business, rings (soft pulses), goes live (an accent ring), then settles as
 * a blue tick (confirmed) or an amber mark (a difference) and fades. Flat: solid lines, crisp rings, no glows. A small counter ticks as calls finish. Hover a
 * city (fine pointers) for its business, language and status. The schedule is a pure function of time (seeded), so
 * reduced motion shows one composed frame with calls at every stage. Paused off-screen (useCanvas).
 * Generic businesses (cities.ts: hotels, clinics, hospitals, depots); "Live demo" label; text alternative below.
 */
import { useMemo, useRef, useState, type PointerEvent } from 'react';
import { FINE_POINTER, crisp, matches, useCanvas, withAlpha, type Palette } from '@/app/components/engine';
import { LAND } from '@/app/components/visuals/dotmapData';
import { EMEA, WIDE } from './cities';
import { LiveTag, clamp, easeOut, hash, mmss, sansFont, step, token } from './shared';

export type LiveCallMapProps = {
  className?: string;
  density?: 'hero' | 'section';
};

const ORIGIN: [number, number] = [35.5, 33.89];

const CFG = {
  hero: { lon: 22, lat: 38, span: 74, latSpan: 36, cities: EMEA, every: 1.45, aspect: 'aspect-[16/10]' },
  section: { lon: 42, lat: 27, span: 138, latSpan: 62, cities: WIDE, every: 2.1, aspect: 'aspect-[2/1]' },
} as const;

const PREWARM = 48;
const DRAW = 1.1;

type Call = { start: number; city: number; ring: number; live: number; attn: boolean; res: number };

function callAt(i: number, every: number, n: number): Call {
  const start = i * every + hash(i) * every * 0.6;
  const ring = 1.2 + hash(i + 0.31) * 1.3;
  const live = 2.6 + hash(i + 0.73) * 3.4;
  // Cities step by a number coprime with n, so a city is never called twice at once.
  return { start, city: (i * 8 + 3) % n, ring, live, attn: hash(i + 0.97) < 0.11, res: start + DRAW + ring + live };
}

const LIFE = DRAW + 2.5 + 6 + 4.4;

// ---- Land dots ------------------------------------------------------------------------------------------------
const POLYS = Object.values(LAND).map((p) => {
  let w = 180, e = -180, s = 90, n = -90;
  for (let i = 0; i < p.length; i += 2) {
    w = Math.min(w, p[i]); e = Math.max(e, p[i]); s = Math.min(s, p[i + 1]); n = Math.max(n, p[i + 1]);
  }
  return { p, w, e, s, n };
});

function isLand(lon: number, lat: number) {
  let inside = false;
  for (const { p, w, e, s, n } of POLYS) {
    if (lon < w || lon > e || lat < s || lat > n) continue;
    for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
      const xi = p[i], yi = p[i + 1], xj = p[j], yj = p[j + 1];
      if (yi > lat !== yj > lat && lon < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) inside = !inside;
    }
  }
  return inside;
}

type Geo = {
  key: string;
  layer: HTMLCanvasElement;
  pts: [number, number][];
  o: [number, number];
};

/** The cached land layer is drawn with the palette: rebuild it on a new size or a new theme. */
const geoKey = (w: number, h: number, dpr: number, p: Palette) => `${w}x${h}@${dpr}/${p.theme}`;

function buildGeo(w: number, h: number, dpr: number, density: 'hero' | 'section', p: Palette): Geo {
  const c = CFG[density];
  const cos = Math.cos((c.lat * Math.PI) / 180);
  const k = Math.max(w / (c.span * cos), h / c.latSpan);
  const X = (lon: number) => w / 2 + (lon - c.lon) * k * cos;
  const Y = (lat: number) => h / 2 - (lat - c.lat) * k;

  const layer = document.createElement('canvas');
  layer.width = Math.round(w * dpr);
  layer.height = Math.round(h * dpr);
  const g = layer.getContext('2d')!;
  g.scale(dpr, dpr);
  const px = 1 / dpr;

  // Graticule every 10°.
  g.fillStyle = withAlpha(p.inkText, 0.045);
  for (let lon = -180; lon <= 180; lon += 10) {
    const x = X(lon);
    if (x > 0 && x < w) g.fillRect(crisp(x, px) - px / 2, 0, px, h);
  }
  for (let lat = -60; lat <= 80; lat += 10) {
    const y = Y(lat);
    if (y > 0 && y < h) g.fillRect(0, crisp(y, px) - px / 2, w, px);
  }

  // Land, sampled on a screen grid.
  const s = clamp(w / 150, 4.6, 8.5);
  const r = s < 6 ? 0.8 : 1;
  // Dots thin out towards the edges (each dot a flat alpha, in four steps), so the map has no hard frame. Land is the
  // confirmed blue on ink; in the light theme a warm grey (a blue wash on the light page reads violet, and the light
  // page has one accent).
  const sea = p.theme === 'light' ? p.royal400 : token('--color-sea', p.ok);
  const buckets: [number, number][][] = [[], [], [], []];
  for (let y = s / 2; y < h; y += s) {
    const lat = c.lat - (y - h / 2) / k;
    for (let x = s / 2; x < w; x += s) {
      const lon = c.lon + (x - w / 2) / (k * cos);
      if (!isLand(lon, lat)) continue;
      const e = Math.min(x / w, 1 - x / w, y / h, 1 - y / h);
      buckets[e > 0.14 ? 3 : e > 0.09 ? 2 : e > 0.045 ? 1 : 0].push([x, y]);
    }
  }
  buckets.forEach((list, b) => {
    g.fillStyle = withAlpha(sea, [0.2, 0.38, 0.55, 0.72][b]);
    g.beginPath();
    for (const [x, y] of list) {
      g.moveTo(x + r, y);
      g.arc(x, y, r, 0, Math.PI * 2);
    }
    g.fill();
  });
  const ox = X(ORIGIN[0]);
  const oy = Y(ORIGIN[1]);


  return {
    key: geoKey(w, h, dpr, p),
    layer,
    pts: c.cities.map((ct) => [X(ct[0]), Y(ct[1])]),
    o: [ox, oy],
  };
}

function bez(o: [number, number], d: [number, number], t: number): [number, number] {
  const mx = (o[0] + d[0]) / 2;
  const my = (o[1] + d[1]) / 2;
  const len = Math.hypot(d[0] - o[0], d[1] - o[1]);
  const cx = mx;
  const cy = my - len * 0.28;
  const u = 1 - t;
  return [u * u * o[0] + 2 * u * t * cx + t * t * d[0], u * u * o[1] + 2 * u * t * cy + t * t * d[1]];
}

type Stage = { kind: 'ring' | 'live' | 'ok' | 'attn' | 'queued'; secs: number };

function cityStage(T: number, ci: number, every: number, n: number): Stage {
  const last = Math.floor(T / every);
  for (let i = last; i >= Math.max(0, last - Math.ceil(LIFE / every) - 1); i--) {
    const c = callAt(i, every, n);
    if (c.city !== ci || c.start > T) continue;
    const age = T - c.start;
    if (T < c.res) return age < DRAW + c.ring ? { kind: 'ring', secs: 0 } : { kind: 'live', secs: age - DRAW - c.ring };
    return { kind: c.attn ? 'attn' : 'ok', secs: 0 };
  }
  return { kind: 'queued', secs: 0 };
}

const STAGE_WORDS: Record<Stage['kind'], string> = {
  ring: 'Calling',
  live: 'Live',
  ok: 'Confirmed',
  attn: 'Difference recorded',
  queued: 'Confirmed earlier today',
};

/** Calls finished by time T (deterministic). */
const doneCache: Record<string, { calls: number[]; attn: number[] }> = {};
function finished(T: number, every: number, n: number) {
  const key = `${every}:${n}`;
  const c = (doneCache[key] ??= { calls: [], attn: [] });
  const upto = Math.floor(T / every) + 1;
  // Cumulative attn counts per call index, grown lazily.
  while (c.attn.length < upto) {
    const i = c.attn.length;
    c.attn.push((c.attn[i - 1] ?? 0) + (callAt(i, every, n).attn ? 1 : 0));
  }
  let calls = 0;
  let attn = 0;
  const safe = Math.floor((T - LIFE) / every);
  if (safe >= 0) {
    calls = safe + 1;
    attn = c.attn[safe];
  }
  for (let i = Math.max(0, safe + 1); i < upto; i++) {
    const call = callAt(i, every, n);
    if (call.res <= T) {
      calls++;
      if (call.attn) attn++;
    }
  }
  return { calls, attn };
}

export function LiveCallMap({ className = '', density = 'hero' }: LiveCallMapProps) {
  const cfg = CFG[density];
  const n = cfg.cities.length;
  const wrap = useRef<HTMLDivElement>(null);
  const geo = useRef<Geo | null>(null);
  const hoverRef = useRef(-1);
  const callsEl = useRef<HTMLSpanElement>(null);
  const okEl = useRef<HTMLSpanElement>(null);
  const statusEl = useRef<HTMLSpanElement>(null);
  const [hover, setHover] = useState<{ i: number; x: number; y: number } | null>(null);
  const base = useMemo(() => finished(PREWARM, cfg.every, n), [cfg.every, n]);

  const { ref } = useCanvas(
    ({ ctx, width: w, height: h, dpr, px, time, palette: p, reduced }) => {
      const key = geoKey(w, h, dpr, p);
      if (!geo.current || geo.current.key !== key) geo.current = buildGeo(w, h, dpr, density, p);
      const G = geo.current;
      const T = time + PREWARM;
      ctx.drawImage(G.layer, 0, 0, w, h);

      const small = w < 560;
      const sc = small ? 0.8 : 1;

      // Destinations at rest.
      ctx.fillStyle = withAlpha(p.inkMuted, 0.55);
      ctx.beginPath();
      for (const [x, y] of G.pts) {
        ctx.moveTo(x + 1.6 * sc, y);
        ctx.arc(x, y, 1.6 * sc, 0, Math.PI * 2);
      }
      ctx.fill();

      const last = Math.floor(T / cfg.every);
      const first = Math.max(0, last - Math.ceil(LIFE / cfg.every) - 1);
      const labels: [number, number, string][] = [];
      for (let i = first; i <= last; i++) {
        const c = callAt(i, cfg.every, n);
        const age = T - c.start;
        if (age < 0 || T > c.res + 4.4) continue;
        const d = G.pts[c.city];
        const o = G.o;
        const drawn = easeOut(age / DRAW);
        const arcA = 1 - step(c.res, c.res + 1.4, T);

        // The arc, drawn from the origin: a solid line.
        if (arcA > 0) {
          ctx.strokeStyle = withAlpha(p.accent, 0.75 * arcA);
          ctx.lineWidth = 1.15;
          ctx.beginPath();
          const N = 32;
          for (let k = 0; k <= N; k++) {
            const pt = bez(o, d, (k / N) * drawn);
            if (k) ctx.lineTo(pt[0], pt[1]);
            else ctx.moveTo(pt[0], pt[1]);
          }
          ctx.stroke();
          if (drawn < 1) {
            const hd = bez(o, d, drawn);
            ctx.fillStyle = p.accent;
            ctx.beginPath();
            ctx.arc(hd[0], hd[1], 2, 0, Math.PI * 2);
            ctx.fill();
          }
        }

        if (age < DRAW) continue;
        if (T < DRAW + c.ring + c.start) {
          // Ringing: two soft pulses.
          for (const ph of [0, 0.5]) {
            const f = ((age - DRAW) / 1.1 + ph) % 1;
            ctx.strokeStyle = withAlpha(p.inkMuted, 0.55 * (1 - f));
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.arc(d[0], d[1], (3 + 10 * f) * sc, 0, Math.PI * 2);
            ctx.stroke();
          }
        } else if (T < c.res) {
          // Live: a crisp accent ring that breathes around a solid dot.
          const lt = T - c.start - DRAW - c.ring;
          const k = easeOut(lt / 0.4);
          ctx.strokeStyle = withAlpha(p.accent, 0.95 * k);
          ctx.lineWidth = 1.25;
          ctx.beginPath();
          ctx.arc(d[0], d[1], (5.5 + 0.9 * Math.sin(lt * 3.2)) * sc * (0.6 + 0.4 * k), 0, Math.PI * 2);
          ctx.stroke();
          ctx.fillStyle = p.accent;
          ctx.beginPath();
          ctx.arc(d[0], d[1], 2.4 * sc, 0, Math.PI * 2);
          ctx.fill();
          if (!small) labels.push([d[0], d[1], `${cfg.cities[c.city][2]} · ${mmss(lt)}`]);
        } else {
          // Settled: a blue tick or an amber mark, then it fades.
          const a = 1 - step(c.res + 2.6, c.res + 4.4, T);
          const g = T - c.res;
          const sIn = g < 0.35 ? 1 + 0.25 * Math.sin((g / 0.35) * Math.PI) * (g / 0.35) : 1;
          const r = 5.5 * sc * Math.min(1, easeOut(g / 0.3)) * sIn;
          ctx.globalAlpha = a;
          // Glyphs take their fill's partner: on-attn on the amber, ivory on the blue (dark in both themes).
          ctx.fillStyle = c.attn ? p.attn : p.ok;
          ctx.beginPath();
          ctx.arc(d[0], d[1], r, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = c.attn ? p.onAttn : p.ivory;
          ctx.lineWidth = 1.4 * sc;
          ctx.lineCap = 'round';
          ctx.beginPath();
          if (c.attn) {
            ctx.moveTo(d[0], d[1] - r * 0.45);
            ctx.lineTo(d[0], d[1] + r * 0.12);
            ctx.moveTo(d[0], d[1] + r * 0.42);
            ctx.lineTo(d[0], d[1] + r * 0.45);
          } else {
            ctx.moveTo(d[0] - r * 0.42, d[1] + r * 0.02);
            ctx.lineTo(d[0] - r * 0.12, d[1] + r * 0.32);
            ctx.lineTo(d[0] + r * 0.45, d[1] - r * 0.3);
          }
          ctx.stroke();
          ctx.globalAlpha = 1;
        }
      }

      // Live labels.
      if (labels.length) {
        ctx.font = `500 11px ${sansFont()}`;
        ctx.textBaseline = 'middle';
        for (const [x, y, s] of labels) {
          ctx.fillStyle = withAlpha(p.ink950, 0.7);
          const tw = ctx.measureText(s).width;
          const lx = x + 11 + tw + 12 > w - 6 ? x - 11 - tw - 12 : x + 11;
          ctx.beginPath();
          if (ctx.roundRect) ctx.roundRect(lx, y - 9, tw + 12, 18, 9);
          else ctx.rect(lx, y - 9, tw + 12, 18);
          ctx.fill();
          ctx.fillStyle = p.inkMuted;
          ctx.fillText(s, lx + 6, y + 0.5);
        }
      }

      // The origin.
      const [ox, oy] = G.o;
      const br = reduced ? 0.5 : 0.5 + 0.5 * Math.sin(time * 1.6);
      ctx.strokeStyle = withAlpha(p.accent, 0.3 + 0.25 * br);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(ox, oy, 8 + 2 * br, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = p.accent;
      ctx.beginPath();
      ctx.arc(ox, oy, 3.4, 0, Math.PI * 2);
      ctx.fill();

      // Hover.
      const hv = hoverRef.current;
      if (hv >= 0) {
        const [hx, hy] = G.pts[hv];
        ctx.strokeStyle = withAlpha(p.inkText, 0.7);
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(hx, hy, 10, 0, Math.PI * 2);
        ctx.stroke();
        const st = cityStage(T, hv, cfg.every, n);
        if (statusEl.current) {
          const word = STAGE_WORDS[st.kind] + (st.kind === 'live' ? ` · ${mmss(st.secs)}` : '');
          if (statusEl.current.textContent !== word) statusEl.current.textContent = word;
          statusEl.current.dataset.s = st.kind;
        }
      }

      // The counter.
      const f = finished(T, cfg.every, n);
      const calls = 128 + f.calls - base.calls;
      const ok = calls - 11 - (f.attn - base.attn);
      if (callsEl.current && callsEl.current.textContent !== String(calls)) callsEl.current.textContent = String(calls);
      if (okEl.current && okEl.current.textContent !== String(ok)) okEl.current.textContent = String(ok);
    },
    { staticTime: 6.2 },
  );

  const onMove = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse' || !geo.current || !matches(FINE_POINTER)) return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    let best = -1;
    let bd = 18 * 18;
    geo.current.pts.forEach(([px, py], i) => {
      const dd = (px - x) ** 2 + (py - y) ** 2;
      if (dd < bd) {
        bd = dd;
        best = i;
      }
    });
    if (best !== hoverRef.current) {
      hoverRef.current = best;
      setHover(best < 0 ? null : { i: best, x: geo.current.pts[best][0], y: geo.current.pts[best][1] });
    }
  };
  const onLeave = () => {
    hoverRef.current = -1;
    setHover(null);
  };

  const hc = hover ? cfg.cities[hover.i] : null;
  const w = wrap.current?.clientWidth ?? 0;

  return (
    <div ref={wrap} className={`sg-map relative w-full ${cfg.aspect} ${className}`} onPointerMove={onMove} onPointerLeave={onLeave}>
      <canvas ref={ref} className="canvas-fill" aria-hidden="true" />
      {hc && hover && (
        <div
          className="panel-popover sg-pop"
          aria-hidden="true"
          style={{
            left: Math.min(Math.max(hover.x, 110), w - 110),
            top: hover.y,
            transform: `translate(-50%, ${hover.y < 120 ? '18px' : 'calc(-100% - 18px)'})`,
          }}
        >
          <p className="sg-pop__title">{hc[3]}</p>
          <p className="sg-pop__sub">
            {hc[2]} · {hc[4]}
          </p>
          <p className="sg-pop__status">
            <span className="sg-pop__dot" aria-hidden="true" />
            <span ref={statusEl} data-s="queued">
              …
            </span>
          </p>
        </div>
      )}
      <div className="sg-map__meta">
        <LiveTag />
        <span className="sg-map__count">
          Calls today <span ref={callsEl}>128</span>
          <span className="sg-map__sep" aria-hidden="true">·</span>
          Confirmed <span ref={okEl}>117</span>
        </span>
      </div>
      <p className="sr-only">
        Live demo with placeholder names: Eon calling hotels, clinics, hospitals and stores across Europe, the Middle
        East and Africa
        {density === 'section' ? ' and Asia' : ''} in French, Italian, Turkish, Arabic and English. Most calls end
        confirmed; a few record a difference for a person to review.
      </p>
    </div>
  );
}
