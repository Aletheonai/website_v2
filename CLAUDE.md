# Aletheon website — working rules

## How work is done in this repo

- **Ask before building.** For any non-trivial change (redesign, new page, new section), ask the owner the open questions first, then start.
- **Delegate to subagents, act as their manager.** Implementation work is launched with **Opus 5.5 subagents at high effort** (`model: opus`, `effort: high`). The main session does not write the feature code itself: it splits the work into scoped tasks with clear file ownership (no two agents editing the same files at the same time), writes each agent a complete brief, then **reviews every agent's work** (reads the diff, runs `npm run build`, checks the result in the browser preview on desktop and phone widths) and sends it back for fixes until it meets the brief.
- Small fixes (a handful of lines) can be made directly during review.

## Product and brand facts

- Aletheon AI is an applied-AI **consulting** company (Align → Prepare → Operate). Eon, its phone agent, is the first product and has its own page.
- The brand colour system is **"Obsidian and gold"**, locked as the long-term identity after research (owner, 2026-12-08; see `reports/Aletheon brand colour system.md`): obsidian #0C0D10, graphite #16181D, gold #C4A66A as the one accent (gold-ink #7F6127 for gold text on light), warm white #FBF9F5 for light pages, ivory #F4F0E8 for panels and text on dark. Status: blue confirmed, amber #F59E0B "a person needs to look" (never the brand gold), red failed, grey pending, always with a glyph and a word. Gold stays at or under 5–10% of a page. No purple, no gradients, no glows. Font: **Geist** only (Geist Mono for data). Don't revisit the palette on taste alone.
- The site is **light by default** (owner, 2026-12-08) with a light/dark toggle in the navigation (the visitor's choice is remembered; system preference is not followed). Every change must work in both modes. The footer stays obsidian in both. Use the tokens in `src/styles/`, never raw hex. See `docs/aletheon-design-guide.md`. (The Eon platform still uses its own royal palette; the website no longer mirrors it.)
- Example data uses obvious placeholders only: people are John Doe, Jane Doe, etc.; businesses and Eon's clients get invented, unusual names (e.g. Hotel Ostrelle, Valmora Clinic, Taliora Travel), checked not to be real companies; references are dummies. Show several kinds of business and use case (hotels, clinics, hospitals, stores, logistics), not only hotels.
- Tone: never say "in production", "proven", "live demo" or anything that reads like a startup proving it has a product. Keep generic copy generic: words like "confirmed", "booking", "guest" or "cancellation" belong only inside a clearly specific example (Eon is a general phone agent that makes and answers calls). No em dashes in visible text.
- Public copy stays generic about integrations: say we integrate with the client's CRM / booking system, **never name vendors** (no "IRIX") and never name clients in product copy. Demo calls use fictional names.
- Copy is short, plain and specific. Sentence case. No marketing adjectives.

## Commands

- `npm run dev` — dev server (preview config `aletheon-dev` in `.claude/launch.json`, port 5173)
- `npm run build` — production build (must pass before any work is considered done)
