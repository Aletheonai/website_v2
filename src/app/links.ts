/**
 * Links between the site's pages. Always write full paths ("/#contact", "/eon/#demo"): useInPageLinks turns the ones
 * that point at the current page into a smooth in-page scroll, and leaves the others to the browser.
 */
const BASE = import.meta.env.BASE_URL; // "/"

export const homeHref = (section?: string) => (section ? `${BASE}#${section}` : BASE);
export const eonHref = (section?: string) => (section ? `${BASE}eon/#${section}` : `${BASE}eon/`);
export const privacyHref = `${BASE}privacy-policy.html`;
export const termsHref = `${BASE}terms-of-service.html`;
export const contactEmail = 'info@aletheon.ai';
