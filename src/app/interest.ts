// Topics of the contact form. The label is what arrives in the email (EmailJS `interest` field and message body).
export const interests = [
  { id: 'eon', label: 'Eon phone agent' },
  { id: 'training', label: 'AI training' },
  { id: 'audit', label: 'Operations audit' },
  { id: 'agents', label: 'Custom AI agents' },
  { id: 'other', label: 'Something else' },
] as const;

export type InterestId = (typeof interests)[number]['id'];

// Older topic ids, still accepted in a `?topic=` link.
const aliases: Record<string, InterestId> = {
  voice: 'eon',
  readiness: 'audit',
  platform: 'agents',
};

/** Reads `?topic=` from the page URL ("/?topic=eon#contact"), so a link from another page opens the right topic. */
export function interestFromUrl(search = window.location.search): InterestId | null {
  const raw = new URLSearchParams(search).get('topic')?.trim().toLowerCase();
  if (!raw) return null;
  const id = aliases[raw] ?? raw;
  return interests.some((i) => i.id === id) ? (id as InterestId) : null;
}

const EVENT = 'aletheon:interest';

// Call from a link's onClick before it jumps to #contact, so the form opens with the right topic.
export function chooseInterest(id: InterestId) {
  window.dispatchEvent(new CustomEvent<InterestId>(EVENT, { detail: id }));
}

export function onInterestChosen(handler: (id: InterestId) => void) {
  const listener = (e: Event) => handler((e as CustomEvent<InterestId>).detail);
  window.addEventListener(EVENT, listener);
  return () => window.removeEventListener(EVENT, listener);
}
