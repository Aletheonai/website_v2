import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { formatDay, formatDayLong, formatDayTick, formatMonthTick, formatNumber, type Day } from './data';

const TOP = 12;
const AXIS = 28; // the band under the plot with the dates
const DATE_WIDTH = 76; // the least room for one date
const LONG = 180; // more days than this: the dates are months

/** A round step (1, 2 or 5 times a power of ten) that gives about four gridlines. */
function yTicks(max: number) {
  const rough = Math.max(max, 4) / 4;
  const power = 10 ** Math.floor(Math.log10(rough));
  const step = [1, 2, 5, 10].map((m) => m * power).find((s) => s >= rough)!;
  const count = Math.ceil(Math.max(max, 4) / step);
  return Array.from({ length: count + 1 }, (_, i) => i * step);
}

/** The days that get a date: even steps back from the last day or, on a long range, the first of every nth month. */
function dateTicks(days: Day[], dayWidth: number) {
  const room = DATE_WIDTH / dayWidth; // in days
  if (days.length > LONG) {
    const every = [1, 2, 3, 4, 6, 12].find((n) => n * 28 >= room) ?? 12;
    return days.flatMap(({ day }, i) => (day.endsWith('-01') && (Number(day.slice(5, 7)) - 1) % every === 0 ? [i] : []));
  }
  const step = Math.max(1, Math.ceil(room));
  return days.flatMap((_, i) => ((days.length - 1 - i) % step === 0 ? [i] : []));
}

/**
 * Visits (gold, the point of the chart) and page views (neutral, the context) per day, on one axis. Pointer or arrow
 * keys read out a day; the table of days under the chart carries every number.
 */
export function DailyChart({ days }: { days: Day[] }) {
  const box = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    observer.observe(box.current!);
    return () => observer.disconnect();
  }, []);

  const last = days.length - 1;
  const active = picked === null ? null : Math.min(picked, last);
  const ticks = yTicks(Math.max(...days.map((d) => d.views)));
  const yMax = ticks[ticks.length - 1];

  const height = width >= 640 ? 320 : 240;
  const left = formatNumber(yMax).length * 7.5 + 12;
  const right = width - DATE_WIDTH / 2.5;
  const bottom = height - AXIS;
  const x = (i: number) => (last === 0 ? (left + right) / 2 : left + (i / last) * (right - left));
  const y = (value: number) => bottom - (value / yMax) * (bottom - TOP);

  const path = (key: 'visits' | 'views') => days.map((d, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(d[key]).toFixed(1)}`).join('');

  const dates = dateTicks(days, (right - left) / Math.max(1, last)).filter((i) => last === 0 || x(i) - left >= DATE_WIDTH / 3);
  const formatTick = days.length > LONG ? formatMonthTick : formatDayTick;

  const pick = (event: PointerEvent) => {
    const at = event.clientX - box.current!.getBoundingClientRect().left;
    setPicked(Math.max(0, Math.min(last, Math.round(((at - left) / (right - left)) * last))));
  };

  const move = (event: KeyboardEvent) => {
    const from = active ?? last;
    const to = {
      ArrowLeft: from - 1,
      ArrowDown: from - 1,
      ArrowRight: from + 1,
      ArrowUp: from + 1,
      PageDown: from - 7,
      PageUp: from + 7,
      Home: 0,
      End: last,
    }[event.key];
    if (to === undefined) return;
    event.preventDefault();
    setPicked(Math.max(0, Math.min(last, to)));
  };

  const day = days[active ?? last];

  return (
    <div
      ref={box}
      className="stats-plot"
      style={{ height }}
      role="slider"
      tabIndex={0}
      aria-label="Visits and page views per day. Use the arrow keys to read each day."
      aria-valuemin={0}
      aria-valuemax={last}
      aria-valuenow={active ?? last}
      aria-valuetext={`${formatDayLong(day.day)}: ${formatNumber(day.visits)} visits, ${formatNumber(day.views)} page views`}
      onKeyDown={move}
      onFocus={() => setPicked((p) => p ?? last)}
      onBlur={() => setPicked(null)}
      onPointerDown={pick}
      onPointerMove={pick}
      onPointerLeave={() => setPicked(null)}
    >
      {width > 0 && (
        <svg width={width} height={height} aria-hidden="true">
          {ticks.map((tick) => (
            <g key={tick}>
              <line className={tick === 0 ? 'stats-axis' : 'stats-grid'} x1={left} x2={right} y1={y(tick)} y2={y(tick)} />
              <text x={left - 10} y={y(tick)} dy="0.35em" textAnchor="end">
                {formatNumber(tick)}
              </text>
            </g>
          ))}
          {dates.map((i) => (
            <text key={i} x={x(i)} y={height - 6} textAnchor="middle">
              {formatTick(days[i].day)}
            </text>
          ))}

          <path className="stats-views-area" d={`${path('views')}L${x(last)},${bottom}L${x(0)},${bottom}Z`} />
          <path className="stats-views-line" d={path('views')} />
          <path className="stats-visits-line" d={path('visits')} />

          {active !== null && <line className="stats-crosshair" x1={x(active)} x2={x(active)} y1={TOP} y2={bottom} />}
          <circle className="stats-views-dot" cx={x(active ?? last)} cy={y(day.views)} r={5} />
          <circle className="stats-visits-dot" cx={x(active ?? last)} cy={y(day.visits)} r={5} />
        </svg>
      )}

      {active !== null && (
        <div
          className="stats-tooltip"
          aria-hidden="true"
          style={x(active) > width / 2 ? { right: width - x(active) + 14 } : { left: x(active) + 14 }}
        >
          <p>{formatDay(day.day)}</p>
          <p>
            <span className="stats-key stats-key--visits" />
            <strong>{formatNumber(day.visits)}</strong> visits
          </p>
          <p>
            <span className="stats-key stats-key--views" />
            <strong>{formatNumber(day.views)}</strong> page views
          </p>
        </div>
      )}
    </div>
  );
}
