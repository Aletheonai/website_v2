/*
 * The visitor statistics collector: a Cloudflare Worker with one D1 table of daily totals (schema.sql).
 *
 *   POST /hit     a page view, sent by the site (src/app/track.ts): { p: path, n: 1 when it starts a visit }
 *   GET  /stats   the totals for a range, for the dashboard (/statsjjp/ on the site), behind a password
 *
 * Privacy: a request only ever adds 1 to a day + page + country row. The network address is never read, the browser
 * name is checked for bots and dropped, and nothing about a single request is stored or logged (request logs are off
 * in wrangler.jsonc: keep them off).
 */

const MAX_BODY_BYTES = 256;
const WRONG_PASSWORD_DELAY_MS = 600;
const DAY_MS = 86_400_000;
const DEFAULT_DAYS = 30;

/** Every spelling of a page that we count under its own name. Anything else is 'other'. */
const PAGES = new Map([
  ['/', '/'],
  ['/index.html', '/'],
  ['/eon', '/eon/'],
  ['/eon/', '/eon/'],
  ['/eon/index.html', '/eon/'],
  ['/privacy-policy', '/privacy-policy.html'],
  ['/privacy-policy.html', '/privacy-policy.html'],
  ['/terms-of-service', '/terms-of-service.html'],
  ['/terms-of-service.html', '/terms-of-service.html'],
]);
const DASHBOARD = /^\/stats(\/|$)/;

// "(?<!cu)": Cubot is a phone maker, not a bot.
const BOT =
  /(?<!cu)bot\b|crawl|spider|slurp|scrape|preview|headless|lighthouse|pagespeed|pingdom|uptime|monitor|facebookexternalhit|curl|wget|python|java\/|go-http-client|axios|node-fetch|okhttp|libwww|httpclient|phantomjs|puppeteer|playwright|selenium/i;

/** The day whose cap was reached, so a flood stops costing database reads. Per Worker instance, resets with the day. */
let fullDay = '';

export default {
  async fetch(request, env, ctx) {
    const { pathname, searchParams } = new URL(request.url);
    if (pathname === '/hit') return hit(request, env, ctx);
    if (pathname === '/stats') return stats(request, env, searchParams);
    return new Response(null, { status: 404 });
  },
};

const allowedOrigin = (request, env) => {
  const origin = request.headers.get('Origin');
  return origin && env.ALLOWED_ORIGINS.split(',').includes(origin) ? origin : null;
};

const toDay = (ms) => new Date(ms).toISOString().slice(0, 10);

/* ---- POST /hit --------------------------------------------------------------------------------------------------- */

async function hit(request, env, ctx) {
  if (request.method !== 'POST') return new Response(null, { status: 405, headers: { Allow: 'POST' } });
  if (!allowedOrigin(request, env)) return new Response(null, { status: 403 });

  const size = Number(request.headers.get('Content-Length'));
  if (!(size > 0 && size <= MAX_BODY_BYTES)) return new Response(null, { status: 413 });

  let body;
  try {
    body = JSON.parse(await request.text());
  } catch {
    return new Response(null, { status: 400 });
  }
  if (typeof body?.p !== 'string') return new Response(null, { status: 400 });

  const done = new Response(null, { status: 204 });
  const userAgent = request.headers.get('User-Agent');
  if (!userAgent || BOT.test(userAgent) || DASHBOARD.test(body.p)) return done;

  const page = PAGES.get(body.p) ?? 'other';
  // Cloudflare's own lookup. Tor ("T1") and a missing value are not countries.
  const country = /^[A-Z]{2}$/.test(request.cf?.country ?? '') ? request.cf.country : 'XX';

  // Answer now, write after. A failed write loses one count and is not logged.
  ctx.waitUntil(count(env, page, country, body.n === 1 ? 1 : 0).catch(() => {}));
  return done;
}

async function count(env, page, country, visit) {
  const day = toDay(Date.now());
  if (day === fullDay) return;

  const { meta } = await env.DB.prepare(
    `INSERT INTO daily (day, page, country, views, visits)
     SELECT ?1, ?2, ?3, 1, ?4
     WHERE (SELECT COALESCE(SUM(views), 0) FROM daily WHERE day = ?1) < ?5
     ON CONFLICT (day, page, country) DO UPDATE SET views = views + 1, visits = visits + excluded.visits`
  )
    .bind(day, page, country, visit, Number(env.DAILY_CAP))
    .run();
  if (meta.changes === 0) fullDay = day;
}

/* ---- GET /stats -------------------------------------------------------------------------------------------------- */

async function stats(request, env, params) {
  const origin = allowedOrigin(request, env);
  const headers = { 'Cache-Control': 'no-store', Vary: 'Origin' };
  if (origin) headers['Access-Control-Allow-Origin'] = origin;

  if (request.method === 'OPTIONS') {
    if (!origin) return new Response(null, { status: 403, headers });
    return new Response(null, {
      status: 204,
      headers: {
        ...headers,
        'Access-Control-Allow-Methods': 'GET',
        'Access-Control-Allow-Headers': 'Authorization',
        'Access-Control-Max-Age': '86400',
      },
    });
  }
  if (request.method !== 'GET') return new Response(null, { status: 405, headers: { ...headers, Allow: 'GET, OPTIONS' } });

  if (!passwordMatches(request, env)) {
    await new Promise((resolve) => setTimeout(resolve, WRONG_PASSWORD_DELAY_MS));
    return Response.json({ error: 'Wrong password' }, { status: 401, headers });
  }

  const to = params.get('to') ?? toDay(Date.now());
  const from = params.get('from') ?? (isDay(to) ? toDay(Date.parse(to) - (DEFAULT_DAYS - 1) * DAY_MS) : '');
  if (!isDay(from) || !isDay(to) || from > to) {
    return Response.json({ error: 'Use from and to as YYYY-MM-DD' }, { status: 400, headers });
  }

  const inRange = (sql) => env.DB.prepare(sql).bind(from, to);
  const sums = 'SUM(visits) AS visits, SUM(views) AS views FROM daily WHERE day BETWEEN ?1 AND ?2';
  const queries = [
    env.DB.prepare('SELECT MIN(day) AS day FROM daily'),
    inRange(`SELECT day, ${sums} GROUP BY day ORDER BY day`),
    inRange(`SELECT page, ${sums} GROUP BY page ORDER BY views DESC, page`),
    inRange(`SELECT country, ${sums} GROUP BY country ORDER BY visits DESC, views DESC, country`),
  ];
  // ?rows=1 adds the stored rows themselves, for the CSV download.
  if (params.get('rows') === '1') {
    queries.push(
      inRange('SELECT day, page, country, visits, views FROM daily WHERE day BETWEEN ?1 AND ?2 ORDER BY day, page, country')
    );
  }
  const [first, days, pages, countries, rows] = (await env.DB.batch(queries)).map((r) => r.results);

  const total = (key) => days.reduce((sum, d) => sum + d[key], 0);
  return Response.json(
    {
      from,
      to,
      firstDay: first[0]?.day ?? null,
      totals: {
        visits: total('visits'),
        views: total('views'),
        countries: countries.filter((c) => c.country !== 'XX').length,
      },
      days,
      pages,
      countries,
      ...(rows && { rows }),
    },
    { headers }
  );
}

/** A real calendar day written YYYY-MM-DD. */
function isDay(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const ms = Date.parse(value);
  return !Number.isNaN(ms) && toDay(ms) === value;
}

/**
 * Timing-safe, as in Cloudflare's "Protect against timing attacks" example: when the lengths differ, the input is
 * compared with itself, so there is no early return. An unset password never matches.
 */
function passwordMatches(request, env) {
  if (!env.STATS_PASSWORD) return false;
  const encoder = new TextEncoder();
  const given = encoder.encode(request.headers.get('Authorization') ?? '');
  const wanted = encoder.encode(`Bearer ${env.STATS_PASSWORD}`);
  return given.byteLength === wanted.byteLength
    ? crypto.subtle.timingSafeEqual(given, wanted)
    : !crypto.subtle.timingSafeEqual(given, given);
}
