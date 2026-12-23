import { eonHref } from '../app/links';

/** "Book a demo": the home page's contact form, with Eon preselected as the topic. */
export const bookDemoHref = `${import.meta.env.BASE_URL}?topic=eon#contact`;

/** Id of the call player itself (inside the #demo section), so "Hear a call" lands on it. */
export const playerId = 'call-player';

/** "Hear a call": the call player on this page. */
export const playerHref = eonHref(playerId);
