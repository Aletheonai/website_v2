# Aletheon design guide

The design system of aletheon.ai (the consulting home page `/` and the Eon product page `/eon/`). Palette "Obsidian
and gold" (tuned) and the Geist typeface (owner decisions, 2026-12-08). The meaning: Aletheia, truth brought to
light; calm, precise, premium. Light by default, with a dark theme the visitor can switch to (section 12). No purple, no
serif, no gradients or glows anywhere.

| What | Where |
|---|---|
| Tokens, type, shared component classes | `src/styles/index.css` |
| Cinematic layer (display scale, panels, grain, tilt, pinned) | `src/styles/cinematic.css` |
| Light/dark theme (section 12) | `src/app/theme.ts`, `src/app/components/ThemeToggle.tsx`, the inline script in each page's `<head>` |
| Fonts | `@fontsource-variable/geist` and `@fontsource-variable/geist-mono` (SIL OFL), imported at the top of `index.css` and `legal.css` |
| Legal pages (plain HTML) | `privacy-policy.html`, `terms-of-service.html`, `src/styles/legal.css` |
| Header, footer, logo | `src/app/components/Navigation.tsx`, `Footer.tsx`, `BrandLogo.tsx` |
| Section wrapper | `src/app/components/Section.tsx` |
| Motion (hooks and triggers) | `src/app/components/motion/` (CSS in `index.css`) |
| Engine: canvas, scroll, pointer (section 11) | `src/app/components/engine/` |
| Signature live visuals (section 11.4) | `src/app/components/signature/` |
| Illustration atoms, UI fragments | `src/app/components/visuals/` (`visuals.css`), `src/app/components/eon/CallTicker.tsx` |
| Links between pages | `src/app/links.ts`, `src/app/useInPageLinks.ts` |

## 1. Principles

1. **Cinematic, editorial, light by default.** In dark mode the hero and key sections sit on obsidian with layered flat
   graphite panels and live product visuals; in light mode (the default) the same sections are warm white with white cards. Big, tight Geist headlines, small precise UI
   text: fewer, bigger things, one dominant visual per section. (Section 11 is the system; it supersedes the "flat,
   no shadows, no cursor effects" rules of earlier versions; the ban on glows and gradients stands.)
2. **Real product as proof.** The Eon call screen (a scripted replay) is the main visual. Where a fact can be shown as a
   piece of the product's interface (a status row, a check list, a dashboard figure, a note written back, a language
   chip, a call card), show that piece instead of a sentence. No stock illustration, no generic "AI dashboard".
3. **Less text.** Short headlines, short intros, one idea per card. Numbers and concrete nouns over claims.
4. **One palette.** Obsidian and graphite for dark surfaces, warm ivory for light ones, gold as the one accent, warm
   neutral greys for everything else, four status colours that keep their meaning.
5. **No AI-generated tells.** No neon, rainbow or orange/purple "AI" glow blobs, gradient meshes, animated beams,
   glassmorphism everywhere, gradient text, emoji, sparkle icons, stock imagery, gratuitous 3D, "New" pill badges,
   decorative icon tiles on every card, scroll fade-ins on every block, scroll-jacking, autoplaying sound. **No
   gradients, radial glows, light washes or glow halos** (owner, 2026-12-08): surfaces are flat; depth comes from
   layered flat panels, 1px lines and restrained shadows. `.light-gold`, `.light-royal` and `.spotlight` are retired
   no-ops.
6. **Accessible by default.** WCAG AA contrast, visible focus, keyboard reachable, `prefers-reduced-motion` respected,
   semantic headings, alt text, 360px to 1440px+.

## 2. Colour tokens

Defined once in `@theme` (`src/styles/index.css`); each becomes Tailwind utilities (`bg-ink-900`, `text-accent-ink`,
`border-line`…). Never write a raw hex in a component. Tuned palette (owner, 2026-12-08; research in
`reports/Aletheon brand colour system.md`): gold #c4a66a, ivory text #f4f0e8, accent-ink #7f6127.

**Two kinds of token** (the light/dark theme is section 12):

- **Fixed** tokens mean the same colour in both themes: the light-surface system (`page`, `ivory`, `pane`, `text`,
  `muted`, `faint`, `line*`, `accent-ink`, `ok`, `ok-ink`, `attn-ink`, `attn-soft`, `err*`…) and the brand constants
  (`obsidian`, `graphite`, `graphite-hover`, `accent-fill`). Use them on surfaces that are light in both themes.
- **Surface** tokens describe "the ink surface": `ink-*`, `menu*`, `band`, `royal-text/faint/line`, `accent`, `gold`,
  `accent-mark`, `gold-light`, `on-accent`, `cta*`, `ok-bright`, `attn`, `on-attn`, `attn-fill`, `err-bright`,
  `neutral`, `royal-bright` and the `shadow-panel/raised/popover`. Dark values in the dark theme, light values in the
  light theme. Everything built with them turns light by itself.

### 2.1 Which token for what (works in both themes)

| Need | On an ink surface (night/dark/royal sections, panels, product UI) | On a surface that is light in both themes |
|---|---|---|
| Ground | `ink-950` (page), `menu` / `band` (bands) | `page` (sections), `ivory` (panels, bands), `white` |
| Panel, raised, popover | `ink-900`, `ink-800`, `ink-700` (or `.panel`, `.panel-raised`, `.panel-popover`, `.stage`) | `white` or `ivory` + `line` + `shadow-float` |
| Text: primary / secondary / fine | `ink-text` / `ink-muted` / `ink-faint` | `text` / `muted` / `faint` |
| Hairline / stronger / field, axis | `ink-line` / `ink-line-strong` / `ink-line-field` | `line` / `line-strong` / `line-field` |
| Gold as words, a link, a small mark | `accent` (or `gold-light`) | `accent-ink` |
| Gold as a mark (rule, live dot, icon, nav underline) | `gold` = `accent-mark` | `accent-ink` (or `gold` when it sits on ink) |
| Gold as a fill under words | `cta` + `on-cta` (primary button), `accent` + `on-accent` | `accent-fill` + `obsidian` (never ivory words on gold) |
| Confirmed | `ok-bright` | `ok` (mark), `ok-ink` (text), `ok-soft` (tint) |
| Needs a person | `attn` (text or mark; glyph on it `on-attn`), `attn-fill` + `text` (a chip) | `attn-soft` chip + `text` words, `attn-ink` (text), `attn-strong` (a lone dot) |
| Failed | `err-bright` | `err` (mark), `err-ink` (text), `err-soft` (tint) |
| Pending | `neutral` | `muted` text on `neutral-soft` |
| A dark fill that must stay dark in light | `obsidian`, `graphite` + `ivory` words, or `.stay-dark` on the element | same |

### 2.2 Accent (gold, the one accent)

| Token | Dark / light | Role |
|---|---|---|
| `accent` | #c4a66a / #7f6127 | Gold that must be read on ink: words, links, small marks (light: accent-ink) |
| `gold` = `accent-mark` | #c4a66a / #9a7a3c | Gold as a mark: rules, live dots, icons, the nav underline (3.8:1 on page in light) |
| `gold-light` | #d6b878 / #7f6127 | Gold words on ink a step lighter (hover) |
| `on-accent` | #0c0d10 / #fbf9f5 | Words on an `accent` fill (8.3 / 5.5) |
| `cta`, `cta-hover`, `on-cta` | gold pill, obsidian words / obsidian pill (#16181d → #2b2f37), ivory words | The primary button on ink |
| `accent-fill` (fixed) | #c4a66a | The brand gold as a fill under obsidian words, a thick rule, a logo mark. Never text on light (2.2:1) |
| `accent-ink` = `gold-ink` (fixed) | #7f6127 | Gold as text on light: page 5.5, white 5.8, ivory 5.1, pane 4.8. Never on dark (3.4) |
| `accent-soft` = `gold-soft` (fixed) | #efebe2 | A quiet **neutral** tint (selected row, tile). It used to be a gold tint that looked identical to the amber "needs a person" tint (ΔE00 1.7); it is no longer gold |

### 2.3 Ink surfaces (surface tokens) — contrast in 11.1

`ink-950` #0c0d10 / #fbf9f5 · `ink-900` #16181d / #ffffff · `menu` #121418 / #f4f0e8 · `band` #16181d / #f4f0e8 ·
`ink-800` #1c1f25 / #f7f4ee · `ink-700` #23262d / #efebe2. Text: `ink-text` #f4f0e8 / #16181d, `ink-muted` #a7a39a /
#55524b, `ink-faint` #928e85 / #6b675f. Lines: `ink-line` #2e323a / #e3ded3, `ink-line-strong` #3b3f48 / #cfc9bc,
`ink-line-field` #686d77 / #8a8373 (≥ 3:1 for field borders and chart axes on ink-950…800).

### 2.4 Light surfaces (fixed tokens)

| Token | Hex | Role |
|---|---|---|
| `page` | #fbf9f5 | The light page: light sections in both themes (`<Section tone="page">` and `tone="ivory"`) |
| `ivory` | #f4f0e8 | Panels, bands, callouts on light |
| `white` | #ffffff | A card on the page |
| `pane` | #efebe2 | Table header bands |
| `well` | #ebe6dc | The well behind the call's checks |
| `line` / `line-strong` / `line-field` | #e3ded3 / #cfc9bc / #8a8373 | Hairlines / a stronger hairline, secondary-button border / field border, chart axis (3.6:1) |
| `text` | #16181d | Headings, body, links (16.9 on page) |
| `muted` | #55524b | Leads, second lines (7.4) |
| `faint` | #6b675f | Fine print, times (5.4; 4.95 on ivory) |
| `obsidian` / `graphite` / `graphite-hover` | #0c0d10 / #16181d / #2b2f37 | Brand constants: dark fills on light (the obsidian pill), text on gold |

### 2.5 Status (never colour alone: glyph + word; gold is never a status)

| Family | On ink (dark / light theme) | Mark on light | Tint / chip on light | Text on light | Meaning |
|---|---|---|---|---|---|
| Confirmed | `ok-bright` #6e9bf2 / #2b63c9 | `ok` #2b63c9 | `ok-soft` #e6ecf9 | `ok-ink` #2754a6 | Confirmed, done, written back |
| Needs a person | `attn` #f59e0b / #8a5a00; chip `attn-fill` #f59e0b / #f2b544 | `attn-strong` #c27f00 | `attn-soft` **#f2b544 chip with `text` words** (9.7) | `attn-ink` #8a5a00 | Mismatch, follow-up, review |
| Failed | `err-bright` #e9655d / #b4302a | `err` #b4302a | `err-soft` #f9e8e7 | `err-ink` #b4302a | Technical failure, form error |
| Pending | `neutral` #8b9099 / #5f6670 | `neutral` | `neutral-soft` #ece9e3 | `muted` | Scheduled, in progress, no answer |

Blue is confirmed (no green). "Needs a person" on light is a light amber chip with dark words (not a pale tint): on
light, dark amber, dark red and gold-ink collapse for deuteranopes, so the amber is separated from them by lightness.
Red on ink is #e9655d (the research's #e5534b fails 4.5:1 on ink-800/700 as text).

### 2.6 Old names, remapped (kept so existing code works; do not use in new code)

| Old name | Now | | Old name | Now |
|---|---|---|---|---|
| `royal` (fixed) | #16181d graphite | | `menu-text` / `menu-faint` / `menu-line` (surface) | #c9c5bc / #928e85 / #2e323a |
| `royal-hover` (fixed) | #0c0d10 | | `menu-2` / `menu-3` (surface) | #1c1f25 / #23262d (light: #ffffff / #f7f4ee) |
| `royal-soft` (fixed) | #efebe2 | | `royal-text` / `royal-faint` / `royal-line` (surface) | #c9c5bc / #928e85 / #2e323a |
| `royal-50` / `100` / `200` (fixed) | #f7f4ee / #ece7dc / #dcd5c6 (warm tiles) | | `gold` / `gold-soft` / `gold-ink` | = `accent-mark` / `accent-soft` / `accent-ink` |
| `royal-400` (fixed) | #8a8373 (decorative mark, 3.6:1 on page) | | `royal-bright` (surface) | #b8bfcb cool silver / #5f6670 |

`<Section tone="royal">` still works: a flat graphite band (`on-dark on-royal`, background `band`), ivory in light.

### 2.7 Contrast on light (WCAG 2.1; text ≥ 4.5:1, marks ≥ 3:1)

| Text | page | ivory | pane | white |
|---|---|---|---|---|
| `text` | 16.9 | 15.6 | 14.9 | 17.8 |
| `muted` | 7.4 | 6.9 | 6.6 | 7.8 |
| `faint` | 5.4 | 5.0 | 4.7 | 5.6 |
| `accent-ink` | 5.5 | 5.1 | 4.8 | 5.8 |
| `ok-ink` | 6.9 | 6.4 | 6.1 | 7.2 |
| `attn-ink` | 5.6 | 5.2 | 5.0 | 5.9 |
| `err-ink` | 5.9 | 5.4 | 5.2 | 6.2 |
| `line-field` (mark) | 3.6 | 3.3 | 3.2 | 3.8 |

Chips: `text` on `attn-soft` 9.7, `ok-ink` on `ok-soft` 6.1, `err-ink` on `err-soft` 5.2, `muted` on `neutral-soft`
6.4. `accent-fill` (gold) is 2.2:1 on page: never text or a lone mark on light.

## 3. Type

**Geist** (variable 100–900; `font-sans`) for everything. **Geist Mono** (`font-mono`) for data, timestamps,
chapter numerals and tabular figures where a monospace reads better. No serif, no italics in headings: `font-serif` is
kept as a name and points at Geist. An `<em>` inside a display/title heading renders upright at weight 400 in the
accent colour (`accent` on ink, `accent-ink` on light).

| Utility (size) | Class (size + colour) | Size | Line / tracking / weight | Use |
|---|---|---|---|---|
| `text-display` | `.display` | 44 → 104px | 0.98 / −0.045em / 600 | The page's h1, once |
| `text-title` | `.title` | 34 → 64px | 1.04 / −0.04em / 560 | Section h2 |
| `text-numeral` | `.numeral` (tabular) | 44 → 84px | 0.92 / −0.05em / 500 | A big figure ("36"), with a label under it |
| — | `.chapter` > `.chapter-num` | mono 13px + 12px caps | | `<p class="chapter"><span class="chapter-num">01</span>Align</p>` → "01 ── ALIGN" |
| `text-heading` | `.h-card` | 20px | 1.3 / −0.012em / 600 | Card and column h3 |
| `text-lead` | `.lead` (muted, max 40rem) | 18 → 21px | 1.5 | Intro under a headline |
| `text-body` | body default | 16px | 1.6 | Paragraphs |
| `text-small` | `.fine` (faint) | 14px | 1.5 | Captions, fine print, footer |
| `text-label` | `.eyebrow` (uppercase, muted) | 12px | 1.4 / +0.08em / 600 | Labels over headings, column titles |
| `text-stat` | `.stat` (tabular) | 36 → 56px | 1 / −0.04em / 500 | Big numbers in sans (product UI) |
| `text-ui` | — | 13px | 1.4 | Dense product UI: a call row, a panel header, a tooltip |
| `text-micro` | — | 11px | 1.3 | Axis ticks, timestamps, "Example" tags |

`.h-display` and `.h-section` are kept as aliases of `.display` and `.title` (older components).

Sizes in the arrows grow with the window from 360px to 1440px (`clamp` with a rem part, so browser zoom still works).
Headings use `text-wrap: balance`. Keep lines under ~70 characters.

## 4. Space and grid

- Container: `.shell` (max 1280px; side padding 20px, 32px from 768px, 40px from 1280px).
- Grid: 12 columns from `md`, `gap-x-8` (32px); single column on phones. Typical splits: 5/7 (headline / content),
  4/8, 6/6, 3×4 for three cards.
- Sections: `.section` (64px → 120px vertical padding) or `.section-tight` (48px → 80px). Or use the `<Section>`
  component: `<Section id="…" tone="page|ivory|pane|dark|night|royal" light="royal|gold|both" grain tight flush bleed
  divided labelledBy="…">` (`flush`: no vertical padding; `bleed`: no `.shell`; `light`/`grain` on dark tones only).
- Rhythm: ink (`night`/`dark`) for the hero and the live visuals, `ivory` (or `page`) between them for editorial
  breathing room. `divided` draws a hairline when two same-toned sections meet.
- Spacing steps: 4, 8, 12, 16, 24, 32, 40, 56, 80px. Heading → lead 24px; lead → content 40–56px.
- Header: fixed, 64px; `html` has `scroll-padding-top: 5.5rem` so anchors land below it. A page without a full-bleed
  hero gives `<main>` `pt-16`.

## 5. Components

### Buttons (`.btn` + one variant) — all pills

| Class | On light | On ink (`.on-dark`, `.on-night`, dark header, `.stay-dark`) | Use |
|---|---|---|---|
| `.btn-primary` | Obsidian fill, ivory words | `cta`: gold fill, obsidian words (light theme: the obsidian pill) | The one main action of a view ("Book a call") |
| `.btn-light` | — | `ink-text` fill, `ink-950` words (ivory pill; obsidian pill in light) | Main action on ink when gold is already used nearby |
| `.btn-secondary` | Transparent, `line-strong` border | — | Second action on light |
| `.btn-on-dark` | — | `ink-text` outline (28%) | Second action on ink |
| `.btn-ghost` | Obsidian words, underline on hover | `gold-light` words | Inline "See how it works →" |

Sizes: default 44px; `.btn-sm` 36px (header); `.btn-lg` 48px. Radius 999px (`.btn-pill` adds side padding for hero
CTAs). Sentence case, a verb first, ≤ 3 words. One primary per view.

### Fields

`.field-label` above, `.field` (44px min, `line-field` border (3.6:1), 4px radius; focus: obsidian border + soft gold ring; on ink use `ink-line-field`),
`.field-error` below in `err-ink`, with `aria-invalid="true"` and `aria-describedby` on the field. Placeholders are
examples, never the label.

### Cards and lists

- `.card`: `page`, 1px `line` border, square corners, no shadow, 24px → 32px padding.
- `.hairlines` on a list: rows separated by hairlines (one above the first, one below the last). Prefer this to cards
  for three or more parallel items.
- `.rule` (hairline `<hr>`), `.rule-gold` (32×2px gold rule, at most one per section).
- No icon tile on every card. An icon only when it carries meaning (a status, a channel).

### Status marks

`<span class="status status-ok"><CheckIcon/> Confirmed</span>`; also `status-attn` (the #f2b544 amber chip with dark
words), `status-err`, `status-pending`.
Round (999px): the only rounded shapes besides live dots. Icons 14px (lucide `Check`, `AlertTriangle`, `X`, `Clock`).

### Live dot

`<span class="live-dot is-live" />`: 8px gold dot; `is-live` adds a soft ping (off with reduced motion). Pair it with
a word ("Live", "On a call").

### Header and footer

- Header: `<Navigation current="home|eon" hero="dark|light" />`. `hero="dark"` (surface tokens, so it follows the
  theme): transparent with ivory words over a night/dark hero, solid obsidian with an `ink-line` hairline once the page
  scrolls (gold pill "Book a call"); in light, obsidian words on the light page and the obsidian pill. The theme switch
  (`<ThemeToggle />`) sits before the CTA on desktop and above the CTA in the phone menu.
  `hero="light"` (default): transparent, then solid `page` with a hairline (obsidian pill). A full-bleed hero starts at the
  very top (no `pt-16` on `<main>`) and pads its content below the 64px header. The current page or section gets a 2px gold rule and `aria-current`. Below
  1024px a full-screen menu (focus kept inside, Escape closes, focus returns to the toggle).
- Footer: `stay-dark on-night` (obsidian in **both** themes, the brand anchor) with grain; logo, one line, four columns
  (Company, Eon, Contact, Legal) with `.eyebrow` titles, an `ink-line` hairline above the copyright.
- Logo: `<BrandLogo tone="royal|white" className="h-6" />`: obsidian on light (`royal`, the old value name), `ink-text`
  on ink (`white`: ivory in dark, obsidian in light, ivory inside `.stay-dark`). The PNG is used as a mask, filled with a token. Favicon and og-image are obsidian, ivory and gold.

### Links between pages

Write full paths with the helpers in `src/app/links.ts`: `homeHref('contact')` → `/#contact`,
`eonHref('demo')` → `/eon/#demo`. `useInPageLinks()` (call it once per page) scrolls smoothly when the link points at
the current page and leaves other links to the browser; arriving with a hash, it lands on the section.

Home section ids linked from elsewhere: `approach`, `impact` (Results), `testimonials` (Clients), `contact`.
Eon section ids: `overview`, `demo`, `how-it-works`, `capabilities`, `integrations`, `languages`, `use-cases`,
`safeguards`, `rollout`, `contact-cta`.

## 6. Motion

Motion is how the page shows that things *happen*: a list being worked through, a check being ticked, a line drawing,
a number counting, a call going on. It is purposeful and quiet, and it never moves the layout.

### 6.1 Values (tokens in `index.css`)

| Token | Value | Use |
|---|---|---|
| `--ease-standard` | cubic-bezier(0.2, 0.7, 0.2, 1) | Everything that arrives or responds |
| `--ease-draw` | cubic-bezier(0.16, 1, 0.3, 1) | A line drawing, a bar growing, a number counting |
| `--duration-fast` | 200ms | Hover, focus, colour |
| `--duration-base` | 300ms | A tab, a mark changing state, a note folding open |
| `--duration-slow` | 500ms | A reveal, a row arriving |
| `--duration-draw` | 900ms | A line or an arc drawing itself (a count: 800ms) |
| `--reveal-distance` | 12px | Rise of a reveal (8–16px allowed) |
| `--stagger-step` | 70ms | Between two children of a `Stagger` |

### 6.2 What moves, what never moves

- **Builds in, once**, when the reader reaches it: rows and lists (`Stagger`), a figure or product fragment (`Reveal`),
  a line or an arc (`DrawPath`, `DrawRule`), a number (`CountUp`), bars (`MiniBars`), checks (`CheckRows`).
- **Lives quietly**: one looping product moment per view at most (`CallTicker`, `ListRows loop`), paused off-screen
  and in a hidden tab. The live dot pings only while something is live.
- **Responds**: hover and focus. A card that is a link lifts 2px and its hairline darkens (`.lift`); an arrow nudges
  3px (`ArrowRight`/`ArrowUpRight` from lucide, or `.nudge`); a gold rule extends (2rem → 3rem) on its card's hover; a
  text link's underline draws (`.underline-draw`).
- **Lives and reacts** (section 11): live canvases, pinned scroll stories, ≤ 4° tilt, hover tooltips.
- **Never**: headings and paragraphs fading in one by one, parallax for its own sake, scroll-jacking, flashy infinite
  loops, bouncing easing, anything over 16px of entrance travel, anything that shifts other content (reserve the
  space: fixed heights, `CountUp` reserves its final width).
- The first screen: at most one entrance (the hero's product moment); the headline is there at once.

### 6.3 Reduced motion

With `prefers-reduced-motion: reduce` every entrance is in its final state at once (CSS and the hooks both say so),
loops show one finished state (`CallTicker`: a finished call; `ListRows`: the finished list), counts show their
value, lines are drawn, nothing lifts or nudges. Print shows the final state too.

### 6.4 Motion toolkit (`src/app/components/motion`, import from `../motion` or `@/app/components/motion`)

| Name | Use |
|---|---|
| `useInView(opts?)` → `[ref, inView]` | IntersectionObserver; `once` (default true), `threshold` (0.2), `rootMargin` ('0px 0px -8% 0px'), `initial` |
| `useActive(opts?)` → `[ref, active]` | On screen *and* tab visible: run or pause a loop |
| `usePageVisible()` / `usePrefersReducedMotion()` | The tab's visibility / the visitor's motion setting (live, SSR-safe) |
| `<Reveal as delay distance fade>` | Fade + 12px rise, once. `fade` for large blocks and screens |
| `<Stagger as step delay>` | Its children reveal 70ms apart (12 steps max). For rows, lists, cards in a row |
| `<InView as>` | A trigger with no motion of its own (`.draw-scope`): for `.draw` / `.draw-x` inside it |
| `<CountUp value prefix suffix duration delay from>` | "40%", "25x", "36", "1,250", "1.5"; tabular, width reserved |
| `<DrawPath d delay scoped …svg props>` | An SVG path drawing itself (`pathLength=1`); colour via `stroke-*` class |
| `<DrawRule className delay scoped>` | A rule extending from the left: `bg-gold h-0.5 w-8`, `bg-line h-px w-full` |

CSS classes (the hooks only add `.is-in`): `.reveal`, `.reveal-fade`, `.stagger`, `.draw` (needs `pathLength="1"`),
`.draw-x`, `.draw-scope`, `.count`, `.lift`, `.nudge`, `.underline-draw`; variables `--reveal-delay`, `--reveal-y`,
`--stagger-step`, `--stagger-delay`, `--draw-delay`. Entrances are CSS animations with fill `backwards`, so `.lift`
and other transitions on the same element keep working.

### 6.5 Product fragments and illustration atoms (`src/app/components/visuals`, `eon/CallTicker.tsx`)

Each looks like the Eon platform (same marks, chips, figures, rules), has `tone="light|dark"`, and shows its final
state with reduced motion. Fictional data only; put `<p className="vx-example">Example</p>` above any figures a reader
could take as real.

| Name | One line |
|---|---|
| `<CallTicker variant="light\|dark">` | A call card looping through four fictional calls (header, two turns, checks, result). Max 448px, fixed height |
| `<StatusMark status size tone label>` | The round mark: confirmed tick, mismatch "!", pending ring, failed cross; `label` adds the word |
| `<CheckRows rows title tone step>` | The call's checks, ticked one by one when seen; the difference folds open in amber ink |
| `<CountTile label value sub tone theme delay>` in `.vx-counts` | A dashboard figure; tiles split by hairlines |
| `<LanguageChips languages more tone>` | The platform's chips: the five proven languages ticked, optional plain "36 languages" |
| `<RecordNote record meta lines tone>` | The note written back to the record; "Writing back…" turns to "Written back" |
| `<ListRows rows title tone loop>` | The day's list worked through: Scheduled → Calling → result; count and gold line follow |
| `<MiniBars days tone height legend words>` | Calls per day by how they ended: thin stacked bars that grow in |
| `<DotMap origin to region tone labels>` | Dotted world (or `region="emea"`) with gold cities and arcs drawing from one origin |
| `.vx-tile` (+ `--ivory`, `--gold`, `--ok`, `--attn`, `--dark`) | The flat tinted ground an atom sits on |

## 7. Depth and shape

On light grounds: lines, not shadows; a product render lifted off the paper may use `shadow-float`. On ink: depth
(11.2); in the light theme the ink shadows become soft paper shadows by themselves.
Radii: controls 4px (`rounded-control`), popovers 8px, panels 12px (`rounded-panel`), the big stage 16px; pills
(`.btn-pill`) and status marks round. No blur except the header; no glassmorphism.

## 8. Copy rules

- Section headline ≤ 8 words. Intro ≤ 25 words. Card text ≤ 15 words. No paragraph over 3 lines on desktop.
- Sentence case everywhere (headings, buttons, nav). No exclamation marks.
- Plain, specific words. Numbers and concrete nouns ("36 languages", "writes the result back") over claims.
- Banned: revolutionary, seamless, cutting-edge, unlock, empower, leverage, game-changing, next-gen, supercharge,
  effortless, world-class.
- Aletheon is a consulting company (Align, Prepare, Operate). Eon is its phone agent, its first product.
- Facts about Eon come from the product documents only. Calls are not recorded; the written conversation is kept.

## 9. Disclosure

- Never name vendors or systems (no booking-platform or telephony-provider names). Say "your CRM" or "your booking
  system".
- Never name clients in Eon copy. Demo calls use fictional names (Atlas Travel, Cedar Travel, Hotel Marlowe,
  Hotel Altamar).
- Client logos and testimonials appear only where the client agreed, on the home page.

## 10. Accessibility checklist

- Text ≥ 4.5:1 (large ≥ 3:1); the token pairs above pass. Never `accent`/`gold` itself as text on a light background (use `accent-ink`).
- Focus: 2px obsidian outline, 3px offset; `accent` on ink (`on-dark`, `on-night`, the dark header, `.stay-dark`):
  gold in dark (8.3:1), accent-ink in light (5.5:1). Never remove it. Selection: `accent-fill` with obsidian words.
- Both themes: every token pair in 2.7 and 11.1 passes in dark and in light; check a new component in both.
- One `h1` per page; sections are `<section>` with `aria-labelledby` their `h2`.
- Skip link (`.skip-link`) to `#main` on every page.
- Touch targets ≥ 44px. Icons that carry meaning have text; decorative ones `aria-hidden`.

## 11. Cinematic system

### 11.1 Ink surfaces and text (surface tokens in `index.css`; dark / light theme)

| Token | Dark / light | Role |
|---|---|---|
| `ink-950` | #0c0d10 / #fbf9f5 | The deepest ground: hero, live-visual sections (`<Section tone="night">`, `.on-night`) |
| `ink-900` | #16181d / #ffffff | A panel (`.panel`), the stage (`.stage`) |
| `menu`, `band` | #121418, #16181d / #f4f0e8 | `<Section tone="dark">`, `<Section tone="royal">` |
| `ink-800` | #1c1f25 / #f7f4ee | A raised panel (`.panel-raised`), an active row, a bubble |
| `ink-700` | #23262d / #efebe2 | Popover, tooltip, a pressed control (`.panel-popover`) |
| `ink-text` / `ink-muted` / `ink-faint` | #f4f0e8 / #a7a39a / #928e85 — #16181d / #55524b / #6b675f | Text on ink |
| `ink-line` / `ink-line-strong` / `ink-line-field` | #2e323a / #3b3f48 / #686d77 — #e3ded3 / #cfc9bc / #8a8373 | Hairline / popover or hovered border / field, axis |
| `accent`, `gold` | #c4a66a — #7f6127, #9a7a3c | Gold words / gold marks |
| `royal-bright` | #b8bfcb / #5f6670 | A second series or speaker on ink |
| `ok-bright`, `attn`, `err-bright`, `neutral` | #6e9bf2, #f59e0b, #e9655d, #8b9099 — #2b63c9, #8a5a00, #b4302a, #5f6670 | Status on ink |

Contrast (WCAG 2.1; text ≥ 4.5:1, marks ≥ 3:1), dark / light:

| Token | ink-950 | ink-900 | menu | ink-800 | ink-700 |
|---|---|---|---|---|---|
| `ink-text` | 17.1 / 16.9 | 15.6 / 17.8 | 16.2 / 15.6 | 14.5 / 16.2 | 13.3 / 14.9 |
| `ink-muted` | 7.7 / 7.4 | 7.1 / 7.8 | 7.3 / 6.9 | 6.6 / 7.1 | 6.0 / 6.6 |
| `ink-faint` | 6.0 / 5.4 | 5.4 / 5.6 | 5.6 / 5.0 | 5.1 / 5.1 | 4.6 / 4.7 |
| `accent` | 8.3 / 5.5 | 7.6 / 5.8 | 7.9 / 5.1 | 7.1 / 5.3 | 6.5 / 4.8 |
| `gold-light` | 10.2 / 5.5 | 9.3 / 5.8 | 9.6 / 5.1 | 8.6 / 5.3 | 7.9 / 4.8 |
| `ok-bright` | 7.1 / 5.4 | 6.5 / 5.6 | 6.7 / 5.0 | 6.0 / 5.1 | 5.5 / 4.7 |
| `attn` | 9.0 / 5.6 | 8.3 / 5.9 | 8.6 / 5.2 | 7.7 / 5.4 | 7.1 / 5.0 |
| `err-bright` | 6.0 / 5.9 | 5.5 / 6.2 | 5.7 / 5.4 | 5.1 / 5.6 | 4.7 / 5.2 |
| `neutral` | 6.1 / 5.5 | 5.5 / 5.8 | 5.7 / 5.1 | 5.1 / 5.3 | 4.7 / 4.9 |
| `royal-bright` | 10.5 / 5.5 | 9.6 / 5.8 | 10.0 / 5.1 | 8.9 / 5.3 | 8.2 / 4.9 |
| `menu-text` | 11.3 / 7.4 | 10.3 / 7.8 | 10.7 / 6.9 | 9.6 / 7.1 | 8.8 / 6.6 |
| `gold` (mark) | 8.3 / 3.8 | 7.6 / 4.0 | 7.9 / 3.5 | 7.1 / 3.7 | 6.5 / 3.4 |
| `ink-line-field` (mark) | 3.7 / 3.6 | 3.4 / 3.8 | 3.5 / 3.3 | 3.2 / 3.4 | 2.9 / 3.2 |

Fields and axes sit on ink-950…800 (not on a popover). Buttons: obsidian on the gold `cta` 8.3, ivory on the obsidian
`cta` 15.6; the "needs a person" chip (`attn-fill` + `text`) 8.3 / 9.7.

### 11.2 Depth, light, grain

- Elevations on ink: `.panel` (ink-900, `shadow-panel`), `.panel-raised` (ink-800, `shadow-raised`), `.panel-popover`
  (ink-700, 8px, `shadow-popover`); `.stage` = the one big render of a section (16px, deepest shadow, overflow hidden).
  Each has a 1px hairline, a 1px top-edge inner highlight (dark only) and a long soft shadow. In the light theme they
  are white cards with `#e3ded3` hairlines and soft paper shadows. `.panel-head` = a panel's header bar.
- Light washes are **retired** (no gradients, no glows): `.light-gold`, `.light-royal`, `<Section light>` and
  `.spotlight` / `useSpotlight` / `<Tilt spotlight>` are kept as no-ops so old markup renders flat. Do not use them.
- `.grain` (or `<Section grain>`): film noise at 5% under the content (`--grain-alpha`, 0 in the light theme);
  `--grain-opacity` to adjust.
- `.example-tag` (`--light` on light grounds): the "Example" / "Live demo" pill every live visual carries.

### 11.3 Engine (`src/app/components/engine`, import from `@/app/components/engine`)

| Name | Use |
|---|---|
| `useCanvas(draw, { animate, staticTime, maxDpr, clear, rootMargin })` → `{ ref, invalidate }` | 2D canvas: DPR ≤ 2, ResizeObserver, one rAF loop, paused off-screen and in a hidden tab; `draw({ ctx, width, height, dpr, px, time, dt, frame, reduced, palette })`. Reduced motion: one frame at `staticTime`. `crisp(v, px)` snaps a hairline. Put `className="canvas-fill"` on the canvas inside a positioned box |
| `readPalette()`, `withAlpha(color, a)` | Palette tokens from CSS variables for canvas (never a hex in a canvas); `theme`, `accent`, `accentMark`, `accentFill`, `accentInk`, `ink*`, status and the remapped old names. Follows the theme (cached per theme); `useCanvas` repaints every canvas when the theme changes. Rebuild anything you cached from it (an offscreen layer) when `palette.theme` changes |
| `useScrollProgress(ref, { mode, reducedValue })` → 0..1 | `mode: 'pin'` (default, a tall wrapper with a sticky stage) or `'through'`; native scroll, passive, rAF-throttled. Reduced motion → 1. `useScrollProgressEffect(ref, cb)` without re-renders |
| `usePointer(ref)` → `{ x, y, nx, ny, inside, enabled }` | Normalised pointer (0..1, and −1..1 from centre), fine pointers only |
| `useSpotlight(ref, …)` | Retired (glows are banned): `.spotlight` draws nothing |
| `<Tilt max as className>` | Leans ≤ 4° towards the cursor, springs back (`--ease-settle`); off on touch and with reduced motion (`spotlight` is ignored) |
| `<Pinned length stackedBelow stacked className stageClassName>{(p) => …}</Pinned>` | Scroll story: `length` × 100svh wrapper, sticky full-height stage. Below `stackedBelow` px (default 768) and with reduced motion it renders `stacked` (default `children(1)`) in normal flow. Put the tone (`on-dark on-night`) on `className`; the stage sits under the 64px header |
| `useMediaQuery(q)`, `useFinePointer()`, `usePinnedMode(stackedBelow)` | Live media checks |

Rules: 60 fps; one rAF loop per canvas; pause off-screen and in a hidden tab; draw with palette tokens; canvases
`aria-hidden` with a text alternative next to them (or `role="img"` + label); everything readable without the canvas.
Reduced motion: no loops, no scroll-driven movement, no tilt — a composed final frame or a stacked
layout. Cursor effects only on `(hover: hover) and (pointer: fine)`. No heavy libraries (no three.js, no GSAP); JS
budget ≤ ~110 kB gzip per page.

### 11.4 Signature components (`src/app/components/signature`, fixed APIs)

| Component | Props | What |
|---|---|---|
| `LiveCallMap` | `className?`, `density?: 'hero' \| 'section'` | Calls going out on a world/EMEA map in real time. Fills its parent's width at 16:10 (hero) or 2:1 (section); transparent, on ink |
| `CallConsole` | `className?`, `scenario?: 'hotel-fr' \| 'hotel-tr' \| 'hotel-it' \| 'hotel-ar'` | A large live call panel (header, conversation, waveform, checks) looping one call. A `.stage`; 16:11 from md |
| `Waveform` | `className?`, `speaker?: 'eon' \| 'other' \| 'idle'` | Canvas voice waveform; fills its box (default `h-12 w-full`) |
| `LiveDashboard` | `className?` | A dark live Eon operations dashboard (ticking counters, bars by day, call feed, hover tooltips). A `.stage`; 16:10 from md |
| `CallStory` | `progress: number`, `className?` | The four moments (list → call → checks → written back) at a scroll progress 0..1; pure function of `progress`; fills its parent |

Each carries its own "Example"/"Live demo" tag and text alternative, uses fictional data only, and shows a composed
final state with reduced motion.

## 12. Light and dark

Owner decision, 2026-12-08. **Light is the default** for every first visit (changed from dark the same day, after the owner saw both; the OS preference is not followed). A
visitor can switch to dark with the sun/moon switch in the header (desktop bar and the phone menu); the choice is
kept in `localStorage` (`aletheon-theme` = `light` | `dark`) and applies to every page, the legal pages included.

Light is "the brand with the lights on": the same layout, Geist and gold. Ink sections become light (night → the
page #fbf9f5, dark and royal bands → ivory #f4f0e8), panels become white cards with #e3ded3 hairlines, text #16181d /
#55524b, gold as text #7f6127, gold marks #9a7a3c, the primary button the obsidian pill. The **footer stays obsidian**.
Canvases (map, dashboard, waveform, call story) redraw in light colours.

**How it works**

- `<html data-theme="dark|light">`. An inline script in the `<head>` of `index.html`, `eon/index.html` and the two
  legal pages sets it from storage **before the first paint** (no flash), with `color-scheme` and
  `<meta name="theme-color">` (#0c0d10 / #fbf9f5).
- `src/styles/index.css`: the surface tokens hold the dark values in `@theme`; `[data-theme='light']` redefines them;
  `[data-theme='light'] .stay-dark` puts the dark values back. Keep the three lists in step.
- `src/app/theme.ts`: `getTheme()`, `setTheme(t)`, `toggleTheme()`, `useTheme()` → `[theme, setTheme]`,
  `onThemeChange(cb)` → unsubscribe, the `aletheon:theme` window event (`detail.theme`). Switching needs no reload,
  cross-fades colours for 240ms (none with reduced motion) and follows other open tabs.
- `<ThemeToggle withLabel? surface="ink|light" />`: a real `<button>` named "Light mode" with `aria-pressed`, a 44px
  target around a 56×28 track; the knob sits under the theme in force.

**Rules for components**

1. Style ink surfaces only with surface tokens (2.1, 11.1), and light-in-both-themes surfaces only with fixed tokens.
   Then a component needs no theme code at all. Avoid `[data-theme]` selectors in component CSS.
2. Never `#fff`, `white` or `ink-950` for words or glyphs on a coloured fill: use the fill's partner (`on-accent`,
   `on-cta`, `on-attn`, `text` on `attn-fill`/`attn-soft`).
3. A dark thing that must stay dark in light (the footer, a deliberately dark product window): add `.stay-dark` to its
   root. It also keeps the gold focus ring and the gold primary button inside.
4. A dark fill on a light surface (an "Eon" node in a diagram): `graphite`/`obsidian` + `ivory`, not `ink-*`.
5. Images drawn for dark (white logos) need a light version or a mask filled with `ink-text`.
6. Canvases read `palette` in the draw call; key any cached layer on `palette.theme`.
7. Check every change in both themes, at 1440 and 390.

