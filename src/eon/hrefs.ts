import { eonHref } from '../app/links';

/** "Book a demo": the home page's contact form, with Eon preselected as the topic. */
export const bookDemoHref = `${import.meta.env.BASE_URL}?topic=eon#contact`;

/** "Watch a call": the call replay on this page. */
export const demoHref = eonHref('demo');
