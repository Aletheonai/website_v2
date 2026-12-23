/*
 * Fills the LOCAL database with about 120 days of invented numbers, so the dashboard can be seen: `npm run seed:local`.
 * It replaces everything in the local table. It cannot reach the real database: --local is fixed below.
 */
import { spawnSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';

const DAYS = 120;
const DAY_MS = 86_400_000;
const COUNTRIES = { IT: 30, DE: 14, FR: 11, GB: 9, US: 9, ES: 6, CH: 5, NL: 4, LB: 4, AE: 3, AT: 2, BE: 2, SE: 1, PL: 1, JP: 1, BR: 1, XX: 1 };
const PAGES = { '/': [60, 0.85], '/eon/': [32, 0.45], '/privacy-policy.html': [4, 0.1], '/terms-of-service.html': [2, 0.1], other: [1, 0.5] };

// A fixed sequence, so every run gives the same numbers.
let seed = 7;
const random = () => ((seed = (seed * 48271) % 2147483647) - 1) / 2147483646;

const today = Date.parse(new Date().toISOString().slice(0, 10));
const totalWeight = Object.values(COUNTRIES).reduce((a, b) => a + b, 0);
const rows = [];

for (let i = DAYS - 1; i >= 0; i--) {
  if (i === 71 || i === 72) continue; // two days with no visitors at all
  const date = new Date(today - i * DAY_MS);
  const weekend = [0, 6].includes(date.getUTCDay()) ? 0.45 : 1;
  const launch = i === 40 ? 3.2 : i === 39 ? 2.1 : 1; // one busy day and its echo
  const views = (35 + (DAYS - i) * 0.9) * weekend * launch * (0.75 + random() * 0.5);

  for (const [country, weight] of Object.entries(COUNTRIES)) {
    for (const [page, [share, starts]] of Object.entries(PAGES)) {
      const expected = (views * (weight / totalWeight) * share) / 100;
      const n = Math.floor(expected + random());
      if (n === 0) continue;
      let visits = 0;
      for (let v = 0; v < n; v++) if (random() < starts) visits++;
      rows.push(`('${date.toISOString().slice(0, 10)}','${page}','${country}',${n},${visits})`);
    }
  }
}

const chunks = [];
for (let i = 0; i < rows.length; i += 200) {
  chunks.push(`INSERT INTO daily (day, page, country, views, visits) VALUES\n${rows.slice(i, i + 200).join(',\n')};`);
}
mkdirSync('.wrangler', { recursive: true });
writeFileSync('.wrangler/seed.sql', `DELETE FROM daily;\n${chunks.join('\n')}\n`);

const { status } = spawnSync('npx', ['wrangler', 'd1', 'execute', 'aletheon-stats', '--local', '--file=.wrangler/seed.sql'], {
  stdio: 'inherit',
});
process.exit(status ?? 1);
