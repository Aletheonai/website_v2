import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from 'react';
import { CircleX, Download, Lock } from 'lucide-react';
import { BrandLogo } from '../app/components/BrandLogo';
import { ThemeToggle } from '../app/components/ThemeToggle';
import { STATS_URL } from './config';
import { DailyChart } from './DailyChart';
import {
  RANGES,
  WrongPassword,
  countryName,
  downloadCsv,
  everyDay,
  formatDay,
  formatNumber,
  formatShare,
  loadStats,
  pageName,
  type Range,
  type Stats,
} from './data';

/** The password lives in this tab only: sessionStorage is emptied when the tab closes. */
const PASSWORD_KEY = 'aletheon-stats-password';
const readPassword = () => {
  try {
    return sessionStorage.getItem(PASSWORD_KEY) ?? '';
  } catch {
    return '';
  }
};
const keepPassword = (password: string) => {
  try {
    if (password) sessionStorage.setItem(PASSWORD_KEY, password);
    else sessionStorage.removeItem(PASSWORD_KEY);
  } catch {
    // Storage is blocked: the password lasts until the page is reloaded.
  }
};

export default function StatsPage() {
  const [password, setPassword] = useState(readPassword);
  const [range, setRange] = useState<Range>(RANGES[1]);
  // The numbers on screen, with the range they belong to: they stay while the next range loads.
  const [shown, setShown] = useState<{ stats: Stats; range: Range } | null>(null);
  const [problem, setProblem] = useState<'wrong-password' | 'unreachable' | null>(null);
  const [attempt, setAttempt] = useState(0);

  const lock = (reason: 'wrong-password' | null = null) => {
    keepPassword('');
    setPassword('');
    setShown(null);
    setProblem(reason);
  };

  useEffect(() => {
    if (!STATS_URL || !password) return;
    const request = new AbortController();
    loadStats(password, range, { signal: request.signal })
      .then((stats) => {
        keepPassword(password);
        setProblem(null);
        setShown({ stats, range });
      })
      .catch((error) => {
        if (request.signal.aborted) return;
        if (error instanceof WrongPassword) lock('wrong-password');
        else setProblem('unreachable');
      });
    return () => request.abort();
  }, [password, range, attempt]);

  const retry = () => {
    setProblem(null);
    setAttempt((n) => n + 1);
  };

  let content: ReactNode;
  if (!STATS_URL) {
    content = (
      <Message title="The collector is not online yet">
        Nothing is being counted. The numbers appear here once the collector is deployed and its address is in the site.
      </Message>
    );
  } else if (!password) {
    content = (
      <Unlock
        wrong={problem === 'wrong-password'}
        onOpen={(value) => {
          setProblem(null);
          setPassword(value);
        }}
      />
    );
  } else if (problem === 'unreachable') {
    content = (
      <Message title="Cannot reach the collector" failed action={<button type="button" className="stats-button" onClick={retry}>Try again</button>}>
        It may be offline, or your connection may be down.
      </Message>
    );
  } else if (!shown) {
    content = (
      <p className="stats-loading" role="status">
        Loading the numbers
      </p>
    );
  } else if (!shown.stats.firstDay) {
    content = (
      <Message title="No visits yet">The collector is online. The numbers appear here after the first page view.</Message>
    );
  } else {
    content = (
      <Dashboard
        {...shown}
        selected={range}
        onSelect={setRange}
        loadRows={() => loadStats(password, shown.range, { rows: true })}
      />
    );
  }

  return (
    <div className="stats">
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <header className="stats-header shell">
        <a href="/" className="stats-home">
          <BrandLogo className="h-6" />
        </a>
        <div className="stats-header-actions">
          {STATS_URL && password && (
            <button type="button" className="stats-button" onClick={() => lock()}>
              <Lock size={16} strokeWidth={1.75} aria-hidden="true" />
              Lock
            </button>
          )}
          <ThemeToggle />
        </div>
      </header>

      <main id="main" tabIndex={-1} className="shell stats-main">
        <h1>Visitor statistics</h1>
        {STATS_URL && (
          <p className="stats-note">We count page views and visits per day, page and country. Nothing personal is stored.</p>
        )}
        {content}
      </main>
    </div>
  );
}

/* ---- States without numbers ---------------------------------------------------------------------------------------- */

function Message({ title, children, failed, action }: { title: string; children: ReactNode; failed?: boolean; action?: ReactNode }) {
  return (
    <section className="stats-card stats-message" role={failed ? 'alert' : undefined}>
      <h2>
        {failed && <CircleX className="stats-failed" size={20} strokeWidth={1.75} aria-hidden="true" />}
        {title}
      </h2>
      <p>{children}</p>
      {action}
    </section>
  );
}

function Unlock({ wrong, onOpen }: { wrong: boolean; onOpen: (password: string) => void }) {
  const [value, setValue] = useState('');
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (value) onOpen(value);
  };

  return (
    <form className="stats-card stats-message" onSubmit={submit}>
      <h2>This page is private</h2>
      <label htmlFor="stats-password">Password</label>
      <div className="stats-unlock">
        <input
          id="stats-password"
          type="password"
          autoComplete="current-password"
          autoFocus
          required
          value={value}
          onChange={(event) => setValue(event.target.value)}
          aria-invalid={wrong}
          aria-describedby={wrong ? 'stats-wrong' : undefined}
        />
        <button type="submit" className="stats-button stats-button--primary">
          Open
        </button>
      </div>
      {wrong && (
        <p id="stats-wrong" className="stats-failed" role="alert">
          <CircleX size={16} strokeWidth={1.75} aria-hidden="true" />
          Wrong password. Try again.
        </p>
      )}
    </form>
  );
}

/* ---- The numbers --------------------------------------------------------------------------------------------------- */

type DashboardProps = {
  stats: Stats;
  /** The range the numbers belong to. */
  range: Range;
  /** The range asked for: differs from `range` while it loads. */
  selected: Range;
  onSelect: (range: Range) => void;
  loadRows: () => Promise<Stats>;
};

function Dashboard({ stats, range, selected, onSelect, loadRows }: DashboardProps) {
  const [csv, setCsv] = useState<'idle' | 'busy' | 'failed'>('idle');
  const days = useMemo(() => everyDay(stats, range), [stats, range]);
  const { totals } = stats;

  const download = async () => {
    setCsv('busy');
    try {
      downloadCsv(await loadRows(), range);
      setCsv('idle');
    } catch {
      setCsv('failed');
    }
  };

  return (
    <>
      <div className="stats-controls">
        <div className="stats-ranges" role="group" aria-label="Range">
          {RANGES.map((r) => (
            <button key={r.id} type="button" aria-pressed={r === selected} onClick={() => onSelect(r)}>
              {r.label}
            </button>
          ))}
        </div>
        <button type="button" className="stats-button" onClick={download} disabled={csv === 'busy'}>
          <Download size={16} strokeWidth={1.75} aria-hidden="true" />
          Download CSV
        </button>
      </div>
      {csv === 'failed' && (
        <p className="stats-failed" role="alert">
          <CircleX size={16} strokeWidth={1.75} aria-hidden="true" />
          The download failed. Try again.
        </p>
      )}

      <div className="stats-numbers" aria-busy={range !== selected}>
        <p className="stats-period">
          {formatDay(days[0].day)} to {formatDay(stats.to)}. Days run on UTC, and today is still being counted.
        </p>

        <dl className="stats-card stats-totals">
          <Total label="Visits" value={totals.visits} />
          <Total label="Page views" value={totals.views} />
          <Total label="Countries" value={totals.countries} />
        </dl>

        <section className="stats-card" aria-labelledby="stats-days">
          <div className="stats-card-head">
            <h2 id="stats-days">Per day</h2>
            <ul className="stats-legend">
              <li>
                <span className="stats-key stats-key--visits" />
                Visits
              </li>
              <li>
                <span className="stats-key stats-key--views" />
                Page views
              </li>
            </ul>
          </div>
          <DailyChart days={days} />
          <details>
            <summary>Show every day as a table</summary>
            <div className="stats-scroll" tabIndex={0} role="region" aria-label="Every day">
              <table>
                <thead>
                  <tr>
                    <th scope="col">Day</th>
                    <th scope="col">Visits</th>
                    <th scope="col">Page views</th>
                  </tr>
                </thead>
                <tbody>
                  {[...days].reverse().map((d) => (
                    <tr key={d.day}>
                      <th scope="row">{formatDay(d.day)}</th>
                      <td>{formatNumber(d.visits)}</td>
                      <td>{formatNumber(d.views)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </details>
        </section>

        <div className="stats-tables">
          <section className="stats-card" aria-labelledby="stats-pages">
            <h2 id="stats-pages">Pages</h2>
            <p>A visit counts for the page where it starts. The share is of all page views.</p>
            <table>
              <thead>
                <tr>
                  <th scope="col">Page</th>
                  <th scope="col">Page views</th>
                  <th scope="col">Visits</th>
                  <th scope="col">Share</th>
                </tr>
              </thead>
              <tbody>
                {stats.pages.map((p) => (
                  <tr key={p.page}>
                    <th scope="row">
                      {pageName(p.page)}
                      <ShareBar part={p.views} whole={totals.views} />
                    </th>
                    <td>{formatNumber(p.views)}</td>
                    <td>{formatNumber(p.visits)}</td>
                    <td>{formatShare(p.views, totals.views)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
          <Countries stats={stats} />
        </div>
      </div>
    </>
  );
}

const Total = ({ label, value }: { label: string; value: number }) => (
  <div>
    <dt>{label}</dt>
    <dd>{formatNumber(value)}</dd>
  </div>
);

/** Decorative: the share is written in the row's last cell. */
const ShareBar = ({ part, whole }: { part: number; whole: number }) => (
  <span className="stats-share" aria-hidden="true">
    <span style={{ width: `${whole ? (part / whole) * 100 : 0}%` }} />
  </span>
);

const FIRST_COUNTRIES = 10;

function Countries({ stats: { countries, totals } }: { stats: Stats }) {
  const [all, setAll] = useState(false);

  return (
    <section className="stats-card" aria-labelledby="stats-countries">
      <h2 id="stats-countries">Countries</h2>
      <p>The share is of all visits.</p>
      <table>
        <thead>
          <tr>
            <th scope="col">Country</th>
            <th scope="col">Visits</th>
            <th scope="col">Share</th>
          </tr>
        </thead>
        <tbody>
          {(all ? countries : countries.slice(0, FIRST_COUNTRIES)).map((c) => (
            <tr key={c.country}>
              <th scope="row">
                {countryName(c.country)}
                <ShareBar part={c.visits} whole={totals.visits} />
              </th>
              <td>{formatNumber(c.visits)}</td>
              <td>{formatShare(c.visits, totals.visits)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {countries.length > FIRST_COUNTRIES && (
        <button type="button" className="stats-button" aria-expanded={all} onClick={() => setAll(!all)}>
          {all ? 'Show fewer' : `Show all ${countries.length}`}
        </button>
      )}
    </section>
  );
}
