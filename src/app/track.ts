/*
 * Counts one page view. Importing this file is all a page has to do; it sends { p: path, n: 1 when this page view
 * starts a visit } to the collector (stats-worker/) and nothing else. No cookies, no storage, no identifier.
 * A page that does not import it (the /statsjjp/ dashboard) is never counted.
 */
import { IS_LOCAL_TEST, STATS_URL } from '../stats/config';

const HOSTS = ['aletheon.ai', 'www.aletheon.ai'];

function mayCount() {
  const nav = navigator as Navigator & { globalPrivacyControl?: boolean };
  return (
    STATS_URL !== '' &&
    (IS_LOCAL_TEST || HOSTS.includes(location.hostname)) &&
    nav.doNotTrack !== '1' &&
    nav.globalPrivacyControl !== true &&
    !nav.webdriver
  );
}

/** A visit starts when the visitor arrives from outside: not from one of our pages, a reload, or back/forward. */
function startsVisit() {
  const [entry] = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[];
  if (entry && entry.type !== 'navigate' && entry.type !== 'prerender') return false;
  if (!document.referrer) return true;
  const from = new URL(document.referrer).hostname;
  return from !== location.hostname && !HOSTS.includes(from);
}

function send() {
  // A plain-text body: the browser sends it without asking the collector first (no CORS preflight).
  const body = JSON.stringify({ p: location.pathname, n: startsVisit() ? 1 : 0 });
  navigator.sendBeacon(`${STATS_URL}/hit`, new Blob([body], { type: 'text/plain' }));
}

if (mayCount()) {
  // A page the browser loads ahead of time counts only once somebody opens it.
  if ((document as Document & { prerendering?: boolean }).prerendering) {
    document.addEventListener('prerenderingchange', send, { once: true });
  } else {
    send();
  }
}
