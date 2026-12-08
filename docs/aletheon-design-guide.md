# Aletheon design guide

The design system of aletheon.ai (the consulting home page `/` and the Eon product page `/eon/`). It shares its palette
and type with the Eon platform (`Eid-travel/hotel-reservation-confirmation/static/css/palette.css` and `tokens.css`), so
the website and the product look like one company.

| What | Where |
|---|---|
| Tokens, type, shared component classes | `src/styles/index.css` |
| Font files and licence | `src/assets/fonts/` (Instrument Sans, SIL OFL), `src/styles/instrument-sans.css` |
| Legal pages (plain HTML) | `privacy-policy.html`, `terms-of-service.html`, `src/styles/legal.css` |
| Header, footer, logo | `src/app/components/Navigation.tsx`, `Footer.tsx`, `BrandLogo.tsx` |
| Section wrapper | `src/app/components/Section.tsx` |
| Motion (hooks and triggers) | `src/app/components/motion/` (CSS in `index.css`) |
| Illustration atoms, UI fragments | `src/app/components/visuals/` (`visuals.css`), `src/app/components/eon/CallTicker.tsx` |
| Links between pages | `src/app/links.ts`, `src/app/useInPageLinks.ts` |

## 1. Principles

1. **Corporate, calm, typographic.** A confident grid, generous whitespace, 1px hairlines, flat surfaces. Think of a
   top-tier consultancy site, with a product page as crisp as the platform.
2. **Real product as proof.** The Eon call screen (a scripted replay) is the main visual. Where a fact can be shown as a
   piece of the product's interface (a status row, a check list, a dashboard figure, a note written back, a language
   chip, a call card), show that piece instead of a sentence. No stock illustration, no generic "AI dashboard".
3. **Less text.** Short headlines, short intros, one idea per card. Numbers and concrete nouns over claims.
4. **One palette.** Royal for action, deep ink for dark surfaces, gold as a rare accent, neutral greys for everything
   else, four status colours that keep their meaning.
5. **No AI-generated tells.** No radial glows, gradient meshes, animated beams, glassmorphism, "New" pill badges,
   gradient text, emoji, blobs, decorative icon tiles on every card, scroll fade-ins on every block, or thin weight-300
   headlines.
6. **Accessible by default.** WCAG AA contrast, visible focus, keyboard reachable, `prefers-reduced-motion` respected,
   semantic headings, alt text, 360px to 1440px+.

## 2. Colour tokens

Defined once in `@theme` (`src/styles/index.css`); each becomes Tailwind utilities (`bg-royal`, `text-muted`,
`border-line`…). Never write a raw hex in a component. Hex below for reference.

### Brand and surfaces

| Token | Hex | Role |
|---|---|---|
| `royal` | #3b1a7a | Primary button, links, focus ring, selected state, the agent's name |
| `royal-hover` | #35196b | Hover of a royal fill |
| `royal-soft` | #f3f1f7 | A selected row or a count behind royal text. Rarely; never a section background |
| `menu` | #1a1238 | Deep ink: dark bands, the footer, the call screen's menu |
| `menu-text` | #c8c6cf | Body text on `menu` (10.5:1) |
| `menu-faint` | #9a97a7 | Fine print and labels on `menu` (6.2:1) |
| `menu-line` | #352e50 | Hairlines on `menu` |
| `gold` | #ae8128 | Accent only (see 2.3) |
| `page` | #ffffff | Default background |
| `ivory` | #f7f5f0 | Alternate sections (website only) |
| `pane` | #f7f7f8 | Panels, table header bands, the call screen's bars |
| `well` | #f5f5f7 | The well behind the call's checks |
| `line` | #e6e6ea | Hairlines, card borders |
| `line-strong` | #cdcdd4 | Field and secondary-button borders |
| `text` | #16161a | Headings and body |
| `muted` | #4f4f52 | Leads, second lines, inactive nav (7.5:1 on ivory) |
| `faint` | #6e6e71 | Fine print, times (≥4.6:1 on page, pane, ivory) |

### Status

| Family | Mark | Soft fill | Text on light | Meaning |
|---|---|---|---|---|
| Confirmed | `ok` #2b63c9 | `ok-soft` #e6ecf9 | `ok-ink` #2754a6 | Confirmed, done, written back |
| Needs a person | `attn` #e3a52e, alone `attn-strong` #c27f00 | `attn-soft` #faefd9 | `attn-ink` #725623 | Mismatch, follow-up, review |
| Failed | `err` #d13c33 | `err-soft` #f9e8e7 | `err-ink` #99312c | Technical failure, form error |
| Pending | `neutral` #7c7c7f | `neutral-soft` #efeff0 | `muted` | Scheduled, in progress, no answer |

Rules: blue is confirmed (there is no green). A mark colour (`ok`, `attn`, `err`, `neutral`) is never text: text uses
the `-ink` variant. Status is never colour alone: always an icon and a word.

### 2.3 Gold

Gold marks *where you are*, *what is live* and *what matters*: the current nav item (a 2px rule), a live dot, a thin
rule (one per section), a key numeral or highlight, an "In production" mark. More visible than before, still an
accent: never a status, never a button. As text: `gold-ink` on light grounds, `gold` or `gold-light` on the deep ink,
`gold-light` on royal. Never `gold` itself as text on a light ground (3.5:1).

### 2.4 Tints, bands and layers

Flat fills only. A very light linear tint inside an illustration tile is acceptable; radial glows never.

| Token | Hex | Role |
|---|---|---|
| `royal-50` | #f7f6fa | Lightest illustration tile (`.vx-tile`). Every text token passes, `faint` too |
| `royal-100` | #ebe8f2 | A tile or a track. Text, `muted`, `royal` only (`faint` fails) |
| `royal-200` | #d4cde2 | Decorative fills: map dots, bars at rest. Text, `muted`, `royal` only |
| `royal-400` | #9381b6 | A decorative line or mark (map arcs, the agent's rule on ink), 3.5:1 on page. Never text |
| `royal-text` | #d8d1e4 | Body text on a royal band |
| `royal-faint` | #b5a8cc | Labels and fine print on a royal band |
| `royal-line` | #5e4392 | Hairlines on a royal band; map dots on the deep ink |
| `gold-soft` | #f7f2ea | A warm illustration tile |
| `gold-ink` | #836324 | Gold as text on light grounds |
| `gold-light` | #c5a464 | Gold as text on the deep ink and on royal |
| `menu-2` | #251e42 | A raised surface on a dark band (a card, a tile: `.vx-tile--dark`) |
| `menu-3` | #2f274a | One step higher on `menu-2` (a turn, an active row) |
| `ok-bright` | #7c9ede | Confirmed blue as a *mark* on the deep ink (`ok` is too weak there). Marks only |

Bands: `<Section tone="royal">` (classes `on-dark on-royal`) is a royal feature band, white focus ring included; on it
`.lead` uses `royal-text`, `.eyebrow` and `.fine` `royal-faint`, `.hairlines` `royal-line`, `.btn-light` royal words.
At most one dark *or* royal band per page besides the footer, and a hero band. No status colours directly on royal
(`ok` 2.3:1): put product fragments on their own white or ink card.

Contrast of the new pairs (WCAG 2.1; text needs 4.5:1, marks 3:1):

| Pair | Ratio | | Pair | Ratio |
|---|---|---|---|---|
| text / royal-50 | 16.8 | | white / royal | 13.0 |
| muted / royal-50 | 7.6 | | royal-text / royal | 8.8 |
| faint / royal-50 | 4.7 | | royal-faint / royal | 5.8 |
| royal / royal-50 | 12.1 | | gold-light / royal | 5.5 |
| ok-ink / royal-50 | 6.7 | | gold (mark) / royal | 3.7 |
| muted / royal-100 | 6.8 | | gold-light / menu | 7.5 |
| faint / royal-100 | 4.2 ✗ | | gold / menu | 5.0 |
| muted / royal-200 | 5.3 | | gold-light / menu-2 | 6.6 |
| royal-400 (mark) / page | 3.5 | | gold / menu-2 | 4.5 (marks, large text) |
| royal-400 (mark) / ivory | 3.2 | | white / menu-2 | 15.6 |
| gold-ink / page | 5.6 | | menu-text / menu-2 | 9.3 |
| gold-ink / ivory | 5.1 | | menu-faint / menu-2 | 5.5 |
| gold-ink / gold-soft | 5.0 | | menu-text / menu-3 | 8.2 |
| text / gold-soft | 15.7 | | menu-faint / menu-3 | 4.9 |
| muted / gold-soft | 7.3 | | royal-200 / menu-3 | 9.0 |
| faint / gold-soft | 4.6 | | ok-bright (mark) / menu | 6.6 |
| attn-ink / gold-soft | 6.1 | | ok-bright (mark) / menu-2 | 5.8 |
| | | | attn (mark) / menu-2 | 7.2 |
| | | | err (mark) / menu-2 | 3.3 |

## 3. Type

**Instrument Sans**, self-hosted, variable 400–700 (upright and italic). No weight below 400. Headings 500 with tight
tracking; card titles 600; body 400.

| Utility (size) | Class (size + colour) | Size | Line / tracking / weight | Use |
|---|---|---|---|---|
| `text-display` | `.h-display` | 40 → 72px | 1.03 / −0.035em / 500 | The page's h1, once |
| `text-title` | `.h-section` | 30 → 48px | 1.08 / −0.03em / 500 | Section h2 |
| `text-heading` | `.h-card` | 20px | 1.3 / −0.012em / 600 | Card and column h3 |
| `text-lead` | `.lead` (muted, max 40rem) | 18 → 21px | 1.5 | Intro under a headline |
| `text-body` | body default | 16px | 1.6 | Paragraphs |
| `text-small` | `.fine` (faint) | 14px | 1.5 | Captions, fine print, footer |
| `text-label` | `.eyebrow` (uppercase, muted) | 12px | 1.4 / +0.08em / 600 | Labels over headings, column titles |
| `text-stat` | `.stat` (tabular) | 36 → 56px | 1 / −0.04em / 500 | Big numbers |

Sizes in the arrows grow with the window from 360px to 1440px (`clamp` with a rem part, so browser zoom still works).
Headings use `text-wrap: balance`. Keep lines under ~70 characters.

## 4. Space and grid

- Container: `.shell` (max 1280px; side padding 20px, 32px from 768px, 40px from 1280px).
- Grid: 12 columns from `md`, `gap-x-8` (32px); single column on phones. Typical splits: 5/7 (headline / content),
  4/8, 6/6, 3×4 for three cards.
- Sections: `.section` (64px → 120px vertical padding) or `.section-tight` (48px → 80px). Or use the `<Section>`
  component: `<Section id="…" tone="page|ivory|pane|dark|royal" tight divided labelledBy="…">`.
- Alternate `page` and `ivory` backgrounds; use `divided` (a hairline) when two page-toned sections meet. Besides the
  footer, a page may have a dark hero band and one more dark (`dark`) or royal (`royal`) band.
- Spacing steps: 4, 8, 12, 16, 24, 32, 40, 56, 80px. Heading → lead 24px; lead → content 40–56px.
- Header: fixed, 64px; `html` has `scroll-padding-top: 5.5rem` so anchors land below it. A page without a full-bleed
  hero gives `<main>` `pt-16`.

## 5. Components

### Buttons (`.btn` + one variant)

| Class | Look | Use |
|---|---|---|
| `.btn-primary` | Royal fill, white text | The one main action of a view ("Book a call") |
| `.btn-secondary` | White, `line-strong` border, text colour | Second action |
| `.btn-ghost` | Royal words, underline on hover | Inline "See how it works →" |
| `.btn-light` | White fill, ink text | Main action on `on-dark` |
| `.btn-on-dark` | White outline | Second action on `on-dark` |

Sizes: default 44px; `.btn-sm` 36px (header); `.btn-lg` 48px (mobile full-width). Radius 4px (`rounded-control`).
Sentence case, a verb first, ≤ 3 words. One primary per view.

### Fields

`.field-label` above, `.field` (44px min, `line-strong` border, 4px radius; focus: royal border + soft royal ring),
`.field-error` below in `err-ink`, with `aria-invalid="true"` and `aria-describedby` on the field. Placeholders are
examples, never the label.

### Cards and lists

- `.card`: white, 1px `line` border, square corners, no shadow, 24px → 32px padding.
- `.hairlines` on a list: rows separated by hairlines (one above the first, one below the last). Prefer this to cards
  for three or more parallel items.
- `.rule` (hairline `<hr>`), `.rule-gold` (32×2px gold rule, at most one per section).
- No icon tile on every card. An icon only when it carries meaning (a status, a channel).

### Status marks

`<span class="status status-ok"><CheckIcon/> Confirmed</span>`; also `status-attn`, `status-err`, `status-pending`.
Round (999px): the only rounded shapes besides live dots. Icons 14px (lucide `Check`, `AlertTriangle`, `X`, `Clock`).

### Live dot

`<span class="live-dot is-live" />`: 8px gold dot; `is-live` adds a soft ping (off with reduced motion). Pair it with
a word ("Live", "On a call").

### Header and footer

- Header: white bar, logo left, links (Approach, Eon, Results, Clients, Contact), "Book a call" (royal, small). A
  hairline appears once the page scrolls. The current page or section gets a 2px gold rule and `aria-current`. Below
  1024px a full-screen menu (focus kept inside, Escape closes, focus returns to the toggle).
- Footer: `on-dark`, logo and one line, four columns (Company, Eon, Contact, Legal) with `.eyebrow` titles, a
  `menu-line` hairline above the copyright.
- Logo: `<BrandLogo tone="royal|white" className="h-6" />` (the PNG used as a mask, filled with a token).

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
- **Never**: headings and paragraphs fading in one by one, parallax, cursor effects, scroll-jacking, flashy infinite
  loops, glows, blur, bouncing or springy easing, anything over 16px of travel, anything that shifts other content
  (reserve the space: fixed heights, `CountUp` reserves its final width).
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

Lines, never shadows. Surfaces are square; controls 4px; only status marks, live dots and map dots are round. No
gradients (except a barely visible linear tint inside an illustration tile), blur or translucency.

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

- Text ≥ 4.5:1 (large ≥ 3:1); the token pairs above pass. Never `gold` itself as text on a light background (use `gold-ink`).
- Focus: 2px royal outline, 3px offset; white on `on-dark`. Never remove it.
- One `h1` per page; sections are `<section>` with `aria-labelledby` their `h2`.
- Skip link (`.skip-link`) to `#main` on every page.
- Touch targets ≥ 44px. Icons that carry meaning have text; decorative ones `aria-hidden`.
