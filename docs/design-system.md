# Bloom — Design System

The visual language of GoFundMe Bloom. Its point of view: **"Causes grow when
communities tend them."** Organic, optimistic, playful — fresh and light, soft
and rounded, lots of whitespace, with a living *growth-garden* motif at its
center. The whole system lives in one cacheable stylesheet, `app.css`; every page
adds only its own page-specific layout in a small inline `<style>` block.

Everything below is defined as CSS custom properties in the `:root` block at the
top of `app.css` — that file is the source of truth. The values here are quoted
verbatim; if they ever drift, `grep app.css` wins.

## Color world: sage / peach / sky

The palette is one optimistic, growth-coded family. **Sage/mint** is the
dominant, trust-bearing color (CTAs, links, brand); **peach** is the warm,
secondary accent (energy, match callouts, "going" RSVPs); **sky** is the cool
tertiary; and a small set of confetti/petal pastels (`--bloom-pink`,
`--bloom-violet`, `--bloom-sun`) supply the playful bursts.

### Sage (dominant)

| Token | Value | Use |
|---|---|---|
| `--sage-50` | `#f2faf3` | Faintest tint, selected-tier fill |
| `--sage-100` | `#e2f4e6` | Nav hover, frequency toggle track, soft chips |
| `--sage-200` | `#c4e9cd` | Ghost-button ring, borders on tinted panels |
| `--sage-300` | `#9bd9ac` | Hover rings |
| `--sage-400` | `#67c285` | Focus outline, active ring, CTA gradient start |
| `--sage-500` | `#3da967` | CTA gradient mid, the signature green |
| `--sage-600` | `#2c8a52` | CTA gradient end, eyebrows, brand mark |
| `--sage-700` | `#236e44` | Strong text on tint, footer headings |

### Peach (warm accent)

`--peach-100 #ffeede` · `--peach-200 #ffd9bc` · `--peach-300 #ffbf94` ·
`--peach-400 #ff9f63` · `--peach-500 #f5803d`. Drives the peach button, the
"Most loved" tier flag, match/share emphasis, and the peach toast tone.

### Sky (cool accent)

`--sky-100 #e3f2fb` · `--sky-200 #bfe2f6` · `--sky-300 #8fcbef` ·
`--sky-400 #54acdf` · `--sky-500 #2f8fc9`. Used in gradient meshes and the sky
toast tone.

### Petal / confetti pastels

`--bloom-pink #ffc4d8` · `--bloom-violet #d9c4ff` · `--bloom-sun #ffe39a`. These
feed the success-state petal confetti and the gradient mesh.

### Ink, paper, lines

The text and surface neutrals are warm and green-leaning, not pure black/white:

| Token | Value | Use |
|---|---|---|
| `--ink` | `#1f3a2c` | Deep mossy near-black — primary text |
| `--ink-soft` | `#4a6356` | Secondary text |
| `--ink-faint` | `#7a9183` | Tertiary / metadata |
| `--paper` | `#fbfdf8` | Warm off-white page canvas |
| `--paper-card` | `#ffffff` | Card surface |
| `--line` | `#e6efe6` | Hairline borders |

### Gradients

Reusable multi-stop gradients are tokenized so they're applied, not re-authored:

- `--mesh-1` — a four-stop radial mesh (sun → pink → sky → sage) for soft hero
  backgrounds.
- `--grad-cta` — `135deg` sage-400 → sage-500 → sage-600; the primary-button and
  active-toggle fill.
- `--grad-peach` — peach-300 → peach-500; the peach button.
- `--grad-sky` — sky-300 → sky-500.

## Typography: Quicksand / Nunito / Inter

Three self-hosted families, each with a job. They are subset WOFF2 files served
same-origin (see `assets/fonts.css`), so there is no third-party round-trip.

| Role | Token | Family | Weights shipped | Where |
|---|---|---|---|---|
| Display | `--font-display` | **Quicksand** (rounded) | 500, 600, 700 | All headings, brand, big numbers |
| UI / sub | `--font-sub` | **Nunito** | 600, 700, 800 | Buttons, eyebrows, nav, labels, footer |
| Body | `--font-body` | **Inter** | 400, 500, 600 | Paragraph and reading text |

Each stack ends in a system fallback (`ui-rounded`, `system-ui`, `-apple-system`,
…) so text is always legible if a face is slow.

### Type scale (fluid)

Sizes use `clamp()` so they flow between mobile and desktop with no breakpoints.

| Token | Value |
|---|---|
| `--fs-900` | `clamp(2.6rem, 1.7rem + 4.4vw, 4.6rem)` — hero |
| `--fs-800` | `clamp(2.05rem, 1.5rem + 2.6vw, 3.1rem)` — section title |
| `--fs-700` | `clamp(1.55rem, 1.25rem + 1.5vw, 2.1rem)` |
| `--fs-600` | `clamp(1.25rem, 1.1rem + 0.8vw, 1.55rem)` |
| `--fs-500` | `1.12rem` |
| `--fs-400` | `1rem` — base body |
| `--fs-300` | `0.875rem` |
| `--fs-200` | `0.78rem` — eyebrow / fine print |

Headings are Quicksand 700 with `line-height:1.08` and `letter-spacing:-.01em`;
the `.eyebrow` utility is Nunito 800, uppercase, `letter-spacing:.14em`, in
`--sage-600`.

## The token scale

Four scales make the system consistent; never eyeball a value, reach for a token.

### Spacing — `--sp-*` (4/8-based)

`--sp-1 4px` · `--sp-2 8px` · `--sp-3 12px` · `--sp-4 16px` · `--sp-5 24px` ·
`--sp-6 32px` · `--sp-7 48px` · `--sp-8 64px` · `--sp-9 96px` · `--sp-10 128px`.

### Radii — `--r-*` (soft, organic)

`--r-sm 14px` · `--r-md 22px` · `--r-lg 30px` · `--r-xl 42px` ·
`--r-pill 999px` (buttons, chips). And the signature **blob radius**
`--r-blob: 62% 38% 54% 46% / 56% 44% 56% 44%` — an asymmetric `border-radius`
that makes shapes feel grown rather than drawn.

### Shadows — `--sh-*` (soft, lifted, green-tinted)

| Token | Value |
|---|---|
| `--sh-sm` | `0 4px 14px rgba(44,138,82,.08)` |
| `--sh-md` | `0 14px 34px -12px rgba(44,138,82,.18)` |
| `--sh-lg` | `0 28px 60px -22px rgba(44,138,82,.26)` |
| `--sh-pop` | `0 10px 0 rgba(35,110,68,.14)` — the flat "sticker" drop |

### Other primitives

`--maxw: 1200px` (page width via the `.wrap` utility, `width:min(100% - 2.6rem,
var(--maxw))`) and `--ease-bounce: cubic-bezier(.34,1.56,.64,1)` — the springy
easing that gives hovers and the modal their gentle overshoot.

## Components

All shared components live in `app.css`; page-specific composites (the garden
viz, badges, donation feed) live in each page's inline `<style>` but draw on the
same tokens.

### Buttons (`.btn`)

Pill-shaped (`--r-pill`), Nunito 800, with a `--ease-bounce` lift on hover.
Variants:

- `.btn-primary` — `--grad-cta` sage fill, white text, `--sh-md`; lifts and
  scales on hover. The main donate/commit action.
- `.btn-ghost` — white with an inset sage-200 ring; the secondary action.
- `.btn-peach` — `--grad-peach` fill; warm alternative CTA.
- Sizes: `.btn-sm`, `.btn-lg`; `.btn-block` for full width.

### Header (`.site-header`)

Sticky, translucent (`rgba(251,253,248,.82)` + `backdrop-filter: blur(14px)
saturate(1.3)`), with a hairline bottom border. Contains the `.brand` (Quicksand,
with a `.leaf` mark that rotates on hover), `.main-nav` (pill links that tint
sage on hover), and a right-aligned `.header-cta`. On ≤640px the nav collapses
behind a `.nav-toggle` and opens as a sheet (`.main-nav.open`).

### Footer (`.site-footer`)

A soft sage gradient base with a decorative `.footer-wave` SVG at the top edge. A
four-column `.footer-grid` (brand + three link columns) that collapses to two
columns at ≤1024px and stacks the brand full-width at ≤640px.

### Cards

Soft, white, rounded surfaces using `--r-md`/`--r-lg` and `--sh-sm`/`--sh-md`,
lifting on hover via `--ease-bounce`. Fundraiser/community cards are link-wrapped
(`.fund .fund-link`) with a sibling donate button so the whole card navigates
while the CTA stays a distinct action.

### Sticker badges

Impact/achievement badges styled as peel-and-pop stickers — bold rounded type on
a tinted disc, lifted with the flat `--sh-pop` shadow so they read as physical
stickers rather than flat chips. Used for the profile's impact badges
("First Responder Ally", "Top 1% Organizer") and the fundraiser's match badge.

### Growth-garden motif

The signature Bloom element and the product's progress metaphor. Instead of a
bare progress bar, campaign progress is rendered as an inline-SVG garden
(`.garden`, `.garden-svg`, `.grow-stem`, `.grow-leaf`, `.grow-petal`,
`.grow-readout`) that visibly grows with the cause. It carries the "come back to
watch it grow" return hook — following the cause means "a note each time the
garden grows," and a successful donation advances it. Petal confetti
(`.bx-confetti`/`.bx-petal`, colored from the pastel set) bursts on a completed
gift, echoing the same blooming language.

## Motion & reduced-motion

Motion is intentional and small: a springy `--ease-bounce` lift on interactive
elements, a gentle modal entrance (`translateY` + `scale`), toast slide-in, the
brand leaf rotation, and the one-shot petal confetti on a completed donation.
Nothing animates continuously.

**Reduced motion is a first-class path.** `app.css` carries a global
`@media (prefers-reduced-motion: reduce)` rule that disables all animation and
transition (`*{animation:none !important;transition:none !important}`), plus a
targeted block in the interaction layer that collapses modal/toast transitions to
a quick opacity fade, removes the modal transform, hides petals
(`.bx-petal{display:none}`), and disables the freshly-posted-note animation. JS
also reads `prefers-reduced-motion` and skips confetti entirely.

## Accessibility notes

- **Color & contrast.** Text uses the deep mossy `--ink`/`--ink-soft` on warm
  paper/white surfaces for comfortable contrast; sage CTAs carry white text.
- **Focus.** A visible global focus style: `:focus-visible { outline: 3px solid
  var(--sage-400); outline-offset: 3px }`.
- **Semantics.** Pages use real landmarks (`header`/`main`/`nav`/`footer`) and a
  true heading hierarchy (`h1`–`h4` all Quicksand). Icon-only controls carry
  `aria-label`; the `.sr-only` utility provides screen-reader-only text.
- **State.** Stateful toggles expose `aria-pressed`; the donate progress bar uses
  `role="progressbar"` with `aria-valuenow`; toasts use `role="status"`.
- **Dialogs.** The modal shell is `role="dialog"` `aria-modal="true"` with a
  managed focus trap and Escape-to-close (see [interactions.md](interactions.md)).
- **Touch & responsive.** Fluid `clamp()` type and a mobile nav sheet keep the
  layout usable from 390px up; pill buttons give generous tap targets.
</content>
