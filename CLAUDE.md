# Refueller — working notes

**Fuel prices near you.** Live since 1 November 2026 at `refueller.baish.net`.
A sister tool to Clockmaker, Backtimer (repo `JohnBaish/clockwheel`),
Flowcharter (`JohnBaish/flowcharter`) and Hindcaster (`JohnBaish/hindcaster`).
Enter a postcode, see the eight nearest
open petrol stations with unleaded and diesel prices.

Read these first, in this order:

1. `SPEC.md`: what Refueller is and does (§11 has the questions and
   John's answers).
2. `PLAN.md`: the staged build. Work one stage at a time, on its branch.
3. `HOUSE-STYLE.md`: the shared look and ways of working. Copied from
   `JohnBaish/clockwheel`; last re-copied 2026-12-26 (at clockwheel commit `9ca1df2`).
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
  pages, images and icons before wiring them in.
- Build on a branch; merge to `main` only when John says so, except notes and
  documents (HOUSE-STYLE §10).
- Check in a real browser at 1200px and at 390px with touch emulation, and
  say what couldn't be checked.
- Add a dated entry to `LOG.md` for every change.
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
Stage 3 (on `main`): `scripts/build-outcodes.ts` (`npm run outcodes <Open Names folder>`) makes `data/outcodes.json`
(every postcode district in Great Britain: latitude, longitude, main place, and the OS credit lines); `scripts/lib/grid.ts` (from
Hindcaster, plus `fromBritishGrid`); `src/lib/search.ts` (the page's rules: postcodes, distances, open now, bank holidays, the
eight, cheapest, words); `scripts/check-search.ts` with `scripts/fixtures/rg4-2026-10-30.json` (the real stations round RG4).
Stage 5 (on `main`): the page, Vite + React + TypeScript (`npm run dev`, `npm run build`, `npm run preview`):
`index.html` (dark mode set before drawing), `src/main.tsx` (visit statistics without the part after "#"), `src/App.tsx` (postcode
screen or results, the district in the address after "#" and kept as `refueller.choice`; About these figures; footer; safety net),
`src/components/Results.tsx` (table on a computer, cards on a phone), `src/components/ThemeSwitch.tsx` and `src/lib/theme.ts`
(from Hindcaster; `refueller.theme`), `src/lib/load.ts`, `src/lib/pageTypes.ts`, `src/styles/` (organic.css and the page's
global.css). `scripts/lib/pageData.ts` makes `public/data/` at every build (not kept in git): `index.json` (positions, postcode
districts, bank holidays) and one file per postcode area; the page loads the index, then only the areas of the eight nearest.
Stage 7 (on `main` since 30 October): "Worth driving here?". `scripts/build-road-miles.ts` (`npm run road-miles <Open Roads data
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
Place names (journey planner): `scripts/build-places.ts` (`npm run places <Open Names folder>`) makes `data/places.json`; `src/lib/places.ts`,
`src/components/PlaceBox.tsx`, `scripts/check-places.ts`.
Average prices and "The wider picture": `scripts/build-history.ts` also writes `data/averages.json`; `scripts/build-council-areas.ts`
(`npm run council-areas <Open Names folder>`) makes `data/council-areas.json`; `src/lib/averages.ts`, `src/lib/levels.ts`,
`src/components/Averages.tsx`, `scripts/check-averages.ts`, `scripts/check-levels.ts`.
Compare areas over time (`#compare`): `src/lib/compare.ts`, `src/components/Compare.tsx`, `scripts/check-compare.ts`.
See prices across an area (`#areas`, `#county/berkshire`, `#combination/…`; since 2 January 2027): `src/lib/area.ts`, `src/components/Area.tsx`,
`scripts/lib/areaData.ts` (every area's figures, at each build), `scripts/check-areas.ts`. Combined areas: `data/combined-areas.json` and
`scripts/lib/combinedAreas.ts` are copies from `areas/` in clockwheel (never edit them here); `scripts/build-combined.ts` keeps
`data/combined-averages.json`, in the "Price history" workflow; run it once by hand after adding an area.

## Log

The dated history of every change, with John's decisions, mistakes and
anything left alone on purpose, is in `LOG.md`. It isn't loaded
automatically. Before changing something, search it for that page, file or
feature, and read the newest entries by date (older sessions added some at the
bottom, so the order is mixed: list the `###` headings to find them). Add each new entry at the top.
