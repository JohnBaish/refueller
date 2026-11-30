# Refueller — working notes

**Find the cheapest fuel near you at a glance** (draft tagline, for John to
confirm). A sister tool to Clockmaker, Backtimer (repo `JohnBaish/clockwheel`),
Flowcharter (`JohnBaish/flowcharter`) and Hindcaster (`JohnBaish/hindcaster`),
intended for `refueller.baish.net`. Enter a postcode, see the eight nearest
open petrol stations with unleaded and diesel prices.

Read these first, in this order:

1. `SPEC.md`: what Refueller is and does (being agreed with John; §11 lists
   the numbered open questions).
2. `PLAN.md`: the staged build. Work one stage at a time, on its branch.
3. `HOUSE-STYLE.md`: the shared look and ways of working. Copied from
   `JohnBaish/clockwheel`; last re-copied 2026-11-17 (`HOUSE-STYLE.md` at clockwheel commit `ba9c802`; the rest at `49cbf9e`; `SEO-HANDOVER.md` at `5c5c145`).
   Clockwheel holds the master copy. If it has changed since, re-copy it and
   note that here. The same goes for `SEO-HANDOVER.md` and
   `.claude/skills/fresh-look/` (the `/fresh-look` review).
4. `design/handover-2026-10-22.md`: John's original handover from a Claude.ai
   chat, kept unchanged. It has the data-source notes (marked "unverified"
   there) and the calculator formula. Where it differs from the house style
   (it defaults to Next.js, a database and server-side search), SPEC §6 says
   how and why.
5. `design/fuel-finder-developer-guidelines-2026-10-24.md`: the Fuel Finder
   portal's Developer Guidelines, pasted by John (rate limits, secrets, caching,
   "Don't redistribute raw API data"). Read before any work on the API.
   Also `design/fuel-finder-developer-docs-overview-2026-10-24.md`: the portal's
   overview and API Testing pages (authentication, environments).
   And `design/fuel-finder-public-api-intro-2026-10-24.md` (the Public API intro) and
   `design/fuel-finder-api-documentation-index-2026-10-24.md` (the API index) and
   `design/fuel-finder-api-fields-guide-2026-10-24.md` (the real field names) and
   `design/fuel-finder-information-recipient-api-2026-10-24.md` (the four endpoints) and
   `design/fuel-finder-oauth-token-api-2026-10-24.md` (the two token endpoints).
   And `design/fuel-finder-oauth-generate-token-2026-10-24.md` (the token call, from a screenshot).
   And `design/fuel-finder-data-endpoints-2026-10-24.md` (the station and price calls: paths, batches, parameters).
   And `design/fuel-finder-terms-of-access-2026-10-24.md` (the registration terms: OGL and the Fair Use policy), plus the field samples `design/fuel-finder-prices-sample-2026-10-24.md` and `design/fuel-finder-stations-sample-2026-10-24.md`.

Key points from the house style, repeated because they matter most:

- John is not a developer. Explain plainly and briefly, say what he needs to
  do, and use British spelling. He decides wording.
- Agree before building anything significant. Show rendered previews of
  pages, images and icons before wiring them in. **Nothing is to be built
  until John has answered SPEC §11 and agreed the first stage.**
- Build on a branch; merge to `main` only when John says so, except notes and
  documents (HOUSE-STYLE §10).
- Check in a real browser at 1200px and at 390px with touch emulation, and
  say what couldn't be checked.
- Add a dated entry below for every change.
- **Project tracker:** when something significant changes (a stage finished, a decision made, something goes live or is parked), update this project's file and its line in `INDEX.md` in `JohnBaish/baish.net-directory`, following that repo's README, straight to its `main` (John's standing permission, even when this session was given its own branch). Before committing there, run `node site/check-tracker.mjs` in that repo and fix anything it lists.

Refueller-specific points:

- **Nothing a visitor types or chooses may go to a server or a third party.**
  The postcode is turned into a position and the search is done in the
  browser. Only anonymous visit statistics are recorded. If a design needs
  more (a routing service, a postcode lookup), stop and ask John.
- **Secrets** (`FUEL_FINDER_CLIENT_ID`, `FUEL_FINDER_CLIENT_SECRET`) live only
  in GitHub Actions secrets. Never write one into a file, a log, a commit or a
  message, and never ask John to paste one into a chat. `.env*` is in
  `.gitignore` (only `.env.example` may be committed).
- **Fair Use policy (SPEC §2a):** show prices without bias, hide or alter nothing to favour or hinder a trader,
  never alter timestamps, link to "Report a Discrepancy", and keep the data fresh: the latest CSV, or the API
  at least every five minutes on average. Breach can mean suspension.
- **Everything must stay free to run** (John, 23 October). The repo is
  **public**, so commit only what may be published (the trimmed data the page
  needs, never raw API responses, never secrets). Vercel's free plan is
  non-commercial only: no adverts or affiliate links. Watch the free limits in
  SPEC §10. No cookies if avoidable.
- "Less than", never "under"; "more than", never "over" for amounts. Times as
  "9.30am". Temperatures, if ever shown, as "20°C" (HOUSE-STYLE §15).
- **This container can't reach** the Fuel Finder developer site and API,
  GOV.UK or postcodes.io (the session's network policy refuses them, 23
  October). Anything that needs the real source is checked from a GitHub
  Actions workflow, or with the network setting changed. Don't stand in
  made-up figures for real ones.

## Layout

Notes: `SPEC.md`, `PLAN.md`, `README.md`, this file, `HOUSE-STYLE.md`, `SEO-HANDOVER.md`,
`.claude/skills/fresh-look/`, `design/` (the handover and the saved Fuel Finder documentation).

Stage 1 (on `main` since 24 October, with the diagnostics added the same day): `scripts/probe.ts` (sign in, page through every
station and price batch, print counts and shapes only), `scripts/lib/probe.ts` (pure helpers: the
host allow-list, redaction, hours classes, summaries, a page-file size estimate),
`scripts/check-probe.ts` (`npm run check`: rules plus a full run against a fake server),
`.github/workflows/probe.yml` (Run workflow only), `.env.example`. `npm run lint`, `npm run typecheck`.
Stage 1c (on `main` since 27 October): `lambda/handler.ts` and `lambda/make-handler.ts` (the probe as an AWS Lambda
handler), `scripts/lib/run-probe.ts` (the probe, shared by the workflow and Lambda), `scripts/build-lambda.mjs`, `scripts/check-lambda.ts`,
`.github/workflows/lambda-package.yml`, `design/aws-test-steps-2026-10-27.md`.
Stage 2 (on `main` since 28 October): `scripts/lib/clean.ts` (the rules, no network), `scripts/lib/collect.ts` (one run: Fuel Finder,
bank holidays, one commit to `main` through GitHub's API), `lambda/collector.ts` and `lambda/make-collector.ts`, `scripts/check-collect.ts`;
`npm run build:lambda` makes `dist-lambda/collector/` and `dist-lambda/probe/`. Data on `main`: `data/stations.json`, `data/prices.json`,
`data/bank-holidays.json`, `data/runs/YYYY-MM.jsonl`. John's steps: `design/aws-collector-steps-2026-10-28.md`.
Stage 3 (branch `stage-3-search`): `scripts/build-outcodes.ts` (`npm run outcodes <Open Names folder>`) makes `data/outcodes.json`
(every postcode district in Great Britain: latitude, longitude, main place, and the OS credit lines); `scripts/lib/grid.ts` (from
Hindcaster, plus `fromBritishGrid`); `src/lib/search.ts` (the page's rules: postcodes, distances, open now, bank holidays, the
eight, cheapest, words); `scripts/check-search.ts` with `scripts/fixtures/rg4-2026-10-30.json` (the real stations round RG4).
Stage 5 (branch `stage-5-page`): the page, Vite + React + TypeScript (`npm run dev`, `npm run build`, `npm run preview`):
`index.html` (dark mode set before drawing), `src/main.tsx` (visit statistics without the part after "#"), `src/App.tsx` (postcode
screen or results, the district in the address after "#" and kept as `refueller.choice`; About these figures; footer; safety net),
`src/components/Results.tsx` (table on a computer, cards on a phone), `src/components/ThemeSwitch.tsx` and `src/lib/theme.ts`
(from Hindcaster; `refueller.theme`), `src/lib/load.ts`, `src/lib/pageTypes.ts`, `src/styles/` (organic.css and the page's
global.css). `scripts/lib/pageData.ts` makes `public/data/` at every build (not kept in git): `index.json` (positions, postcode
districts, bank holidays) and one file per postcode area; the page loads the index, then only the areas of the eight nearest.
Stage 7 (branch `stage-7-calculator`): "Worth driving here?". `scripts/build-road-miles.ts` (`npm run road-miles <Open Roads data
folder>`, about 90 s, needs `NODE_OPTIONS=--max-old-space-size=8192`) makes `data/road-miles.json` from every road in OS Open Roads:
tenths of a mile from each postcode district middle and each station to its 12 nearest stations. `scripts/lib/pageData.ts` splits it
into `public/data/roads-<built>/<area>.json`. `src/lib/calc.ts` (the sums, wording, remembered choices as `refueller.calc`),
`src/components/Calc.tsx` (the panel), `scripts/check-calc.ts`.
Price history (on `main` since 31 October): `scripts/build-history.ts` and `.github/workflows/history.yml` keep `data/history.json`;
`src/lib/history.ts`, `src/components/History.tsx`, `scripts/check-history.ts`.
Full postcodes (on `main` since 31 October): `scripts/build-postcodes.ts` (`npm run postcodes <Open Names folder>`) makes
`data/postcodes/<area>.json` (every postcode's position, 16 MB); `scripts/lib/pageData.ts` copies them to
`public/data/postcodes-<made>/`; `src/lib/postcodes.ts` decodes a district; the address after "#" is `RG4` or `RG4-7HN`.
Journey planner (on `main` since 31 October): `scripts/build-route-roads.ts` (`npm run route-roads <Open Roads data folder>`) makes
`data/route-roads.json` (main roads, copied to `public/data/route-<made>.json`); `src/lib/route.ts` (routes, extra miles and minutes, the
eight, the ends, the address `#route/RG1/BS1[/via]`), `src/components/Journey.tsx`, `scripts/check-route.ts`.

## Log

### 2026-11-30 — a page left open picks up new data by itself (branch `claude/youthful-johnson-eb7yiq`, merged)

**John** (iPhone, Home Screen app, 2.11pm): Compare from RG40 1SE said "Sorry, the averages couldn’t be loaded". **Cause:** every
rebuild after a collection renames the data files (`series-20261130T101504` …) and the old names go (checked on the live site:
yesterday's 4.15pm files return 404). The page reads the list of names (`index.json`) once and keeps it, so a page left open across a
rebuild (a Home Screen app, which has no easy refresh, or a tab Safari brings back) asked for files that had gone. The same could hit
the price history (no: it is in the area files already loaded), "Worth driving here?" (worse: a missing road file read as "no road
figures") and the journey planner; "Try again" reused the same old list. Swapping in new names in place isn't safe (stations are
found by their row in an area file, and rows move between collections), so the page reloads. **What:** the build writes
`public/data/latest.json` (just the data's version); `src/lib/freshness.ts` reloads the page when a newer version is out, checked
when a data file comes back "not found" (the request then never settles, so no error shows) and whenever the page comes back into
view (`visibilitychange`, and `pageshow` from Safari's memory); at most one reload per version (sessionStorage), so a file really
missing from a new build shows the usual message rather than looping. `index.json` is now always checked with the website
(`cache: 'no-cache'`; Vercel already sends `max-age=0`, so a quick "not changed" in practice). Where you were is kept: the address
holds the postcode, journey or compare page, the device the choices; an open panel or half-typed journey is lost on reload.
**Verified:** type-check, lint, checks, build; a scripted fake rebuild against the built site at 390px with touch, twice: Compare
after a rebuild reloads and shows the new data; coming back to the page after a rebuild reloads with the new prices; no rebuild, no
reload; a new build missing a file gives the message after one reload, no loop; no page errors. **Couldn't check:** a real iPhone
Home Screen app (whether iOS reports coming back to it as `visibilitychange`; the "not found" route covers it either way).
**Merged to `main`** at John's word (November 30th 2026), after bringing in the 4.15pm data; checks, lint, type-check and build clean
first. The preview couldn't show a rebuild (it doesn't get `main`'s data commits), so John is to check on the live site: open the Home
Screen app in the evening, then again after about 10.20am, then try Compare.
Branch tidied: "Delete merged branches" trial run, then the real run; only `main` is left.

### November 27th 2026: a Home Screen icon, short name and manifest; live (`main`; Claude Code)

A Home Screen icon (`public/apple-touch-icon.png`, drawn from the favicon, John's choice, made in clockwheel's `design/home-icons/`), the short name and a web app manifest (start "/"), so "Add to Home Screen" on an iPhone offers the short name and opens the front page (house style §7; tried first on Trainchecker). Checks and build clean. Not checked: a real iPhone.

### 2026-11-17 — the shared price history picture: "eight nearby stations" (straight to `main`)

**John:** "the eight shown" doesn't help someone who has only seen the picture; option C, no place named; merge straight to `main`.
The picture's second line is now "Unleaded, the last 14 days, against the average of eight nearby stations" and its key "Average of
eight nearby stations" ("seven nearby stations that sell diesel" when not all do). `historyShareWords()` gains `key`. Unchanged: the
sentence sent with it (it names RG4) and the panel on the site ("the eight shown"). **Verified:** type-check, lint, `npm run check`
(updated), build; `design/mock/history-share-check.cjs` at 390px, 844×390 and 1200px, light and dark: no errors, no sideways scroll.
Picture `design/previews/history-share/picture-unleaded-nearby.png`.

### 2026-11-17 — the compare mock-up branch deleted (notes only, straight to `main`)

**John:** done with `claude/great-wright-0iia6o` (the design-only mock-ups for "Compare areas over time", rounds 1 and 2, live since
November 9th). "Delete merged branches" with it named: trial run, then the real run. Kept first as the tag
`archive/claude/great-wright-0iia6o`. Only `main` is left.

### 2026-11-17 — "Share chart" on the price history (branch `history-share`, merged)

**John:** yes, with the agreed wording unchanged. **What:** "Share chart" (phone) / "Copy chart" (computer) at the bottom of the
Price history panel, the same `ShareButton`, `makeImage` and `deliver` as "The wider picture". Picture: "Price history: Caversham Esso
Express", "Unleaded, the last 14 days, against the average of the eight shown", key, this station and the average drawn as steps over
the 14 days (`step`, `from`/`to` added to `shareImage.ts`; "Not recorded" not drawn). Words (`historyShareWords()` in
`src/lib/history.ts`): title "Refueller: Price history"; "Unleaded prices at Caversham Esso Express over the last 14 days, against the
average of the eight nearest RG4, from Refueller." ("seven nearest RG4 that sell diesel" when not all do; no "against" clause with no
average); link to the list it came from, a full postcode cut to its first half. `shareNear` now worked out once in `Results.tsx`.
**Verified:** type-check, lint, `npm run check` (new check of the words), build; `design/mock/history-share-check.cjs` against `vite
preview` at 390px, 844×390 (touch, share sheet replaced by a recorder) and 1200px (clipboard read back), light and dark, `#RG4-7SS` and
`#@Caversham`: the words and links above, both fuels, a 2400×1308 picture, hidden in print, no errors, no sideways scroll. Pictures
`design/previews/history-share/`. **Couldn't check:** a real phone's share sheet. **Merged to `main`** at John's word ("This looks
really good"), after bringing in `main`'s data commits; checks, lint, type-check and build clean first.
"Delete merged branches": trial run, then the real run; `history-share` deleted.

### 2026-11-17 — words with a shared picture (branch `claude/happy-turing-3so1yn`, merged)

**John** (after testing shares on iPhone and Android, in Lightreader's thread): every Share button sends a sentence, a link
to the same place (sent separately) and a title ("Refueller: Average prices"). His wording: "Average petrol and diesel
prices near RG4 and across Great Britain, from Refueller." (a place or station by its name); on the compare page
"Average unleaded prices in Reading, Berkshire, South East England and Great Britain over the last month, from
Refueller." ("unleaded and diesel" for Both; "three months", "six months", "year"; "the cheapest of the eight"). A full
postcode is cut to its first half in the sentence and the link (`RG4-7HN` → `RG4`), so nobody's street is passed round.
The compare page's link opens on the page it was opened from, as its own address can't hold its areas. `ShareWords`,
`shareWords()` and `deliver(…, words)` in `src/lib/shareImage.ts`; `shareNear` on `AveragesSection`. **Checked:** tsc,
lint, checks, build; in Chromium as an iPhone 13, the share sheet replaced by a recorder: `#RG4-7HN` and `#@Caversham`,
both buttons, the compare page with one fuel and both; the words and links above; no errors. **Live** at John's word;
`HOUSE-STYLE.md` re-copied (new §17, sharing a picture).

### 2026-11-14 — dark mode colours: options 5 and 7 built and live (branch `dark-colours`, merged)

**John:** build 5 and 7 and make them live, with Claude's defaults (the open panels lighter than their card, as on
Riverwatcher). **What (`global.css`, one block at the end, dark mode on screen only):** the page `#24211e` (was `#2a2723`);
cards, the table box and phone cards lifted with a shadow; the open "Price history" and "Worth driving here?" panels `#403b35`
with a soft shadow and no border, their links `#ea9862`; a station holding a "Cheapest" tag (either fuel, members-only included,
on the main list and the journey list) edged in terracotta, with 6px more room before the station's name in the table. The
compare page's chips keep the page colour, so they're a step darker. Light mode, printing and copied charts unchanged.
**Verified:** type-check, lint, checks, build; Chromium, the postcode screen, RG4, RG1 to BS1 and the compare page at 1200px,
390px and 844×390 with touch, light and dark: no errors, no sideways scroll. **Couldn't check:** a real phone or Mac.

### 2026-11-14 — dark mode colour review: options 5 and 7 together, mocked up (design only, straight to `main`)

After Riverwatcher's review (its `design/previews/dark-review-2026-11-13/`), John asked to see the same pairing here: option 5, colour
tied to each item's state, and option 7, clearer layers (page `#24211e`, raised panels `#403b35`). Mock-ups by adding CSS in the browser
only to the built site (nothing in the app changed), dark mode, at 1200px and 390px with touch. Here: a station holding a "Cheapest" tag gets a terracotta edge (table and phone cards); option 7 as Riverwatcher's, with the open "Price history" and "Worth driving here?" panels a step lighter rather than darker. A dark band behind the table headings was tried and dropped: it carried no meaning. New edge colours checked
at least 3:1 against the cards; text unchanged. Pictures (`now.png`, `opt57.png`), CSS and `shot.cjs` in
`design/previews/dark-review-2026-11-14/`. No errors, no sideways scroll. Waiting for John's choice.

### 2026-11-09 — the cheapest of the eight merged to `main`

**John:** the drafted wording stands (the button, the 30-day note, the About sentences), plus "Share chart (Copy chart on a computer)"
in About; make it live. `compare-cheapest` merged into `main` after bringing in its data commits; checks, lint, type-check and build
passed first. Live from Vercel's next build: a new place starts the compare page afresh, and the cheapest of the eight as a fifth line.

### 2026-11-09 — compare: the cheapest of the eight as a fifth line; About drafted (branch `compare-cheapest`, not merged)

**John:** the cheapest station doesn't count towards the four, to see whether five lines work; a line in "About these figures" on
what the line shows. **What:** `areaCount()` counts areas without it; it has no colour slot but a fifth colour of its own, gold (`--k4`:
light `#8a6a00`, dark `#ad8a2a`; both five-colour sets pass the dataviz validator in light and dark); `readSaved` keeps four areas plus it;
"That’s four areas, the most…" (was "That’s four,"); About's compare paragraph gains a draft on the line (today's cheapest station's own
prices, not the cheapest at each point; 30 days). **Verified:** `npm run check` (new check), type-check, lint, build;
`design/mock/compare/five-check.cjs` at 1200px and 390px with touch, light and dark: RG4's four areas and the cheapest, five lines, kept
after a reload, Both with the cheapest shown; no errors, no sideways scrolling. Pictures `design/previews/compare-cheapest/five-*.png`.

### 2026-11-09 — compare: a new place starts afresh; the cheapest of the eight (branch `compare-cheapest`, not merged)

**John:** (1) after comparing from RG4, opening the compare page from PE38 still showed RG4's areas; a new place should start from its own
areas, keeping fuel, Change or Prices and the period; (2) option A, a line for the station marked cheapest of the eight now, with its
own prices; (3) added only when chosen; (4) station prices still kept for 30 days only. **What:** the saved choice records the page it was
made from (`from` in `Saved`); `App.tsx` passes `fromKey` (its address after "#"). "The wider picture" keeps, for the tab
(`refueller.cheapest`), the station marked "Cheapest" for each fuel (never a members-only Costco) with its prices; the compare page offers
"+ Add the cheapest of the eight near RG4 7SS" (draft) only for that page. It counts as one of the four (key `S`), priced at each collection
from when its price is known (`stepPoints`); the table names the station ("Cheapest of the eight: BP-Kriscoreading"); beyond 1 month a note
says station prices are kept for 30 days (draft). With four areas already, the offer still shows and pressing it gives the usual "Remove one"
line. **Verified:** `npm run check` (new compare checks; one of my expectations was wrong and corrected), type-check, lint, build;
`design/mock/compare/place-check.cjs` at 1200px and 390px with touch, light and dark: RG4's four, the offer, Berkshire removed and the
cheapest added, diesel; PE38 opens on its own four areas, still on diesel, with its own offer; RG4 again restores its choice with the
cheapest; Both; no errors, no sideways scrolling. Pictures `design/previews/compare-cheapest/`.

### 2026-11-09 — "Compare areas over time" merged to `main`

John said make it all live. `feature-compare` merged into `main` (fast-forward, after bringing in `main`'s data commits; checks, lint,
type-check and build passed first): the compare page, its data files, "Copy chart"/"Share chart", "Copy charts" on the main page, and
tapping away from a chart. The drafted wording stands. "Delete merged branches": trial run, then the real run; `feature-compare` deleted.
Left on GitHub: `claude/great-wright-0iia6o`, the design-only mock-ups (rounds 1 and 2), not merged; to delete once John says it's done with.

### 2026-11-09 — "Copy chart" on a computer (branch `feature-compare`, not merged)

**John:** on a computer the button says "Copy chart" and, once copied, "Copied" just under it; the longer "Copied: paste it into a message or
document." removed. `src/components/ShareButton.tsx`, shared by the compare page ("Copy chart") and "The wider picture" ("Copy charts"):
"Share chart(s)" with the share icon on a touch screen, "Copy chart(s)" with a copy icon on a computer; "Copied" (or "Saved as a picture"
where copying fails) under the button for four seconds. **Verified:** type-check, lint, `npm run check`, build; Chromium at 1200px (clipboard
allowed: "Copied" centred under each button) and 390px with touch ("Share chart", "Share charts"); no errors, no sideways scrolling. Pictures
`design/previews/compare-built/copy-*-computer.png`. **Not checked:** a real computer's clipboard (Safari, Firefox).

### 2026-11-09 — tapping away removes a chart's date line (branch `feature-compare`, not merged)

**John:** on a phone, once a chart's date line was showing there was no way to remove it. `useTapAway()` (`src/lib/tapAway.ts`): while a
chart's date line or label is showing, a tap or click anywhere outside that chart removes it. Used by "The wider picture"'s charts, the
compare chart and the price history graph. **Verified:** type-check, lint, `npm run check`, build; `design/mock/compare/tap-check.cjs` at
390px with touch and 1200px with a mouse: each chart's line shows after a tap and goes after tapping away; tapping one chart then the
other leaves one line; no errors. **Not checked:** a real phone.

### 2026-11-09 — "Compare areas over time" built (branch `feature-compare`, not merged)

**John** (round 2 of the mock-ups, `claude/great-wright-0iia6o`): build it, with the Change or Prices switch; with both fuels, the first area and
Great Britain; the town wording as shown; one "Share charts" picture for "The wider picture"; the picture headings as shown.
**Data:** `scripts/lib/pageData.ts` writes `series-<collected>/<group>.json`: every area's whole record, grouped by region (England) or
country, plus `national.json` (regions, countries, Great Britain), so choosing an area tells the website no more than its region, as the
postcode-area files do (`groupOf`, `seriesGroups` in `src/lib/compare.ts`). South East England is the biggest, 26 KB for 21 collections
(about 900 KB raw for a year; to watch). **Page:** `#compare` (`src/components/Compare.tsx`, rules in `src/lib/compare.ts`), reached by
"Compare areas over time" under "The wider picture"'s list; starts from the council area, county, region and Great Britain of the page it
was opened from (kept for the tab in `sessionStorage`, `refueller.from`; Scotland and Wales: council area, country, Great Britain);
chips in their colours (slots kept per area); "+ Add an area" finds areas by name and towns with their council area; Unleaded, Diesel,
Both (two areas, diesel dotted, Change or Prices); periods only once recorded; table "Change since …"; Back at the top and bottom;
remembered as `refueller.compare`. **Sharing** (`src/lib/shareImage.ts`): a light picture drawn on a canvas, to the share sheet on a touch
screen, copied on a computer, saved where neither works; "Share charts" on the main page (both charts in one picture). **Drafts for John:**
the About paragraph; the footer's "and the areas you compared"; the notes ("Woodley is in Wokingham’s council area, so that’s the average
shown.", "There aren’t enough stations in … for an average. Try its county, ….", "Copied: paste it into a message or document.", "Saved as a
picture."). **Verified:** `npm run check` (new `scripts/check-compare.ts`; making Both ignore Great Britain made one fail, then restored),
lint, type-check, build. In Chromium (`design/mock/compare/built-check.cjs`) at 1200px, 390px and 844×390 with touch, light and dark: the
starting areas (RG4 7SS, Caversham, EH1 1YZ, none), four lines, Both, Change and Prices, swapping, removing, Woodley, kept after a
reload, both pictures made (saved, as headless browsers can neither share nor copy), only `south-east-england.json` and `national.json`
fetched; no errors, no sideways scrolling. Pictures `design/previews/compare-built/`. **Couldn't check:** a real phone's share sheet, and
copying on a real computer.

### 2026-10-23 — stage 0: spec, plan and notes drafted (branch `stage-0-spec`)

**What:** John started the project from a Claude.ai handover (committed to the
repo on 22 October as `CLAUDE.md`, then renamed `idea_handover_from_claude_chat.md`).
Following HOUSE-STYLE §16: moved the handover to
`design/handover-2026-10-22.md` with a plain rename (git reports 100%
similar, so not a word changed; dated by the day it was added to the repo);
copied `HOUSE-STYLE.md`, `SEO-HANDOVER.md` and `.claude/skills/fresh-look/`
from clockwheel `36378ed` (checked identical to clockwheel's `main`, which was
up to date with GitHub); took clockwheel's `.gitignore` and added `.env`,
`.env.*` (keeping `.env.example`) as the handover asks. Read Hindcaster's
`SPEC.md` and `PLAN.md` for the layout. Wrote `SPEC.md` (13 numbered
questions, with recommendations), `PLAN.md` (stages 0 to 7, one branch each)
and this file.

**Where the draft departs from the handover, for John to decide (Q2, Q4, Q5):**
the handover wanted Next.js with a database, a search function on the server,
postcodes.io for postcodes and OpenRouteService for road distances. Each of
those sends the visitor's postcode or position to a server or third party,
which cuts across "no data taken from the user". The draft proposes the
Hindcaster way (static site, a GitHub Actions collector, search in the
browser), straight-line distances in the first version, and full postcode
positions from OS Open Names split by postcode area.

**Checked:** the handover's calculator example by code: 4.546 ÷ 45 =
0.10102 litres a mile; 6 extra miles × 0.10102 × 135p = 81.8p; saving 3p × 40
= 120p; net 38.2p; break-even 2.05p a litre. All as the handover says (using
4.54609 litres a gallon changes nothing at this precision). Repo state:
`refueller` `main` at `319beb8`, clean; clockwheel `main` at `36378ed`.

**Couldn't be checked:** every Fuel Finder endpoint, field name, fuel code,
rate limit and term (host blocked; the web-fetch tool couldn't resolve the
GOV.UK or developer-portal hosts either). A web search showed only that
GOV.UK has a guidance page offering a CSV (updated twice a day), an emailed
CSV and an API with OAuth 2.0 client credentials after GOV.UK One Login, and
that one community thread disputes whether the scheme is plain open data
(mentions an "Information Recipient" registration and a "Fair Use" policy).
That is second-hand and unconfirmed: the licence is Q3. Also not checked:
Vercel's rebuild allowance on the free plan, and how big the trimmed
whole-UK station list is.

**Left alone:** no app code, no scaffold, no workflow. `organic.css`,
`global.css` and the other files in HOUSE-STYLE §1 are copied when Stage 5
starts.

### 2026-10-23 — John's first answers; keeping it free (branch `stage-0-spec`)

**John answered** (his list ran 1 to 12; Claude mapped his 10, 11 and 12 to Q11,
Q12 and Q13, which leaves **Q10 unanswered**): public repo (all sites must stay
free to run; no cookies if avoidable); explore the consequences of building it
the house way or the handover way; Q3 "whatever works best"; district centres
for postcodes for now (Q4 A); straight-line miles, one decimal for less than five
miles; unleaded and diesel only; the gap rules; "open" as drafted; probably four
updates a day; Great Britain only; credit lines; remember the last postcode.
He is also open to a different approach to personal data for this tool if it
keeps it free. All recorded in SPEC §11, with the new "Keeping it free" part of
§10 (the table of consequences and a recommendation: house way, public repo).

**Checked:** free-plan limits, by web search (the pages themselves couldn't be
opened): GitHub standard runners free in public repos, 2,000 minutes a month for
private; Vercel Hobby 100 deployments a day, cron at most once a day,
non-commercial only, Web Analytics 50,000 events a month then paused (no charge).
The two Vercel pages quoted disagree on the number of cron jobs, and one says a
Hobby overage means waiting 30 days where another says 7 for analytics, so
re-check before relying on any figure.

**Not changed:** no app code. Waiting on John for Q2 (after reading the table),
Q3 (the sites to allow and his Fuel Finder registration), Q9 and Q10.

### 2026-10-24 — Q2 and Q10 answered; the official sources read (branch `stage-0-spec`)

**John:** yes to the house way (Q2); nearest first with the cheapest price marked
(Q10); sites allowed. A reorder-by-price button is not in the first version.

**What the allowed sites gave:** `www.gov.uk` and `www.legislation.gov.uk` load
from here. `www.fuel-finder.service.gov.uk` answers 403 (the server itself; the
API needs a token, so expected). **The developer portal is still blocked:** its
real address is `www.developer.fuel-finder.service.gov.uk` (with `www.`), but John
allowed `developer.fuel-finder.service.gov.uk` (no `www.`), which doesn't exist.
Asked him to add the `www.` form. The web-fetch tool can't resolve any of these
hosts; the shell (through the proxy) can.

**Checked (details in SPEC §2):** GOV.UK's guidance page and SI 2025/1356. UK-wide
coverage; prices published within 30 minutes of a change; CSV twice a day; API with
OAuth 2.0; the price API updated within 5 minutes of a trader's report; and
regulation 13(5)-(6), under which the aggregator sets "standards" for use of the
data and can withhold access. **Nothing official says Open Government Licence**,
so the handover's licence claim and credit sentence are unconfirmed until the
portal's terms are read.

**Not changed:** no app code. Still waiting for the portal terms (Q3) and Q9.

### 2026-10-24 — developer portal allowed but still unreadable from here (branch `stage-0-spec`)

John added `www.developer.fuel-finder.service.gov.uk`. The proxy now connects,
but the portal answers an empty **403 from CloudFront**, for curl with browser-style
headers and for real Chromium alike, so it blocks this container itself (cause
unknown; possibly non-UK or cloud addresses). The CMA guidance PDF
(`assets.publishing.service.gov.uk`) is also blocked by the proxy. Search snippets
(second-hand, in SPEC §2) say the licence is the Open Government Licence plus the
aggregator's Fair Use policy. **Risk to check in Stage 1:** the API itself may
refuse GitHub Actions runners. Asked John to read the portal's terms pages in his
own browser and paste the text (not a secret) or allow the CMA host.

### 2026-10-24 — CMA guidance read; a search-snippet claim corrected (branch `stage-0-spec`)

**Correction:** the previous entry and SPEC §2 said a snippet showed the CMA's
guidance saying the fuel data is reusable under the Open Government Licence. Having
read the whole PDF (`assets.publishing.service.gov.uk`, now allowed), that line is
only its own Crown copyright notice. Nothing in it covers the data's licence. It
does name "fuel price comparison and navigational apps and websites" as the
intended recipients (paragraph 11). The only source for "OGL plus Fair Use policy"
is the forum post, so Q3 is still open. John says the portal's access page had
"very little" on it; the terms are probably shown during registration.

### 2026-10-24 — the portal's Developer Guidelines (branch `stage-0-spec`)

John pasted the portal's "Developer Guidelines" page (saved unchanged in `design/`).
Not seen before. **Findings (SPEC §2):** 100 requests a minute and one at a time per
client, test and live environments with separate credentials; caching advice (stations
1 hour, prices 15 minutes); never expose secrets in public repos or client code (our
collector uses Actions secrets, which is fine, but a public repo's logs are public,
so print nothing sensitive); **"Don't redistribute raw API data"**; "attribute data
sources appropriately". Still not seen: the terms of service, licence, Fair Use policy
and attribution wording. **Open risk:** whether a trimmed public data file counts as
raw redistribution. Proposed: ask VE3 in writing before Stage 2. Q9 (refresh rate)
isn't constrained by the API.

### 2026-10-24 — more portal text from John: overview and API Testing

Saved unchanged in `design/fuel-finder-developer-docs-overview-2026-10-24.md`.
**New:** read-only calls can be tested against live, so **one pair of live secrets
is enough** (corrects the plan's "two pairs"); token request details (form POST,
`scope=fuelfinder.read`, one-hour tokens), but the token address is blank in the
paste. **Conflict to settle by the probe:** the portal's examples use
`api.fuelfinder.service.gov.uk/v1/...` and `fuel_type=unleaded`, the handover has
`www.fuel-finder.service.gov.uk/api/v1/pfs?batch-number=N` and `E10`/`B7_STANDARD`.
John is sending more sections; still no terms, licence, Fair Use or attribution text.

### 2026-10-24 — Public API introduction from John

Saved unchanged in `design/fuel-finder-public-api-intro-2026-10-24.md` (its first
paragraph is cut off in the paste). Nothing new beyond what GOV.UK and the
regulations already said: UK-wide, updated within 30 minutes of a change (the
traders' reporting duty; the API itself is updated within 5 minutes of their report,
per regulation 13), forecourt details, amenities and opening hours, a timestamp on
each price and site, GOV.UK One Login, OAuth 2.0 client credentials. Still no endpoint
list, field names, terms, licence or attribution wording.

### 2026-10-24 — API documentation index from John

Saved unchanged in `design/fuel-finder-api-documentation-index-2026-10-24.md`. It
lists two pages, "Information Recipient API's" (`/fuel-finder/apis-ifr/info-recipent`:
fetch prices and station information, "including incremental updates") and "OAuth
Access Token Generation API" (`/fuel-finder/apis-ifr/access-token`), which should hold the
real endpoints and fields; they have not been seen. **New rule from the token page:**
access and refresh tokens must be reused until close to expiry, not requested before
every call. The collector gets one token per run and reuses it for every request in
that run (and refreshes it if a run outlasts the hour); the plan's "new token each run"
is within that. Asked John for those two pages next.

### 2026-10-24 — the API fields guide from John

Saved in `design/fuel-finder-api-fields-guide-2026-10-24.md` (tab-separated paste laid
out as tables, words and samples unchanged). Summarised in SPEC §2. **Corrections to
my earlier notes:** the data *does* contain bank-holiday opening hours (I had said it
didn't), so SPEC §4 and Q8 now use them, flagged for John to confirm; diesel is spelt
`B7_Standard` there, not `B7_STANDARD`. **New cautions:** hours are "usual" only;
`temporary_closure` only covers three days or more; a permanent closure can be in the
future; the sample longitude is wrong (positive for Leicestershire), so positions get
a sanity check. **Checked:** GOV.UK's `bank-holidays.json` loads from here and covers
2019 to 2028 for England and Wales, Scotland and Northern Ireland. Still not seen: the
two API pages themselves (addresses, paging, what "Incremental" asks for), and any
terms, licence or attribution wording.

### 2026-10-24 — the four endpoints (names only) from John

Saved in `design/fuel-finder-information-recipient-api-2026-10-24.md`: API version 1,
four GET calls (fetch all PFS fuel prices; fetch incremental PFS fuel prices; fetch PFS
information; fetch incremental PFS information). No addresses or parameters in the paste
(each row probably opens its own page). John will register first and email VE3 about
"Don't redistribute raw API data" only if the registration terms leave it unclear.
Still not seen: each endpoint's address, parameters and paging; the OAuth token page;
terms, licence, Fair Use and attribution wording.

### 2026-10-24 — the two token endpoints (names only) from John

Saved in `design/fuel-finder-oauth-token-api-2026-10-24.md`: a POST to generate an access
token, and a POST to regenerate one from a refresh token. The same token-reuse guidance as
before; no addresses or parameters in the paste; the version field is empty. So the
collector's token handling is: one POST at the start of a run, reuse it, and use the refresh
call (not a fresh login) if a run outlasts the token. Still needed: each endpoint's own page.

### 2026-10-24 — the token endpoint page (screenshot) from John

First real endpoint page. Transcribed (not saved as an image) in
`design/fuel-finder-oauth-generate-token-2026-10-24.md`: `POST
/api/v1/oauth/generate_access_token`, JSON body with `client_id` and `client_secret`,
access token 3600 s, refresh token 48 h, replies 200/400/401/429/500/502/503/504.
**Matches the handover's path; differs from the overview's generic example** (form body,
`scope`, `/v1/...`), so the specific page wins until the probe confirms. The screenshot's
sample key strings were deliberately not copied (placeholders, not credentials; John hasn't
registered yet). Host still not shown. Still needed: the other five endpoint pages.

### 2026-10-24 — token endpoint, second screenshot

Added to `design/fuel-finder-oauth-generate-token-2026-10-24.md`: the 200 reply is
`{success, data:{access_token, token_type, expires_in, refresh_token,
refresh_token_expires_in}, message}`, so the collector reads the token from `data`;
error descriptions (401 invalid credentials, 503 "try again later", and so on); and the
regenerate call's path, `POST /api/v1/oauth/regenerate_access_token`. Sample token strings
not copied. Four data-endpoint pages still to come.

### 2026-10-24 — token endpoint, third screenshot

Added to the same transcription: the regenerate call takes `client_id` and
`refresh_token` (no secret) and returns `data.access_token` with an hour's expiry, and
no new refresh token in the visible sample. This completes the token side. Four data
endpoint pages still to come.

### 2026-10-24 — the data endpoints (screenshots) from John

Transcribed in `design/fuel-finder-data-endpoints-2026-10-24.md` (the first of the five
images repeated an earlier token screenshot). **Confirmed:** `GET /api/v1/pfs?batch-number=N`
and `GET /api/v1/pfs/fuel-prices?batch-number=N`, up to 500 forecourts a batch; incremental
forms add `effective-start-timestamp=YYYY-MM-DD` (a date, not a time). All match the
handover's paths. **Mismatches:** the fields guide says `fuel_types` is true/false flags, the
sample shows an array; `permanent_closure` is `false` or `null`. The samples include test
records. **Plan:** stations once a day, prices each run, one request at a time. Still not
seen: the host, the incremental station page, the "all prices" page's own text, the expanded
samples, and any terms or licence wording.

### 2026-10-24 — incremental station page (screenshots) from John

Added to `design/fuel-finder-data-endpoints-2026-10-24.md`: `GET
/api/v1/pfs?batch-number=1&effective-start-timestamp=YYYY-MM-DD` (the same two parameters
as the incremental prices call). The sample records are documentation tests ("TEST",
"Yono", "csvprice"); one has an empty `amenities` list and a true supermarket flag. The
folded groups (`location`, `opening_times`, `fuel_types`, `fuel_prices`) are still not
expanded in any screenshot. All station and price endpoints are now seen except the "all
prices" page's own text.

### 2026-10-24 — a prices sample response from John

Saved unchanged in `design/fuel-finder-prices-sample-2026-10-24.md`. Settles the price
shape: `price` is a number (pence per litre), timestamps are UTC with milliseconds, there is
no location in the prices call (join on `node_id`), and **a station lists only the fuels it
sells** (the samples show one without E10 and one without diesel). Diesel is `B7_STANDARD`
here and `B7_Standard` in the fields guide: match case-insensitively. Still not seen: the
expanded `location`, `opening_times`, `fuel_types` and `amenities` of the station call.

### 2026-10-24 — full station sample from John

Saved unchanged in `design/fuel-finder-stations-sample-2026-10-24.md` (checked to parse as
JSON). **Resolves:** `fuel_types` is a list of codes; opening times are `HH:MM:SS` (can be a
second out); `bank_holiday` is a single object (not `bank_holidays` as in the guide) with a
`type` of "bank holiday" or "standard"; `location` fields can be null, upper case, or the
whole address in line 1. **Checked by code:** two of the three sample positions are 335 km
and 260 km from their own postcodes (by my approximate town positions); the third is right.
**New question for John (Q14):** what `00:00 to 00:00, not 24 hours` means. Not changed: no
app code. Still not seen: the registration terms, the host, the "all prices" page's text.

### 2026-10-24 — PARKED (John will register later)

**State:** Stage 0 is complete and merged to `main` as documents (spec, plan, notes, house
style copies, and nine saved pieces of the Fuel Finder documentation in `design/`). Nothing
is built; no scaffold, no workflow. A new thread should start on `main`, read the list at the
top, then SPEC §11 and the "PARKED" box at the top of PLAN.md.

**Decided (SPEC §11):** Refueller at `refueller.baish.net`; public repo; the house way
(static site, GitHub Actions collector, search in the browser, no cookies); district-centre
postcodes for now; straight-line miles (one decimal for less than five miles); unleaded
(`E10`) and standard diesel (`B7_STANDARD`) only; flag prices older than seven days, keep
stations with one fuel, drop prices outside 100p to 300p; "open" as drafted (now using
bank-holiday hours too, for John to confirm); nearest first with the cheapest marked;
Great Britain only; credit lines as Hindcaster; remember the last postcode; probably four
updates a day.

**Open:** Q3 the data terms (licence, Fair Use, attribution, "don't redistribute raw API data"),
which John says come with registration; Q9 final refresh rate (four a day likely); Q14 hours
shown as 00:00 to 00:00; John to confirm the Q8 bank-holiday amendment; later questions
(dark mode, calculator, favicon, search wording).

**Known about the API** (SPEC §2): token and data paths, 500 stations a batch, field names and
shapes, rate limits (100 a minute, one at a time), token lifetimes. **Not known:** the host,
the licence and attribution wording, how many stations there are, the real spellings and
data quality (the samples are test records with some wrong positions).

**Risk to check first in Stage 1:** the portal returns 403 to this container, so the API
may refuse GitHub's runners too; the probe will show.

**Housekeeping for John:** nothing running or scheduled; no secrets exist yet. The network
allow-list now includes the Fuel Finder sites and `assets.publishing.service.gov.uk`;
`www.gov.uk` and `www.legislation.gov.uk` were used. Remove any that are no longer needed
when the work resumes or ends.

### 2026-10-24 — the registration terms (John pasted them); the refresh rule changes the plan

Saved unchanged in `design/fuel-finder-terms-of-access-2026-10-24.md`; summarised in SPEC §2a.
**Settled:** the licence is the Open Government Licence plus the aggregator's Fair Use policy,
so a public repo and a trimmed public data file are fine in principle. **Changes the plan:**
users promoting fuel retail to motorists "must" use the most up-to-date CSV or call the API on
average at least every five minutes. **Four updates a day does not comply, and my earlier
"four a day is likely" was wrong (Correction).** Options (SPEC §2a, Q9): A, the CSV (published
twice a day) when it appears; B, the API every five minutes (about 288 runs a day, and the
data must be published without a site rebuild, because Vercel allows 100 deployments a day);
C, ask VE3. Recommended: A if the CSV can be fetched automatically. Also required: a "Report a
Discrepancy" link (`.../motorist/price-report`); three filters to disclose (price range,
position check, two fuels). Not changed: no app code. Next: John registers and finds how the
CSV is downloaded, its columns and the API host.

### 2026-10-24 — UNPARKED: John has registered

John reports that registration gave **only a client ID and a client secret** (no CSV link or API
host mentioned). Neither value has been pasted into the chat or seen by Claude. Next: John adds
them as the GitHub Actions secrets `FUEL_FINDER_CLIENT_ID` and `FUEL_FINDER_CLIENT_SECRET` on
`JohnBaish/refueller` (steps given in the thread), then Stage 1 (the probe) once he agrees it.
The probe must find the API host itself, trying only government hosts (handover:
`www.fuel-finder.service.gov.uk`; overview example: `api.fuelfinder.service.gov.uk`), so that a
secret is never sent to anywhere else. The public repo's Actions logs and any committed report
must hold counts and field names only, never raw data or secrets. Q9 (CSV or five-minute API)
is still open; the probe does not depend on it. Whether the secret has an expiry date: ask John.

### 2026-10-24 — stage 1: the probe built (branch `stage-1-probe`)

**John:** added the two secrets in GitHub (no expiry date seen) and said go ahead.

**What:** `scripts/probe.ts` signs in at the first government host that answers (the handover's
`www.fuel-finder.service.gov.uk`, then the portal example's `api.fuelfinder.service.gov.uk`, then
`api.fuel-finder.service.gov.uk`), reads every station batch and price batch one request at a time
(0.8 s apart; the limit is 100 a minute), tries the three "incremental" calls once, tries the refresh call
once, and prints **counts and shapes only**: batch sizes, field types, hours classes (including the
00:00 to 00:00 question, Q14), fuel-code spellings, price ranges and ages, the station/price join, closure
and position oddities, and an estimate of the page's data file (JSON and gzip bytes). It also records
rate-limit headers. It writes the same summary to the run's job summary. Safety: secrets go only to the
listed hosts and never to a redirect target; the token stays in memory; every printed line passes
through `redact`; the workflow has read-only permissions and runs no `npm install`. Test-like station
names are counted, with at most five names quoted; no codes, addresses or prices of individual stations.

**Checked here:** `npm run check` (17 checks): host allow-list (including look-alike and `user@` tricks),
redaction, times and hours classes, summaries of John's three saved samples, and the whole probe against
a fake server on this machine: paging until an empty batch, a wrapped reply, a 429 waited out, a redirect
not followed (a trap server received nothing), wrong credentials (no data requests made), an expired token
renewed once, a host off the list refused, nothing answering. **Four deliberate breakages each made the right
check fail** (following redirects; printing the token past `redact`; ignoring a `user@` host; reading
00:00 to 00:00 as ordinary hours), then the code was restored. `npm run lint` and `npm run typecheck` are clean.

**Couldn't be checked:** anything against the real API (this container is blocked; Q: will GitHub's servers
be accepted?), the workflow on GitHub itself, and the real host and data. **Not merged:** John to say
merge (the workflow touches the secrets, and the Run workflow button needs it on `main`).

### 2026-10-24 — first real probe run: red, and informative (branch `stage-1b-diagnose`)

John merged Stage 1 and pressed Run workflow (run 40011176944, 15 seconds). **Read from the Actions log
through GitHub's API:** the 17 checks passed on GitHub's Node 24; the secrets printed as `***`; nothing leaked.
**Token requests:** `www.fuel-finder.service.gov.uk` -> HTTP 403 with an empty body;
`api.fuelfinder.service.gov.uk` and `api.fuel-finder.service.gov.uk` -> no answer (`ENOTFOUND`, so those hosts do
not exist). **So the host is `www.fuel-finder.service.gov.uk`, and it refuses GitHub's servers with a blank 403**
(the docs promise 401 for bad credentials), as it does this session's container. Probably location or network
filtering; unproven.

**Built on `stage-1b-diagnose` (not merged):** the probe now sends an honest `User-Agent` ("Refueller-probe/0.1",
no disguise, because the terms forbid circumventing security); keeps safe response headers of a refused sign-in
(server, via, x-cache, edge location, content-length, www-authenticate; never cookies); and, only when sign-in
fails for a reason other than bad credentials, makes three plain requests with **no credentials** (site home, the
API without a token, the public Report a Discrepancy page) plus a control request to www.gov.uk. 19 checks; three
more deliberate breakages each caught (keeping cookie headers, sending the secret on a diagnostic request, dropping
the honest user agent). One earlier check correctly failed when the diagnostics were added, and the rule was changed so
a 400 or 401 (service reached, credentials refused) is not diagnosed. `npm run lint` and `typecheck` clean.

**Needs John:** merge (the probe touches the secrets), run it again; look in the portal for a CSV download and
how it is fetched; and decide whether to email the Fuel Finder team now (draft below).

*Draft email, for John to send or change (no credentials in it):* Subject: Fuel Finder API returns 403 to requests
from GitHub Actions servers. "Hello. I registered as an Information Recipient on 24 October 2026 for a free,
non-commercial website showing nearby petrol stations. A request to
https://www.fuel-finder.service.gov.uk/api/v1/oauth/generate_access_token from a GitHub Actions server (a US
datacentre address) gets HTTP 403 with an empty body, and the same site also returns an empty 403 to ordinary page
requests from that kind of address. Is the API restricted by country or by network? If so, what do you recommend for a
small site that fetches data on a schedule and must meet the Fair Use rule of using the latest CSV or calling the API
at least every five minutes on average? Also, where can the CSV be downloaded automatically? Thank you. John Baish"

### 2026-10-24 — second probe run: the whole site is closed to GitHub's servers (on `main`)

John merged the diagnostics and ran the probe again (run 40011760477). Read from the log: the checks passed;
secrets showed as `***`; the token request to `www.fuel-finder.service.gov.uk` got HTTP 403, empty body,
`server: CloudFront`, `x-cache: Error from cloudfront`, edge `IAD61-P12`. **The three no-credential requests
(site home, the API without a token, the public `/motorist/price-report` page) all got exactly the same
403.** The control request to www.gov.uk got 200. **Conclusion:** the whole site refuses that address at the
content network; credentials are irrelevant and no sign-in has actually been tried. Same result as from this
session's container (another network). By country or by type of network is not yet known. John is **inclined to
email the Fuel Finder team on Monday** and cannot find a CSV link in the portal (he doesn't know where to look;
the regulations call it the "flat file").

**Asked of John:** open `https://www.fuel-finder.service.gov.uk/motorist/price-report` in his own browser (UK home
connection) and say whether it loads; add to the email the new evidence below; and, if he logs in to the portal
again, look for the words "CSV", "flat file" or "download".

*Revised draft email (replaces the earlier one; no credentials in it):* Subject: Fuel Finder site and API return 403
to requests from cloud servers. "Hello. I registered as an Information Recipient on 24 October 2026 for a free,
non-commercial website showing nearby petrol stations. Every request to www.fuel-finder.service.gov.uk from a
GitHub Actions server (a US datacentre address) gets HTTP 403 with an empty body from CloudFront, including your
public Report a Discrepancy page, so I can't get as far as signing in. Is the service restricted by country or by
type of network? If so, what do you recommend for a small site that fetches data on a schedule and must meet the
Fair Use rule of using the latest CSV, or calling the API at least every five minutes on average? Can the CSV be
fetched automatically from a fixed address, and can the API be opened to my server? Thank you. John Baish"

**Not an option, again:** disguising where requests come from (VPN or proxy). The Fair Use terms forbid
circumventing security measures. Possible, but unverified and more to look after: a collector on John's own
computer or Raspberry Pi as a GitHub self-hosted runner, or a free machine in a London cloud region (only if the
block is by country, not by cloud network). Decide after the Fuel Finder team answer.

### 2026-10-24 — John's one-click test: the public page loads from a UK home connection

John opened `https://www.fuel-finder.service.gov.uk/motorist/price-report` in his own browser and it **loads**. Together
with the two runs, this means the site is open to an ordinary UK home connection and closed to both this session's
container and GitHub's US datacentre address, so the rule is by country or by type of network (cloud and
datacentre addresses); which of the two is still not known. This is worth adding to the email: *"The same page loads
normally from my UK home broadband."* Nothing else changed; still waiting on the Fuel Finder team (John plans to email
on Monday 26 October).

### 2026-10-24 — PAUSED until the Fuel Finder team reply

John will email the team on **Monday 26 October**; the final wording is saved in
`design/email-fuel-finder-team-2026-10-24.md` (it adds that the public page loads from his UK home broadband, and asks four
numbered questions: restricted by country or network? recommended route for a scheduled site under the Fair Use rule? can the
CSV be fetched automatically, and from where? can the API be opened to a specific server?). **State:** everything is on `main`
(the probe with diagnostics, the notes, the saved documentation); nothing is running or scheduled; the two GitHub secrets
exist; no app, no page. **To resume:** a new thread on `main`, with their reply pasted in. Housekeeping for John: the network
allow-list still includes the Fuel Finder hosts and `assets.publishing.service.gov.uk`, and can be trimmed while paused.

### 2026-10-26 — the Fuel Finder team replied: a UK address is needed

John sent the email; the reply (probably automatic) is saved in `design/fuel-finder-team-reply-2026-10-26.md`. It lists
"an IP address outside the UK" first among the causes of a 403, and offers whitelisting for a service outside the UK
only for "a single static public outbound IP address". **Checked by web search:** GitHub's standard (free) runners use
changing Azure addresses and GitHub advises against allow-listing them; fixed addresses come only with "larger
runners", which need a paid Team or Enterprise plan. So whitelisting GitHub's servers is not possible for free, and
**the collector must run from a UK address.** Oracle's Always Free tier includes a London region (UK South), but
free capacity there can't be confirmed in advance (third-party guide; Oracle's own pages read were silent).

**Options put to John (PLAN, "26 October"):** A, a machine at his home (proven to reach the site); B, a free Oracle
machine in London (works only if the block is by country, not by data-centre network); C, other London cloud
services (need a card; not recommended). **Still to design:** publishing fresh prices every five minutes without a
Vercel rebuild each time. **Drafted:** a short follow-up email asking whether UK data centres are accepted and where the
CSV is (`design/email-fuel-finder-team-2026-10-26-followup.md`). No code changed.

### 2026-10-26 — follow-up email revised

John asked whether the follow-up clashed with his first email. It didn't contradict it, but it stated an undecided plan as
fact ("will run from a UK address") with no reason given. Revised in `design/email-fuel-finder-team-2026-10-26-followup.md`:
explains that GitHub's servers have no fixed address (so no whitelisting request), says he *plans* to move the job to a UK
address calling the API about every five minutes to meet the Fair Use policy, and keeps the same two questions. Kept short on
purpose.

### 2026-10-26 — follow-up sent; waiting again

John sent the revised follow-up (`design/email-fuel-finder-team-2026-10-26-followup.md`). Waiting for the answer to: are UK data
centres accepted, and where is the CSV? Still open with John: whether he has a computer at home that stays on (or would buy a
Raspberry Pi), whether he'd set up an Oracle account, and whether Claude should write the comparison of the two (including
publishing prices every five minutes without a Vercel rebuild each time). Also fixed: the Layout section above said Stage 1 was
not yet on `main`. No code changed.

### 2026-10-26 — John's answers on where the collector could run; the decision tree

No computer at home to leave on, and John would not buy a Raspberry Pi: option A is out. He would "potentially" set up an Oracle
account (option B). The comparison write-up is not needed. **Decision tree recorded in PLAN.md** (depends on the team's reply):
(1) CSV fetchable from an address GitHub can reach -> stays on GitHub Actions, twice a day; (2) else UK data centres accepted ->
Oracle London machine; (3) else Refueller stops and John moves on to his next project. No code changed; waiting for the team.

### 2026-10-26 — the second reply: UK cloud servers are accepted; the CSV is not an escape route

Saved in `design/fuel-finder-team-reply-2026-10-26-b.md`. **API: accepted from UK data centres including UK-hosted cloud servers.
CSV: needs a subscription and is UK-IP-only**, so it can't be fetched by GitHub's servers either. Outcome 1 of the decision tree is
gone; outcome 2 (a collector on a UK cloud machine, John's "potentially" Oracle account) is the only free automatic route. **Checked by
web search (secondary sources; Oracle's pages not read directly):** Oracle sign-up needs a card for verification (not charged unless
upgraded); **idle Always Free machines (all of CPU 95th percentile, network and ARM memory below 20% over seven days) can be
reclaimed**, and Oracle's suggested cure is to upgrade to Pay As You Go (no charge inside the free limits, but billing on); free ARM
capacity in London is not guaranteed. **Proposed:** a cheap feasibility test first (Oracle machine plus self-hosted runner, run the
existing probe there). Q9 is decided by necessity: API at least every five minutes. Awaiting John's go or no-go. No code changed.

### 2026-10-26 — why five minutes, and the third email

John asked why the collector would have to poll every five minutes. It is the Fair Use policy in the registration terms (quoted in
SPEC §2a): for a site promoting fuel retail to motorists, "the most up to date CSV, or ... the API ... on average ... not more than 5
minutes". Once a day is not covered, and the team had not answered that part of the first email. Claude's reading is the cautious one,
not a ruling. **John sent a third email** (`design/email-fuel-finder-team-2026-10-26-third.md`) asking whether twice-daily
refreshes in step with the CSV, with each price's age shown, would meet the policy. Noted: either way a UK-address machine is
needed (API and CSV are both UK-only); the answer only changes how heavy the setup is. **Oracle test on hold until they answer.**

### 2026-10-27 — the third reply: twice a day is fine (this reverses the five-minute conclusion)

Saved in `design/fuel-finder-team-reply-2026-10-27.md`. The team: the CSV is updated twice daily, "so you can use these publication times to
schedule your data refreshes"; "no requirement ... for your website to make API requests every five minutes" (that is how fast *their* API
updates after a price change); show when each price was last updated; the Fair Use policy still applies. **Correction:** my earlier reading
of the Fair Use wording (SPEC §2a item 2, and what I told John on 26 October) was too cautious for this site; their written answer is the
one to rely on. **Q9 decided: twice a day, in step with the CSV publication times, with price ages shown.** The five-minute design, and the
"publish data without a Vercel rebuild" problem, are gone. **Still needed:** a UK address for two short runs a day, so Oracle London (a machine
that would count as idle) or a small AWS London scheduled function (checked by search: EventBridge Scheduler has 14 million free invocations a
month on AWS's page; Lambda's 1 million free requests a month from a third party; new AWS accounts have a credit-based free plan that ends after
about six months unless upgraded), both with a card on file. **Open:** John's choice and comfort with a billing-enabled account; the CSV's two
publication times. No code changed.

### 2026-10-27 — John chose AWS London; the CSV time question

John: the portal's latest CSV was uploaded at 16:00 on 26 October (time zone unknown) and he wonders whether the second time can be confirmed
publicly; he is happy with a card and a billing-enabled account; **he chose AWS** (London). Claude suggested watching the portal page across a day
or two, or subscribing so that "new file" emails show the publication times, and noted the exact times matter little because the API is near-real-time
and every price carries its own timestamp. **Design sketched in PLAN.md ("27 October, later"):** Stage 1c, a feasibility test (the existing probe packaged
as a Lambda function in London, run once by John, log pasted back, which holds counts and shapes only); Stage 2, the collector as a function run twice a
day by EventBridge Scheduler in `Europe/London` time, saving the data file to this repo through GitHub's API with a repo-limited token (expiry to record).
Free-tier cautions listed (no private network, no Secrets Manager, budget alert, read AWS's own sign-up screens). Nothing built; waiting for John's go-ahead
on Stage 1c.

### 2026-10-27 — stage 1c built: the probe as an AWS Lambda package (branch `stage-1c-lambda`)

**John:** go ahead with the package.

**What:** split the probe into `scripts/lib/run-probe.ts` (no command-line code; also returns the redacted summary text) and a thin
`scripts/probe.ts`; added `lambda/make-handler.ts` (reads the two values from the function's environment variables, runs the probe, prints counts
and shapes only to the log, and returns the same redacted summary plus the AWS region and Node version, so the console's Test result can be
copied) and `lambda/handler.ts` (exports just `handler`). `scripts/build-lambda.mjs` bundles it with esbuild (a dev dependency, used only to build) into
`dist-lambda/index.mjs`: one 26 KB plain-JavaScript file importing only Node built-ins, no command-line code. `.github/workflows/lambda-package.yml`
("Build Lambda package": Run workflow only, read-only, no secrets) lints, type-checks, runs every check, builds, zips and keeps `refueller-probe.zip`
for 14 days as a download (the artifact is a zip around the zip: unzip once). `design/aws-test-steps-2026-10-27.md` is John's numbered guide: package,
account (read the plan screens and tell Claude before choosing), London region, budget alert, one function (Node.js 22.x, 512 MB, 5 minute timeout), the two
settings typed into AWS only, Test, paste the Response back. No function URL, no trigger.

**Checked here:** `npm run check` now includes `scripts/check-lambda.ts`: the handler against a fake server (missing settings; a full run returning the
summary with no secret, token or station code anywhere; a refused front door returning the diagnosis); and the real built bundle (one small file, only
`node:` imports, no command-line code, loads and exports only `handler`, answers plainly with the settings missing; the zip holds just `index.mjs`).
**Three deliberate breakages each made the right check fail** (the handler returning the secret; command-line code pulled into the bundle; an
unredacted setting echoed in the summary), then the code was restored. Lint, type-check and the earlier 19 checks are clean; the CLI still starts.

**Couldn't be checked:** anything on AWS itself (the console, the Lambda runtime's Node 22 version, whether a London AWS address is accepted, the
sign-up screens, the budget template's name): the steps are written from general knowledge and flagged as such. **Merged to `main` at John's word (27 October).** John will come back to the AWS test later; nothing is running or scheduled.

### 2026-10-27 — the CSV's second time; AWS sign-up lands in Stockholm (notes only)

**CSV:** John found the second daily publication time, **10am** (the other is 4pm), taken as UK time. The collector's two runs go just
after each. SPEC §2a and PLAN updated.

**AWS:** John first signed up through AWS's new quick sign-up, which made a "project" fixed to **Stockholm** (eu-north-1): in that
experience Europe always gets Stockholm (AWS's docs, via search; the pages themselves are blocked here), and Fuel Finder refuses
non-UK addresses. The "Agent Toolkit" prompt AWS offered (install the CLI and an MCP connection, give an AI tool ongoing account access,
add AWS's rules to `CLAUDE.md`) was read and **not run**: not needed for a console-only test. Of the two ways to reach London
(activate "advanced features", which removes the hard spend limit; or the full "advanced" sign-up), John chose the full sign-up and is
doing it now, on the free plan (6 months or $200 credit; then upgrade or the account closes; credits usable for 12 months after upgrading;
Always Free allowances continue). `design/aws-test-steps-2026-10-27.md` now points at the full sign-up. If Refueller goes ahead on AWS:
**upgrade before late April 2027**, after checking the then-current Lambda and Scheduler free limits. The Stockholm project is untouched.

### 2026-10-27 — the probe works from AWS London (notes only)

John made the full AWS account (London available), the budget, and the function `refueller-probe` (Node.js 24.x, as 22.x wasn't
offered or needed; the console's "Upload from" is now under **Update**), and pressed Test. **Fuel Finder accepted the London AWS
address:** sign-in, all 17 station and 17 price batches (8,146 stations, 8,141 price records), the incremental calls and the refresh
call all worked. `ok: false` only because the end of each list is a **404 on the next batch**, not an empty batch. Figures and what
they change in `design/probe-result-aws-2026-10-27.md`. New question: the seven-day "old price" flag would flag 69% of prices.
Q14 covers 458 stations. Nothing else running; the function only runs when John presses Test.

### 2026-10-28 — stage 2: the collector built (branch `stage-2-collector`)

**John's answers:** runs at 10.15am and 4.15pm UK time; old prices marked after 30 days, not 7 (Q7, B); 00:00 to 00:00 is closed
on those days, or "hours not given" when every day (Q14); the collector's commits go straight to `main`; unusual prices (more than 30p
from the middle price in Great Britain, provisional) shown with a note and the Report a Discrepancy link, never marked cheapest (B).
SPEC Q7, Q14 and PLAN Stage 2 updated.

**What:** an AWS Lambda function (not GitHub Actions: the API refuses non-UK addresses). Each run signs in, fetches every station and
price batch (one at a time, 0.8 s apart, at most one retry; the end of a list is the 404 seen on 27 October), keeps Great Britain by
postcode (BT, IM, GY, JE left out), drops permanently closed stations (a future closure date means still open), positions outside a
rough GB box, and stations with neither E10 nor diesel in 100p to 300p; keeps prices and "last updated" times exactly as given; marks
unusual prices; turns hours into "06:00-22:00", "24h" or "closed" per day. It saves `data/stations.json` (one station a line),
`data/prices.json` (keyed by the first 12 characters of the station code), `data/bank-holidays.json` (GOV.UK, when readable) and a
line in `data/runs/YYYY-MM.jsonl`, all in one commit to `main` through GitHub's API (starting again once if `main` moved). If Fuel
Finder fails, or fewer than 4,000 records come back, or fewer than 3,000 stations are kept, the data files are left alone and only
the run line is saved. Secrets: Fuel Finder values only to the Fuel Finder host, the GitHub key only to `api.github.com`; nothing
followed through redirects; everything logged, saved or returned passes `redact`. The handler never throws (AWS would re-run it).
The probe now also treats the end-of-list 404 as the end. The build workflow makes both packages.

**Checked here:** `npm run check`: the 19 probe checks, 17 new collector checks (the rules, then whole runs against a fake Fuel
Finder, fake GitHub and fake GOV.UK: a good run, secrets kept to their own servers, a refused sign-in, too few records, a first-batch
404, `main` moving while saving, foreign hosts refused, a missing setting) and 9 Lambda checks (both bundles: one file each, only
Node built-ins, only `handler` exported). Lint and type-check clean. **Four deliberate breakages:** three were caught at once (no
minimum count; unusual at exactly 30p; Northern Ireland kept). The fourth (the GitHub key sent to Fuel Finder in an extra header)
was **not** caught at first, because the check only looked at the authorisation header and the body; it now looks at every header,
and catches it. All code restored.

**Couldn't be checked:** the real API's behaviour beyond the 27 October probe, the real GitHub API, the AWS scheduler and the console
steps (written from general knowledge). **Merged to `main` at John's word (28 October);** he follows the steps on 29 October. Nothing runs until he creates the function and its timetable.

### 2026-10-29 — house style re-copied; dark mode from the start (notes only)

From clockwheel `cba1629` (John): every tool has a dark mode that follows the device's light or dark
setting until the visitor uses the switch (§2), built in from the start rather than asked about late
(§16). So the Refueller page (stage 5 onwards) is to be built with dark mode and mock-ups in both themes.

### 2026-10-29 — project tracker line (notes only, straight to `main`)

At John's request: a line in the key points asking future sessions to update
this project's file in the project tracker (`JohnBaish/baish.net-directory`)
when something significant changes.

### 2026-10-29 — house style re-copied (notes only, straight to `main`)

From clockwheel `aa12cd6`: §10 describes the project tracker
(`JohnBaish/baish.net-directory`) and when to update it; §16 adds the tracker to
starting a new tool. No app code changed.

### 2026-10-30 — collector set-up under way; GitHub key expiry (notes only)

John is following `design/aws-collector-steps-2026-10-28.md`. The "Build Lambda packages" run #2 worked (both packages).
Step 2 now describes the run page and its Artifacts list; Safari unzipped the download to `index.mjs`, so Claude told John to
check it (about 21 KB, first line `// scripts/lib/collect.ts`) and use Finder's Compress to make a zip; step 5 now explains
GitHub's new "Add permissions" box. **The collector's GitHub key expires 28 January 2027** (GitHub's 90-day default, which
John kept); in PLAN's "Dates to remember" with the AWS free plan's end and the GitHub API version cut-off. The project tracker
(`JohnBaish/baish.net-directory`) couldn't be updated from this session: adding that repo was refused by the session's
permission check, so John was asked.

### 2026-10-30 — the collector's first real run: green (notes only)

John made the function `refueller-collector` and pressed Test (09:08 UTC, 30.5 s, 37 Fuel Finder requests). **Saved commit `75d892d`
"Data: 2026-10-30 09:08 UTC"** with `data/stations.json` (7,535 stations, 2.4 MB), `data/prices.json` (887 KB), `data/bank-holidays.json`
and `data/runs/2026-10.jsonl`; together 626 KB compressed. Fetched 8,146 stations and 8,141 price records; left out 591 outside Great
Britain and 20 with neither fuel; none closed, none out of range; 48 temporarily closed; 3 with hours not given; middle prices E10
172.7p, diesel 199.9p; **16 unusual prices**, most of them old ones (last updated February to July) or 299.9p entries. Checked from
the repo: no Northern Ireland, Isle of Man or Channel Islands postcodes; nothing secret in any file. **Correction:** the probe's
"about 6,200 in Great Britain" counted by the unreliable `country` field; by postcode it is 7,535 (8,146 less 591 and 20).
**For later (Stage 5):** the page should load a smaller file made at build time; and `prices.json` changes every run, so watch the
repo's size. Next: John sets up the timetable (Part 5).

### 2026-10-30 — stage 4: first mock-ups (branch `stage-4-mockups`)

John set up the timetable (`refueller-twice-daily`, Europe/London, 10.15am and 4.15pm) and asked to move on to design, with RG4
as the place to show. **First round:** `design/mock/mock-results.html` (with `rg4.js`, the real stations and prices from the
9.08am collection, and a copy of clockwheel's `organic.css`), pictures in `design/previews/mock-1-*.png`: the postcode screen,
RG4's eight nearest open stations at 12.30pm Friday and at 11.30pm (five nearer stations closed), computer and phone, light and
dark, and labelled options ("Updated 3 days ago" with a "Cheapest" tag, or "Updated October 26th" with the cheapest shaded). A
dashed "Illustration only" box shows real stations with made-up problems (an unusual price, a price more than 30 days old, no
diesel). RG4's centre is Hindcaster's district centre (OS Open Names), turned into latitude and longitude. Names tidied for display
(capitals to ordinary case, BP and MFG kept); towns not repeated in addresses. All wording is draft, for John. Checked: both fonts
loaded, no sideways scroll at 1200px or at 390px with touch. **Seen in the real data:** 30-day-old diesel prices are common near
Reading. Not merged.

### 2026-10-30 — mock-ups, round 2 (branch `stage-4-mockups`)

**John:** "Updated 3 days ago" (not the date); the "Cheapest" tag (not shading); a gentler mark for prices more than 30 days old
(now just the "Updated …" line in terracotta, no "may be out of date"); station names in ordinary capitals, yes; the postcode
screen's heading "Check fuel prices near you". **Closed stations stay in the list** with "Closed until 7am tomorrow" (a grey pill,
the row a little faded); the heading is now "Eight nearest stations to RG4 (Caversham)" and the note says how many are closed
(SPEC §4 item 4 changed). Full stop after "Report a wrong price". Pictures `design/previews/mock-2-*.png`. Sorting by column and
full postcodes stay for later (SPEC Q10, Q4).

### 2026-10-30 — mock-ups, round 3 (branch `stage-4-mockups`)

John: centre the distance, price and opening columns under their headings (done; the station column stays left); the footer
says "Prices from the Government's Fuel Finder service." (capital G, "service" not "scheme"), and "not connected with the Fuel
Finder service" to match. Pictures `design/previews/mock-3-*.png`. John: "The rest looks really good."

### 2026-10-30 — mock-ups, round 4 (branch `stage-4-mockups`)

John: the "Cheapest" tag on its own line under the price, so every price lines up in its centred column. Done (price, then
the tag, then "Updated …"). Pictures `design/previews/mock-4-*.png`.

### 2026-10-30 — the timetable works (notes only)

John made the schedule `refueller-twice-daily` (EventBridge Scheduler, London, Europe/London, 10.15am and 4.15pm). Its first run
saved `2481f55` "Data: 2026-10-30 10:15 UTC" (10.15am GMT, the clocks having gone back on 25 October): ok, 37 requests, 106 s
(slower than the test's 30 s, still well inside the 5-minute limit), 7,533 stations kept. The collector now runs by itself.

### 2026-10-30 — stage 3: postcodes and the search rules (branch `stage-3-search`)

**John** approved the mock-ups ("ready to go onto the build").

**What:** `data/outcodes.json` from OS Open Names (downloaded here from `api.os.uk`; checksum as listed): 2,863 postcode districts in
Great Britain, each its postcodes' average position, as latitude and longitude, and its main place (RG4 Caversham, ZE1 Lerwick,
TR21 Hugh Town), with the three credit lines from the download's licence file (OS, Royal Mail, National Statistics). `src/lib/search.ts`:
the first half of a typed postcode (with or without a space; Northern Ireland and unknown districts explained); straight-line miles
("0.4 miles", "12 miles", "less than 0.1 miles"); open now, until when, or "Closed until 7am tomorrow" / "Closed until Monday 7am",
by UK clock time, with hours past midnight counting the next morning and bank-holiday hours on bank holidays (Scotland's dates for
Scottish postcodes, Berwick's TD15 English); the eight nearest (temporarily closed ones left out); the cheapest of each fuel, never
an unusual price, ties all marked; "Updated 3 days ago" and the 30-day mark; tidied names and addresses.

**Found with the real data:** 64 stations' postcodes come without a space (`CW13HD`), so the first half is now found by dropping
the last three characters; and the position check (a station more than 25 miles from the middle of its own postcode district is
left out) wrongly caught three Shetland stations and one in Wester Ross, whose districts are huge, so the Highlands and Islands
(ZE, HS, KW, IV, PA, PH) get 60 miles. It now leaves out 5 of 7,535 stations, placed 30 to 97 miles from their districts.

**Checked:** `npm run check` (search: 12 checks, worked examples by hand, including GMT and BST, the night the clocks go forward,
Christmas Day, St Andrew's Day and a Sunday-night bank-holiday Monday; the RG4 run on the fixed copy matches the mock-ups: Emmer
Green 0.4 miles, four closed at 11.30pm, "Closed until 6am tomorrow" at MFG Thames Valley). **Four deliberate breakages each caught**
(bank holidays ignored; the past-midnight rule dropped; an unusual price allowed to be cheapest; old at 30 days). Lint and type-check
clean. Not merged.

### 2026-10-30 — stage 5: the page built (branch `stage-5-page`)

**John:** "Let's go!" after Stage 3. The approved mock-ups (round 4) built as the real page, with Hindcaster's dark mode (following
the device until switched). **Data:** the whole station list is about 460 KB compressed, too much for every phone visit, so the
build splits it: `index.json` (7,480 station positions to four decimal places, the 2,863 districts, bank holidays; 108 KB
compressed) and 121 postcode-area files of a few KB. A search loads the index, picks the eight nearest, then only their areas (RG4:
one file; SW1A: four). Every visitor asks for the same files whatever they type. Temporarily closed stations (48) and those far from
their postcode (5) are left out at build time. **Added since the mock-ups (drafts for John):** "About these figures" (three
paragraphs: where prices come from and when they're collected; the fuels, the 100p to 300p range and the unusual rule; straight-line
distances from the district's middle, what's left out, usual opening hours); the postcode messages (empty, not a postcode, Northern
Ireland, not found); the OS credit lines in the footer ("Postcode positions: …", word for word from the licence file, and a check that
they match `data/outcodes.json`); "Finding stations…" and "Sorry, the prices couldn't be loaded" with Try again; a note if the latest
collection is more than a day old; draft page title and search description.

**Checked:** lint, both type-checks, `npm run check` (13 search checks now); built and used in Chromium at 1200px and at 390px with
touch, light and dark: the postcode screen, RG4 (the same eight as the mock-ups, prices from the 10.15am collection), ZE1 (Lerwick),
QQ1 (not found), BT1 (Northern Ireland), typing "rg4 7hn" and "RG47HN", Back between two districts, reopening on the remembered
district, the switch kept as `refueller.theme`: no sideways scroll; the only failed load is Vercel's statistics script, which exists
only on Vercel. Pictures `design/previews/page-*.png`. **Couldn't be checked:** a real phone, and Vercel (no Vercel project for
Refueller yet). Not merged.

### 2026-10-30 — Vercel project made; first preview (branch `stage-5-page`)

John made the Vercel project for Refueller. `stage-5-page` had been pushed before it existed, so it had no preview; this push
(with `main`'s latest data brought in) starts one. Preview link pattern (HOUSE-STYLE §10):
`https://refueller-git-stage-5-page-john-baish.vercel.app`. Vercel's status can be read from GitHub's commit-status API.

### 2026-10-30 — John's first look at the preview: box round the table; About full width (branch `stage-5-page`)

**John** (six points). Built for him to see on the preview: (1) the computer table now sits in a rounded box in the card
colour (`.table-box`, like the phone cards; last row's line dropped); (3) "About these figures" now runs the full width
of the table (its 760px limit removed). Picture `design/previews/page-box-computer.png`. Checked at 1200px light and
dark and 390px with touch: About and the table both 1,047px wide (355px on a phone), no sideways scroll, no errors.

**Found for his other points (nothing built):** (2) of the 1,373 price times that moved between the 9.08am and 4.15pm
collections on 30 October, 1,371 came with a new price and 2 with the same one, so "updated" in the data almost always
means "changed"; wording question put to John. (5) Whittington Garage (PE33 9TF) gives 6pm-10pm on four days and
6am-10pm on another, almost certainly a 12-hour slip. A narrow test (a day that opens exactly 12 hours later, or closes
exactly 12 hours earlier, than another day with the same other end) finds 17 stations, all of which look like slips;
genuine short island hours (Coll, Eday) are not caught. Options put to John; correcting the hours ourselves is not
proposed (Fair Use: alter nothing). (6) "Centre on this station" noted as a later feature: centre on the station's own
position, not its postcode district, still worked out in the browser.
(Housekeeping: `pkill -f` stopped this session's own shell, as in Hindcaster; stop preview servers by process number.)

### 2026-10-30 — "Price set", hours that look wrong, initials kept, About drafted (branch `stage-5-page`)

**John:** (2) "Price set 16 days ago" (was "Updated …"); (5) "Opening hours look wrong", no more detail, and Asda Harwich's
6.30pm-9.30pm every weekday must be caught too; initials kept in names (PE33 9RF "PC&AT Hudson", KT12 1RZ "TGC"); (4) asked
for a draft of the colours wording.

**What:** `updatedText` says "Price set …". `hoursLookWrong()` in `src/lib/search.ts`: a station's hours look wrong when any day
(bank holidays included) opens at 6pm or later and closes the same evening, or opens exactly 12 hours later / closes exactly 12
hours earlier than another day with the same other end; then it says "Opening hours look wrong" every day (not open, not
closed, never corrected). 19 stations on 30 October, all looking like slips; island shops' short hours and overnight hours not
caught. `tidyName`: a name or line with small letters is left exactly as typed; words with no vowel (A E I O U Y) kept in
capitals as initials, except the usual short forms (`SHORT`: Ltd, Rd, St, Cwm …); short pieces joined by "&" kept; "." and "&"
split words like hyphens ("D.J.Johnson"). "About these figures" redrafted for John to edit: when the price was set, and a "How
to read the list" list (Cheapest, orange "Price set", orange "Unusual price", grey "Closed until", "Opening hours look wrong").

**Checked:** `npm run check` (new checks for the names and the hours; making the evening rule 7pm made the Asda check fail, then
restored), lint, both type-checks, build; PE33, KT12 and CO12 at 1200px and 390px with touch: "PC&AT Hudson", "TGC – Walton
House", Whittington and Asda Harwich "Opening hours look wrong", no "Updated" left, no sideways scroll, no errors.
**Noticed, not changed:** Whittington Garage's address repeats "King's Lynn, PE33 9TF" (its first line holds the whole
address); trader typos such as "Holden Renualt" are shown as given.

### 2026-10-30 — 45 days, a note colour, "More" for hours, the graph in the plan (branch `stage-5-page`)

**John:** old prices marked after 45 days, not 30 (an unchanged price may be right); a colour other than orange for the
notes, as orange marks the cheapest; the hours bullet reworded ("the hours given by the station are unlikely to be right
(often 6pm given for 6am)." and nothing after); a "More" button explaining which rule caught a station's hours; and the
14-day price graph added to the plan (with a check against the Fair Use policy).

**What:** `isOld` is more than 45 days. `--color-note` (slate blue `#3f5f8a`, dark `#9fb8dc`; contrast 4.9:1 on the light
cards, 6.2:1 on the dark) for "Price set …" over 45 days and the "Unusual price" note; plum was the other option shown
(`design/previews/note-colour-options.png`). `hoursProblem()` returns the plain-English reason (the 12-hour comparison when
there is one, else the evening-only rule; days grouped, "Mondays to Saturdays", "bank holidays"); `hoursLookWrong` uses it.
`OpenCell` shows "More"/"Less" under "Opening hours look wrong" (44px tap target on phones) and the reason beneath. About
reworded to match. PLAN "Ideas logged for later": the 14-day graph and "Centre on this station", with notes.

**Checked:** `npm run check` (new: the three kinds of explanation, 45/46 days), lint, both type-checks, build; PE33 and RG9 at
1200px light and dark and 390px with touch: More opens and closes, reason as above, no sideways scroll, no errors.
**Noticed for John:** several "unusual" prices are genuine island prices (Scilly 209p, Hebrides 208.8p and 232.8p, Raasay).

### 2026-10-30 — high prices on the islands not marked unusual (branch `stage-5-page`)

**John:** slate blue agreed; if there's a good reason a price isn't unusual, don't mark it at all, and say in About which ones are
let off and why ("unless …").

**What:** `higherPricesUsual(postcode)` in `src/lib/search.ts`: the Highlands and Islands (ZE, HS, KW, IV; PA20 and above, not
Paisley's PA1-19; PH19 and above, not Perth's PH1-18; KA27-28 Arran and Cumbrae) and the Isles of Scilly (TR21-25). At build
time `scripts/lib/pageData.ts` removes the collector's "unusual" mark from a price above the GB middle there, so it is shown
plainly and can be the cheapest; a price far below the middle is still marked. The collector (on AWS) is unchanged, so
`data/prices.json` still carries the mark. On 30 October this lets off 7 prices at 5 stations (Scilly, Skerries, Raasay, Tiree,
Cluanie Inn), out of 181 stations in those areas. About's "Unusual price" bullet now ends "…, and may be a mistake, unless the
station is in the Highlands and Islands of Scotland or on the Isles of Scilly, where higher prices are usual: there, a higher
price isn't marked. An unusual price is never marked as the cheapest." (draft, for John).

**Checked:** `npm run check` (new: the areas, including Paisley, Perth, Penzance and Truro left out, and the build step: a high
island price unmarked, a low one and a mainland one still marked; making the rule unmark low prices instead made it fail; the
check was first added after the file's summary line and so not counted, then moved), lint, both type-checks, build. Typed RG9 5QL,
TQ1 4AH, PE33 9TF, IV51 9JS, TR21 0JY and PA77 6UP at 1200px and 390px with touch: an unusual note only at RG9, the blue 45-day
line at TQ1, "More" at PE33, none of the island prices marked; no sideways scroll, no errors.
**Found:** every unusual price outside those areas on 30 October is also more than 45 days old.

### 2026-10-30 — names typed all in small letters (branch `stage-5-page`)

**John** (TR21): "trewellard garage petrol station" should have capitals. The rule left any line with small letters as typed; now
only a mix of capitals and small letters is left as typed, and a line all in small letters is treated like one in capitals
("Trewellard Garage Petrol Station", "R S Morphet Ltd"). 118 names and address lines on 30 October, all read through: sensible,
apart from what the stations' own typing can't tell us ("je garner" shows as "Je Garner", probably J E Garner).
`npm run check` (new checks), lint, type-check, build.

### 2026-10-30 — idea: cheapest on the way (notes only)

John: type a destination too, and see the three cheapest prices roughly on the way against the station nearest the start, and the
same at the other end. Added to PLAN "Ideas logged for later" (item 3) with notes: no routing service (it would send both
postcodes to a third party), so "on the way" means a small extra straight-line distance, worked out in the browser and worded as
an approximation; objective ranking, so within the Fair Use policy; data and the calculator to settle with a mock-up.

### 2026-10-30 — stages 3 to 5 merged to `main`; wording agreed

**John:** all the draft wording agreed ("About these figures", the postcode messages, the footer's "Postcode positions" line,
the page title and search description); "cheapest on the way" to say "may be close to the route", explained in About (PLAN
idea 3); merge, then on to stage 6. `stage-5-page` (with stages 3 and 4 in it) fast-forwarded into `main` after the checks,
lint, type-check and build. Vercel now builds the page from `main` (on Vercel's own address; `refueller.baish.net` comes in
stage 6), and again after each collection.

### 2026-10-30 — house style re-copied (notes only, straight to `main`)

From clockwheel `674122d`: §2 dark mode also sets finer text smoothing (Macs), §3 never bold
Caprasimo. The page, when built, should include both. No app code yet.

### 2026-10-30 — stage 6: favicon options (branch `stage-6-launch`)

**What:** three options in `design/favicon-options/`, drawn to the house recipe (48×48, circle r=21, cream with a 2.5px terracotta
ring or solid terracotta, ink and terracotta shapes): A, an ink fuel pump with a terracotta hose; B, a terracotta drop of fuel; C,
A on solid terracotta. `design/favicon-options.html` (from Hindcaster's) shows them at 16, 32, 48 and 96px beside the Clockmaker,
Backtimer, Flowcharter, Hindcaster and baish.net icons in a row of browser tabs; renders `design/previews/favicon-options*.png`
(2x and 1x). Nothing wired in; waiting for John's choice.

### 2026-10-30 — favicon A chosen and wired in (branch `stage-6-launch`)

**John chose A** (the fuel pump). `public/favicon.svg` (a copy of `design/favicon-options/a-pump.svg`), linked from `index.html`;
the build copies it into the site. Next: the link-preview wording, then the image.

### 2026-10-30 — link-preview image drafted (branch `stage-6-launch`)

**John:** tagline "Nearby fuel prices", to be updated when Refueller gains more features (noted in PLAN, Stage 6).
`design/og-refueller.html` from Hindcaster's `og-hindcaster.html` (same layout, positions and fonts loaded by path): the
favicon's pump drawn large on the pale disc, title "Refueller", tagline "Nearby fuel prices" (no full stop, as John wrote it).
Rendered at 1200×630 to `design/previews/og-refueller.png`; Caprasimo 400 and Figtree 600 confirmed loaded. Waiting for John's
approval before it goes in `public/` with the `og:`/`twitter:` tags.

### 2026-10-30 — tagline tried as "Nearby petrol and diesel prices" (branch `stage-6-launch`)

John asked to see "Nearby diesel and unleaded petrol prices" (rendered on one line and on two,
`design/previews/og-refueller-one-line.png` and `-two-lines.png`), then preferred "Nearby petrol and diesel prices" (no full stop).
`design/og-refueller.html`, `design/previews/og-refueller.png` and PLAN's note updated; it fits on one line with room to spare.
Fonts confirmed loaded. Waiting for John's approval before wiring in.

### 2026-10-30 — link preview and search set-up wired in (branch `stage-6-launch`)

**John** approved the image. `public/og-refueller.png` (copied from the render); `index.html` gains the canonical link
(`https://refueller.baish.net/`), a comment on what the tags are for, and `og:`/`twitter:` tags (title "Refueller", description
"Nearby petrol and diesel prices", the image, `summary_large_image`). `public/robots.txt` (allow all, sitemap line) and
`public/sitemap.xml` (the one address), plain files as the project serves only its own domain (SEO-HANDOVER item 8). The page
title and search description were agreed on 30 October. The tags point at the final domain, so link previews only work once it
is set up. **Checked:** build, `npm run check`, lint, type-check; `vite preview` at 1200px and 390px with touch: tab title,
canonical, preview tags and favicon correct, no errors or sideways scroll; robots.txt, sitemap.xml, the image and the favicon
all served with the right types.

### 2026-10-30 — postcode example RG1; shorter footer on the postcode screen; stage 6 merged to `main`

**John** (on his phone, the stage 6 preview): use Hindcaster's example postcode, "RG1 or RG1 8FR"; the postcode screen doesn't need
the whole footer; otherwise merge. **What (`src/App.tsx`):** the box's example "RG1 or RG1 8FR", the messages "Please type a
postcode, such as RG1 8FR." and "Try one like RG1 or RG1 8FR.", the hint "Only the first half (RG1) is used."; on the postcode
screen the footer keeps only the project and privacy paragraph and the last line, and the Fuel Finder and postcode source lines
appear with the results (where prices and positions are shown). **Also added (house style §8 and §12, missed before):**
"Contact: workshop@baish.net." after "More free tools at www.baish.net.", as plain text. **Checked:** checks, lint, type-check,
build; at 1200px and 390px with touch: the new example, both messages, the short footer on the postcode screen, the full footer
on RG1's results (Reading), no errors, no sideways scroll. Picture `design/previews/page-start-phone-2026-10-30.png`. Then merged
`stage-6-launch` into `main` at John's word (favicon, link preview and tags, canonical, robots.txt, sitemap.xml, these changes).
**Next (John):** add `refueller.baish.net` to the Vercel project and switch on Web Analytics.

### 2026-10-30 — the house style's dark-mode smoothing added (on `main`)

Merging stage 6 met the other session's house-style entry (clockwheel `674122d`) in this file; both entries kept. As that entry
asks, `src/styles/global.css` now has the finer text smoothing in dark mode (HOUSE-STYLE §2), in the screen-only block after the
dark colours. Checked for the other rule, no bold Caprasimo: nothing on the page sets the heading font bold (it is 400 everywhere).

### 2026-10-30 — launch steps held back; more features first (notes only)

**John:** the domain, Web Analytics, Search Console and the baish.net landing card wait until more features are built; he is not
sure about the straight-line approach for "may be close to the route", to be discussed. PLAN Stage 6 and idea 3 updated. Next:
John chooses which feature to build first.

### 2026-10-30 — "Centre on this station" built (branch `feature-centre-station`)

**John** agreed the order of work (centre on a station, then the calculator, then the 14-day graph, then "may be close to the
route") and said go. **What:** a "Centre on this station" link under each station (table and phone cards; 44px tall on a phone)
opens `#station/<area>/<code>`: the eight nearest to that station's own position, itself first with "This station" in place of a
distance, and no link of its own. Heading "Eight nearest stations to Caversham Esso Express", notes "Straight-line distances from
Caversham Esso Express." The address uses the station's own 12-character code, now carried as a tenth field in the area files
(`DetailRow`), so it keeps working after each collection; a code no longer listed says "That station isn't listed any more. Try a
postcode instead." `nearestFrom()` in `src/lib/search.ts` (nearestEight now uses it), `postcodeArea()` shared with
`scripts/lib/pageData.ts`; `App.tsx` reads either kind of address. Nothing is sent anywhere: the address after "#" stays in the
browser and the visit statistics drop it. Not remembered as the last choice (reopening the page still goes to the last postcode).
Wording drafted, for John: "This station", the heading, the not-listed message.

**Checked:** `npm run check` (new check: the eight from a station, itself first and cheapest, the ninth left out; areas from
postcodes), lint, both type-checks, build; at 1200px and 390px with touch: RG4 shows eight links, the second opens Caversham Esso
Express's eight (seven links), Back returns to RG4, a reload keeps the station, an unknown code gives the message, no errors, no
sideways scroll. Pictures `design/previews/centre-*.png`.

### 2026-10-30 — the link renamed "Find stations near this one"; merged to `main`

**John:** "Centre on this station" wasn't obvious at a glance; chose "Find stations near this one" (option A of five); "This
station", the heading and the not-listed message agreed; reopening the page stays on the last postcode. The link and the comments
renamed. **Checked:** checks, lint, type-check, build; at 1200px, 390px and 320px with touch: eight links with the new words, a
tap opens the station's eight, no errors, no sideways scroll. Merged `feature-centre-station` into `main` at John's word.
**Next:** the calculator's questions.

### 2026-10-30 — road routes in the browser: feasibility test (notes only)

**John** asked whether anything better than "as the crow flies" was possible for "may be close to the route". Tested OS Open Roads
(OS OpenData, GB, October 2026): motorways, A and B roads joined into a 1.16 MB (compressed) network routes Westminster to
Edinburgh in 0.23 s on a browser slowed to phone speed, all on the visitor's device. Road-to-straight ratios ran from 1.11 to 1.58
(Cardiff to Bristol), so a single allowance doesn't fit. Findings, caveats (no one-way streets, figures probably a little short)
and conclusions in `design/road-routing-feasibility-2026-10-30.md`; PLAN idea 3 points to it. Download and scripts in the
scratchpad only (the 3.4 GB unpacked data deleted after).

### 2026-10-30 — the calculator's questions answered (notes only)

**John:** a "Worth driving here?" panel under each station; compared with the nearest open station selling that fuel; the visitor
types £ to spend (starting at £50) and mpg (starting at 36 for petrol, 43 for diesel, typical figures they can change; NimbleFins,
seen in a search summary only); litres = £ ÷ the nearest price; extra miles from road routes, shown as "about N miles" and editable;
fuel buttons; fuel, mpg and £ remembered on the device; the agreed wording. Recorded in PLAN Stage 7. Next: the mock-up.

### 2026-10-30 — calculator mock-ups (notes only)

The real RG4 page with a "Worth driving here?" link under each station and the panel opened under Reading Extra (Tesco), compared
with Emmer Green Esso (the nearest open station selling unleaded): `design/previews/calc-{not-worth,worth}-{computer,phone}.png`.
Figures worked out from the day's real prices and a road network of every road round Reading: £50 at 36 mpg and about 4 extra miles,
"Not worth it" (88p of fuel against 57p saved; worth it at 3.1p a litre cheaper); £90 at 50 mpg, "Worth it" (£1.03 saved, 64p of fuel,
39p better off). The sums checked against the handover's example (38p, 2.05p). Main roads alone proved too coarse for such short
trips; the findings added to `design/road-routing-feasibility-2026-10-30.md`. Panel styles injected in the browser only; no app code.

### 2026-10-30 — stage 7: the calculator built (branch `stage-7-calculator`)

**John:** "Go for it" on the agreed design (PLAN Stage 7).

**Road miles:** worked out once, here, not on visitors' phones: `scripts/build-road-miles.ts` reads every road in OS Open Roads
(October 2026: 3.4 million junctions, 4 million links) and finds the shortest route from each of the 2,863 postcode district middles
and 7,535 stations to their 12 nearest stations (90 seconds in all). `data/road-miles.json` is 2.4 MB (1 MB compressed); the page
loads only one area's part, when a panel opens (RG: 6 KB compressed). RG4 agrees with the feasibility test (Emmer Green 0.6 miles,
Reading Extra 2.5). 745 of 34,356 district figures and 1,028 of 90,420 station figures have no road route, almost all on islands
(PA 49, IV 19, PO 11, KW 9: ferries); there the miles box starts empty and asks. One-way streets aren't known, so figures may be a
little short.

**The panel:** "Worth driving here?" beside "Find stations near this one" opens it under the station (one at a time). It compares
with the first open station in the list (nearest as the crow flies) selling the fuel at a usual price; extra miles = twice the
difference in road miles from where the list is measured, one decimal under 5 miles. Cases: doesn't sell it; unusual price; nothing
to compare; this is the nearest; same price or dearer. Fuel, £ and mpg remembered (`refueller.calc`). Hidden when printing.

**Drafts for John (Claude's):** the case sentences; "About even:" when the two round to the same; the About paragraph; the footer
line "Road distances: Contains Ordnance Survey data © Crown copyright and database right 2026." (word for word from the licence file,
checked); the privacy sentence now lists the calculator's choices. **Two small changes from the mock-ups:** "better off" is worked
from the rounded figures so it adds up (£1.03 less 60p is 43p, not 42p); and the break-even is rounded up, as it says "at least"
(1.24p shows as 1.3p, not 1.2p). The fuel buttons are in Figtree, not the mock-up's Caprasimo (house style: no bold Caprasimo).

**Checked:** `npm run check` (new: `scripts/check-calc.ts`, the handover's example 38p and 2.1p, the mock-ups' figures, wording,
typing, the station compared with, the credit, RG4's road figures, the area split), lint, type-check, build. In Chromium at 1200px
and 390px with touch, light and dark: RG4's Reading Extra (not worth it at £50 and 36 mpg; worth it, 43p better off, at £90 and 50
mpg), diesel, the nearest station itself, same price (MFG Leander), a station view, HS1 and ZE2, no road file (empty box, then typed),
choices kept after a reload, print hides it, no sideways scroll, no errors. Pictures `design/previews/calc-built-*.png`. Not merged.

### 2026-10-30 — "Worth driving here?" only where it can help (branch `stage-7-calculator`)

**John:** show the link only where it's useful. `cheaperFuels()` in `src/lib/calc.ts`: the link appears on a station only when it
is cheaper than the nearest open station selling that fuel (at a usual price) for unleaded or diesel; the panel opens on the
remembered fuel if that is one of them, otherwise on the one it is cheaper for (only pressing a fuel button changes the remembered
fuel). A station closed now but cheaper still gets it (the panel says it's closed). **Checked:** `npm run check` (new check: the
nearest itself, same price, cheaper for diesel only, an unusual price, closed but cheaper), lint, build; RG4 (3 of 8), SW1A (5),
M1 (4) and TR21 (none) at 1200px and 390px with touch; no errors, no sideways scroll.

**John also asked** whether full postcodes were due by now: no. Q4 was "district centres, for now", and full postcodes were left for
later in the mock-up round of 30 October; they aren't yet in the agreed feature order.

### 2026-10-30 — stage 7 merged to `main`; full postcodes in the plan

**John:** merge and put it live; all the draft wording stands. Brought in `main`'s data commits; checks, lint and build clean;
`stage-7-calculator` merged into `main`, so Vercel's production build (still on Vercel's own address) has the calculator. Full
postcodes added to PLAN "Ideas logged for later" (item 4), next after the 14-day graph, with the wording with and without the
second half still to work out.

### 2026-10-31 — the history check ran: Fuel Finder holds no earlier prices (notes only)

John built the package from `probe-price-history` and ran `{"history": true}` on `refueller-probe` from his phone. Result in
`design/probe-result-history-2026-10-31.md`: the "changed since 17 October" call returned 6,204 stations, each once, every price and
"set" time identical to the current call. **No history is available from Fuel Finder;** the 14-day graph has to build on our own
collections (from 30 October; a full fortnight on about 13 November). Stations missing from that list (about 1,939) had no change in
the fortnight. The branch stays unmerged (the check isn't needed again); the test function now runs the branch's code, and `{}`
still runs the usual probe. Phone tips that worked: the artifact's own download link, Files unpacking the wrapper, and
`https://console.aws.amazon.com/` (not aws.amazon.com, whose "Create profile" is an AWS Builder ID).

### 2026-10-31 — 14-day graph, option A: mock-ups (notes only)

John asked to see option A (build the graph now and let it fill in). Mock-ups from the real RG4 prices in the three collections of
30 October, drawn into the built page in the browser only (`design/mock/graph-mock.cjs`; no app code): a "Price history" link and a
panel under the station, like the calculator, with Unleaded/Diesel buttons, this station's price as a step line from each price's
own "set" time, a dashed line for the average of the eight shown (only once all eight prices are known: from 3pm on October 29th),
"Not recorded" shading before the first known price, a sentence saying the same in words, and a note on when recording began.
Already real: Caversham Esso Express shows the full fortnight (177.9p since October 14th, then 175.9p), because its earlier price was
set before the window. Colours checked with the dataviz validator (light #c05a14 and #5f5a52, dark #cf7a3f and #7a7266): all checks
pass except the grey's "chroma floor", which is deliberate (a grey reference line), with dashes as the second cue. Pictures
`design/previews/graph-*.png`. All wording is draft.

### 2026-10-31 — the 14-day price graph built (branch `feature-price-history`)

**John:** build option A now; wording as in the mock-ups; show the average; the phone layout is fine. **The record:**
`scripts/build-history.ts` rebuilds `data/history.json` from the versions of `data/prices.json` in git over the last 17 days (every
collection is a commit), keeping each station's earlier prices in the window (and the last before it), with their set times; a fuel
whose only price is the current one is left out (128 KB, 27 KB compressed today). Run after each collection by the new workflow
`.github/workflows/history.yml` ("Price history": on a push to `main` that changes `data/prices.json`, or by hand; fetches 17 days of
git, commits the file if it changed; no secrets; a GITHUB_TOKEN commit starts no workflow, so no loop; Vercel rebuilds on it). The
build adds the current price and puts each station's history in its area file (an eleventh field of `DetailRow`), so nothing extra
is downloaded. **The page:** `src/lib/history.ts` (window, trimming, the average once every station's price is known, the sentence,
dates) and `src/components/History.tsx` (the panel and graph, as in the mock-ups): a "Price history" link on every station; one panel
at a time with "Worth driving here?"; a mouse shows a dot's label, a tap shows it on a phone. **Wording that changes by itself:** the
"Refueller began recording…" note shows only while the record is shorter than the window, and "starts once all their prices are
known" only while it is; both drop away about 13 November. Also: legend and note say "the seven shown that sell diesel" when not all
eight sell it; "It changed three times in the last 14 days, between …" for three or more changes; a draft About paragraph.

**Checked:** `npm run check` (new `scripts/check-history.ts`: dates in BST and GMT, history order and trimming, the history file, the
mock-ups' sentences, the average's start and values, the page-data column), lint, both type-checks, build. In Chromium at 1200px and
390px with touch, light and dark: RG4's Caversham Esso Express (full fortnight) and Reading Extra ("Not recorded"), both fuels, the
label by pointing (computer) and by tapping (phone; first try failed, as phones send "mouse leave" after a tap; fixed), one panel at a
time, print hides it, no sideways scroll, no errors. **Not checked:** the workflow on GitHub (needs `main`). Not merged.

### 2026-10-31 — "Find stations near this one" hidden (branch `feature-price-history`)

**John:** retire the link for now (clutter; the calculator and the graph are better); keep all the work; note in the plan to think
about it much later. `SHOW_FIND_NEAR = false` in `src/components/Results.tsx` hides it; everything behind it stays, and a
`#station/<area>/<code>` address still opens a station's eight. PLAN idea 2 updated. **Checked:** build, lint, checks; RG4 at 1200px
and 390px with touch: no "Find stations" links, eight "Price history", three "Worth driving here?"; a station address still works; on
a phone the two remaining links now share one line (`design/previews/links-without-find-phone.png`); no errors, no sideways scroll.

### 2026-10-31 — panels scroll into view on a phone (branch `feature-price-history`)

**John** (on his phone): after tapping "Price history" he had to scroll to see it. Now, when a panel ("Price history" or "Worth
driving here?") opens and doesn't fit on the screen below where it starts, the page scrolls its top into view, smoothly unless the
device asks for reduced motion (`Results.tsx`; `.calc { scroll-margin-top: 12px }`). **Checked:** at 390px with touch and 1200px:
panels open with their top 12px from the top of the screen (54px for the last station, where the page can't scroll further); a
panel that already fits doesn't move; no errors. Build and lint clean.

### 2026-10-31 — the price graph merged to `main`

John said merge. `feature-price-history` fast-forwarded into `main` (no data commits had arrived since); checks, lint and build clean
first. On `main` now: the graph, its record and the "Price history" workflow, "Find stations near this one" hidden, and panels scrolling
into view. The workflow first runs after the 10.15am collection; to check then.

### 2026-10-31 — house style re-copied (notes only, straight to `main`)

From clockwheel `1335025`: §10 asks sessions to run `node site/check-tracker.mjs` in
`JohnBaish/baish.net-directory` before committing tracker changes, as does the tracker line in the
key points above (John). No app code changed.

### 2026-10-31 — house style re-copied (notes only, straight to `main`)

From clockwheel `9edeea5`: tracker changes go straight to the tracker's `main`, John's standing
permission even when a session was given its own branch (§10 and the tracker line in the key points
above). No app code changed.

### 2026-10-31 — the "Price history" workflow's first run: green (notes only)

After the 10.15am collection (`919224b`, "Data: 2026-10-31 10:15 UTC", 10:17:12 UTC), the workflow ran by itself (run 41192127166,
success) and committed `9be7484` "History: 2026-10-31 10:17 UTC" eleven seconds later: `recordedFrom` 30 October 09:08, `collected`
31 October 10:15, 1,723 stations with earlier prices (was 1,076 with three collections). Vercel built it (success); the page builds
from it here too.

### 2026-10-31 — full postcodes built (branch `feature-full-postcodes`)

**John:** the wording as mocked up; A1 (one file per postcode area, so the website sees no more than the area, as today); remember
the full postcode when one is typed; and say beside the calculator's verdict that its road miles start from the middle of the
district, worded for a full postcode and for a district.

**What:** `scripts/build-postcodes.ts` reads OS Open Names (downloaded again from `api.os.uk`, 31 October) and writes
`data/postcodes/<area>.json`: all 1,743,934 GB postcodes in 120 area files, each district one string of positions stepped in 0.0001°
(16 MB in the repo; RG 225 KB, 110 KB compressed). The page loads an area's file only when a full postcode is typed; a postcode not
in it (new or mistyped) falls back to the district with "We couldn't find RG4 7ZZ (it may be new, or mistyped), so distances are in a
straight line from the middle of RG4." Heading "Eight nearest stations to RG4 7HN (Caversham)", notes "Straight-line distances from
RG4 7HN." The address is `#RG4-7HN`, remembered on the device the same way. Hint, About (distances; the calculator's road miles) and
the footer's "(postcode, …)" updated. **Calculator note (drafts):** "The extra miles are by road from the middle of RG4, not from
RG4 7HN itself, so they're a guide." / "The extra miles are by road from the middle of RG4, so they're a guide." / for a station
view, "The extra miles are by road from Caversham Esso Express.", each before "This doesn't count your time or wear on the car."

**Checked:** `npm run check` (new: postcodes read with and without a space, packing and unpacking positions, every district present,
RG4 7HN where OS puts it), lint, both type-checks, build (the site's data is now 21 MB). In Chromium at 390px with touch and 1200px:
RG4 7HN (nearest 0.9 miles, not 0.4 from the middle of RG4), RG4, RG4 7ZZ (fallback), ZE1 0AA (Lerwick), the full postcode kept and
reopened after a reload, both calculator notes, only area files requested (`postcodes-…/RG.json`), no errors, no sideways scroll.
Not merged.

### 2026-10-31 — full postcodes merged to `main`

John said merge. `feature-full-postcodes` fast-forwarded into `main` (no new data commits since); checks, lint and build clean first.
All the drafted wording stands, including the calculator's notes.

### 2026-10-31 — where each price sits, and "Same price for …" (branch `feature-price-position`)

**John:** option A of the mock-ups (bars by pence above the lowest), wording as mocked up; and "Same price for 35 days" in place of
"Price set 35 days ago". **What:** `rankPrices()` and `rankText()` in `src/lib/search.ts`; `Rank` in `src/components/Results.tsx`, under
the "Same price for …" line of every price: one bar per usual price among the eight, lowest first, each as tall as its pence above the
lowest, this station's (and any tied) in the graph's terracotta, with "Lowest of eight" or "2.0p above the lowest" beneath (worked in tenths
of a penny). Unusual prices and stations not selling the fuel are left out (so "Lowest of five" where only five sell diesel); no chart with
fewer than two prices or on an unusual price. `updatedText` now says "Same price for less than an hour / 3 hours / 1 day / 34 days" (digits
kept, as before). About: "Under each price is how long it has stayed the same."; the blue bullet "“Same price for …” is shown in blue when the
price has been the same for more than 45 days."; and the agreed line on the chart. **Checked:** `npm run check` (new: the order, the words,
ties, a 0.1p gap, unusual left out), lint, both type-checks, build; RG4, TR21 and ZE1 at 1200px and 390px with touch, light and dark: 16 charts
at RG4, terracotta in each theme, no "Price set" left, no errors, no sideways scroll. Pictures `design/previews/rank-built-*.png`. Not merged.


### 2026-10-31 — price position chart and "Same price for …" merged to `main`

John said merge. `feature-price-position` merged into `main` after bringing in its data commits; checks, lint and build clean first.
No workflow or collector file changed.

### 2026-10-31 — refueller.baish.net is live (notes only)

John added `refueller.baish.net` to the Vercel project and a CNAME record at names.co.uk (target
`c677880cb8da824c.vercel-dns-017.com`, the value Vercel gave). Google's lookup tool showed the CNAME and two Vercel addresses;
Vercel shows Valid Configuration. At first John's phone said "server can't be found" (it had remembered the address not existing,
from before the record was there); it opened soon after. `refueller.vercel.app` still works too. The page's canonical and preview
tags already pointed at this address. Still held back (John, 30 October): Web Analytics, Search Console, the baish.net landing card
and the overview PDF. Not checked by Claude: this session's network blocks the site and public DNS lookups.

### 2026-10-31 — "Find cheaper fuel near the route": mock-ups (notes only)

**John:** yes to the nine suggestions (route worked out in the browser on OS Open Roads; full postcodes or first half; one optional
"via"; Unleaded/Diesel; at most 3 extra miles; cheapest first; today's hours; no comparison at first; links on the postcode screen
and above results; journey in the address, not remembered). **Mock-ups** drawn into the built page in the browser only
(`design/mock/journey-mock.cjs`; no app code), from the 4.15pm collection on October 31st: `design/previews/journey-*.png`, Reading
to Bristol (both fuels) and Cardiff to Bristol, computer and phone, light and dark. **Routing:** the first try took the shortest
route by distance, which went along the A4 through Marlborough rather than the M4; the map was rebuilt with rough speeds by road
type (motorway 62 mph … B road 30, roundabouts 15; `design/mock/journey-build-timed.py`) so the route is the one a driver would take,
with miles reported along it (`design/mock/journey-compute.ts`): Reading to Bristol 77.6 miles, Cardiff to Bristol 43.1. **Found:**
the cheapest stations cluster in the cities at either end (six of the eight for Reading to Bristol are in Bristol); Costco (members
only) comes top from Cardiff. Both put to John. Wording all draft.

### 2026-10-31 — the journey list: four ways to choose the eight (notes only)

**John:** the journey planner is secondary, so its link goes at the bottom (above the footer on the postcode screen; below the list,
before "About these figures", on the results); "Members only" on Costco stations (built separately, branch `costco-members`); and
asked to see options a to d one after the other (leaning to b). Mock-ups, Reading to Bristol, unleaded, from the 4.15pm collection
(`design/mock/journey-options.cjs`, built page in the browser only): `design/previews/journey-4-option-{a,b,c,d}-{computer,phone}.png`;
the link at the bottom `journey-3-*`; Cardiff to Bristol's Costco with its note `journey-5-costco-*`. **What each gives:** a, six of eight
in Bristol; b, the same eight in the order you reach them (only Swindon before Bristol); c, two per quarter, which shows the gap: the second
quarter's only cheap-ish choices are Asda Chiseldon (174.9p) and Membury services (198.9p); d, leaving out 10 miles at each end, gives
Swindon and Chippenham at 167.9p to 177.9p. Heading now "Eight cheaper stations…" (draft).

### 2026-10-31 — "Members only" and "Cheapest (Members only)" for Costco (branch `costco-members`)

**John:** a "Members only" note on Costco stations (costco.co.uk's fuel Q&A, seen through a search summary: members only); and when
Costco is the cheapest, a different badge, "Cheapest (Members only)". **What:** `membersOnly()` in `src/lib/search.ts` (Costco by brand
or name; 22 stations on October 31st); a blue "Members only" line under the name (table and cards); in `nearestFrom()`, a Costco is
marked cheapest only when it has the lowest price, and the lowest price among the others is then marked too (Claude's reading of "a
different badge", for John to confirm); the Costco badge is outlined ("Cheapest (Members only)", `.members-tag`). About: the Cheapest
bullet explains it, and a "Members only" bullet. **Checked:** `npm run check` (new: Costco by brand and name; Costco cheapest for one fuel
and not the other), lint, type-check, build; RG2 at 1200px and 390px with touch, light and dark: both badges as above, the note, no errors,
no sideways scroll. Pictures `design/previews/costco-badge-*.png`. Journey list: John chose **option b** (the eight cheapest, in the order
you'd reach them). Not merged.

### 2026-10-31 — Costco badges merged to `main`

John said merge (and confirmed the sitemap was already there: `public/sitemap.xml` and `robots.txt` since 30 October; he is adding
the sitemap in Search Console). `costco-members` merged into `main` after bringing in its data commits; checks, lint, type-check and
build clean first. The lowest price anyone can buy being marked too stands, as John said merge after reading it.

### 2026-10-31 — "Find cheaper fuel near the route" built (branch `feature-journey`)

**John:** option b; merge the Costco change (done) and continue. Built with the draft wording from the mock-ups (all for John to
confirm). **Roads:** `scripts/build-route-roads.ts` (`npm run route-roads <Open Roads data folder>`, about 25 s) makes
`data/route-roads.json`: motorways, A and B roads from OS Open Roads, chains joined, each link's length and a rough driving time
(motorway 62 mph … roundabouts 15, as in the mock-ups), 76,543 points and 113,204 links, 2.8 MB (1.2 MB compressed), with the OS credit
read from the download's licence file (UTF-8: a first build read it as Latin-1 and garbled the ©, which the new check caught).
`scripts/lib/pageData.ts` copies it to `public/data/route-<made>.json`; the page loads it only when a journey is planned. **The page:**
`src/lib/route.ts` (the network, nearest main-road point, quickest route by the rough speeds with its miles, extra miles for every station,
a "via" as two legs, the eight cheapest within three extra miles at a usual price then in the order you'd reach them, the Costco badge
rule, today's hours, the address `#route/RG1/BS1[/via]`) and `src/components/Journey.tsx` (form with From, Via, To; table on a computer,
cards on a phone; Unleaded/Diesel, sharing the calculator's remembered fuel; messages for a mistyped or Northern Ireland postcode, a full
postcode not found, no road route (a ferry), too far from a main road). `src/App.tsx`: the journey page, "Planning a journey? Find cheaper
fuel near the route." at the bottom (above the footer on the postcode screen, below the list on results; hidden in print), an About
paragraph, and the footer's privacy line now says "the fuel you chose, and the calculator's amount and miles per gallon". A journey is
not remembered as the last choice. Also: the Costco badge in the computer table now puts "(Members only)" on a second line inside the
badge (one line overflowed the narrow price column).

**Checked:** `npm run check` (new `scripts/check-route.ts`: speeds, chain joining, the road file and its credit, Reading to Bristol
77.6 miles by the M4 with Marlborough more than 3 miles off it, Cardiff to Bristol 43.1, a via, no road to Scilly, the eight and their
order, the badges, the words, the address; making the list cheapest-first made the order check fail, then restored), lint, both
type-checks, build. In Chromium at 1200px and 390px with touch, light and dark: the way in on the postcode screen and below RG4's list,
typing RG1 and BS1 (worked out in about 1.1 s, the same eight as option b), diesel, a via (RG1 8FR to BS1 via OX1, 101 miles), RG1 7ZZ
not found, Cardiff to Bristol with both badges, Truro to Scilly (no road), a Northern Ireland postcode, nothing typed in any request,
no errors, no sideways scroll. Pictures `design/previews/journey-built-*.png`, `costco-badge-computer-two-lines.png`. **Couldn't be
checked:** a real phone's speed with the 1.2 MB road file. Not merged.

### 2026-10-31 — journey planner: odd results for Reading to Downham Market, fixed (branch `feature-journey`)

**John:** RG1 to PE38 gave odd results, making him wonder whether option b was right. **Found:** two faults in the route sums, not in
option b. (1) "Near the route" was judged by extra miles only, so stations in London (Egham, Southall, Queensbury) counted: about 2.5
miles but about 10 minutes off the M25, by cutting through town. (2) The rough speeds made town A roads too quick, so Reading to
Manchester went through the middle of Birmingham. **Fix (`src/lib/route.ts`):** a 15-second delay for every junction passed
(`JUNCTION_SECONDS`), so routes keep to the motorways round towns (Reading to Manchester now goes round Birmingham); and a station must
add no more than 3 miles **and about 6 minutes** (`ROUTE_EXTRA_MINUTES`; the straight-line join to a station taken at 20 mph). Wording
updated to say "3 miles and about 6 minutes" (lead, notes, About). Results now: RG1 to PE38, 126 miles, eight spread from Slough to Ely
(Slough, Kings Langley, Hatfield, Stevenage ×2, Royston ×2, Ely); RG1 to BS1 77.8 miles; CF10 to BS1 42.1. **Checked:** `npm run check`
(new town check; setting the junction delay to 0, or dropping the minutes limit, each made checks fail, then restored), lint, both
type-checks, build; RG1 to PE38 in Chromium at 1200px and 390px with touch: no errors, no sideways scroll. Picture
`design/previews/journey-built-RG1-PE38-computer.png`. Not merged.

### 2026-10-31 — journey planner: the cheapest near each end, for comparison (branch `feature-journey`)

**John:** to be truly useful, compare with the stations at either end: include the cheapest of the eight closest to the start and to the
end. **What:** `endChoice()` in `src/lib/route.ts`: of the eight nearest each end (straight line, as the main list finds them), the
cheapest at a usual price that anyone can buy (not a members-only Costco; nearest first on a tie). The list now has three groups,
"Cheapest near the start", "On the way" (the eight, leaving out the two end stations so nothing appears twice), "Cheapest near the end";
"Cheapest" and the small chart compare all of them ("Lowest of ten"; the number words now go to ten). The "Where" column (was "On the
way") says "0.4 miles from RG1" for the ends; "Extra miles" is still the detour from the route. Notes and About each gain a sentence
(drafts). **Checked:** `npm run check` (new: the end choice, Costco left out, a tie, no duplicate), type-check, lint, build; RG1 to PE38,
RG1 to BS1 and CF10 to BS1 at 1200px and 390px with touch, light and dark: the three groups, no errors, no sideways scroll. Picture
`design/previews/journey-ends-RG1-PE38-*.png`. Not merged.

### 2026-10-31 — journey planner merged to `main`

John said merge; "Extra miles" stays on the end stations (helpful, John). `feature-journey` merged into `main` after bringing in its data
commits; checks, lint, type-check and build clean first. Live from Vercel's next build. All the drafted journey wording stands.

### 2026-11-01 — John's wording changes (branch `wording-2026-11-01`)

**John** (after starting his review): the calculator panel's last sentence is now "The cost of your time, and any wear and tear on the car,
would be additional." (`src/components/Calc.tsx`). "About these figures" (`src/App.tsx`): "…Fuel Finder service, to which petrol stations
have to report."; "Underneath each price we show the period of time it's been in effect. Petrol stations only make a report when it
changes, so a long period normally indicates stable prices rather than an error."; "is assumed to be a mistake"; "The list:"; "Cheapest"
in quotes, not bold (and "marked “Cheapest” too" to match, Claude's); "An unusual price is never marked as the cheapest, in case it's
wrong." (Claude's reading of "the end of the cheapest line": that sentence ends the list's line about the cheapest); "shown more
faintly"; "if you only type the first half"; "as the defaults"; "It can't factor in your time, wear and tear on the car or whether you
might be driving near there at some point anyway."; "Fuel Finder only gives"; "A price that changed twice between 10.15am and 4.15pm, or
between 4.15pm and 10.15am, shows only its latest change." **Checked:** `npm run check`, lint, type-check, build; RG4 at 1200px and
390px with touch: every new sentence present, the panel's sentence, "Cheapest" no longer bold, no errors, no sideways scroll. Not merged.

**Same day, John:** "in case it's wrong" belongs on the blue "Same price for …" line ("…for more than 45 days, in case it's wrong."),
not the unusual-price sentence (put back to "…never marked as the cheapest."); "marked “Cheapest” too" stands; the calculator paragraph
now says "(the defaults are typical figures: 36 for petrol and 43 for diesel; change them to your car's)". Checks, type-check, build.

**Later, John:** the opening sentence of About ends at "…Fuel Finder service." (the clause about stations reporting removed).

**Later still, John:** the distances sentence now reads "The choice of the “nearest” eight stations which appear in the list is calculated
using the distances in a straight line from your postcode, or from the middle of its district if you only type the first half, so they're
approximate."; "The list:" removed; the Costco sentence dropped from the "Cheapest" bullet, and the Members only bullet replaced (not bold):
"Costco only sells fuel to its members. Its filling stations are always shown if they're in the nearest eight but with a “Members only”
flag. If Costco's fuel is the cheapest, two “Cheapest” flags are shown, one for Costco members and the standard one for everyone else."

**Then, John:** "among the eight stations on the list" (Cheapest bullet); "among the eight stations" (the small chart); "The calculation
can't factor in your time, or wear and tear on the car." (About's calculator paragraph); "The official data only gives each station's
current price and the date that price came into effect, so the history is Refueller's own record, taken at each collection."; "shows only
its later change". Noted for John: on the journey page the list and chart cover up to ten (the eight on the way and the two ends).

### 2026-11-01 — journey planner: place names, and "via" means "passes near" (branch `wording-2026-11-01`)

**John:** place names as agreed (cities, towns, villages and suburbs, no hamlets; From and To take a place or a postcode; Via a place
only, to keep it simple; suggestions as you type; Welsh and Gaelic names accepted); a "via" place is an indication of the route, not a
stop (Reading to Exeter via Andover keeps to the A303); the faint examples "Reading, RG1 or RG1 8FR", "Andover", "Exeter, EX4 or EX4
6TJ"; kept on this branch; more wording to come from John. **Places:** `scripts/build-places.ts` (`npm run places <Open Names folder>`)
makes `data/places.json` from OS Open Names: 30,374 places (71 cities, 1,355 towns, 15,155 villages, 13,793 suburbs: "Suburban Area"
and "Other Settlement", as Caversham, Wimbledon and Clapham in London are "Other Settlement"), the English name shown and the other
kept, county or council area in English, and the postcode district only where needed to tell places apart; 435 KB compressed, copied by
`scripts/lib/pageData.ts` to `public/data/places-<made>.json` and loaded only when a name is typed. Richmond in London isn't in Open
Names as a settlement at all (only Richmond, North Yorkshire, and a Sheffield suburb). **The page:** `src/lib/places.ts` (matching,
suggestions, same-name places: "Andover" where unique, "Newport, Isle of Wight" where shared, "Sutton, Shropshire (TF9)" where name and
area are shared; 56 labels still shared by tiny places, e.g. two Habosts in HS2, are told apart by the position kept with the one picked
from the list); `src/components/Journey.tsx` (each box a suggestion list: keys, mouse or tap; closed once what's typed is exactly a
place; messages for several places of a name, an unknown place, a postcode in Via); `src/lib/route.ts` (`VIA_NEAR_METRES` 5,000: the
quickest route passing a main-road point within about 3 miles of the via place; the address `#route/@Reading/@Exeter/@Andover`).
**Wording (drafts):** under Find, "From and To take a place or a postcode (the full postcode, or just the first half). Via takes a place:
the route passes near it rather than through it. It's all worked out on this page: nothing you type leaves it."; the heading "…from
Reading to Exeter, via Andover"; notes "…passing near Andover."; an About sentence on what "via" means; the footer's "Postcode
positions" now "Postcode and place positions" (the same OS line covers both). **Checked:** `npm run check` (new `scripts/check-places.ts`,
and route checks: via Andover 139 miles against 155 direct, via Royal Wootton Bassett the same as direct, a via out at sea refused, place
addresses), lint, type-checks, build. In Chromium at 1200px and 390px with touch, light and dark: suggestions by keys and by tap, Reading
to Exeter via Andover (140 miles), a Newport, Via with SP10, an unknown place, postcodes with a place via; nothing typed in any request,
no errors, no sideways scroll. Pictures `design/previews/places-*.png`. Not merged.

### 2026-11-01 — journey planner: stations must be close to the drawn route (branch `wording-2026-11-01`)

**John** (Caversham to Downham Market via Hatfield listed High Wycombe as well as Slough): yes to a rule that a station must also be
near the route Refueller draws. **Cause:** a near-equal route by the M40 adds only about 0.1 miles and 3 minutes, so stations on it
passed the "3 miles and about 6 minutes" test. **What (`src/lib/route.ts`):** `tree()` now records how it reached each point, so
`journey()` can draw the route itself; a station counts only within `ROUTE_CORRIDOR_METRES` (3,200 m, about two miles) of it in a
straight line (`offRoute`), used in `routeEight` and the page. The notes now say "stations close to the route"; About says the eight
are "within about two miles of that route", and that a station on a different road taking about as long isn't listed (draft, for
John). **Results:** via Hatfield, High Wycombe out and Slough kept (50 stations close to the route); RG1 to BS1 and RG1 to PE38 give
the same eight as before. **Checked:** `npm run check` (new: the Hatfield case, and a cheap station far from the route left out),
lint, type-check, build; the three journeys at 1200px and 390px with touch, light and dark: no errors, no sideways scroll. Pictures
`design/previews/journey-corridor-*.png`. Not merged.

### 2026-11-01 — place names in the main search (branch `wording-2026-11-01`)

**John:** yes to place names in the main postcode box too, and option (a) for the calculator: its road miles start from the nearest
postcode district middle (usually closer than the place's own district; Ordnance Survey's record gives Sheringham NR11, whose middle
is near Aylsham, though its postcodes are NR26). He will look at all the wording together. **What:** the journey planner's box with
suggestions moved to `src/components/PlaceBox.tsx` (shared, with `getPlaces()`); the main search uses it (example "Reading, RG1 or
RG1 8FR"; no longer forced into capitals while typing). A place opens `#@Caversham` (or `#@Newport, Isle of Wight`, with `~lat,lon`
for the few full namesakes) and is remembered on the device like a postcode. `Results.tsx`: a `place` target, measured from the
place's own point; `nearestDistrict()` in `src/lib/search.ts` for the calculator. **Drafts, for John:** the lead "Enter a postcode or a
place…"; the hint "Type your full postcode for the most accurate list, just the first half (RG1), or a town, village or suburb.
Nothing you type leaves this page."; heading "Eight nearest stations to Caversham"; notes "Straight-line distances from the middle of
Caversham."; calculator "The extra miles are by road from the middle of RG4, not from Caversham itself, so they're a guide."; messages
for several places of a name, an unknown place, and an old address that no longer matches; additions to About (distances, the
calculator) and the footer ("postcode or place"). **Checked:** `npm run check` (new: Caversham RG4, Theale RG31, Sheringham NR26,
Pangbourne RG8), lint, type-check, build; in Chromium at 1200px and 390px with touch, light and dark: suggestions by keys and by tap,
Caversham's list and calculator note, reopened on Caversham, rg4 7hn, RG4, Newport (choose one), Newport, Isle of Wight, an unknown
place, BT1, Theale and Sheringham; the journey planner's boxes as before; nothing typed in any request, no errors, no sideways scroll.
**Noticed:** typing exactly "Cavers" closes the list, as Cavers is a real village (Scottish Borders); typing on ("Caversh") brings
Caversham back. Pictures `design/previews/main-places-*.png`. Not merged.

### 2026-11-01 — journey notes reworded (branch `wording-2026-11-01`)

**John:** "these are the eight cheapest, in the order you'd reach them" and "For comparison, the cheapest of the stations near each end
of the journey is added to the list, shown first and last." (`src/components/Journey.tsx`). Checked: checks, type-check, build; the
notes read as above at 1200px and 390px with touch. **Raised, not changed:** Costco at the ends (John: if Costco is cheapest near an
end, show it for members and the cheapest for everyone else too); to discuss first.

### 2026-11-01 — journey ends: a cheaper Costco shown too (branch `wording-2026-11-01`)

**John** (in fairness to Costco), agreeing Claude's three points: where a members-only Costco is the cheapest of the eight nearest an
end, that end shows the cheapest anyone can buy first and the Costco beneath it; the list can then have up to twelve rows; and the
notes add "(and, where that's a members-only Costco, the cheapest for everyone else too)" (draft). **What:** `endChoices()` in
`src/lib/route.ts` (was `endChoice`), the Costco only when strictly cheaper (not at the same price), alone when no one else near
that end sells the fuel; `Journey.tsx` shows each end's rows; the chart's number words go to twelve (`RANK_WORDS`). Costcos on the
way were never left out. **Checked:** `npm run check` (new: both rows and their order, a dearer or equal Costco not added, a Costco
alone, "Lowest of twelve"), lint, type-check, build; in Chromium at 1200px and 390px with touch, light and dark: RG2 to BS1 (Shinfield
then Costco Reading at the start), CV1 to B7 (Alum Rock then Costco Birmingham at the end), AB32 to DD1 (Costco Aberdeen marked
"Cheapest (Members only)"), "Lowest of eleven", and CF10 to BS1 and RG1 to BS1 unchanged; no errors, no sideways scroll. Picture
`design/previews/journey-costco-ends-*.png`. Not merged.

### 2026-11-01 — About's journey paragraph tightened (branch `wording-2026-11-01`)

**John:** "Keeping to the route Refueller works out …" deleted; "A “via” place is handled as one the route passes near, …"; the
comparison sentence is now just "For comparison we also show the cheapest stations nearest the start and end of the journey."; "Opening
hours are today's, as Refueller can't know when you'll get there." deleted (`src/App.tsx`). The journey page's own notes still say
"Opening hours are today's." (asked John). Checked: checks, type-check, build; About on RG4 at 1200px and 390px with touch.

### 2026-11-01 — "Opening hours are today's." gone from the journey notes; merged to `main`

**John:** delete it from the journey page's notes too (the table already says "Today …"), then merge. `wording-2026-11-01` merged
into `main` after bringing in its data commits; checks, lint, type-check and build clean first. Live from Vercel's next build: John's
wording changes, place names (journey planner and main search) with suggestions, "via" as "passes near", the route corridor, and a
cheaper members-only Costco shown at the journey's ends.

### 2026-11-01 — journey planner open at the bottom of the main page: to try (branch `journey-on-front`)

**John:** see what it looks like with the journey planner promoted to the bottom of the front page, just above About. **What
(`src/App.tsx`, `global.css`):** the link "Planning a journey? Find cheaper fuel near the route." is replaced by an open section
(`JourneySection`, `.journey-front`): the heading "Find cheaper fuel near the route", the journey page's lead, and the same form (From,
Via, To, Find, the hint); above the footer on the postcode screen, between the list and About on the results; hidden in print. Find
opens the journey page as before. **Checked:** type-check, lint, build; in Chromium at 1200px and 390px with touch, light and dark: the
postcode screen and RG4, the section above About, RG1 to BS1 typed there opens `#route/RG1/BS1`, no errors, no sideways scroll.
Pictures `design/previews/journey-front-*.png`. Not merged.

### 2026-11-01 — a line above "About these figures"; journey planner on the main page merged to `main`

**John** (on his phone): likes it; add a dividing line before "About these figures", like the one above the journey section, then merge.
`.about` now has the same line and spacing as `.journey-front` (everywhere About shows, the journey page included). Checked: build;
RG4 and RG1 to BS1 at 1200px and 390px with touch, light and dark: the line, no errors, no sideways scroll. `journey-on-front` merged
into `main` after bringing in its data commits; checks, lint, type-check and build clean first.

### 2026-11-01 — "Average prices" chart: mock-ups (notes only)

**John:** a chart of average prices recently across Great Britain, built up from our own collections like the price history, a
line each for diesel and petrol, and the same for the area shown, named in the key; which average? **Worked out from the real
collections (October 30th to November 1st, six so far; `design/mock/averages-series.py` reads `data/prices.json` and
`data/stations.json` from git):** GB unleaded mean 172.96p falling to 172.54p, median 172.7p then stuck at 171.9p; diesel mean
199.28p to 199.18p, median 199.9p then 199.7p; RG (94 stations) unleaded mean 176.77p to 176.26p, median 175.9p then 174.9p.
Medians sit on the ".9" prices most stations charge, so they move in whole-penny jumps and hide small changes; advice: the mean of
the usual prices (unusual ones already left out). **Mock-ups** (`design/mock/averages-mock.cjs`, built page in the browser only):
A, one chart, four lines (unleaded terracotta, diesel blue `#2a64a8` / dark `#5f97dc`, checked with the dataviz validator; area
solid, GB dashed); B, two charts side by side (stacked on a phone), unleaded and diesel each on its own scale, area in terracotta and
GB grey dashed as in the price history; C, B with medians. Pictures `design/previews/averages-*.png`. A's single scale (165p to
205p) flattens the changes, as the 27p gap between the fuels sets the scale. Area: the postcode area (RG), named "RG (Reading)";
area names would need a list of the 121 GB postcode areas' names, still to source. All wording draft.

### 2026-11-01 — "Average prices" built (branch `feature-averages`)

**John:** the mean; option B (unleaded and diesel each on their own chart); three lines, the eight stations shown, the postcode area
and Great Britain; up to 30 days; under the list, before the journey planner; "not included" rather than "left out". **The record:**
`src/lib/averages.ts` (which prices count: not unusual ones, except an island's higher price, as on the page; the mean to two
decimals for Great Britain and each postcode area; 30 days kept; the eight stations' average at each collection from each one's
price in force then, only once every one has a known price). `scripts/build-history.ts` now also writes `data/averages.json` (each
collection's averages, from the versions of `data/prices.json` and `data/stations.json` in git; 15 KB with six collections) and keeps
30 days in `data/history.json` (the price history graph still shows 14: `stationSteps()` trims to its window). The "Price history"
workflow fetches 33 days of git and commits both files. `scripts/lib/pageData.ts` copies the averages to
`public/data/averages-<collected>.json` and keeps 30 days in the area files. **The page:** `src/components/Averages.tsx`, after the list:
"Average prices", a sentence, a key (These eight stations, terracotta; RG postcodes, blue `#2a64a8` / dark `#5f97dc`; Great Britain,
grey dashed), and the two charts, each on its own scale, with the latest figures at the line ends and a tip at each collection
(pointing or tapping); hidden in print. The area is the postcode area of the postcode typed, of the nearest district to a place, or of
a station. **Area names** ("RG (Reading)") are left for now: Wikipedia, the obvious list, is blocked here, and the most common town
among the area's districts gets some wrong (W would be "City of Westminster"), so the key says "RG postcodes". **Checked:** `npm run
check` (new `scripts/check-averages.ts`: areas, which prices count, the means, 30 days, the eight's series, the graph's 14 days
unchanged, the real file; letting unusual prices count made two checks fail, then restored), lint, type-check, build. In Chromium at
1200px and 390px with touch, light and dark: RG4, Caversham, RG4 7HN, HS1, B7 and TR21; the tip by pointing and tapping; under the
list and above the journey planner; hidden in print; no errors, no sideways scroll. Pictures `design/previews/averages-built-*.png`.
Not merged.

### 2026-11-01 — "Average prices": no dots; "RG postcodes" stays (branch `feature-averages`)

**John:** keep "RG postcodes" as the area's label; the eight stations' line had dots and the others didn't, so all lines now plain
(a dot only where a line has a single point). Checked: type-check, lint, build; RG4 at 1200px and 390px with touch, light and dark,
no errors, no sideways scroll. Not merged.

### 2026-11-01 — "Average prices": John's sentence (branch `feature-averages`)

**John:** while the record builds up, "Average prices (excluding unusual ones) as collected by Refueller. This history will
eventually show 30 days. It is currently building up since recording began on October 30th."; once it covers 30 days, "Average
prices over the last 30 days as collected by Refueller. Unusual prices are not included." (`src/components/Averages.tsx`; switches by
itself about November 29th). Checked: type-check, lint, build; PE38 at 1200px and 390px with touch, both sentences (the 30-day one with
an older collection added to the file in the browser only), no errors, no sideways scroll. Not merged.

### 2026-11-01 — heading "The wider picture"; "Average prices" merged to `main`

**John:** the section's heading is "The wider picture" (was "Average prices"), then merge. `feature-averages` merged into `main` after
bringing in its data commits (`data/history.json` and `data/averages.json` rebuilt from `main`'s git history, as the workflow does);
checks, lint, type-check and build clean first. From the next collection, the "Price history" workflow keeps both files.

### 2026-11-01 — the journey notes describe the route (branch `route-description`)

**John:** a few sentences describing the route the planner has worked out, ending "For a different route, add a nearby place in Via.",
with Wokingham to Horsham as the example. **What:** `scripts/build-route-roads.ts` now keeps each link's road number from OS Open Roads
(`r`, the 5,099 numbers; `k`, each link's), rebuilt from the October 2026 download in the scratchpad: the same 76,543 points and
113,204 links, so routes are unchanged; the file is 1.34 MB compressed (was 1.16). `src/lib/route.ts`: `tree()` records the link each
point was reached by, `journey()` returns the route's roads in order, `mainRoads()` names them (joining a road that carries on,
leaving out pieces of less than a mile and roads used for less than two miles in all) and `roadList()` writes "the A4, M4 and M32".
The notes now open (draft): "Refueller has planned a route of about 49 miles from Wokingham to Horsham, by the A329, A322, M3, M25 and
A24. It's the quickest by main roads at typical speeds, so it may not be the way you'd go. For a different route, add a nearby place in
Via." With Guildford as a via: about 44 miles, "passing near Guildford, by the A321, A331, A31 and A281". **Checked:** `npm run check`
(new: the road list rules, RG1 to BS1 "the A4, M4 and M32", Wokingham to Horsham with and without Guildford), lint, type-check,
build; the three journeys at 1200px and 390px with touch, light and dark, no errors, no sideways scroll. **Noticed:** a place whose
name is unique is labelled by name alone, so "Horsham, West Sussex" typed in full isn't found (only "Horsham"). Not merged.

### 2026-11-01 — full place names found; one sentence dropped; naming towns: an experiment (branch `route-description`)

**John:** make "Horsham, West Sussex" typed in full work (`findPlace()` now also accepts a unique place's name with its area; checked,
and "Horsham, Cornwall" still isn't found); drop "It's the quickest by main roads at typical speeds, so it may not be the way you'd go.";
and try naming places on the chosen route to tell it from another of similar time. **Experiment** (`design/mock/route-towns-experiment.ts`,
not in the page): the next-best route is found by making the chosen route's links 60% slower; towns and cities within about 1.5 miles
of the chosen route and more than 4 miles from the other (not within 5 miles of either end), up to two, furthest from the other route
first. Results for 11 journeys put to John, e.g. Wokingham to Horsham "via Leatherhead and Dorking" (next best via Guildford, 5%
slower), Cambridge to Oxford "via Hatfield and Gerrards Cross" (next best by the A428 and A421, 84 miles, 5% slower), London to
Birmingham "via Woburn Sands and Bedworth" (towns beside the motorway, not helpful). Checked: checks, lint, build. Not merged.

### 2026-11-01 — a rule for the route sentence: places and roads (experiment, branch `route-description`)

**John:** some descriptions read better with places than road numbers; find a rule for the best mix, keeping the principles (towns
only where they help, not towns beside motorways; only when another route is close). **Rule tried** (`design/mock/route-mix-experiment.ts`,
not in the page): each stretch of the route is a motorway (named by its number) or another road (named by the town or city it passes
within about two miles of, a city first, else by its number). If the next-best route is within 15% of the time, name up to two
stretches it doesn't share, of at least 5 miles or a tenth of the journey, a city first, then the longest; otherwise name the single
longest stretch ("mainly by the M4" for a road, "via Bodmin" for a place). Results for 20 journeys put to John, e.g. "via the M25 and
Dorking", "mainly by the M4", "via Salisbury", "via Horsham and the A272", "via the M1 and M6", "via Hexham", "via Cirencester". Weak
spots: York to Scarborough says Norton-on-Derwent rather than Malton (Open Names gives no sizes for towns); Cardiff to Bristol "via
the M49 and A4". Not built; waiting for John.

### 2026-11-01 — the route sentence: places and roads, built (branch `route-description`)

**John:** build the agreed rule. **What:** `src/lib/routeWords.ts` (`rival()`: the next-best route, the chosen route's links made 60%
slower; `stretches()`; `routeWords()`: motorways by number, other roads by the town or city within about two miles, a city first; if
the rival is within 15% of the time, up to two stretches it doesn't use, of at least 5 miles or a tenth of the journey; otherwise the
single longest, "mainly by the M4"; never a town within about 5 miles of either end). `journey()` now returns its path, links and end
points. The page data has `towns-<made>.json` (the 1,426 cities and towns from `data/places.json`, grid positions, 19 KB compressed),
loaded with the road map. The notes read "Refueller has planned a route of about 49 miles from Wokingham to Horsham, via the M25 and
Dorking. For a different route, add a nearby place in Via."; with the visitor's own via, "…passing near Guildford." and no other names.
**Checked:** `npm run check` (new: Wokingham to Horsham, Reading to Bristol, Bath to Southampton, Guildford to Brighton and London to
Birmingham give the agreed words; allowing only a 1% rival made it fail, then restored), lint, type-check, build; seven journeys at
1200px and 390px with touch, light and dark, no errors, no sideways scroll; at phone speed (processor slowed four times) a journey
takes about 3.5 seconds with loading. Not merged.

### 2026-11-01 — the journey notes' comparison sentence shortened (branch `route-description`)

**John:** "For comparison, the cheapest of the stations near each end of the journey is added to the list, shown first and last (and,
where that's a members-only Costco, the cheapest for everyone else too)." is now "The cheapest of the stations near the beginning and
end of the journey are also shown." (`src/components/Journey.tsx`). Checked: type-check, build; Wokingham to Horsham at 1200px and
390px with touch, no errors, no sideways scroll. Not merged.

### 2026-11-01 — Via's faint example is now an instruction (branch `route-description`)

**John** (on his phone): with a route shown, the faint "Andover" in an empty Via box looked as if the route went that way. Via's
placeholder is now "Add a place near your route" (John's wording; From and To keep their examples). It fits: 197px of text in a 255px
box at 320px wide, 185 in 200 on a computer. Checked: type-check, build; Wokingham to Horsham at 1200px, 390px and 320px with touch,
dark, no errors. (John isn't worried by iPhone's "AutoFill Contact" bar above the keyboard.) Not merged.

### 2026-11-01 — route sentence: the middle of the journey first (branch `route-description`)

**John** (Caversham to Downham Market said "via the M4 and Ely"; the next-best route, 152 miles and 9% slower, goes by the M40, M25 and
M11 past Bishop's Stortford and Newmarket): yes to the gentler refinement. `routeWords()` now names first the differences whose
stretch has its middle in the middle three-fifths of the journey, then those near the ends to fill the second place. On 21 journeys
(`design/mock/route-middle-compare.ts`, with the two versions tried) only Caversham and Reading to Downham Market change, to "via the
A1(M) and Ely"; "middle only" would also have cut London to Birmingham to "via the M1" and Cardiff to Bristol to "via the M49".
**Checked:** `npm run check` (new: Caversham to Downham Market and Cardiff to Bristol; counting the whole journey as the middle made it
fail, then restored), lint, type-check, build; nine journeys at 1200px and 390px with touch, light and dark, no errors, no sideways
scroll; phone speed about 3.5 to 4.8 seconds with loading. Not merged.

### 2026-11-01 — journey hours: no second "today" (branch `route-description`)

**John:** under the "Today" heading (phone cards and the computer table's column), "Today 6am to 10pm" said today twice. `todayText()`
now gives "Open 6am to 10pm", "Open 24 hours" and "Closed" (was "Open 24 hours today", "Closed today"); the main list's notes ("Opening
hours look wrong", "Opening hours not given") are unchanged. Checked: `npm run check` (updated), type-check, build; Wokingham to
Horsham at 1200px and 390px with touch, no errors, no sideways scroll. Not merged.

### 2026-11-01 — the detour on its own line in the phone cards (branch `route-description`)

**John:** the "1.8 miles / extra" at the top right of each journey card moves to a row of its own under "On the way": label "Detour",
text "1.8 miles extra" (`src/components/Journey.tsx`; the unused `.route-extra` styles removed). The computer table keeps its "Extra
miles" column. Checked: build, checks; Wokingham to Horsham at 390px and 320px with touch and at 1200px, dark, no errors, no sideways
scroll. Picture `design/previews/detour-row-phone.png`. Not merged.

### 2026-11-01 — the route description and journey tidy-ups merged to `main`

John said merge. `route-description` fast-forwarded into `main` (no new data commits since); checks, lint, type-check and build clean
first. Live from Vercel's next build: road numbers in `data/route-roads.json`; the route sentence ("via the M25 and Dorking", "mainly by
the M4"), with the middle of the journey first; "For a different route, add a nearby place in Via."; Via's placeholder "Add a place near
your route"; the shorter sentence about the stations at each end; "Open 6am to 10pm" under "Today"; the Detour line on phone cards; and
a unique place typed with its area in full ("Horsham, West Sussex") is found.

### 2026-11-01 — fresh look, and the four quick fixes (branch `fresh-look-fixes`, merged to `main`)

**The review** (`/fresh-look`, at `d686159`, rechecked at `a26b2e3` after the route description; PDF sent to John, nothing changed
during it). Findings: 2.1 town and postcode repeated in 930 of 7,482 addresses (plus 37 double commas); 2.2 an unknown postcode in the
address (`#QQ1`, `#BT1`) says "check your connection"; 2.3 the cheapest station's own bar in the small chart is a 2px dash; 2.4 printing
keeps the search box and drops the credit lines; 3.1 typing a postcode downloads the 430 KB place list; 3.2 "more than one Newport"
suggests "Newport, Cornwall"; 4.1 a journey from a place to itself says "about 0 miles"; 4.2 the journey notes' numbers ("Of the 9",
"3 miles … 6 minutes", "less than"); 4.3 a long notes paragraph before the journey list on a phone; 4.4 the Via hint says "add" when Via
is already filled; 5.1 the search description and link preview describe only the first version; 5.2 Escape doesn't close a panel; 5.3
no comma in "£50000"; 5.4 the calculator's boxes 43px on a phone; 6.1–6.11 looked at and left alone (6.11: the route sentence read well
on 43 journeys; a few are road numbers only).

**John:** build the quick fixes (2.1, 2.4, 4.2, 4.4) and merge without asking. The rest wait for his decisions (2.3, 3.2, 4.3, 5.1),
a preview (3.1), or as optional extras (2.2, 4.1, 5.2–5.4).

**What:** 2.1, `tidyAddress()` in `src/lib/search.ts` splits each tidied line at its commas, drops empty pieces, the postcode (also when
stuck to a town, "Bristol BS41 8JP") and any piece already shown, then adds the postcode once ("Lonenwell, Alford, AB33 8EE");
`tidyName()` drops a space before a comma. Display only. 2.4, the search boxes are hidden in print and the footer prints its source and
credit lines (the privacy and contact lines stay screen-only). 4.2, the journey notes count in words up to nine and say "three miles and
about six minutes"; the empty case reads "There are no stations close to the route that add no more than three miles and about six
minutes to it, there and back." (Claude's wording, matching the other cases). 4.4, with a place in Via: "For a different route, change
the place in Via."

**Checked:** `npm run check` (new address and name checks: AB33, AB53, a double comma, house numbers kept, a postcode stuck to the town),
lint, type-check, build. Over all 7,482 stations: no address repeats its postcode, none has a double comma, none is left with only a
postcode. In Chromium, before (`main`) and after: AB33's addresses at 390px with touch; RG4 printed at 1200px (no search box; the three
credit lines); SN1 to SN25 ("Of the nine"), Reading to Exeter via Andover ("change the place"), RG1 to RG1 (the empty case); no errors, no
sideways scroll. **Couldn't be checked:** a real printer and a real phone.

### 2026-11-01 — fresh look, round 2: taller bars and the choices named (branch `fresh-look-2`, preview)

**John:** 2.3 to see on a preview; 3.2 name the choices; 4.3 leave; 5.1 the picture probably needn't change, perhaps the words: draft.

**What:** 2.3, the small chart's bars are at least 6px tall (were 2px), so the lowest price shows as a bar in its colour
(`Rank` in `src/components/Results.tsx`). 3.2, `namesakes()` in `src/lib/places.ts` names up to three places sharing a name, biggest
first (cities, towns, suburbs, villages), each label once: "There's more than one Newport. Choose one from the list as you type, such as
“Newport, Newport”, “Newport, Isle of Wight” or “Newport, Pembrokeshire”." (main search and the journey planner). 5.1, three drafts of the
search description (146 to 155 characters) put to John in the thread; nothing changed yet; the preview picture and its words stay.

**Checked:** `npm run check` (new: Newport's three, the two Habosts named once), lint, type-check, build. In Chromium: AB33 at 390px with
touch, light and dark, and RG4 at 1200px, before and after; Newport (main search) and Wick (journey) messages; no errors, no sideways
scroll. Not merged: waiting for John to look at the preview.

### 2026-11-01 — round 2 merged; the search description (branch `fresh-look-2`, merged to `main`)

**John:** merge 2.3 and 3.2; the search description is draft (a). `index.html`'s `<meta name="description">` is now "Free petrol and
diesel prices near any postcode or place in Great Britain, and the cheapest along your journey. From the Government's Fuel Finder
service." (154 characters). The preview picture and the link-preview text ("Nearby petrol and diesel prices") are unchanged (John: the
picture needn't change). Checked: build, checks, lint; the description in the built page. Merged to `main`.

### 2026-11-01 — fresh look 3.1 and the optional extras (branch `fresh-look-3`, preview)

**John:** make 3.1 and all the optional extras (2.2, 4.1, 5.2, 5.3, 5.4).

**What:** 3.1, `mayBePostcode()` in `src/lib/places.ts`: in a box that takes a postcode, no suggestions (and no place list downloaded)
while what's typed could still become one ("RG", "RG4 7H"); names get suggestions from the third letter ("Rea"). Via (places only)
still suggests from two letters. 2.2, a district in the address that isn't Great Britain's (`#QQ1`, `#BT1`) gets the search box's own
message, not "couldn't be loaded" (the messages moved to `POSTCODE_PROBLEMS` in `src/lib/search.ts`, shared by `App.tsx` and
`Results.tsx`). 4.1, drafts for John: the form says "From and To are the same place. Type where you're going in To."; a journey less
than a mile by road (or the same place in the address) says "From and To are less than a mile apart by road, so there's no journey to
plan." 5.2, Escape closes "Price history" or "Worth driving here?" and puts the keyboard back on its link. 5.3, amounts from a thousand
have commas ("£50,000"). 5.4, the calculator's boxes are 44px tall on a phone (computer unchanged).

**Checked:** `npm run check` (new: what may still be a postcode; "£50,000"), lint, type-check, build. In Chromium at 390px with touch
and 1200px: typing "RG4 7HN" in the main box and "RG1" in From downloads no place list; "Re" no suggestions, "Rea" Reading first; Via
"An" suggests; `#QQ1` and `#BT1` messages; RG1 to rg1 stopped in the form; `#route/RG1/RG1` and RG1 8FR to RG1 8FT the "less than a
mile" message; RG1 to RG2 unchanged; "£50,000"; boxes 44px on a phone; Escape closes the panel with the keyboard on "Worth driving
here?"; no errors, no sideways scroll. Not merged: waiting for John (the 4.1 wording is draft).

### 2026-11-01 — fresh look 3.1 and the optional extras merged to `main`

**John:** the 4.1 wording is agreed; merge. `fresh-look-3` fast-forwarded into `main`; checks, lint, type-check and build clean first.
Every item from the fresh look is now settled: built (2.1–2.4, 3.1, 3.2, 4.1, 4.2, 4.4, 5.1–5.4) or left as it is (4.3, 6.1–6.11).

### 2026-11-01 — the hub card; the www.baish.net link opens a new tab (branch `hub-link`, merged to `main`)

**John:** Vercel Web Analytics on and his full review done; sitemap added in Search Console; draft and merge the baish.net card; the tab
title stays "Refueller – fuel prices near you" (not the house "Name – free … for …" pattern); in the tracker, Refueller is now live
and static. **What:** the footer's "www.baish.net" link opens in a new tab with `rel="noopener noreferrer"` (SEO-HANDOVER item 10,
missed before). In clockwheel (`5c5c145`): a Refueller card on www.baish.net ("Petrol and diesel prices near you, and the cheapest on
your journey."), the hub's description now ends "…, sunrise and sunset times, and fuel prices.", and Refueller's column in
SEO-HANDOVER's table; `SEO-HANDOVER.md` re-copied here from it. **Checked:** build, lint; the link on the postcode screen and RG4 at
1200px and 390px with touch: new tab, the sentence reads "More free tools at www.baish.net. Contact: workshop@baish.net."; no errors,
no sideways scroll. **For John (live checks this session can't make):** open `https://refueller.baish.net/robots.txt` and
`/sitemap.xml` (plain text, not the page), and in Search Console, URL Inspection → `https://refueller.baish.net/` → Test live URL →
Request indexing.

### 2026-11-01 — house style re-copied; Refueller in the baish.net overview (notes only, straight to `main`)

From clockwheel `b31863e`: §1 and §16 describe the baish.net overview in two parts (the words in
`design/overview/baish-net-overview.md`, the pictures in `baish-net-pictures-2026-11-01.pdf`, John's option C), and §15
adds Lightreader's 24-hour times as an agreed exception. Refueller has its own section in the words and four pages of
pictures, taken from the live site (prices from the 10.15am collection). No app code changed.

### 2026-11-01 — house style re-copied: tidy branches as you go (notes only, straight to `main`)

From clockwheel `a6cb099`: §10 now asks sessions to delete a branch as soon as it's merged, keep unmerged ones only for
work worth returning to (noted in the project's notes), tag dead unmerged work before deleting, check merged status with
full history (cloud copies are often shallow), and list branches for John to delete, as cloud sessions can't (John).
No app code changed.

### 2026-11-01 — "Delete merged branches" workflow (straight to `main`)

A "Delete merged branches" workflow (`.github/workflows/tidy-branches.yml`, Run workflow only, nothing scheduled): deletes only branches fully merged into `main`, never `main`, and only if a branch hasn't moved since it was checked; "Only list" (ticked by default) changes nothing; named unmerged branches can be added, each kept as an `archive/<name>` tag first. Added because cloud sessions can't delete branches (John: automate it, with no danger to the websites; the sites build from `main`, and deletions made by the job start no other workflows). Tested against a pretend GitHub here: the trial changed nothing; the real run deleted the merged branch and the named one (kept as a tag), and refused `main`. House style re-copied from clockwheel (§10 mentions it).

### 2026-11-01 — the 4.15pm collection and the first averages run checked (notes only)

Collection `23f2fd1` "Data: 2026-11-01 16:15 UTC": ok, 37 requests, 143 s, 7,539 stations kept, 17 unusual prices, middle prices
E10 171.9p, diesel 199.6p. The "Price history" workflow committed `38411b0` 13 seconds later, changing both `data/history.json` and
`data/averages.json` (its first run with the averages): seven collections, 122 groups (Great Britain and 121 postcode areas); latest GB
172.56p unleaded and 199.19p diesel, RG 176.26p and 201.22p. Vercel built it (success).

### 2026-11-01 — "Sort by": mock-ups (branch `sort-mockups`, design only)

**John** asked for options to sort the list low to high by unleaded, diesel or distance (distance the default): sortable column
headings on a computer, and on a phone a strip above the first card, "Sort by: Distance Unleaded price Diesel price", the active one
in bold. **Mock-ups** drawn into the built page in the browser only (`design/mock/sort-mock.cjs`; no app code), BS15 4XB with the
10.15am collection, light and dark: computer A, clickable headings (▲ on the active one, ⇅ on the others); computer B, the phone's
strip above the table; phone A, John's strip; phone B, a three-part switch. A line added to the notes: "Sorted by unleaded price,
lowest first." (draft). Stations without the fuel go last, ties by distance (Claude's, for John). Pictures
`design/previews/sort/sort-*.png`. No errors, no sideways scroll at 1200px or 390px with touch.

**John's answers (same day):** A on both (column headings on a computer, the strip on a phone); stations without the fuel last;
ties by distance; unusual prices last; the choice remembered on the device. The journey planner's list to be sortable too (journey
stage, detour, unleaded, diesel), wording to work out. Tracker: Refueller back to Live and developing.

### 2026-11-01 — sorting the list built (branch `feature-sort`, not merged)

**John:** build the main list's sort first; the journey planner's sort is a second stage, with mock-ups first. **What:** `src/lib/sort.ts`
(`sortRows()`: distance unchanged; a price sort puts usual prices lowest first, then unusual ones, then stations without the fuel, ties
to the nearer; `sortNote()`; the choice kept as `refueller.sort`, removed when back on distance). `Results.tsx`: on a computer the
Distance, Unleaded (E10) and Diesel headings are buttons (`SortHead`, ▲ on the one in use, ⇅ on the others, `aria-sort`); on a phone the
strip "Sort by: Distance Unleaded price Diesel price" above the first card, the one in use in bold, each 44px tall; "Sorted by unleaded
price, lowest first." in bold at the end of the notes. Display only: "Cheapest", the small charts and "Worth driving here?" still work
from the nearest-first list (checked: the calculator's text identical either way). Hidden in print (strip and arrows). Footer's
privacy sentence now includes "how you sorted the list" (draft, for John). **Checked:** `npm run check` (new: the order rules; putting
unusual prices among the usual ones made it fail, then restored), lint, type-check, build. In Chromium at 1200px, 390px and 320px with
touch, light and dark (BS15 4XB): prices in order after sorting, the note, the choice kept after a reload, Diesel and back to Distance,
the keyboard on a heading, print; no errors, no sideways scroll. At 320px "Diesel price" wraps to a second line. Pictures
`design/previews/sort/built-*.png`. **Couldn't be checked:** a real phone.

### 2026-11-01 — sorting the journey list: mock-ups (branch `feature-sort`, design only)

**John:** hold the merge and do the journey planner too. Mock-ups drawn into the built page in the browser only
(`design/mock/journey-sort-mock.cjs`; no app code), RG1 to BS1 with the 10.15am prices, computer and phone, light and dark: the same
controls as the main list (headings Where ▸ journey order, Extra miles ▸ detour, the fuel's price; on a phone "Sort by: Journey order
Detour Price"). The journey list shows one fuel at a time, so "Price" is that fuel's. **A:** the three groups kept, each sorted within
itself (the ends have one or two rows, so only "On the way" really changes). **B:** one list, the end stations tagged "Near the start"
or "Near the end" (blue outline). On this journey B puts Asda Bedminster (near the end, 167.7p) first; A keeps it last. Notes add
"Sorted by price, lowest first." / "Sorted by detour, shortest first." (drafts). Pictures `design/previews/journey-sort/jsort-*.png`.
No errors, no sideways scroll at 1200px or 390px with touch.

### 2026-11-01 — sorting the journey list built (branch `feature-sort`, not merged)

**John:** B (one list, the end stations tagged); "Journey order"; the notes drop "in the order you'd reach them" while sorted, and the
detour note reads "sorted by extra miles of detour"; the journey sort not remembered. **What:** `sortJourney()` and `journeySortNote()` in
`src/lib/sort.ts` (price or extra miles lowest first, ties in journey order, a station with no detour figure last); `Journey.tsx`: the
headings Where, Extra miles and the fuel's price are sort buttons (`SortTh`, now shared from `Results.tsx` with `SortStrip`), the phone
strip "Sort by: Journey order Detour Price"; when sorted the group headings go and the end stations carry "Near the start" or "Near the
end" (`.end-tag`, the note colour); "Cheapest" and the small charts are worked out in journey order and travel with their station; the
notes end "Sorted by price, lowest first." or "Sorted by extra miles of detour, fewest first." ("fewest first" Claude's, for John);
each journey starts in journey order. **Checked:** `npm run check` (new route check: the three orders and the notes; reversing the
tie-break made it fail, then restored), lint, type-check, build. In Chromium at 1200px, 390px and 320px with touch, light and dark (RG1 to
BS1): prices in order, the tags, one "Cheapest", both notes, back to journey order with the groups, Diesel sorted too, not kept after a
reload; the main list's sort as before (and the calculator unchanged); no errors, no sideways scroll. Pictures
`design/previews/journey-sort/built-*.png`. **Couldn't be checked:** a real phone.

### 2026-11-01 — sorting merged to `main`

John said merge ("This looks great"). `feature-sort` merged into `main` after bringing in its data commits; checks, lint, type-check
and build clean first. Live from Vercel's next build: the main list sorts by distance, unleaded or diesel price (remembered on the
device), the journey list by journey order, detour or price (not remembered). All the drafted wording stands, including "fewest first"
and the footer's "how you sorted the list". The `sort-mockups` and `feature-sort` branches are fully merged and can be deleted with the
"Delete merged branches" workflow.

### 2026-11-01 — merged branches deleted (notes only, straight to `main`)

At John's request, Claude ran the "Delete merged branches" workflow itself (started through GitHub's API): a trial run first
(run 41328459377: two merged branches, nothing unmerged), then the real run (run 41328490691), which deleted `feature-sort` and
`sort-mockups`. Only `main` is left.

### 2026-11-01 — house style re-copied: sessions delete merged branches themselves (notes only, straight to `main`)

From clockwheel `5086657`: §10 now asks a session to run the "Delete merged branches" workflow itself after a merge (trial run
first, then the real run, then check the branches are gone and log it), rather than listing branches for John (John). No app code
changed.

### 2026-11-01 — averages at every level: mock-ups A and B (branch `levels-mockups`, design only)

**John** asked for a card of average prices just before the journey planner, at every level for RG4 7SS (these eight, RG4,
Reading, Berkshire, South East, England, Great Britain), each with a fact. **John decided:** RG4 goes (five stations, four of them
in the eight); a mix of facts, the most interesting; keep the averages longer than 30 days; no government weekly figures (UK not
GB, measured differently). He asked to see both versions. **Mock-ups** drawn into the built page in the browser only
(`design/mock/levels-mock.cjs`; no app code), from the 4.15pm collection on November 1st: **A**, John's card, "Averages around you"
(draft heading), after "The wider picture"; **B**, the same list inside "The wider picture", in place of its key, with the RG line
taken out of the charts. Pictures `design/previews/levels/`. **How the figures were made** (scratchpad only, not kept): each
station's postcode looked up in OS Open Names (October 2026 download, checksum matched) for its council, region and country, the
ceremonial county from Hindcaster's Lieutenancies Act table, unusual prices left out; the 104 stations whose postcodes Open Names
doesn't have are left out of the levels below Great Britain (a fallback by position is needed if built). Facts (drafts): eight,
unleaded down 0.8p since October 30th; Reading 1.3p less than Berkshire; Berkshire the second dearest of England's counties for
unleaded after the Isle of Wight; South East the dearest of the nine regions for both fuels; England's county averages 169.5p
(West Yorkshire) to 179.0p (Isle of Wight); Wales the cheapest nation for both fuels, Scotland the dearest. RG postcode area's
figures match `data/averages.json` exactly. No errors, no sideways scroll at 1200px or 390px with touch, light and dark.

**John's answers (same day):** option B (the list inside "The wider picture", in place of the key; the RG line out of the
charts); the way facts are chosen and their wording agreed (a ranking at either end first, then a clear gap from the level above,
then the change since recording began); heading: on reflection John kept "The wider picture" ("Averages near here" dropped).

### 2026-11-01 — "The wider picture": averages at every level, built (branch `feature-levels`, not merged)

**John:** build B. **Where a postcode is:** `scripts/build-council-areas.ts` (`npm run council-areas <Open Names folder>`) makes
`data/council-areas.json` (1 MB) from OS Open Names (October 2026, checksum matched OS's): 350 council areas (the district or borough
where there is one, as Maidstone in Kent, a London borough or Leeds; otherwise the unitary authority, as Reading), each with its
ceremonial county and region in England (Hindcaster's Lieutenancies Act table; "West Midlands ceremonial county" and "West Midlands
region" as Hindcaster names them) and its country; and, per postcode area, each district's and sector's usual council area plus the
58,311 postcodes that aren't in their sector's usual one, so a new or mistyped postcode still finds one. Stockton-on-Tees (split by
the Tees) has no county. **The averages:** `averagesFor()` (src/lib/averages.ts) now gives Great Britain and every level ("C:", "K:",
"R:", "N:"; postcode areas dropped), null where fewer than five stations sell the fuel; `scripts/build-history.ts` keeps every
collection since October 30th (older ones kept from the file once git no longer has them): `data/averages.json` 93 KB for seven
collections (about 13 KB a collection). **The page:** `src/lib/levels.ts` (lookup; which rows show: a level covering the same
council areas as the one above, or with the same name, shown once, so Rutland and Greater London appear once; the facts by John's
rule: an end of the group, then a gap of 1p or more from the row below, then a change of 0.5p or more, then the gap; England's row
the range across its counties, Scotland's and Wales's across their council areas; Great Britain's the three nations).
`scripts/lib/pageData.ts` writes `averages-<collected>.json` (Great Britain's 30 days for the charts, every level at the first and
latest collections, the council areas: 10 KB compressed) and `councils-<made>/<area>.json` (a few KB each), loaded with the results,
so the website only sees the postcode area. `src/components/Averages.tsx`: the list in place of the key (the eight and Great
Britain carry their line), charts with two lines. **Drafts for John:** an "About these figures" paragraph on "The wider picture";
the footer's credit now begins "Postcode and place positions, and council areas:"; "Unleaded is down 0.6p since October 31st." when
the eight's record starts after ours. **Checked:** `npm run check` (new `scripts/check-levels.ts`: the lookup, real council areas,
the RG4 7SS rows and facts as the mock-up, Rutland, Greater London, Wales, fewer than five stations, the rule's order; moving the
gap before the ranking, and dropping the five-station minimum, each made checks fail, then restored), lint, type-check, build. In
Chromium at 1200px and 390px with touch, light and dark: RG4 7SS, RG4, Caversham, CF10 1EP, EH1 1YZ, NW4 4BT, LE15 6AA, TR21 0JY,
B1 1BB; the chart's tip; only area files asked for, nothing typed sent; no errors, no sideways scroll. Pictures
`design/previews/levels/built-*.png`. **Mistake, owned up to:** while checking that a deliberate break was caught, `git checkout` of
`src/lib/averages.ts` threw away that file's earlier edits too; noticed at once and re-applied, then all checks run again.
**Noticed:** Great Britain shows 172.6p unleaded here (the site's own mean, 172.56p) where the mock-up said 172.5p (my first sum,
172.54p, used today's station list for older collections).

### 2026-11-01 — "The wider picture" averages merged to `main`

**John:** "Looks great"; his wording for the "About these figures" paragraph ("…then in their council area, county, region and
country, and in Great Britain, … using Ordnance Survey records."); the other drafts stand (the credit line "Postcode and place
positions, and council areas:", and "since October 31st." when the eight's record starts later). `feature-levels` merged into
`main` after bringing in its commits; checks, lint, type-check and build clean first. Live from Vercel's next build. The "Price
history" workflow now keeps every collection's averages at every level.

**Branches tidied (same day):** ran "Delete merged branches" (trial, then the real run): `feature-levels` deleted (merged);
`levels-mockups` deleted too, named as unmerged because its work went into `main` in the one combined commit, and kept first as the
tag `archive/levels-mockups`. Only `main` is left.

### 2026-11-01 — "The wider picture": the charts first, then the list (straight to `main`)

**John:** swap them so the graph comes first, and merge. `src/components/Averages.tsx` draws the two charts, then the list (still
the charts' key: the eight and Great Britain carry their line); `.lv-box` now has its gap above. Checked: `npm run check`, lint,
build; the nine places at 1200px and 390px with touch, light and dark (`design/mock/levels-check.cjs`): no errors, no sideways
scroll, nothing typed sent. Pictures `design/previews/levels/built-*.png` refreshed.

### 2026-11-01 — a key above "The wider picture"'s charts: mock-ups (notes only)

**John:** a duplicate of the key, just the orange and the grey, above the charts. Drawn into the built page in the browser only
(`design/mock/key-mock.cjs`; no app code), RG4 7SS: **A**, one key line under the opening sentence (as before the list moved);
**B**, the key beside each chart's heading. Pictures `design/previews/key/`, computer and phone, light and dark. No errors, no
sideways scroll.

### 2026-11-01 — the short key above the charts: A on a computer, B on a phone (branch `key-above`, not merged)

**John:** A (one key line over both charts) on a computer, B (beside each chart's heading) on a phone. `Key` in
`src/components/Averages.tsx` (the orange and the grey, the eight's label as in the list), `.avg-key` and `.avg-key-inline` in
`global.css`. Checked: `npm run check`, lint, build; RG4 7SS and CF10 1EP at 1200px, 390px and 320px with touch, light and dark
(`design/mock/key-check.cjs`): one line on the computer, beside both headings on phones (at 320px it drops under the heading), no
errors, no sideways scroll. Pictures `design/previews/key/built-*.png`.
**Merged to `main`** at John's word; the branch deleted with "Delete merged branches" (trial, then the real run).

### 2026-11-04 — a way back from the journey planner (branch `journey-back`, merged)

**John:** after a route comparison there was no way back to the main screen (only the browser's Back; "Refueller" at the top
clears the remembered choice and opens the empty postcode screen). **What:** `BackLink` in `src/App.tsx`, at the top of the
journey page: "← Back to RG4 7HN" (the last postcode or place chosen on this device, `refueller.choice`), or "← Back to fuel
prices near you" (the postcode screen) when nothing is remembered; `.back-link` in `global.css` (44px tall, accent colour,
hidden in print). Wording drafted by Claude, for John. **Verified:** `npx tsc -b`, lint, `npm run check`, build; in Chromium
at 1200px and 390px with touch, light and dark: the link opens `#RG4-7HN`'s list, the browser's Back returns to the journey,
and a first-time visitor goes to the postcode screen; no errors, no sideways scroll. Pictures
`design/previews/journey-back-*.png`. **Couldn't be checked:** a real phone.

**Merged to `main`** at John's word (November 4th 2026): the wording as drafted, the link at the top only. Branch tidied: "Delete merged branches" trial run, then the real run; `git ls-remote --heads origin` shows only `main`.

### 2026-11-04 — "Worth driving here?" laid out as a sum (branch `calc-wording`, merged)

**John** (Jet Broomhill against MFG Stone Cross, diesel, PE38 9SF): changing the mpg didn't change "you'd save about £1.02".
That was right (the saving is the price difference on the fuel bought; the mpg only changes the fuel the extra miles use), but
"save £1.02 on £50 of fuel" read oddly, as £50 is still £50. **John chose option B, without the litres in brackets:**
"Worth it: about 79p better off." in bold, then "Your £50 buys about 0.5 litres more diesel here, worth about £1.02." and "The
extra 1.4 miles use about 23p of fuel at 56 mpg."; "Not worth it: about 31p worse off." and "About even." with the same two
lines; with no extra miles, "Worth it: your £50 buys … worth about 57p." alone. The extra litres, valued at this station's
price, equal the old saving exactly, so no figure changes. "less than 0.1 litres", "about 1 litre"; "The extra mile uses".
`verdict()` in `src/lib/calc.ts` now returns `headline` and `lines` (and takes the fuel); `Calc.tsx`; `.calc-line`.
**Verified:** `npx tsc -b`, lint, `npm run check` (calculator checks rewritten to the new words, with John's case at 56 and 30
mpg); built and opened PE38 9SF's Jet Broomhill panel in Chromium at 1200px and 390px with touch, light and dark: the same
79p, £1.02 and 23p as John's screenshot; at 30 mpg only the second line (43p) and the answer (59p) change; no errors, no
sideways scroll. Pictures `design/previews/calc-wording-*.png`.

**Then John:** "Worth it: you’d be about 79p better off." (and "Not worth it: you’d be about 31p worse off." to match). Merged to `main` at his word. Branch tidied: "Delete merged branches" trial run, then the real run; only `main` is left.

### 2026-11-09 — typing boxes 16px on a phone held sideways (branch `claude/bold-rubin-n8utv4`, merged)

**Found** in a check of every site on a sideways iPhone (John, after Storykeeper's map): on a touch screen wider than 720px (an iPhone held
sideways, any iPad), the postcode or place box, the journey planner's three boxes and the calculator's three boxes were 15px, so an
iPhone zooms in when one is tapped. The touch-screen rule (`.input` 16px) was there, but `.search .input` and `.calc-box .input` set 15px
with a more specific style and won. **Fix:** the touch-screen rule names them too (`global.css`). **Verified:** build, checks, lint; in
Chromium with touch at 844×390, 667×375 and 390×844, every box 16px; at 1200px with a mouse, unchanged (15px); no errors, no sideways
scroll. Merged to `main` at John's word ("make all these fixes and merge each one in turn").

### 2026-11-09 — charts never taller than a sideways phone's screen (branch `claude/bold-rubin-n8utv4`, merged)

From the same sideways check: on a smaller iPhone held sideways (667×375, or 667×320 with Safari's bar), "The wider picture" charts
(390px tall) and the price history (384px) were taller than the screen. Now, on a screen held sideways and less than 500px tall, a chart's
width is capped so its height fits (`--ar`, its width over height, set on each chart; `global.css`). The chart's own box narrows, so the
label shown on a tap still lands where it should (checked: pointer at 333px, label at 340px, the nearest collection). **Verified:** build,
checks, lint, type-check; in Chromium: 667×320 charts 280px tall, 667×375 335px, and unchanged at 844×390, 390×844 and 1200px; no errors, no
sideways scroll. Merged to `main` at John's word.

### 2026-11-09 — house style and fresh look re-copied (notes only, straight to `main`)

From clockwheel `49cbf9e`: §6 adds "A phone held sideways" (a short screen is `max-height: 500px`; keep the top small; no chart, map or pop-up taller than the screen; draggable things shorter than it; 16px boxes), §10 and §11 check at 844×390 with touch too, and the fresh-look review now does every pass sideways as well (its `SKILL.md` and report template, re-copied); also the November 5th §2 section on reviewing dark mode colours. No app code changed.

### 2026-11-14 — house style re-copied (notes only, straight to `main`)

From clockwheel: §2 now records the darker dark page (`#24211e`), the card shadow, raised panels
`#403b35` with `#ea9862` accents, and coloured state edges. No app code changed.

### 2026-11-24 — compare page: where "Share chart" goes, and the table rows (design only)

**John** (iPhone, HP postcode): in the compare page's table, "Cheapest of the eight: …" ran up into "South East England"; and could
"Share chart" sit just above the table on the right, or just below it on the left. Mock-ups drawn into the built page in the browser
only (`design/mock/compare/share-place-mock.cjs`; no app code), HP13, phone and computer, light and dark: **A** above the table on the
right, **B** below it on the left, both with the rows top-aligned (`.cmp-row` `align-items: start`, the name's swatch by its first line).
The overlap is probably Safari mis-sizing rows lined up by text baseline; Chromium doesn't show it, so the fix needs checking on a real
iPhone. Pictures `design/previews/compare-share-place/`. No errors, no sideways scroll. Waiting for John's choice.


### 2026-11-24 — compare page: "Share chart" under the table; rows top-aligned (branch `claude/laughing-lovelace-nbm11w`, not merged)

**John:** option B ("A looks too pushy"; better than asking to share a chart not yet seen). **What:** `Compare.tsx`: the
`ShareButton` leaves the row of fuel and period buttons and sits in `.cmp-share-row` under the table, on the left (shown once the
averages have loaded, so no longer needs disabling); `global.css`: `.cmp-row` `align-items: start`, `.cmp-n` `flex-start`, the name's
swatch level with its first line (`.cmp-n .cmp-sw`); the old `margin-left: auto` rules for the button removed. **Verified:** `tsc -b`,
lint, `npm run check`, build; `design/mock/compare/share-below-check.cjs` against `vite preview` (HP13 with the cheapest added) at
390px and 844×390 with touch and 1200px, light and dark: button below the table, level with its left edge, none left in the controls,
no name running past its row, "Copied" on a computer, no errors, no sideways scroll. Pictures
`design/previews/compare-share-place/built-*.png`. **Couldn't check:** Safari (where the overlap was seen); John to check on his iPhone.
**Merged to `main`** at John's word (November 24th 2026), after he checked the preview on his iPhone: the overlap is fixed in Safari
and the button is right. Fast-forward; checks, lint, type-check and build clean first. "Delete merged branches": trial run,
then the real run; `claude/laughing-lovelace-nbm11w` deleted, only `main` left.
