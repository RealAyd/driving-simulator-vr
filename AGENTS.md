# Driving Practice

## Rules

1. Cut taglines, helper text and secondary labels. If a screen needs them to make sense, fix the layout.
2. Make the best decision that will elevate all three: the user experience (UX), developer experience (DX), and agent experience (AX) always, without breaking anything.

Explanations belong in the Tutorial tour (`src/ui/tutorial.ts`), not on the screen. Keep status lines (what just happened, what is blocking), legal notices and data attribution (OpenStreetMap, DVSA).

Exception, the owner's decision: the home screen keeps its line ("Learn Faster / Pass First Time"), the sub-line, the free-try badge, the one line on each card, the reviews (real ones from the first app, quoted word for word; never invented), the Driving Practice app section (the owner's wording) and the "Web, mobile and VR" banner, as in the owner's design.

## Layout

- `sim/index.html`: every screen and the HUD. `src/app/main.ts` wires them.
- `src/`: the simulator (Babylon.js 9, TypeScript). `src/access/` is sign-in, sessions and the free try.
- `server/`: the accounts, payments and support service (Node 22). See `server/README.md`.
- `content/sets/`, `tools/routes/`: the scenario sets as data, and the tool that writes `public/routes/` (`tools/routes/README.md`).
- `public/`: static pages (`admin.html`, `support.html`, `legal/`) and assets.
- `tools/site/`: the pages search engines and AI assistants read (one for each test centre, `sitemap.xml`, `llms.txt`), made by the build.
- `tests/unit/` (vitest), `tests/browser/` (Playwright), `server/test/`.

## Commands

```sh
npm run build          # typecheck, check public/routes is up to date, build to dist-sim, draw every set's way (tools/routes/shapes.mjs)
npm run sets           # write public/routes after changing a route or a set
npx vitest run         # unit and server tests
npm run build:server   # server typecheck + build
PW_CHROMIUM=/opt/pw-browsers/chromium npx playwright test   # browser tests (serve dist-sim: build first)
```

The order of work, from a request to staging, is in `docs/WORKING-PROCEDURE.md`.

Run the tests that cover what you changed before committing. When a test asserts text you removed, assert the behaviour instead.

## Never

- Print, log or commit secrets (Stripe, Resend, Azure Speech, Mongo, webhook secrets).
- Deploy to production (vr.drivingpractice.live) without the owner's explicit go-ahead for that deploy.
- Switch payments to live, or change billing or quotas, without approval.
- Force-push, or skip or disable a test to get green.
