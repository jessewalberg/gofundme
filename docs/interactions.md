# Bloom — Interactions & Instrumentation Contract

How GoFundMe Bloom behaves and how it measures itself. Three small, framework-free
scripts, loaded with `defer` at the end of every page's `<body>`:

```html
<body data-page="fundraiser">
  …
  <script src="./assets/core.js" defer></script>
  <script src="./assets/analytics.js" defer></script>
  <script src="./app.js" defer></script>
</body>
```

They share one mechanism: **declarative `data-track` attributes in the markup.**
`analytics.js` records every tagged click as an event; `app.js` reads the same
attributes to make the buttons actually *do* something. The contract between them
— and the page — is the set of `data-track` values documented at the bottom.

The ordering rule (guaranteed because all three are `defer`, which executes in
document order): `core.js` runs first and publishes `window.BloomCore` (pure
logic); `analytics.js` runs next and publishes `window.GFME`; `app.js` runs last
and consumes both. Everything degrades gracefully if `localStorage` is
unavailable (private mode / `file://`).

## `assets/core.js` — pure domain logic

`core.js` holds the side-effect-free logic shared by the other two scripts:
money formatting, the donation tiers + impact translation, share-intent URL
building, the repeat-visit state transition, optimistic donation progress, and
HTML escaping. It is a tiny UMD module — it attaches `window.BloomCore` in the
browser (classic script, so pages still open from `file://`) **and** is
`require()`-able in Node, so it is unit-tested directly by `tests/core.test.js`
(`npm test` → `node --test`). Keeping the math here means the logic that runs in
the browser is the exact logic the tests cover.

## `app.js` — the interaction layer

`app.js` is an IIFE that delegates all clicks off the page's `data-track`
attributes, so behavior and tracking stay in lockstep. It provides:

### Donate flow

The primary loop. Triggered by `cta_donate_click`, by a tier chip
(`donation_tier_select`, which preselects that amount), or `donate_submit`.

- Opens an accessible modal with a **one-time / monthly** frequency toggle, five
  impact-translated **tiers** ($25–$500, $100 flagged "Most loved"), a **custom
  amount** field, a live **impact line** that updates as the amount changes, and a
  matching-gift note (The Resilience Fund, dollar-for-dollar).
- On submit it emits `donation_completed { amount, recurring }`, fires **petal
  confetti**, shows a success state, and — on the fundraiser page only —
  **optimistically updates** the raised total, percent, progress bar/garden,
  donor count, the give-bar, and **prepends a fresh entry to the donations feed**.
- The success state offers "Share the bloom," which chains straight into the
  share sheet — operationalizing the donate-then-tell loop.

### Share sheet

Triggered by `share_click`. If the element names a channel
(`data-prop-channel`), it opens that intent directly; otherwise it opens a sheet
with **clipboard copy** plus real **X, Facebook, WhatsApp, and Email** share
intents (pre-populated with the campaign URL and copy). Each send emits
`share_completed { channel }` (channel includes `copy`).

### Follow / Join / Subscribe / RSVP toggles

Triggered by `follow_organizer_click`, `community_join_click`,
`update_subscribe_click`, and `event_rsvp_click`. Each is a **persisted toggle**:

- State is stored in `localStorage` under `gfme_bloom_actions`, keyed so it
  **carries across pages** (e.g. following Janahan on the fundraiser shows as
  followed on the profile). On load, every persisted toggle is re-applied
  visually.
- Toggling on swaps the button to its active state (check icon + "Following" /
  "Joined" / "Subscribed" / "Going", `aria-pressed="true"`, `data-bx-active`),
  shows a themed toast, and emits a **completion event** so the North-Star metric
  is fully countable — not just the click intent:

  | Toggle | `data-track` (intent) | Completion event | Removal event |
  |---|---|---|---|
  | Follow | `follow_organizer_click` | `follow_organizer_completed` | `follow_organizer_removed` |
  | Join | `community_join_click` | `community_join_completed` (`notification_opt_in:true`) | `community_join_removed` |
  | Subscribe | `update_subscribe_click` | `update_subscribe_completed` | `update_subscribe_removed` |
  | RSVP | `event_rsvp_click` | `event_rsvp_completed` (`attendance_type:'in_person'`) | `event_rsvp_removed` |

### Wall composer

On the community page, `comment_post_click` reads the `#post-field` textarea,
prepends a new note to the wall (with a freshly-planted animation), clears the
field, emits `comment_posted`, and toasts. Empty submissions are nudged, not
posted. User text is HTML-escaped.

### Mobile nav

Wires the header `.nav-toggle` to open/close the `.main-nav` sheet on small
screens, managing `aria-controls`/`aria-expanded`, closing on link click,
Escape, or outside click.

### Welcome-back return hook

`greetReturning()` reads the visit record from `window.GFME.visits()`; on a
repeat visit (count > 1) it shows a one-per-session "Welcome back — your garden
kept growing while you were away" toast. This is the visible payoff of the
product's repeat-visit thesis.

### Shared UI helpers

A **toast** system (top-center, `role="status"`, auto-dismiss, sage/peach/sky
tones) and an accessible **modal** shell (`role="dialog"`, `aria-modal`, focus
trap, Escape + backdrop close, focus restoration, body-scroll lock). Confetti and
all transitions respect `prefers-reduced-motion`.

## `assets/analytics.js` — instrumentation

A slim, framework-free logger. Two single-responsibility units, no UI. Its sink
is `console.log` (styled `⊙ track`) + `localStorage` (`gfme_events`, capped at
the last 200) + a `gfme:track` DOM `CustomEvent` the rest of the app can listen
to. **Swapping in a real pipeline (Segment / Amplitude / PostHog) means replacing
that sink only — the `data-track` markup is unchanged.**

### Public surface

```js
window.GFME = {
  track,    // (name, props) -> logs/persists/dispatches an event
  onTrack,  // (fn) -> subscribe to every event
  visits    // () -> read the visit record { count, firstSeen, lastSeen }
}
```

### Declarative wiring

A single capture-phase click listener finds the nearest `[data-track]` ancestor,
collects every `data-prop-*` attribute into a `props` object, and emits
`{ event, ts, page, props }`. `page` comes from `<body data-page="…">`. No
per-element handler is needed — tagging the markup *is* the instrumentation.

### Automatic (passive) events

Fired without any markup:

| Event | When | Props |
|---|---|---|
| `page_view` | On every load | `visitNumber` |
| `return_visit` | On load when visit count > 1 | `visitNumber`, `daysSinceLast` |
| `scroll_depth` | First time 25 / 50 / 75 / 100% is reached | `percent` |
| `time_on_page` | On `visibilitychange` → hidden | `seconds` |

`VisitTracker` persists the visit record under `gfme_visits` (count, first/last
seen) — this is what powers `return_visit` and the welcome-back hook, making the
product's headline "come back to watch it grow" metric demonstrable in-browser.

### Events `app.js` emits via `window.GFME.track`

Beyond the declarative clicks, `app.js` emits these completion/outcome events:

- `donation_tier_select { tier, source:'modal' }` — tier chosen inside the modal.
- `donation_completed { amount, recurring }` — gift confirmed.
- `share_completed { channel }` — share sent (channel ∈ x / facebook / whatsapp /
  email / copy).
- `follow_organizer_completed` · `community_join_completed` ·
  `update_subscribe_completed` · `event_rsvp_completed` (and matching `*_removed`)
  — toggle outcomes, with props as in the toggle table above.
- `comment_posted {}` — a note posted to the community wall.

These five completion families —
`donation_completed + share_completed + follow_organizer_completed +
community_join_completed + event_rsvp_completed` — are the **meaningful actions**
the product is built to drive. Together with `return_visit`, they are the
measurement of the donate-tell-return loop.

## `data-track` attribute reference

The contract any page must follow. Add `data-track="EVENT_NAME"` to every element
representing a meaningful action, plus `data-prop-KEY="value"` for context.
Actions are real `<button>`/`<a>` elements so they're keyboard-focusable.

| `data-track` | Fired on | `data-prop-*` | Handled by `app.js` |
|---|---|---|---|
| `cta_donate_click` | Primary Donate CTA | `location` (hero / sticky / footer) | Opens donate modal |
| `donation_tier_select` | A tier/amount chip | `tier` (25 / 50 / 100 / 250 / 500 / custom) | Opens donate modal preset to that tier |
| `donate_submit` | A submit-style donate entry point | `tier` | Opens donate modal (defaults to 100) |
| `share_click` | Share button | `channel` (copy / x / facebook / whatsapp / email) | Opens share sheet, or that channel's intent directly |
| `follow_organizer_click` | Follow organizer | `who` (e.g. `janahan`) | Persisted follow toggle |
| `community_join_click` | Join / follow community | `community` (e.g. `watch-duty`) | Persisted join toggle |
| `update_subscribe_click` | Subscribe to updates | — | Persisted subscribe toggle |
| `event_rsvp_click` | Event RSVP | `event` (e.g. drill / training / townhall) | Persisted RSVP toggle |
| `fundraiser_card_click` | A fundraiser card | `fundraiser` (alerts / go-bags / rebuild) | Link navigates (not intercepted) |
| `nav_internal` | Cross-page / in-page nav link | `to` (profile / fundraiser / community / …) | Link navigates (not intercepted) |
| `comment_post_click` | Post to the community wall | — | Posts the composed note |

**Rules.** `data-prop-*` keys become event `props` verbatim (the prefix is
stripped). `fundraiser_card_click` and `nav_internal` are tracked but **not**
intercepted — the link is allowed to navigate. Tracking is fire-and-forget;
`analytics.js` handles it regardless of whether `app.js` adds behavior.
</content>
