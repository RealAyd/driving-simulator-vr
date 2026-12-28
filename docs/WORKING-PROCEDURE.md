# Working procedure

How a change goes from the owner's message to staging. Written for the next agent or developer picking this up.
The rules themselves are in `AGENTS.md`; this is the order of work.

## 1. Read the request against the screen

- The owner tests on an iPhone and sends screenshots. Find the exact screen, route and stage in the picture before
  changing anything (`?perf=1` shows the frame rate; the scenario number and the status line name the stage).
- A rule the owner states for one screen ("this should apply in every case") is applied to every route in code, in one
  place, not by editing route files one by one. Dump what every route does first, change the shared code, and add a
  test that walks all routes.

## 2. Change

- Work on `reliability/starting-up` in this checkout. Commit small, push after each commit. Never force-push.
- Explanations go in the tour (`src/ui/tutorial.ts`), not on the screen. No em dashes in UI copy.
- No secrets, keys or customer data in the repository, the logs or the chat. Redact a Maps key (`AIza...`) wherever it
  could be printed.
- Long or separable work (lane geometry, free-drive steering) goes to a subagent on its own branch. Its report is a
  claim: rerun the tests it names before merging, and compare failures with the commit that is live on staging before
  calling anything a regression.

## 3. Test before deploying

Run what covers the change, one file at a time (the machine has 4 cores and little memory; two runs together get killed):

```sh
npx tsc --noEmit -p .
npx vitest run tests/unit/<file>.test.ts
npm run build
PW_CHROMIUM=/opt/pw-browsers/chromium npx playwright test tests/browser/<file>.spec.ts --trace off
```

- The browser tests serve `dist-sim`: do not rebuild while one is running.
- Scenarios: `decision.test.ts` and `decisionSteps.test.ts` (marking and steps, seconds), `g40-decision-test` (a full
  Brentwood route, about 20 minutes), `g52-decision-view`. Scripted drives: `decisionDrive*.test.ts` (long).
- One set, after any change to its data or to traffic: `npm run sets`, `npm run sets:check`, then
  `ROUTES=<set id> npx vitest run --fsModuleCache=false tests/unit/decisionDrive.centre.test.ts` (a few minutes: the rules, no
  traffic, traffic patterns 4 and 14, Skip ahead). It drives the set as learners get it. Limits are not loosened.
- A set that stands too long or meets a car too closely is mended in its own data first (`src/decision/route.ts`): `clear` for a
  junction between two scenarios, a scenario's `quiet` and `quietUntil` around it, `laneClear` where "go" has a car close by in
  the lane joined. A parked car in the way goes in `src/decision/kerbClear.json`, which every set of the centre shares.
- Free drive: `freeDriveEnds`, `routePathSwing`, `routeDrive`, `g48-drive`.
- Google 3D tiles: `g50-place-view`; the backdrop itself needs a real key and is checked by eye.
- When a test asserts something the change removed on purpose, assert the new behaviour. Never skip or disable a test.

## 4. Deploy to staging

```sh
gh api -X POST repos/RealAyd/driving-practice-preview/actions/workflows/hostless-staging.yml/dispatches \
  -f ref=main -f "inputs[source_ref]=<commit>"
```

Then poll `https://staging.drivingpractice.live/build-info.json` until it shows the commit. GitHub is reached only
through `gh api` (REST).

Production (`vr.drivingpractice.live`) is deployed only when the owner says "deploy to production" for that deploy.
Payments, billing and quotas are not changed without approval.

## 5. Report

- Lead with what is live and where. Give each part as: done and verified, done but not verified, or blocked (by what).
- Say what was not checked (a phone frame rate cannot be measured here; ask the owner for the `?perf=1` figure).
- List failures that remain, including ones that were there before the change.
- Ask the owner only for decisions that are theirs: production, cost, credentials, driving rules.

## Driving rules the owner has set (Scenarios)

- One step at a time: "What first?", "What next?", "Your decision", three choices each.
- At every turn: interior mirror, the door mirror on the side of the turn (the other one too is fine), the signal, then
  the looks, then go or give way. The signal is asked at the first stop of the turn.
- Moving off from the kerb and pulling up are always signalled, after the mirrors. When the signal comes relative to
  choosing the place is not marked. The observations are what the marking is strict about.
- These live in `src/decision/turnButtons.ts` and `src/decision/steps.ts`, with tests in `tests/unit/decision.test.ts`.
