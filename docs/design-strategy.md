# Reimagining GoFundMe — Design & Product Strategy

**Deliverable:** 15 clickable HTML prototype pages — 5 design directions × 3 page types (Profile / Fundraiser / Community), all telling one story (wildfire-safety community resilience) so they are directly comparable.

**Audience:** Design, product, and engineering leadership evaluating which direction to carry into production.

**Status:** Prototype brief. Hand-authored static HTML/CSS, no build step, file:// clickable, fully instrumented with stubbed analytics.

---

## 1. Executive summary

### What we built

Five cohesive, deliberately divergent design directions for a reimagined GoFundMe, each rendered as three cross-linked pages that share a single visual language:

| Direction | One-line POV | Aesthetic family |
|---|---|---|
| **01 MOMENTUM** | "Generosity has velocity." | Kinetic editorial / live broadcast |
| **02 CONSTELLATION** | "Every gift connects people into a constellation." | Network / cosmic premium dark |
| **03 HEARTH** | "Trust through story." | Editorial longform magazine |
| **04 MISSION CONTROL** | "See exactly where every dollar goes." | Impact OS / transparency dashboard |
| **05 BLOOM** | "Causes grow when communities tend them." | Organic / optimistic playful growth |

All five render the *same* fundraiser (a neighborhood wildfire-safety and resilience fund) across the *same* three page types. Holding the story constant turns a stylistic comparison into a controlled experiment: a reviewer can flip between directions and judge concept, layout, type, color, and signature interaction without the content changing underneath them.

### The thesis

**A fundraiser should stop being a one-time transaction and become a destination that earns repeat visits and a sequence of meaningful actions.**

The decisive shift in the fundraising field over the last two years is from *acquisition optimism* to *retention urgency*. Recurring donors retain at 78–80% year-over-year against 32% for one-time donors ([CharityVillage, 33,000+ campaign analysis](https://resources.charityvillage.com/donation-form-best-practices-what-33000-campaigns-tell-us-about-what-actually-works-in-2026/)); recurring donors grew +10.45% YoY and are the highest lifetime-value segment. The single highest-confidence behavioral finding in the donor-retention literature is the **"teacher-donor" effect**: users who both *contribute* and take a *social action* (share, follow, refer) in their first session have materially lower attrition ([PMC crowdfunding retention study](https://pmc.ncbi.nlm.nih.gov/articles/PMC7575442/)).

So every direction is engineered around one compound behavior — **donate AND tell someone AND subscribe to come back** — and our North Star metric counts exactly that. The directions differ in *how* they make returning feel worth it: MOMENTUM makes it feel live, CONSTELLATION makes it feel connected, HEARTH makes it feel meaningful, MISSION CONTROL makes it feel transparent and gamified, BLOOM makes it feel like something you tend.

The rest of this document is the evidence base, the prompting method we used to get non-generic design out of Claude, the five directions in detail, the cross-link/showroom model, the full instrumentation plan, and the engineering tradeoffs.

---

## 2. UX/UI research synthesis

Organized by **lever**. Every lever ends with a **What this means for our build** line. The throughline: optimize for repeat engagement, not just first conversion.

### Lever A — CTA & ask laddering

- Pages with a **single, clear, above-the-fold CTA** outperform multi-CTA pages; CTA copy is best at 3–5 words, imperative, and impact-oriented ("Feed a Family," "Give Monthly") rather than generic ("Donate Now"). Surrounding the CTA with whitespace plus the progress bar creates the strongest conversion context ([NextAfter experiments](https://www.nextafter.com/all-experiments/)).
- **Ask laddering with impact translation** is one of the highest-leverage changes available. Seed Savers Exchange lifted average gift from $112 to $181 (~$69K/year) through ask-ladder optimization alone; specifying impact in the donation headline drove **107.1% lift** ([NextAfter](https://www.nextafter.com/all-experiments/)). The effective label formula is `[dollar] + [concrete verb] + [specific beneficiary]` — e.g., "$50 provides school supplies for one child for a full year." Donors choose an outcome, not a price, which defuses analysis paralysis. Average online gift in 2024 was $197 ([Blackbaud](https://blog.blackbaud.com/donation-form-best-practices/)).
- Adding gift-array options directly into a high-urgency sticky bar yielded a **447.5% lift** in donor conversion metrics ([NextAfter](https://www.nextafter.com/all-experiments/)).

**What this means for our build:** Every direction carries one primary, above-the-fold, impact-worded CTA plus a sticky donate affordance on scroll. Suggested-amount tiers (4–5 of them) each carry a one-line impact translation on or directly beneath the button; the middle tier is anchored at ~1.5–2× the median gift. Headlines lead with the outcome, not the ask.

### Lever B — Progress psychology (goal gradient)

- The **goal-gradient effect** is confirmed in charitable giving: contributions *doubled* when donors were told a campaign was more than two-thirds funded; 75%+-funded campaigns see exponentially more giving than sub-50% ones ([Fundraise Up](https://fundraiseup.com/blog/fundraising-thermometer/)). Visual progress indicators raise completion rates **18–40%** ([NIH-cited research](https://wpeasypay.com/blog/fundraising-thermometer-vs-progress-bar/)).
- Anti-patterns are sharp: showing *minimal early progress* triggers skepticism, and hitting *100% with no stretch goal* causes drop-off. Seeding the public display at ~10–20% (from private pre-launch gifts) activates social proof immediately on load.

**What this means for our build:** Progress is a **design primitive, never a bare bar.** Each direction translates it into its own metaphor — MOMENTUM's energy meter, CONSTELLATION's growing network density, HEARTH's chapter/reading depth, MISSION CONTROL's milestone tracker, BLOOM's plant-growth stage. Every page seeds the display at ~20% filled on load, shows dollar amount *and* supporter count, and pre-configures a stretch goal that activates at 100%.

### Lever C — Social proof & live activity

- Real-time donation toasts ("Sarah from Chicago just gave $50") in the lower-left create FOMO and signal an active community; the minimal effective unit is first name + amount + designation. A persistent recent-donors list (last 10–20) below the progress bar outperforms a popup for durability ([Fundraise Up social proof](https://fundraiseup.com/blog/social-proof/)).
- Showing donor *count* prominently alongside dollar total matters because different donors respond to each cue. Live displays in fundraising correlate with 18–40% higher completion ([Givebutter Live Display](https://givebutter.com/features/live-display)).

**What this means for our build:** A live activity ticker/toast on fundraiser pages, throttled to ≤1 per 30–60s, plus a persistent recent-supporters list. Throttling and a static recent-list keep it accessible and non-noisy. MOMENTUM leans into this hardest (broadcast ticker); other directions carry a quieter version.

### Lever D — Trust signals (the 90-second audit)

- Donors run a predictable 90-second trust audit across five zones: identity/legitimacy → financial transparency → mission/impact numbers → people/governance → the donation UX itself. **Failure at zone 1 (identity) or zone 5 (donation UX) kills conversion regardless of quality elsewhere** ([Morweb trust checklist](https://morweb.org/post/The-Nonprofit-Website-Trust-Checklist-27-Things-Donors-Check-Before-Giving)).
- For non-nonprofit/community/creator pages, the equivalent trust stack is: verified ID badge, payout disclosure, photo-ID confirmation, and beneficiary update posts.

**What this means for our build:** Keep the donation form on-domain with consistent branding; surface at least one trust seal near the CTA; carry a one-line expense-transparency statement ("92 cents of every dollar reaches the cause"); show a beneficiary photo/quote; link the privacy policy inline by the email field; promise an immediate tax receipt. MISSION CONTROL elevates transparency to the *whole concept*; the others carry the minimum trust stack.

### Lever E — Matching gifts (lead with the double)

- **84%** of donors are more likely to give when a match is offered; mentioning matching raises response rate **71%** and average gift **51%**; **$4–7B** in employer matching goes unclaimed annually ([MatchingGifts.com](https://www.matchinggifts.com/the-psychology-behind-matching-gifts/)). Critical rule: present the match **before** the form, never in the thank-you screen — post-form discovery is too late.

**What this means for our build:** A match-awareness banner at the top of the donation flow ("Your employer may double this — check eligibility"), framed in outcome-doubling language ("$50 becomes $100 — two months of tutoring"), with time-bounded windows for urgency, plus a 24-hour follow-up reminder to submit the match. Stubbed in the prototype, real (Double the Donation–style) in production.

### Lever F — Sharing / virality loops

- **Challenge-framing beat cause-framing 78.6% vs 21.4%** in ad creative; short-form video drove 44.1% of leads; **tiered low-threshold activation incentives** lifted active-fundraiser rates (Diabetes UK went from 14% → 40%); peer-to-peer fundraisers with gamified portals raise **40–60% more** ([GivePanel 2024 lessons](https://givepanel.com/blog/7-lessons-from-social-fundraising-in-2024)). JustGiving fundraisers raise 63% more than Facebook-only ([Fundraise Up](https://fundraiseup.com/blog/social-proof/)).

**What this means for our build:** Sharing is one tap with pre-populated copy, a campaign-specific URL, and an auto-generated **impact card** (image showing the donor's contribution + current progress). The *first* peer-fundraiser milestone is set deliberately low ("raise $25 to unlock your badge") to maximize activation. Share URLs carry UTM params so downstream visits are attributable (this is what makes K-factor measurable — see §6).

### Lever G — Follow / updates loop (the retention gateway)

- Donors who get regular, behaviorally-triggered updates return at materially higher rates. Trigger moments: first donation (welcome + impact), recurring-gift milestone (streak), campaign milestone hit, and 85–90-day lapse (re-engagement). **53%** of email opens are mobile; poor display drives **15%** unsubscribe ([Donorbox](https://donorbox.org/nonprofit-blog/ask-donor-subscribe-mailing-list)).

**What this means for our build:** Post-donation screen *and* thank-you email carry a **campaign-scoped "Follow for updates"** opt-in, separate from the general newsletter. Automated milestone updates fire at 25/50/75/100% of goal. A lapsed-donor flow fires at 85–90 days with a concrete impact story. All email is mobile-first. The follow/subscribe action is the explicit return-visit engine.

### Lever H — Recurring giving as default

- Pre-selecting monthly giving lifted recurring donations **1,354.8%**; adding impact callouts to the pre-selected monthly tab lifted conversions **3,068.7%** ([NextAfter](https://www.nextafter.com/all-experiments/)). Recurring donors are the highest-LTV, lowest-attrition segment.

**What this means for our build:** **Monthly is the default selected tab** on every donation form; one-time is offered but not led with. Monthly impact translations are shown separately ("$25/month = 12 children fed per year"). The confirmation screen reinforces a streak identity ("You're now a monthly supporter").

### Lever I — Community retention & gamification

- Strategic gamification drove **30–50% more repeat visits**, **20–30% better retention**, **3–5× more sharing**, and up to **47% donation increases** ([Mittun guide](https://www.mittun.com/2025/10/27/the-complete-guide-to-fundraising-gamification-for-nonprofits/)); Stanford research confirms ~30% participation and ~20% retention lift. **Critical nuance:** leaderboards raise *total* funds but can **crowd out larger individual gifts** — top donors anchor down to peers' amounts ([Journal of Management Information Systems, 2024](https://www.tandfonline.com/doi/full/10.1080/07421222.2024.2376379)). Streaks create Duolingo-style habit via loss aversion.

**What this means for our build:** Use streaks and badges (first gift, 3-month streak, shared-with-5, matched-gift-submitted) as the *primary* repeat-visit hooks — they reinforce identity without the gift-size crowding-out problem. Use a "Top Supporters" leaderboard for *participation* but never as the sole recognition mechanic. A public community activity feed (new supporters, milestones, cheers) gives lapsed/passive visitors a reason to return. MISSION CONTROL and BLOOM are the directions that lean hardest into this.

### Lever J — Payment breadth & fee coverage

- Digital wallets (Apple Pay, Google Pay, PayPal) alongside cards are a measurable mobile conversion driver; optional fee coverage cuts org cost with minimal conversion penalty and is usually selected when offered ([Blackbaud](https://blog.blackbaud.com/donation-form-best-practices/)).

**What this means for our build:** Forms show wallet options first on mobile (device-detected), then card and PayPal, plus an optional, plainly-worded, default-checked fee-coverage box — never guilt-framed. Stubbed visually in the prototype.

---

## 3. The "run design through Claude" playbook

This is how we produced non-generic, high-quality design with Claude / Claude Code — and how anyone iterating on these prototypes should keep them off the AI-slop attractor.

### Why this matters

Without guidance, Claude outputs the **statistical center of its UI training distribution** — a fingerprint that has been catalogued: Inter/system font, purple-indigo gradient on white hero, oversized vague headline, three-card feature grid, uniform border radius, teal CTA accent (#16d5e6), a blinking green status dot, Lucide-icon overuse, and container-soup nesting ([awesome-claude-design](https://github.com/rohitg00/awesome-claude-design)). You cannot escape this by asking for "better design." You must **name and forbid the specific defaults**, then name the specific aesthetic you want, and **iterate** — each correction reveals the next layer of defaults beneath it. (Notably, "anti-Inter" requests converge on Space Grotesk, so that font is now on the blacklist too.) **Nuance — blacklist ≠ ban:** the list targets these fonts as the *lazy default reach*, not an absolute prohibition. Chosen deliberately and well-paired they are legitimate, and two of our five directions do exactly that on purpose: Constellation pairs Inter as a quiet body companion to a Fraunces display, and Momentum / Mission Control use Space Grotesk as an intentional signature voice. The failure mode is *defaulting* to them, not *using* them.

### Prompt anatomy

A high-quality design prompt has five parts, in this order:

1. **POV / art direction (forcing function).** Run Anthropic's four pre-code questions *before describing any UI* ([frontend-design SKILL.md](https://github.com/anthropics/claude-code/blob/main/plugins/frontend-design/skills/frontend-design/SKILL.md)):
   - **Purpose** — who is this for, what single problem does it solve?
   - **Tone** — pick an *extreme* from a named list (brutally minimal / maximalist chaos / retro-futuristic / organic-natural / luxury-refined / playful-toy-like / editorial-magazine / brutalist-raw / art-deco-geometric / soft-pastel / industrial-utilitarian). Midrange tone → midrange output.
   - **Constraints** — framework, performance budget, accessibility floor.
   - **Differentiation** — the ONE memorable element this design and only this design has.
2. **Design tokens (the system).** CSS custom properties for all color, spacing, and typography — values *plus* prose rationale (the `design.md` pattern: tokens give values, prose gives decision-making rationale) ([design.md vs tokens](https://wavespeed.ai/blog/posts/design-md-vs-design-tokens-ai-workflows/)). A design-system-first posture is a *hard prerequisite*: without token infrastructure, AI generation is incoherent across screens regardless of prompt quality ([Figma DS report](https://www.figma.com/blog/design-systems-ai-mcp/)).
3. **References (remix two, not one).** Anchoring to a single brand produces imitation; mixing **two references from different aesthetic families** forces an original triangulation — e.g., "Linear's typography discipline with Pitchfork's editorial color aggression." The nine families: Editorial Minimalism, Terminal-Core, Warm Editorial, Data-Dense Pro, Cinematic Dark, Playful Color, Glass/Soft-Futurism, Neon Brutalist, Cult/Indie ([awesome-claude-design](https://github.com/rohitg00/awesome-claude-design)).
4. **Constraints (composition, motion, copy).** State composition intent explicitly (defaults are symmetrical/centered): asymmetric column ratios (7:3 not 6:6), grid-breaking, type-over-image overlap, deliberate whitespace philosophy. Cap motion to one orchestrated load moment plus targeted hover, and **name what will NOT animate** ([Frontend Aesthetics Cookbook](https://platform.claude.com/cookbook/coding-prompting-for-frontend-aesthetics)). Give copy a voice model, three tone adjectives, and a forbidden-phrase blacklist.
5. **Anti-slop rules.** The explicit "never do this" list (below).

**Typography is the single highest-leverage variable** — budget ~30% of the prompt to it. Name the *category* not the font ("editorial serif"), offer one or two candidates ("Fraunces or Crimson Pro"), set weight strategy (900 display vs 300 body — never 400 vs 600) and size strategy (3×+ jumps between heading levels) ([Cookbook](https://platform.claude.com/cookbook/coding-prompting-for-frontend-aesthetics)).

The target is the **Goldilocks zone — principle-based direction.** Tell Claude *what to think about*, not what to produce. Too rigid (exact hex/px) wastes tokens and removes latitude; too loose ("build a fundraising page") returns the statistical average ([practitioner playbook](https://thomas-wiegold.com/blog/claude-code-frontend-design-plugin/)).

### Copy-pasteable prompt template

```
ROLE: You are art-directing one page in a multi-direction design system.
Acknowledge your tendency to converge on generic UI, then deliberately avoid it.

— FORCING FUNCTION (answer before writing any markup) —
Purpose:  [audience] needs to [single job]. Success = [one behavior].
Tone:     [ONE extreme from the named list]. No midrange.
Constraints: Static HTML+CSS, no build step, file:// clickable, no JS framework.
            Must hit WCAG AA, prefers-reduced-motion fallback, no render-blocking.
Differentiation: The ONE thing only this page has is [signature interaction].

— DESIGN TOKENS (use these CSS custom properties; rationale in comments) —
Color:  ONE dominant [family] + ONE sharp accent [family]. NOT evenly distributed.
        --bg, --ink, --accent, --accent-2  (give hex + why each exists)
Type:   Category = [e.g. "expressive grotesk"]. Candidates = [two Google fonts].
        Weights: [900 display / 300 body]. Sizes: 3x+ jumps between levels.
Space:  4/8-based scale; choose generous whitespace OR controlled density, not medium.

— REFERENCES (remix two from different families) —
"[Brand A]'s [trait] crossed with [Brand B]'s [trait]."

— COMPOSITION —
Asymmetric ([7:3]); break the grid on [section]; allow [overlap]; [whitespace philosophy].

— MOTION (name it AND cap it) —
ONE staggered page-load reveal (80–120ms delays). ONE scroll-triggered transition.
Hover only on primary interactive elements. NOTHING else animates.

— COPY —
Voice = [model, e.g. "early Stripe meets Basecamp directness"]. Tone = [3 adjectives].
Forbidden phrases: "streamline your workflow", "unlock your potential",
"in today's fast-paced world", "whether you're a X or Y", "powerful and intuitive".

— ANTI-SLOP (never) —
No Inter/Roboto/Arial/Open Sans/Lato/system/Space Grotesk. No purple-indigo gradient
on white. No three-column feature grid as hero. No teal (#16d5e6) accent. No blinking
status dot. No Lucide-icon dump. No container-soup nesting. No solid flat backgrounds
without depth. No pixel values before aesthetic direction is set.
```

### Do / Don't

| ✅ Do | ❌ Don't |
|---|---|
| Run the four-question forcing function before any markup | Ask for "modern" / "clean" / "better" design |
| Pick an *extreme* tone | Pick a safe midrange tone |
| Spend ~30% of the prompt on typography | Treat type as an afterthought |
| Name font *categories* + 1–2 candidates | Name one famous font and stop |
| Remix two references from *different* families | Anchor to a single brand (→ imitation) |
| One dominant color + one sharp accent | Evenly-distributed palette / rainbow |
| Define composition (asymmetry, grid-breaks) | Accept centered, symmetrical defaults |
| Cap motion to one orchestrated moment; name what won't move | Scatter hover micro-interactions everywhere |
| Give copy a voice model + forbidden phrases | Let copy default to AI boilerplate |
| Use CSS custom properties for all tokens | Hardcode hex/px throughout |
| Iterate diagnostically ("this reads generic *because* it's symmetrical") | Iterate mechanically ("move it 40px") |

### Escape-the-AI-slop checklist (run after each generation)

- [ ] **Font** is not Inter/Roboto/Arial/Open Sans/Lato/system/Space Grotesk.
- [ ] **Hero** is not a purple-indigo gradient on white.
- [ ] **Layout** is not a centered three-column feature grid; there is real asymmetry.
- [ ] **Accent** is not teal #16d5e6; palette is one-dominant-plus-one-sharp, not evenly spread.
- [ ] No **blinking green status dot**, no Lucide-icon dump, no container-soup nesting.
- [ ] **Typography** uses extreme weight (100/200 vs 800/900) and size (3×+) contrast.
- [ ] There is **one orchestrated motion moment**, and what won't animate was named.
- [ ] **Composition** breaks the grid somewhere intentional; whitespace is generous OR dense, not medium.
- [ ] **Copy** contains zero forbidden phrases and matches the stated voice.
- [ ] The page has its **one memorable differentiator** and no two directions feel identical.

This is the loop: broad/directional iteration in chat (palette, layout, tone), surgical iteration via inline comments (spacing, one component) ([mindstudio loop](https://www.mindstudio.ai/blog/build-design-system-claude-design-no-ai-aesthetics)).

---

## 4. The 5 design directions

Each direction is one cohesive visual language across Profile, Fundraiser, and Community. They share the wildfire-safety story and the same underlying conversion mechanics (§2); they diverge sharply on concept, composition, type, color, and signature interaction.

### 01 — MOMENTUM (Kinetic editorial / "generosity has velocity")

- **Concept / POV:** A fundraiser as a *live event*. Generosity has momentum you can feel — numbers count up, donations stream in, the page hums. Inspired by broadcast live-displays and kinetic typography ([Givebutter Live Display](https://givebutter.com/features/live-display), [kinetic type 2025](https://muksalcreative.com/2025/07/29/kinetic-typography-web-design-2025/)).
- **Who it's for:** Time-boxed, high-energy campaigns — disaster response, match windows, giving days. Donors who respond to urgency and crowd energy.
- **Layout philosophy:** Asymmetric editorial grid (7:3), bleed type, deliberate over/under-hang signaling editorial authority rather than marketing. A perpetual donation ticker as a CSS-only marquee.
- **Type & color:** Big expressive grotesk; extreme weight contrast. Warm sunrise corals on near-black + cream — the broadcast warmth lives in *type weight and color*, not 3D.
- **Signature interaction:** A **pinned variable-font hero headline whose weight/letter-spacing physically expands as the progress "energy" meter fills** — pure scroll-position + donation-API math, zero JS weight. Count-up on page-enter for total raised; a "3 seconds ago" timestamp on the last donation to keep it feeling live.
- **Outside-the-box:** It treats the *fundraiser itself as a live broadcast* — the progress bar becomes an energy meter and the headline is a physical readout of momentum, not decoration.
- **Risk / tradeoff:** Over-animation can drown the message; every motion must reinforce a fundraising cue. Continuous ticker needs pause-on-hover/focus (WCAG 2.2.2) and a reduced-motion static fallback. Energy can read as pressure on grief-sensitive causes — tone the copy carefully.

### 02 — CONSTELLATION (Network / cosmic premium dark)

- **Concept / POV:** "Every gift connects people into a constellation." Supporters are nodes; impact is ripples across a map. Data-as-art, in the lineage of Bloomberg's 2025 "Web of AI Deals" node-link visualization ([best dataviz 2025](https://www.anychart.com/blog/2026/01/09/best-data-visualizations-2025/)).
- **Who it's for:** Community-scale causes where the *network* is the story — mutual-aid, neighborhood resilience, alumni/affinity giving. Donors motivated by belonging and connection.
- **Layout philosophy:** A force-directed supporter graph (D3-style), nodes clustered by zip/neighborhood, edges limited to direct connections so the graph stays legible (force-directed degrades to noise past ~100 nodes — cluster or fall back to radial). Tasteful glassmorphism cards float over a star-field.
- **Type & color:** Elegant serif display (Fraunces) + Inter body. Deep indigo / space navy, aurora teal/violet, starlight.
- **Signature interaction:** A **new donation triggers a CSS radial ripple from that supporter's node outward**, and the network visibly densifies as the campaign grows (its goal-gradient translation = network density).
- **Outside-the-box:** It renders the *community itself* as the hero visual — your gift literally adds a star and you can see the web you joined.
- **Risk / tradeoff:** Glassmorphism is the documented accessibility minefield: semi-transparent text over a variable star background routinely fails WCAG 4.5:1. **Mandatory mitigation:** a dark scrim layer (`#0a0a1a` at ~50%) behind all card text, blur capped under 20px, and a static "fallback constellation" image plus a keyboard-navigable data table of node data for reduced-motion and screen-reader users ([glassmorphism + a11y](https://axesslab.com/glassmorphism-meets-accessibility-can-frosted-glass-be-inclusive/)).

### 03 — HEARTH (Editorial longform magazine / human warmth)

- **Concept / POV:** "Trust through story." Not a sales page — an award-winning piece of journalism. The donate decision is earned through narrative, in the lineage of NYT "Snow Fall" and The Pudding's "Raging Wildfire Rising" (a direct template match for our story) ([scrollytelling examples](https://www.maglr.com/blog/best-scrollytelling-examples)).
- **Who it's for:** Considered, higher-value, trust-driven donors; complex or sensitive causes where credibility is the conversion bottleneck. Readers, not skimmers.
- **Layout philosophy:** Single elegant ~65ch column, drop caps (CSS `::first-letter`), pull quotes, Tufte-style sidenotes (absolute-positioned asides collapsing to expandable footnotes on mobile), reading-progress as a 2px top border via IntersectionObserver, and a **sticky donate rail that slides in at ~20% scroll depth** (right rail on desktop, bottom bar on mobile) — this solves the editorial failure mode where 70%+ of readers leave before any CTA appears.
- **Type & color:** Classic editorial serif body. Warm paper, ink, single ember-red accent.
- **Signature interaction:** **Scroll-triggered chapter reveals** with one Pudding-style animated count-up stat per section as emotional punctuation; the progress metaphor is *reading depth mapped to campaign depth*.
- **Outside-the-box:** It refuses to look like a fundraising page at all — it borrows the entire grammar of premium long-form journalism and lets the story carry the ask.
- **Risk / tradeoff:** Pure editorial with no interactive hooks loses readers before the CTA — the sticky rail is non-negotiable. Drop caps need careful font-fallback planning; pinned/scroll animation needs a reduced-motion fallback that shows final states statically.

### 04 — MISSION CONTROL (Impact OS / transparency dashboard)

- **Concept / POV:** "See exactly where every dollar goes." A premium analytics product for your generosity. Fund-allocation charts (the most-trusted transparency signal — Charity:Water built a brand on the 100% model) plus gamified follow/donate via badges and milestones ([bento dashboards](https://www.orbix.studio/blogs/bento-grid-dashboard-design-aesthetics), [gamification](https://www.mittun.com/2025/10/27/the-complete-guide-to-fundraising-gamification-for-nonprofits/)).
- **Who it's for:** Skeptical, data-driven donors; institutional/corporate matchers; transparency-first givers who want receipts, not vibes.
- **Layout philosophy:** A 12-column bento grid (16px gap), strict tile hierarchy — **hero tile = total raised; feature = fund-allocation donut; metrics = donors / days remaining; accent = milestone badges.** The #1 failure mode is *equal tile sizes* (degrades to a plain card grid and erases hierarchy), so tiles are deliberately weighted. `font-variant-numeric: tabular-nums` throughout.
- **Type & color:** Cool slate + data-viz accents, mono numerals. Reads like Datadog/Linear/Payhawk for giving.
- **Signature interaction:** **Achievement badges wired to real events** ("First donor on your block," "Streak: 3 days," "You're donor #47 — the neighborhood's top contributor"). The gamified streak/badge is the strongest repeat-visit hook here, and avoids the leaderboard crowding-out problem by emphasizing identity over rank.
- **Outside-the-box:** It turns *radical transparency itself* into the product — the dashboard is the pitch.
- **Risk / tradeoff:** Bento accessibility hinges on **DOM order matching visual reading order** (enforce via code-review gate) and every tile carrying an `aria-label`. Async tile loading must use skeleton loaders or it tanks CLS (Core Web Vitals). Over-gamification risks trivializing serious causes — badge copy stays earnest.

### 05 — BLOOM (Organic / optimistic playful growth)

- **Concept / POV:** "Causes grow when communities tend them." The fundraiser is a living thing you come back to water. Organic/fluid shapes are the dominant 2025 trend for wellness/environmental/community brands precisely because they counter the cold, mechanical AI-design feel ([organic shapes trend](https://logovent.com/blog/shapes-in-web-design-trends/)).
- **Who it's for:** Sustained, community-tended causes; recurring/relationship-driven donors; younger audiences who share weekly. The direction most optimized for *repeat visits*.
- **Layout philosophy:** Organic blob shapes (SVG/`clip-path`), soft rounded cards, gentle gradient-mesh backgrounds (pre-rendered as a single static WebP for performance), sticker badges. Fresh sage/mint/peach/sky, lots of light, friendly rounded type.
- **Signature interaction:** A **visible "growth garden"** — an SVG scene with 5 plant-growth stages advanced by donation/share events and persisted server-side, so returning visitors see their (and neighbors') gardens grown since last visit. This is structurally a Tamagotchi/game loop and is **the strongest non-email return mechanic across all five directions** — it gives users a reason to come back that isn't a notification. Plus deterministic SVG **generative neighbor avatars** seeded by user ID (no AI generation — fully accessible, no external dependency), echoing PFP-style belonging/status signaling ([generative avatars](https://nftnow.com/guides/what-is-a-pfp-nft-how-generative-avatar-nfts-are-made/)).
- **Outside-the-box:** The progress metaphor *is* a living organism you tend — "come water it" is a genuine retention loop, not a metaphor pasted on a progress bar.
- **Risk / tradeoff:** High slop risk — AI-generated organic shapes without art direction look generic and erode trust; **every organic asset must pass a wildfire-context editorial review (ember, ash, new growth, sage — not generic blobs).** Hard rule: **blob morphing only on milestone events, never on scroll** (scroll-driven morphing causes vestibular distress and chaos); gate all morphing behind `prefers-reduced-motion`.

### Cross-cutting design primitives (all 15 pages)

- **Goal-gradient seeding:** every page seeds its progress display at ~20% filled on load; each direction expresses progress in its own metaphor, never a bare bar.
- **Narrative/compliance separation (stolen from BMW's Red Dot report):** story-first content on Profile and Fundraiser; data-dense transparency concentrated on Community/Impact surfaces ([scrollytelling examples](https://www.maglr.com/blog/best-scrollytelling-examples)).
- **Shared accessibility baseline (built before any visual polish):** a single `prefers-reduced-motion` switch collapses all morph/parallax/scroll-animation to end-states; every data viz ships an accessible table/list alternative; all glassmorphic surfaces have a scrim meeting 4.5:1; all continuous tickers pause on hover and focus.

---

## 5. How the three pages tie together

### The cross-link model

Each direction is a small, navigable mini-site of three page types that reference one another:

```
        ┌──────────────┐
        │   PROFILE     │  organizer / supporter identity, streak,
        │  (the person) │  badges, the fundraisers they back
        └──────┬───────┘
               │  "View their fundraiser" / "Follow"
        ┌──────▼───────┐
        │  FUNDRAISER   │  the wildfire-safety campaign: progress,
        │  (the cause)  │  donate flow, live activity, updates, share
        └──────┬───────┘
               │  "Part of <Community>" / "See the neighborhood"
        ┌──────▼───────┐
        │  COMMUNITY    │  the neighborhood resilience hub: many
        │  (the place)  │  fundraisers, members, events, activity feed
        └──────────────┘
   (every page links back up and across — it is a triangle, not a chain)
```

- **Profile ↔ Fundraiser:** the Profile shows the organizer/supporter and their streak + badges; it deep-links into the Fundraiser. The Fundraiser surfaces the organizer (trust zone 4) and a "Follow this organizer" CTA that lands on the Profile.
- **Fundraiser ↔ Community:** the Fundraiser declares "Part of the [Neighborhood] Resilience Community"; the Community page aggregates many fundraisers, a member roster, events/RSVPs, and a public activity feed — and links into each Fundraiser.
- **Community ↔ Profile:** members in the Community link to their Profiles; the Profile shows which Communities a person belongs to.

This triangle is what converts a one-time transaction into a destination: a donor who arrives at a Fundraiser can follow the organizer (Profile), join the neighborhood (Community), RSVP to an event, and has three distinct reasons to return — each instrumented (§6).

### The shared story

All five directions render the **same** wildfire-safety community resilience narrative — the same organizer, the same neighborhood, the same campaign goal, the same beneficiaries. Holding content constant is the entire point of the deliverable: it isolates the *design variable* so a reviewer compares directions, not stories.

### The showroom + direction-switcher

A top-level **showroom** index lets a reviewer:

1. **Browse by direction** — open MOMENTUM and walk Profile → Fundraiser → Community as a cohesive product.
2. **Compare by page type** — a persistent **direction-switcher** (a small fixed control on every page) jumps to *the same page type in another direction* (e.g., from CONSTELLATION's Fundraiser straight to HEARTH's Fundraiser). Because the story is constant, this is a true A/B/C/D/E comparison of the same screen.

The switcher is plain anchor links between static files — no router, no framework — so it works over `file://` and is trivially portable (§7).

---

## 6. Instrumentation & metrics

Every design decision above is judged against repeat visits and the compound donate/share/follow behavior. This section is the measurement contract. The taxonomy follows the industry-standard **Object-Action** convention — Title Case event names, snake_case properties, specifics live in properties not names ([Segment tracking plan](https://segment.com/docs/protocols/tracking-plan/best-practices/)).

### Full event taxonomy

22 events, four tiers. Every event auto-appends four super-properties: `app_version`, `platform`, `session_id`, `user_id` (or `anonymous_id` pre-auth). Properties marked `?` are conditional.

| # | Event | When it fires | Key properties | Why it matters (ties to) |
|---|---|---|---|---|
| **Tier 1 — Passive engagement (auto)** ||||
| 1 | `page_view` | Any page load | page_name, page_category, referrer_source, referrer_campaign, fundraiser_id?, community_id?, user_type | **Repeat visits** — input to WAV; only event fired pre-consent |
| 2 | `scroll_depth` | 25/50/75/90/100% reached | page_name, depth_pct, time_to_depth_ms | Engagement depth; donation-funnel gate |
| 3 | `time_on_page` | visibilitychange / beforeunload | time_seconds, scroll_max_pct, exit_type | Quality of attention vs. bounce |
| 4 | `fundraiser_card_clicked` | Card tapped | card_position, fundraiser_id, card_context, amount_raised_usd, pct_funded | Discovery → intent; entry to funnels |
| 5 | `cross_page_nav` | Internal navigation | from_page, to_page, nav_element | Validates the Profile↔Fundraiser↔Community triangle |
| **Tier 2 — Intent signals** ||||
| 6 | `donate_cta_clicked` | Donate CTA tapped | fundraiser_id, cta_location, amount_suggested_usd?, user_type | **Donate** — funnel step; DCR numerator base |
| 7 | `donation_tier_selected` | Amount tier chosen | fundraiser_id, tier_label, amount_usd, is_recurring, tier_position | Ask-ladder & recurring-default effectiveness |
| 8 | `donation_amount_edited` | Custom amount edited | previous_amount_usd, new_amount_usd, edit_source | Ask-anchor calibration |
| 9 | `payment_step_reached` | Reaches details/payment/confirm | fundraiser_id, step, amount_usd, is_recurring | Pinpoints form drop-off |
| 10 | `donation_completed` | Gift confirmed | fundraiser_id, amount_usd*, currency, is_recurring, payment_method, is_anonymous, has_message, time_to_donate_ms | **Donate** — NSM component; activation event |
| **Tier 3 — Virality & community** ||||
| 11 | `share_initiated` | Share opened | fundraiser_id?, page_name, share_trigger | **Share** — top of virality loop |
| 12 | `share_completed` | Share sent (per channel) | channel, share_trigger, fundraiser_category? | **Share** — NSM component; K-factor (UTM-tagged) |
| 13 | `follow_organizer_clicked` | Follow tapped | organizer_id, fundraiser_id, follow_context | **Follow** — retention intent |
| 14 | `follow_organizer_completed` | Follow confirmed | organizer_id, follow_method | **Follow** — NSM component; return engine |
| 15 | `community_join_clicked` | Join tapped | community_id, community_category, join_context | **Follow/Repeat** — community onboarding |
| 16 | `community_join_completed` | Join confirmed | community_id, notification_opt_in | **Follow/Repeat** — NSM component |
| 17 | `update_subscribe_clicked` | Subscribe tapped | fundraiser_id, subscribe_context, notification_channel | **Follow/Repeat** — return-visit engine |
| 18 | `update_subscribe_completed` | Subscribe confirmed | fundraiser_id, notification_channel | **Repeat visits** — opted-in re-engagement |
| 19 | `event_rsvp_clicked` | RSVP tapped | event_id, fundraiser_id?, event_date, rsvp_context | **Repeat** — leading D30 indicator |
| 20 | `event_rsvp_completed` | RSVP confirmed | attendance_type, notification_opt_in | **Repeat** — NSM component |
| **Tier 4 — Return & depth** ||||
| 21 | `fundraiser_update_viewed` | Update opened | fundraiser_id, update_id, update_type, update_age_days, is_subscriber | **Repeat visits** — payoff of follow loop |
| 22 | `session_start` | New session begins | session_number, days_since_last_visit, entry_point, user_type | **Repeat visits** — return-rate & cohort spine |

\* `amount_usd` is stored as a **bucketed range** ("10-25", "25-50") in the analytics pipeline; exact amounts go only to the payment processor (ethical/compliance, §6 ethics).

### Key funnels (instrument in this priority order)

1. **Donation funnel (revenue):** `page_view` → `scroll_depth ≥ 50%` → `donate_cta_clicked` → `donation_tier_selected` → `payment_step_reached(details)` → `payment_step_reached(payment)` → `donation_completed`. Watch CTA→tier (trust/copy gap) and payment→complete (friction).
2. **Share virality loop (growth):** `page_view` → `share_initiated` → `share_completed(channel)` → downstream attributable `page_view`. **UTM-tagged share URLs are mandatory** — without them K-factor is unmeasurable.
3. **Follow/subscribe activation (retention):** `page_view` → scroll/post-donation → `update_subscribe_clicked`/`follow_organizer_clicked` → `*_completed`. This is the return-visit engine; opted-in users dominate D7/D30 cohorts.
4. **Community onboarding:** `community_join_clicked` → `community_join_completed(notification_opt_in:true)`.
5. **Event RSVP loop:** `fundraiser_card_clicked` → `event_rsvp_clicked` → `event_rsvp_completed` → day-of `session_start(entry_point: push/email)`.

### North Star, supporting, and guardrail metrics

**North Star — MEA/W (Meaningful Engagement Actions per Weekly Active User):** count of `donation_completed + share_completed + follow_organizer_completed + community_join_completed + event_rsvp_completed` per weekly active user ([Amplitude NSM](https://amplitude.com/blog/product-north-star-metric)). It is high only when users *return AND act*, captures all three target behaviors, resists inflation by passive scroll, and predicts LTV via the teacher-donor pattern. Pure-attention NSMs (DAU/time-on-site) are a trap for a charitable platform; pure-transaction NSMs ignore the ~75% of value flowing through share/follow/community.

**Supporting input metrics (the 4-driver tree):**

| Metric | Definition | Tied to | Reads |
|---|---|---|---|
| **WAV** (breadth) | Unique sessions / 7 days | Repeat visits | Pool of possible actions |
| **APS** (depth) | MEA ÷ sessions | Donate/Share/Follow | High WAV + low APS = visits don't convert to action |
| **D1/D7/D30 return** (frequency) | % first-visit users returning | Repeat visits | First social action in session 1 best predicts D7 |
| **K-factor by channel** (virality) | (`share_completed`/sessions) × downstream visits/share | Share | >1.0 = organic growth |

**Activation / aha moment:** `(donation_completed OR follow_organizer_completed OR share_completed) within session_number == 1` — the compound "I contributed AND I told someone" event ([Amplitude aha](https://amplitude.com/blog/aha-moment)). Every onboarding/CTA experiment is judged on whether it moves more new users to compound activation in session 1.

**Guardrail metrics (hard floors — no ship that degrades them):**

| Guardrail | Definition | Threshold |
|---|---|---|
| **DCR** Donation Completion Rate | `donation_completed` / `donate_cta_clicked` | Not >5% below baseline |
| **RDR** Recurring Donation Rate | `is_recurring:true` / all donations | Must not erode |
| **NOR** Notification Opt-Out Rate | unsubscribe within 30 days of subscribe | Keep below 15%/month |
| **Grief/Harm Exposure Rate** | % sessions landing cold on sensitive (medical/death) fundraisers via algo recommendation | Minimize; ethical gate from day one |

No experiment ships unless MEA/W improves **and** no guardrail degrades past threshold — this is the discipline that prevents the documented ~70% first-time-donor churn pattern.

### How the static prototype stubs all of this

> **Implementation note.** The 22-event table above is the *production target taxonomy*. The prototype ships a pragmatic, fully-working subset with shorter event names, all driven by one shared script (`assets/proto.js`). The mapping is 1:1 in spirit — e.g. prototype `cta_donate_click` → production `donate_cta_clicked`, `donation_tier_select` → `donation_tier_selected`, `share_click` → `share_completed`, `follow_organizer_click` → `follow_organizer_completed`, `community_join_click` → `community_join_completed`, `event_rsvp_click` → `event_rsvp_completed`, `update_subscribe_click` → `update_subscribe_completed`, `nav_internal` → `cross_page_nav`, `return_visit`/`page_view` → `session_start`/`page_view`.

No SDK, no network, no consent machinery at prototype stage — just three pieces, all in `assets/proto.js` (included by every page):

1. **`data-track` + `data-prop-*` attributes on every interactive element** — the prototype becomes a living spec: inspect any element and you know exactly what signal it produces. Example (verbatim from the pages):
   ```html
   <button data-track="cta_donate_click" data-prop-location="hero">Donate now</button>
   <a data-track="fundraiser_card_click" data-prop-fundraiser="alerts" href="./fundraiser.html">…</a>
   ```
   `page_view`, `return_visit`, `scroll_depth` (25/50/75/100%), and `time_on_page` (on `visibilitychange`) are captured automatically — no markup needed.
2. **A small shared client logger (`proto.js`)** — a single delegated click listener reads `data-track` + any `data-prop-*`, builds `{event, ts, direction, page, props}`, then: `console.log`s it (styled `⊙ track`), pushes it to an in-memory buffer, persists the last 200 to `localStorage` (`gfme_events`), and dispatches a `gfme:track` DOM event. Production swaps only the sink — replace those four lines with a Segment/Amplitude/PostHog call and the same `data-*` markup keeps working ([data-attribute tracking](https://www.abhishek-tiwari.com/event-tracking-with-data-layer-and-data-attributes/)). `window.GFME.track(name, props)` is exposed for any custom page event.
3. **A visible on-page event log** — the bottom-center prototype navigator includes a live event log panel that mirrors every captured event in real time, so non-engineers see events fire during walkthroughs. This makes instrumentation legible in review and surfaces missing events on the spot.
4. **A first-class repeat-visit signal** — `proto.js` keeps a `gfme_visits` record (count, first/last seen, per-direction tallies) in `localStorage` and emits `return_visit` with `visitNumber` + `daysSinceLast` on every return — making the headline metric demonstrable in the prototype itself.

**Ethical analytics, designed in from prototype:** consent-first architecture — only `page_view` and `session_start` fire for non-consented visitors; Tier 2–4 events gate on a `consent_granted` event. Donation amounts are bucketed in analytics. Every event in the taxonomy doc carries a "why we collect this" note — both a compliance artifact and a forcing function against metric bloat ([privacy-friendly analytics](https://swetrix.com/blog/privacy-friendly-analytics)). The teacher-donor finding is treated as a *design principle*, not just a metric: the post-donation state on every direction immediately surfaces a share CTA and a follow CTA.

---

## 7. Tradeoffs & decisions

These are deliberate, defensible choices for a prototype whose job is to compare design directions fast and portably — not to be production software.

### Decision 1 — Static hand-authored HTML + CSS, no build step, no framework

**Why:**
- **Fast load / no render-blocking.** No bundler, no hydration, no JS framework runtime. The page paints immediately; the only JS is the tiny analytics stub and per-direction signature interactions, all deferred and CSS-first.
- **`file://` clickable.** A reviewer double-clicks an HTML file and the whole 15-page mini-site works — no dev server, no `npm install`, no network. The direction-switcher and cross-links are plain relative anchors.
- **Zero dependencies / portability.** The deliverable is a folder. It can be zipped, emailed, opened on any machine, archived, and will still work in five years. No supply chain, no version drift.
- **Full design control.** Hand-authored CSS with custom-property token systems is exactly what the anti-slop playbook (§3) requires — no framework defaults fighting the art direction.

**Tradeoff:** No componentization means shared markup is duplicated across pages; more authoring effort and manual consistency. Acceptable because the artifact is a comparison tool, not a maintained app.

### Decision 2 — SVG / CSS-art over stock photography

**Why:**
- **Offline & portable** — no external image hosts, no broken links over `file://`, no licensing.
- **Intentional look** — CSS/SVG art is on-brand and on-direction (the playbook explicitly warns generic/AI imagery erodes trust; BLOOM's organic assets must pass wildfire-context review).
- **Performance** — vector art is tiny and crisp at any resolution; the few raster assets (e.g., BLOOM's gradient mesh) are pre-rendered as a single static WebP and lazy-loaded.

**Tradeoff:** SVG/CSS art can't match photographic emotional realism, which matters for a human cause. Production would reintroduce consented, real beneficiary photography behind the trust layer.

### Decision 3 — Prototype-not-production scope

What is *stubbed* (visual/behavioral only): the donation/payment flow, matching-gift eligibility lookup, live activity ticker data, the growth-garden/network persistence, badges/streak state, email/push triggers, and all analytics (logged locally, not sent).

What is *real*: the full information architecture, the cross-link triangle, the complete event taxonomy as `data-track-*` attributes, the accessibility baseline (reduced-motion, scrims, table fallbacks, ticker pause), and every signature interaction's front-end behavior.

### What we'd change for production

| Area | Prototype | Production |
|---|---|---|
| Rendering | Hand-authored static HTML | Component framework + design-token pipeline; SSR/SSG for SEO + speed |
| Payments | Stubbed form | PSP integration (cards + Apple/Google Pay + PayPal), PCI scope, fee-coverage |
| Matching | Static banner | Double-the-Donation-style employer lookup + 24h follow-up |
| Analytics | `data-track` → `gfme_events` (localStorage) + console | Real SDK (Segment/Amplitude/PostHog), consent gating, bucketed amounts, server-side validation |
| Persistence | localStorage/in-memory | Server state for streaks, garden stages, network graph, follows |
| Media | SVG/CSS art | Consented real photography behind trust layer; CDN + responsive images |
| Email/push | Described | Behaviorally-triggered flows at 25/50/75/100% + lapse + streak milestones, mobile-first |
| Accessibility | AA baseline built in | Full audit, screen-reader QA on graphs/bento, keyboard-nav data tables |

### Performance posture (carried into both phases)

- **No render-blocking resources.** CSS is small and inlined/early; JS is deferred and minimal.
- **Fonts:** system stack as the instant fallback, Google fonts loaded with `display=optional` (chosen over `swap` because the swap reflow was the only measured layout-shift source — `optional` drives CLS to 0); never the blacklisted defaults.
- **Lazy media:** all non-critical images lazy-loaded; gradient meshes pre-rendered once as static WebP, not animated SVG filters.
- **Motion budget:** one orchestrated load moment per page; everything else gated behind `prefers-reduced-motion`. No continuous animation without pause controls.
- **CLS discipline:** skeleton loaders on any async tile (esp. MISSION CONTROL bento) so layout never shifts.

---

### Decision impact
- ADR created: none (prototype brief; no `docs/decisions/` system exists in this repo)
- ADR updated: none
- Backlog item added: none
- Needs owner input: production-phase choices in §7 (PSP, real-SDK selection, photography/consent policy) should be promoted to ADRs when production is greenlit
- No decision impact beyond the above: this document records design/product strategy for a prototype deliverable
