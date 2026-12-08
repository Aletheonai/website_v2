/*
 * DotMap: a calm dotted map of the world (or a region of it), with an origin, a few cities in gold and gentle arcs from
 * the origin to each city. When the map reaches the reader the arcs draw one after another (900ms each, 160ms apart)
 * and each city appears as its arc arrives. Once; reduced motion → drawn. Decorative by default (give `label` to
 * describe it to screen readers).
 *
 *   <DotMap />                                                         Beirut → Paris, Rome, Istanbul, Dubai, London
 *   <DotMap region="emea" tone="dark" labels />                        Europe and the Middle East, cities named
 *   <DotMap origin="dubai" to={['london', 'nice', 'antalya']} />
 *   <DotMap origin={[35.5, 33.9]} to={[[2.35, 48.86, 'Paris']]} region={[-12, 60, 62, 12]} />
 *
 * Names (labels) are hidden on a world map narrower than 40rem: use region="emea" on a phone to name cities.
 * region: 'world' (default, 180°W–180°E, 75°N–56°S), 'emea' (15°W–60°E, 60°N–10°N), or [west, north, east, south].
 * The dots are sampled from coarse coastlines (dotmapData.ts): an illustration, not a chart.
 */
import { useMemo, type CSSProperties } from 'react';
import { useInView } from '../motion/useInView';
import { LAND } from './dotmapData';
import './visuals.css';

/** [lon, lat, name, side of the dot its label sits on]. */
export const CITIES = {
  beirut: [35.5, 33.89, 'Beirut', 'right'],
  dubai: [55.27, 25.2, 'Dubai', 'below'],
  riyadh: [46.72, 24.71, 'Riyadh', 'below'],
  cairo: [31.24, 30.04, 'Cairo', 'below'],
  istanbul: [28.98, 41.01, 'Istanbul', 'above'],
  antalya: [30.71, 36.9, 'Antalya', 'left'],
  athens: [23.73, 37.98, 'Athens', 'below'],
  rome: [12.5, 41.9, 'Rome', 'below'],
  milan: [9.19, 45.46, 'Milan', 'above'],
  nice: [7.26, 43.7, 'Nice', 'left'],
  paris: [2.35, 48.86, 'Paris', 'below'],
  london: [-0.13, 51.51, 'London', 'above'],
  madrid: [-3.7, 40.42, 'Madrid', 'below'],
  barcelona: [2.17, 41.39, 'Barcelona', 'below'],
  geneva: [6.14, 46.2, 'Geneva', 'left'],
  vienna: [16.37, 48.21, 'Vienna', 'above'],
  marrakech: [-7.99, 31.63, 'Marrakech', 'below'],
  tbilisi: [44.79, 41.72, 'Tbilisi', 'above'],
  male: [73.51, 4.18, 'Malé', 'below'],
  bangkok: [100.5, 13.76, 'Bangkok', 'below'],
  newyork: [-74, 40.71, 'New York', 'below'],
} as const satisfies Record<string, readonly [number, number, string, LabelSide]>;

export type LabelSide = 'above' | 'below' | 'left' | 'right';
export type CityName = keyof typeof CITIES;
export type Place = CityName | readonly [lon: number, lat: number, name?: string, side?: LabelSide];

const REGIONS = {
  world: [-180, 75, 180, -56],
  emea: [-15, 60, 60, 10],
} as const;

type Bounds = readonly [west: number, north: number, east: number, south: number];

type Props = {
  origin?: Place;
  to?: Place[];
  region?: keyof typeof REGIONS | Bounds;
  tone?: 'light' | 'dark';
  /** Name the cities (and the origin) next to their dots. */
  labels?: boolean;
  /** Degrees between two dots. Default: 2.5 for the world, 1.25 for a region. */
  step?: number;
  /** Describe the map to screen readers (else it is decorative). */
  label?: string;
  className?: string;
};

// ---- Dots -------------------------------------------------------------------------------------------------------

const POLYS = Object.values(LAND);

function isLand(lon: number, lat: number) {
  let inside = false;
  for (const p of POLYS) {
    for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
      const xi = p[i], yi = p[i + 1], xj = p[j], yj = p[j + 1];
      if (yi > lat !== yj > lat && lon < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) inside = !inside;
    }
  }
  return inside;
}

/** Projected units per degree (equirectangular). */
const U = 10;
const cache = new Map<string, { d: string; w: number; h: number }>();

/** The land dots inside the bounds, on a grid aligned to 180°W / 75°N so it never shifts. One path: "M x y h0" each. */
function landDots([west, north, east, south]: Bounds, step: number) {
  const key = `${west},${north},${east},${south},${step}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const parts: string[] = [];
  const c0 = Math.ceil((west + 180) / step - 0.5);
  const r0 = Math.ceil((75 - north) / step - 0.5);
  for (let r = r0; ; r++) {
    const lat = 75 - (r + 0.5) * step;
    if (lat < south) break;
    for (let c = c0; ; c++) {
      const lon = -180 + (c + 0.5) * step;
      if (lon > east) break;
      if (isLand(lon, lat)) parts.push(`M${((lon - west) * U).toFixed(1)} ${((north - lat) * U).toFixed(1)}h0`);
    }
  }
  const out = { d: parts.join(''), w: (east - west) * U, h: (north - south) * U };
  cache.set(key, out);
  return out;
}

const toPlace = (p: Place) => {
  const [lon, lat, name, side] = typeof p === 'string' ? CITIES[p] : p;
  return { lon, lat, name: name ?? '', side: (side ?? 'below') as LabelSide };
};

// ---- The map ----------------------------------------------------------------------------------------------------

const ARC_STEP = 160;
const ARC_MS = 900;

export function DotMap({
  origin = 'beirut',
  to = ['paris', 'rome', 'istanbul', 'dubai', 'london'],
  region = 'world',
  tone = 'light',
  labels = false,
  step,
  label,
  className = '',
}: Props) {
  const bounds: Bounds = typeof region === 'string' ? REGIONS[region] : region;
  const gridStep = step ?? (region === 'world' ? 2.5 : 1.25);
  const { d, w, h } = useMemo(() => landDots(bounds, gridStep), [bounds[0], bounds[1], bounds[2], bounds[3], gridStep]); // eslint-disable-line react-hooks/exhaustive-deps
  const [ref, inView] = useInView<HTMLDivElement>({ threshold: 0.3 });

  const [west, north] = bounds;
  const project = (p: { lon: number; lat: number }) => ({ x: (p.lon - west) * U, y: (north - p.lat) * U });
  const from = toPlace(origin);
  const o = project(from);
  const dot = gridStep * U * 0.42; // land dot diameter, in map units

  const cities = to.map((place, i) => {
    const city = toPlace(place);
    const p = project(city);
    // A gentle arc: a quadratic curve whose control point is lifted off the middle by a fifth of the distance.
    const dx = p.x - o.x;
    const dy = p.y - o.y;
    const len = Math.hypot(dx, dy) || 1;
    let nx = dy / len;
    let ny = -dx / len;
    if (ny > 0) {
      nx = -nx;
      ny = -ny;
    }
    const lift = len * 0.2;
    const cx = (o.x + p.x) / 2 + nx * lift;
    const cy = (o.y + p.y) / 2 + ny * lift;
    return { ...city, ...p, arc: `M${o.x.toFixed(1)} ${o.y.toFixed(1)}Q${cx.toFixed(1)} ${cy.toFixed(1)} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`, delay: i * ARC_STEP };
  });

  const pct = (x: number, y: number): CSSProperties => ({ left: `${(x / w) * 100}%`, top: `${(y / h) * 100}%` });

  return (
    <div
      ref={ref}
      className={`vx-map ${region === 'world' ? 'vx-map--world' : ''} draw-scope ${inView ? 'is-in' : ''} ${className}`}
      data-tone={tone === 'dark' ? 'dark' : undefined}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <svg viewBox={`0 0 ${w.toFixed(0)} ${h.toFixed(0)}`} aria-hidden="true" focusable="false">
        <path className="vx-map__land" d={d} strokeWidth={dot} strokeLinecap="round" />
        {cities.map((c) => (
          <path
            key={`arc-${c.name}-${c.x}`}
            className="vx-map__arc draw"
            d={c.arc}
            pathLength={1}
            fill="none"
            strokeWidth={1.5}
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
            style={{ '--draw-delay': `${c.delay}ms` } as CSSProperties}
          />
        ))}
      </svg>
      {/* Dots and names in HTML: the same size on screen whatever the map's scale. */}
      {cities.map((c) => (
        <span
          key={`pin-${c.name}-${c.x}`}
          className="vx-map__pin vx-map__city"
          style={{ ...pct(c.x, c.y), '--pin-delay': `${c.delay + ARC_MS * 0.8}ms` } as CSSProperties}
        />
      ))}
      <span className="vx-map__origin" style={pct(o.x, o.y)} />
      {labels && (
        <>
          <span className={`vx-map__label vx-map__label--${from.side}`} style={pct(o.x, o.y)}>
            {from.name}
          </span>
          {cities.map((c) => (
            <span
              key={`label-${c.name}-${c.x}`}
              className={`vx-map__label vx-map__label--${c.side}`}
              style={{ ...pct(c.x, c.y), '--pin-delay': `${c.delay + ARC_MS * 0.8}ms` } as CSSProperties}
            >
              {c.name}
            </span>
          ))}
        </>
      )}
    </div>
  );
}
