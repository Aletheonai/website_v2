/*
 * Starts the call demo (CallDemo.tsx) from elsewhere on the page: the hero's "Hear a call". Call it inside the
 * visitor's click: browsers only allow sound that starts from one.
 */
type Start = () => void;

let start: Start | null = null;

/** CallDemo registers itself; returns the cleanup. */
export function registerDemo(fn: Start) {
  start = fn;
  return () => {
    if (start === fn) start = null;
  };
}

/** Plays the current call from its beginning, with sound. */
export function playDemoWithSound() {
  start?.();
}
