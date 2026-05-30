# Build Spec — Reimagined GoFundMe (15-page showroom)

**Read this whole file before writing any HTML.** It is the single source of truth shared by all 5
design directions. Every page must use the *exact same content/data* below so the directions are
directly comparable, must follow the cross-link + instrumentation contracts exactly, and must hit the
quality bar. Only the **design language** changes between directions.

---

## 0. What we're building

15 static HTML prototype pages = **5 design directions × 3 pages** (Profile, Fundraiser, Community).
The same story (wildfire-safety community resilience) is told 5 ways so a reviewer can pick a direction.
Pages must be *beautiful, clickable click-throughs* — they do **not** need to be functional/interactive
beyond tasteful microinteractions. Goal: drive **repeat visits** and **meaningful actions** (donate,
share, follow).

## 1. Technical constraints (NON-NEGOTIABLE)

- **One self-contained `.html` file per page.** All CSS in a single `<style>` block in the same file.
  No build step, no framework, no bundler. Must open correctly from `file://` by double-clicking.
- **No external JS libraries.** Vanilla JS only, and only for *tasteful* microinteractions
  (count-ups, scroll reveals, tab toggles). Keep it light; the page must look great with JS off too.
- **Fonts:** Google Fonts via `<link>` is allowed (use `display=optional` to keep CLS at 0). Always provide a system-font
  fallback in the stack. Prefer 1–2 families per direction.
- **Imagery:** Prefer **SVG / CSS gradient art / generative shapes** you author inline — they're
  offline-safe, fast, and look intentional (no stock-photo AI-slop). You MAY use a few Unsplash hero
  images via `<img loading="lazy">` ONLY if you put a CSS gradient behind them as a graceful fallback.
  Avatars must be generative (initials on a colored/gradient disc or abstract SVG), never broken `<img>`.
- **Performance:** no render-blocking beyond fonts; `loading="lazy"` on any media; keep total page weight
  modest. Use `prefers-reduced-motion` to disable nonessential animation. Use `clamp()` for fluid type.
- **Accessibility:** semantic landmarks (`header/main/nav/section/footer`), real heading hierarchy,
  `alt`/`aria-label` on icon buttons, visible focus states, AA contrast. Keyboard-operable controls.
- **Responsive:** must look polished at 1440, 1024, and 390px widths.

## 2. Required boilerplate on every page

```html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>… per page …</title>
  <!-- google fonts link(s) here -->
  <style> /* all page CSS here */ </style>
</head>
<body data-direction="NN" data-direction-name="DIRECTION NAME" data-page="PAGE">
  …
  <!-- LAST line before </body>: the shared backbone (nav + instrumentation + event log) -->
  <script src="../../assets/proto.js" defer></script>
</body>
</html>
```

- `data-direction` = `01`..`05`; `data-direction-name` = `Momentum`/`Constellation`/`Hearth`/`Mission Control`/`Bloom`.
- `data-page` = `profile` | `fundraiser` | `community`.
- The `proto.js` include is **mandatory** and **must be the relative path `../../assets/proto.js`**.
  It injects a floating navigator + a live event log; do not build your own page-switcher chrome —
  but DO build the page's own real nav/CTAs.
- Leave room at the **bottom-left** corner (the floating navigator lives there) — keep ~64px of
  clear space / let content scroll under it; don't pin your own critical control to bottom-left.

## 3. File & cross-link contract

Folders already exist:
```
directions/01-momentum/      {profile,fundraiser,community}.html
directions/02-constellation/ {profile,fundraiser,community}.html
directions/03-hearth/        {profile,fundraiser,community}.html
directions/04-mission-control/ {profile,fundraiser,community}.html
directions/05-bloom/         {profile,fundraiser,community}.html
```
Within a direction, the three pages **must cross-link with relative paths**:
- Profile → its fundraiser cards link to `./fundraiser.html`; its community cards link to `./community.html`.
- Fundraiser → organizer name/avatar links to `./profile.html`; the "Watch Duty" beneficiary/related
  community links to `./community.html`.
- Community → its featured fundraiser(s) link to `./fundraiser.html`; organizer/member names link to `./profile.html`.
- Optional back-to-showroom link uses `../../index.html` (the proto navigator also provides this).

These cross-links are the heart of "tie them together" — make them feel native to each design, not bolted on.

## 4. Instrumentation contract (the "well-instrumented" requirement)

Add a `data-track="EVENT_NAME"` attribute to every element representing a meaningful action, plus
`data-prop-KEY="value"` attributes for context. `proto.js` auto-captures `page_view`, `return_visit`,
`scroll_depth`, `time_on_page`, and `proto_nav`. You must tag these page actions:

| Element / action | `data-track` value | useful `data-prop-*` |
|---|---|---|
| Primary Donate CTA | `cta_donate_click` | `location` (hero/sticky/footer) |
| A donation tier/amount option | `donation_tier_select` | `tier` (25/50/100/250/500/custom) |
| Confirm/submit donation | `donate_submit` | `tier` |
| Share button | `share_click` | `channel` (copy/x/facebook/whatsapp/email) |
| Follow organizer | `follow_organizer_click` | `who` (janahan) |
| Follow / Join community | `community_join_click` | `community` (watch-duty) |
| Subscribe to updates | `update_subscribe_click` | — |
| Fundraiser card click | `fundraiser_card_click` | `fundraiser` (alerts/go-bags/rebuild) |
| Cross-nav to another page | `nav_internal` | `to` (profile/fundraiser/community) |
| Event RSVP | `event_rsvp_click` | `event` (drill/training/townhall) |
| Post comment / cheer | `comment_post_click` | — |

Make CTAs real `<button>`/`<a>` so they're keyboard-focusable. Tracking is fire-and-forget (proto.js
handles it); buttons don't need real handlers, but `<a>` cross-links must actually navigate.

## 5. Canonical content — USE EXACTLY (same across all 5 directions)

### 5.1 Organizer (Profile page)
- **Name:** Janahan Sivanesan · **Handle:** @janahan · **Verified organizer**
- **Tagline:** Community organizer · Wildfire resilience · Sonoma County, CA
- **Member since:** March 2019
- **Bio:** "After the 2017 Tubbs Fire reached my street, I started organizing neighbors into a volunteer
  watch network. Today I help communities across Northern California stay one step ahead of wildfire —
  with real-time alerts, evacuation drills, and a fund that puts tools in the hands of the people who
  need them first."
- **Lifetime stats:** **$2.1M** raised · **18,400** supporters · **6** fundraisers · **3** communities
- **Impact badges:** "First Responder Ally", "Top 1% Organizer", "$100k Match Unlocked", "5-Year Member"
- **Fundraisers (cards):**
  1. *Real-Time Alerts for Wildfire Safety* — $112,340 of $150,000 — **Active** — 2,847 donors → `./fundraiser.html`
  2. *Evacuation Go-Bags for 500 Families* — $38,900 of $40,000 — **Active** — 1,210 donors
  3. *Rebuild the Vasquez Family Home* — $87,200 of $85,000 — **Funded** — 940 donors
- **Communities:** Watch Duty — Wildfire Watchers (48.2k) → `./community.html` · Sonoma Prepared (12.1k) · CA Fire Volunteers (9.7k)
- **Recent activity:** "Posted an update on Real-Time Alerts — 2d ago", "Hit the $100k milestone — 5d ago",
  "Welcomed 320 new members to Watch Duty — 1w ago"
- **Followers:** 18,400 · **Following:** 212

### 5.2 Fundraiser page
- **Title:** Real-Time Alerts for Wildfire Safety
- **Subtitle:** Help us put a wildfire early-warning system in the hands of 50,000 residents before peak fire season.
- **Organizer:** Janahan Sivanesan (→ `./profile.html`) · **Beneficiary:** Watch Duty (verified 501(c)(3)) (→ `./community.html`)
- **Location:** Sonoma County, California
- **Goal:** $150,000 · **Raised:** $112,340 · **Donors:** 2,847 · **Days left:** 19 · **Shares:** 4,120
- **Matching:** "Every dollar matched up to $25,000 by The Resilience Fund." — **$18,500** matched so far.
- **Story (paraphrase into the direction's voice; keep facts):**
  - The problem: In a wildfire, minutes decide everything. Official alerts can lag 20–40 minutes behind the
    fire. In 2017 our neighborhood found out from the smoke, not a siren.
  - The solution: A network of low-cost heat/air sensors + a trained volunteer watch corps feeding a
    real-time alert app, so residents get an evacuation head-start measured in life-saving minutes.
  - Where the money goes (Fund allocation): **45%** sensor hardware · **25%** alert platform &
    maps · **20%** volunteer training · **10%** operations.
- **Milestones:** ✅ $25k — pilot in one canyon · ✅ $75k — expanded to 5 counties · ▶ $112k — *we are here* ·
  ◻ $150k — full coverage for 50,000 residents.
- **Updates (timeline):**
  - *May 24* — "Sensor batch #3 installed across Glen Ellen ridge. 1,900 homes now covered."
  - *May 12* — "We crossed $100k — and unlocked the $100k match. Thank you."
  - *Apr 30* — "Volunteer watch training graduated 48 new watchers this weekend."
- **Recent donations feed:** "Maria G. — $250 · 'For my old neighborhood. Stay safe.'" · "Anonymous —
  $50" · "The Okafor Family — $100 · 'Minutes matter.'" · "Dev T. — $25" · "Sonoma Rotary — $1,000 ·
  'Proud to match the watchers.'"
- **Top donors:** Sonoma Rotary $1,000 · The Resilience Fund (match) $18,500 · Maria G. $250.
- **Donation tiers (with impact translation):**
  - **$25** — one family's alert subscription for a year
  - **$50** — a stocked evacuation go-bag
  - **$100** — one sensor node on the network
  - **$250** — train & equip a volunteer watcher
  - **$500** — protect a whole cul-de-sac
  - **Custom**
- **Trust:** GoFundMe Giving Guarantee · Tax-deductible · Verified organizer · Funds go directly to Watch Duty.

### 5.3 Community page
- **Name:** Watch Duty — Wildfire Watchers · **Founded:** 2020
- **Members:** 48,200 · **Online now:** 1,240 · **Active watchers:** 312 · **Counties covered:** 6
- **Mission:** "A volunteer community keeping Northern California ahead of wildfire — sharing real-time
  intel, funding life-saving tools, and showing up for each other."
- **Collective impact:** **$2.1M** raised together · **14** fundraisers · **50,000** residents reached.
- **Featured / active fundraisers:** *Real-Time Alerts for Wildfire Safety* ($112,340/$150,000) →
  `./fundraiser.html` · *Evacuation Go-Bags for 500 Families* ($38,900/$40,000) · *Rebuild the Vasquez
  Family Home* (Funded).
- **Top contributors this month (leaderboard):** 1. Janahan S. (→`./profile.html`) — 14 actions ·
  2. Maria G. — 11 · 3. The Okafor Family — 9 · 4. Dev T. — 8 · 5. Sonoma Rotary — 7.
- **Upcoming events:** *Evacuation Drill — Sat Jun 14* · *Volunteer Watch Training — Sat Jun 21* ·
  *Community Town Hall — Sat Jun 28*.
- **Discussion / wall (recent):** "Lin P. — Spotted smoke near Calistoga, reported to Cal Fire, all clear ✅
  (3h ago)" · "Janahan S. — New sensors live on Glen Ellen ridge 🎉 (1d ago)" · "Sam R. — Go-bag checklist
  PDF in the files, please share (2d ago)".
- **Organizers/moderators:** Janahan Sivanesan (lead) + 4 volunteers.
- **CTAs:** Join community (`community_join_click`), Follow, Donate to featured fundraiser, RSVP events.

## 6. The 5 design directions (design language ONLY — content is fixed above)

> Each direction must feel like a *different product*, not a recolor. Diverge on layout structure,
> type personality, color world, and the signature interaction. Avoid generic SaaS/landing-page tropes.

### 01 — MOMENTUM  (`directions/01-momentum/`)
- **POV:** "Generosity has velocity." A live, broadcast-feeling destination.
- **Layout:** Asymmetric editorial grid, oversized headline hero, a prominent **animated "momentum/energy"
  progress meter**, a **streaming donation ticker** rail, bold full-bleed section breaks.
- **Type:** Big expressive grotesk (e.g., *Space Grotesk* or *Archivo* display) + *Inter* body; huge,
  tight-tracked headlines.
- **Color:** Near-black canvas + cream, **sunrise coral/amber** accents, high contrast.
- **Signature interaction:** count-up numbers on view, an energy meter that fills/animates, a live ticker
  that cycles recent donations, ripple on the donate button.
- **Outside-the-box:** treats a fundraiser like a live event broadcast. **Risk:** motion overload — respect
  reduced-motion, keep it tasteful.

### 02 — CONSTELLATION  (`directions/02-constellation/`)
- **POV:** "Every gift connects people into a constellation." Generosity as a network you can see.
- **Layout:** Spacious premium **dark**, centered, with an **SVG constellation/network** hero (supporters
  as nodes, edges linking them) and an **impact "ripple" map**. Tasteful glassmorphism cards.
- **Type:** Elegant serif display (*Fraunces*) + *Inter*. Refined, airy.
- **Color:** Deep indigo / space navy, starlight white, **aurora teal→violet** gradients.
- **Signature interaction:** twinkling/animated constellation, nodes that pulse, ripples spreading from the
  donate action, subtle parallax.
- **Outside-the-box:** community-as-data-art; you literally see your connection to the cause.
  **Risk:** dark + glass can hurt contrast — keep text AA, don't over-blur.

### 03 — HEARTH  (`directions/03-hearth/`)
- **POV:** "Trust through story." An award-winning longform magazine feature, not a sales page.
- **Layout:** Single elegant reading column, **drop cap**, **pull quotes**, margin **sidenotes**, a slim
  **reading-progress bar**, and a **sticky donate rail** that stays with the reader. Editorial chapters.
- **Type:** Classic editorial serif body (*Newsreader* / *Source Serif 4*) + a refined display serif;
  generous measure and leading.
- **Color:** Warm paper/cream, near-black ink, a single restrained **ember-red** accent.
- **Signature interaction:** reading progress, gentle scroll-reveal of pull quotes, sticky give rail.
- **Outside-the-box:** dignity & calm; reads like The New York Times / Pudding feature.
  **Risk:** can feel static — earn attention with typography and pacing, not noise.

### 04 — MISSION CONTROL  (`directions/04-mission-control/`)
- **POV:** "See exactly where every dollar goes." A radical-transparency impact dashboard / "Impact OS."
- **Layout:** **Bento grid** of data cards, a **fund-allocation chart** (CSS/SVG donut or bars), a
  **milestone tracker**, live metric tiles, and **achievement badges** that gamify follow/donate.
- **Type:** Technical-precise (*Space Grotesk* / *IBM Plex Sans*) + **mono numerals** (*JetBrains Mono*) for stats.
- **Color:** Cool slate/graphite, crisp hairline grid, **data-viz accent set** (green/amber/blue).
- **Signature interaction:** animated stat counters, chart draw-in on view, milestone progress, badge unlock states.
- **Outside-the-box:** reframes giving as an accountable operating system — tackles donor-trust deficit head-on.
  **Risk:** can feel cold/corporate — keep one human, emotional anchor (the why) above the dashboards.

### 05 — BLOOM  (`directions/05-bloom/`)
- **POV:** "Causes grow when communities tend them." Optimistic, organic, playful growth.
- **Layout:** **Organic blob shapes**, soft rounded cards, a visible **"growth garden"** motif where the
  cause/community visibly grows, gentle gradient meshes, **sticker-style badges**.
- **Type:** Friendly rounded (*Quicksand* / *Nunito* display) + *Inter* body.
- **Color:** Fresh & light — **sage/mint, peach, sky**, soft multi-stop gradients, lots of whitespace.
- **Signature interaction:** soft hover bounces, growing/blooming SVG, a "water the garden / come back"
  repeat-visit hook, sticker peel/pop.
- **Outside-the-box:** emotional optimism + a *return* hook ("come back to see it grow"); Gen-Z friendly.
  **Risk:** cuteness vs. credibility — keep it polished and trustworthy, not childish.

## 7. Quality bar — escape AI-slop

- Establish a real **type scale** and **spacing scale** (CSS custom properties); don't eyeball.
- Strong **typographic hierarchy** and at least one **memorable hero moment** per page.
- A **distinct point of view** per direction — a stranger should name the vibe in 3 seconds.
- Microcopy with **voice** (warm, specific, human) — never lorem ipsum, never generic "Lorem".
- **No** default-Bootstrap/Tailwind-template look, no clip-art, no centered-everything, no 3 identical cards
  with shadow-md. Use intentional asymmetry, real alignment, and considered negative space.
- Cohesion across the direction's 3 pages: shared header/footer system, tokens, and components so they
  read as one product.
- Verify mentally at 390px and 1440px before finishing. Every cross-link must resolve to a real sibling file.
