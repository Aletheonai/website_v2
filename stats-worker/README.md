# Visitor statistics collector

A small Cloudflare Worker with one D1 table of daily totals (day, page, country, page views, visits). The site sends it page views from `src/app/track.ts`, and the dashboard at `/statsjjp/` reads the totals. It runs on Cloudflare's free plan. The website stays on GitHub Pages.

It stores no network addresses, browser names, referrers or identifiers. Keep `observability` off in `wrangler.jsonc`: request logs are on by default for new Workers and could hold network addresses and browser names.

## Put it online

You need a free Cloudflare account and Node 22.19 or newer. Run these in `stats-worker/`, in this order.

1. Install the tools: `npm install`
2. Log in (opens the browser): `npx wrangler login`
3. Create the database in the EU. This also writes its id into `wrangler.jsonc`: `npm run db:create`
4. Create the table in it: `npm run schema:remote`
5. Set the dashboard password: `npm run password`. Choose a long one (20 characters or more) with plain letters, digits and symbols. Say yes if it offers to create the Worker.
6. Deploy: `npm run deploy`. The first time, Cloudflare asks you to choose a `workers.dev` name. It then prints the collector's address, like `https://aletheon-stats.<name>.workers.dev`.
7. Put that address, without a slash at the end, in `COLLECTOR_URL` in `src/stats/config.ts`. Then commit (with `wrangler.jsonc`) and publish the site as usual.

The numbers are at <https://aletheon.ai/statsjjp/>. To change the password, repeat step 5.

## Run it locally

No account needed.

```
npm install
cp .dev.vars.example .dev.vars
npm run schema:local
npm run seed:local     # about 120 days of invented numbers, local database only
npm run dev            # http://localhost:8787
```

To connect the site, put `VITE_STATS_URL=http://localhost:8787` in `.env.development.local` at the repo root. Delete that file when you finish: with it, your own page loads are counted in the local database. The password is in `.dev.vars`. After step 3 above, the local database starts empty again: repeat the two `:local` commands.

## Limits

- Counting stops for the day (UTC) after 50,000 page views (`DAILY_CAP` in `wrangler.jsonc`), so a flood cannot use up the free plan or drown the numbers.
- The free plan allows 100,000 requests and 100,000 database writes a day.
- A new page is counted as "Other" until its path is added to `PAGES` in `src/index.js` and its name to `PAGE_NAMES` in `src/stats/data.ts`.
