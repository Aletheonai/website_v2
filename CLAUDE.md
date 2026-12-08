# Aletheon website — working rules

## How work is done in this repo

- **Ask before building.** For any non-trivial change (redesign, new page, new section), ask the owner the open questions first, then start.
- **Delegate to subagents, act as their manager.** Implementation work is launched with **Opus 5.5 subagents at high effort** (`model: opus`, `effort: high`). The main session does not write the feature code itself: it splits the work into scoped tasks with clear file ownership (no two agents editing the same files at the same time), writes each agent a complete brief, then **reviews every agent's work** (reads the diff, runs `npm run build`, checks the result in the browser preview on desktop and phone widths) and sends it back for fixes until it meets the brief.
- Small fixes (a handful of lines) can be made directly during review.

## Product and brand facts

- Aletheon AI is an applied-AI **consulting** company (Align → Prepare → Operate). Eon, its phone agent, is the first product and has its own page.
- The website uses the **same palette and type as the Eon platform** (`Eid-travel/hotel-reservation-confirmation/static/css/palette.css`): royal, deep menu ink, gold for live/accent, blue for confirmed, amber for "a person needs to look", neutral greys, Instrument Sans. See `docs/aletheon-design-guide.md`.
- Public copy stays generic about integrations: say we integrate with the client's CRM / booking system, **never name vendors** (no "IRIX") and never name clients in product copy. Demo calls use fictional names.
- Copy is short, plain and specific. Sentence case. No marketing adjectives.

## Commands

- `npm run dev` — dev server (preview config `aletheon-dev` in `.claude/launch.json`, port 5173)
- `npm run build` — production build (must pass before any work is considered done)
