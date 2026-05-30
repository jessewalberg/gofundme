# GoFundMe Bloom

A reimagined GoFundMe, shipped as a single, cohesive product. **Bloom** is the
design language and the brand: optimistic, organic, community-tended giving. Its
point of view is one sentence —

> **Causes grow when communities tend them.**

A fundraiser shouldn't be a one-time transaction; it should be a living thing you
come back to water. Bloom is engineered around one compound behavior — **donate,
tell someone, and come back** — because the donors who *contribute and take a
social action in their first visit* are the ones who stay (the "teacher-donor"
effect), and recurring supporters retain at ~78–80% versus ~32% for one-time
givers. Everything here serves that loop: progress is a growing garden, sharing
"brings new neighbors," and following the cause means "a note each time the
garden grows."

## The cause

Every page tells one story: **wildfire-safety community resilience** in Sonoma
County, California. Holding the content constant lets the design and interaction
carry the weight. The cast is consistent across all pages:

- **Organizer:** Janahan Sivanesan (@janahan), a community organizer who started
  a volunteer watch network after the 2017 Tubbs Fire.
- **Fundraiser:** *Real-Time Alerts for Wildfire Safety* — a network of low-cost
  heat/air sensors plus a trained volunteer watch corps feeding a real-time alert
  app, giving residents an evacuation head-start measured in life-saving minutes.
  $112,340 raised of a $150,000 goal · 2,847 donors · matched dollar-for-dollar
  up to $25,000 by The Resilience Fund.
- **Community:** *Watch Duty — Wildfire Watchers*, a 48,200-member volunteer
  community keeping Northern California ahead of wildfire.

Donation tiers carry impact translation, not just a price: $25 = a family's alert
subscription for a year; $50 = a stocked evacuation go-bag; $100 = one sensor
node; $250 = train a volunteer watcher; $500 = protect a whole cul-de-sac.

## Page map

The product is four pages that cross-link into one experience. The header nav and
footer are shared (rendered from `app.css`); each page adds only its own layout in
a small inline `<style>` block.

| Page | File | `data-page` | What it is |
|---|---|---|---|
| Landing | `index.html` | — | The front door / brand intro. *(Built separately.)* |
| Fundraiser | `fundraiser.html` | `fundraiser` | The cause: progress garden, donate flow, live activity, updates, share, matching. |
| Profile | `profile.html` | `profile` | The person: organizer identity, lifetime stats, impact badges, the fundraisers they back, follow. |
| Community | `community.html` | `community` | The place: the Watch Duty hub — members, events/RSVP, the activity wall, featured fundraisers, join. |

The three deep pages form a navigation triangle (Profile ↔ Fundraiser ↔
Community) wired with relative links — the organizer name on the fundraiser goes
to the profile, the beneficiary goes to the community, community member names go
to profiles, and so on. This is what turns a single donation into a destination:
a donor who lands on the fundraiser can follow the organizer, join the
neighborhood, RSVP an event, and leave with several reasons to return.

## Run it locally

It's a vanilla static site — no build step, no dependencies, no install.

**Simplest:** open `fundraiser.html` (or any page) directly in a browser. Cross-
links and the full interaction layer work over `file://`.

**Recommended (a real origin, so font preload + same-origin behavior match
production):**

```sh
cd /path/to/gofundme
python3 -m http.server 8000
# then open http://localhost:8000/fundraiser.html
```

Any static file server works equally well (`npx serve`, `php -S`, etc.). There is
nothing to compile and no environment to configure.

## How it deploys

The site ships to **GitHub Pages** and **GitLab Pages**, both of which serve the
raw repository files. There is no build/transform step:

- **GitLab Pages** — `.gitlab-ci.yml` runs one job on the default branch that
  copies the HTML pages, `app.css`, `app.js`, `.nojekyll`, and the `assets/` and
  `docs/` directories into `public/`, which Pages serves verbatim.
- **GitHub Pages** — serves the repo root directly. `.nojekyll` is present so the
  files are published as-is without Jekyll processing.

**The byte-saver is the CDN, not the source.** GitHub/GitLab Pages apply gzip and
Brotli compression at the edge over the wire, which is where the real transfer
savings come from. Because compression happens at delivery time, **the committed
source stays readable and unminified** — there is no minify/bundle step to run,
review, or get out of sync. What you read in the repo is exactly what ships.

## Architecture decision: optimized vanilla, no framework, no build step

Bloom is deliberately hand-authored static HTML + CSS + vanilla JS. No React, no
bundler, no hydration, no toolchain. The performance budget is met by
construction, not by a build pipeline:

- **Self-hosted, preloaded fonts.** Quicksand (display), Nunito (UI), and Inter
  (body) are subset WOFF2 files served same-origin from `assets/fonts/` via
  `assets/fonts.css` — no third-party (Google Fonts) round-trip and no privacy
  dependency. Each page `<link rel="preload">`s the two most critical faces
  (`quicksand-700`, `inter-400`) so headline and body text paint without a flash.
- **One cacheable stylesheet.** The entire design system, shared chrome, and
  interaction styling live in a single `app.css`. It's requested once and reused
  across every page, so navigation between pages is effectively free.
- **Inline SVG art, zero images.** All illustration (the growth garden, badges,
  avatars, footer wave) is inline SVG or CSS gradient — there are no `<img>`
  round-trips and the art is crisp at any resolution.
- **Deferred, framework-free JS.** Two small scripts — `assets/analytics.js`
  (instrumentation) and `app.js` (interactions) — load with `defer` at the end of
  `<body>`. There is no framework runtime to download or parse; the page is fully
  rendered before a line of JS runs, and the JS gracefully enhances on top.

The trade-off is conscious: without a component framework, the shared markup
(header/footer skeleton) is repeated per page rather than componentized, so a
structural change touches several files. We accept that in exchange for instant
paint, `file://` portability, zero supply chain, full art-direction control, and
a deliverable that will still open and work years from now.

## Repository layout

```
index.html          landing (built separately)
fundraiser.html     the cause
profile.html        the person
community.html      the place
app.css             design system + shared chrome + interaction styles
app.js              interaction layer (donate, share, toggles, composer, nav)
assets/
  analytics.js      slim declarative instrumentation
  fonts.css         self-hosted @font-face declarations
  fonts/*.woff2     subset Quicksand / Nunito / Inter
docs/
  design-system.md  the Bloom design language
  interactions.md   the interaction + instrumentation contract
.gitlab-ci.yml      GitLab Pages publish job
.nojekyll           publish files as-is (GitHub/GitLab Pages)
```

## Documentation

- **[docs/design-system.md](docs/design-system.md)** — color world, type, the
  token scale, components, motion, and accessibility.
- **[docs/interactions.md](docs/interactions.md)** — what `app.js` does, how
  `assets/analytics.js` works, and the full `data-track` attribute reference.
</content>
</invoke>
