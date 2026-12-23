/**
 * The address of the visitor statistics collector (stats-worker/), without a trailing slash, for example
 * 'https://aletheon-stats.<account>.workers.dev'. This is the only place it is written, and it is not a secret.
 * While it is empty, nothing is counted and the dashboard says that the collector is not online yet.
 */
const COLLECTOR_URL = '';

/** VITE_STATS_URL points a local run at a local collector. It also lets the tracker send from localhost. */
const override: string | undefined = import.meta.env.VITE_STATS_URL;

export const STATS_URL = override || COLLECTOR_URL;
export const IS_LOCAL_TEST = Boolean(override);
