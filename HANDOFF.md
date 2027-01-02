# Handoff

State on 2 January 2027. Written for whoever picks this up next, person or agent. The rules are in `AGENTS.md`, the
order of work in `docs/WORKING-PROCEDURE.md`, the server in `server/README.md`, the set tool in
`tools/routes/README.md`. This file says where things stand and why.

This repository is public. Nothing private belongs in it: no secrets, no customer data, no marked routes or
coordinates of learners' ways, no list of who asked for which centre. Still pictures and films live elsewhere.

**Not for staging yet.** 368 new sets are in (two more at the centres that had one), and 132 parked cars are out of the
maps they share with older sets. Every set keeps the rules, but the new ones were driven with 30 everyday road users, and
the app has 34 (`cc69e6d4d` mends the tool). They, and the older sets on those maps, are being driven again.

## 1. What this is

A browser simulator for the UK practical driving test (`vr.drivingpractice.live`). A learner picks a test centre and
drives a "scenario set": a real stretch of road near the centre with questions on the way (what do you do here, and
when), marked like an examiner would. There are also free drives, mock tests, guided lessons and manoeuvres (bay
and parallel parking, pulling up). It runs on phones, laptops and, in part, VR headsets. It is sold alongside the
Driving Practice mobile app, which lists the centres and links into the simulator.

## 2. Architecture

TypeScript, Vite, Babylon.js 9, Vitest, Playwright. Node 22 for the server. The legacy A-Frame app is the root
`index.html` and is not developed.

| Where | What |
|---|---|
| `sim/index.html`, `src/app/main.ts` | Every screen and the HUD in one page; `main.ts` wires them |
| `src/world/` | The street scene built from map data: roads, kerbs, junction lines, roundabouts, lights, crossings, buildings, ground, parked cars, weather, terrain |
| `src/generator/`, `content/centres/`, `content/centreMaps.json` | A centre's world is generated from map data; adding a centre is data, not code |
| `src/decision/`, `content/sets/` | Scenario sets: the route, the questions, the marks, the set builder and its rules |
| `src/actors/` | Other road users: everyday traffic, buses, cyclists, people on foot, work vehicles, roundabout and narrow-place behaviour |
| `src/assessment/`, `src/examiner/`, `src/test/` | Marking, the mock test, manoeuvres, the examiner's voice and debrief |
| `src/lessons/` | Guided practice |
| `src/vehicle/`, `src/cockpit/`, `src/input/` | The learner's car, mirrors, seat, controls (keyboard, touch, tilt) |
| `src/xr/` | Headset and phone-viewer modes |
| `src/engine/` | Babylon set-up, quality levels, render scale, warm-up, `stillPicture.ts` (poses a scene for a picture) |
| `src/access/`, `server/` | Sign-in, sessions, the free try; accounts, payments (Stripe, verified webhook only), support |
| `tools/routes/` | `sets.mjs` writes `public/routes/` from `content/sets/`; `shapes.mjs` draws each set's way at build time |
| `tools/site/` | Pages for search engines and AI assistants (one per centre, `sitemap.xml`, `llms.txt`) |
| `tests/unit/` (about 370 files), `tests/browser/`, `tests/stress/`, `server/test/` | Tests |

Two things worth knowing before touching anything:

- **Scripted drives are the real test of a set.** `tests/unit/decisionDrive.centre.test.ts` drives a set as a
  learner gets it, with and without traffic. Run one set with
  `ROUTES=<set id> npx vitest run --fsModuleCache=false tests/unit/decisionDrive.centre.test.ts`.
- **Every traffic rule is tried on a fixed bench of drives before it is kept.** One good drive proves little;
  a rule that cures one junction often knots another.

CI is `.github/workflows/sim-ci.yml` (typecheck, unit tests, migration test; drives and browser tests in parts).
The unit job takes 26 to 75 minutes. Read the counts in the job log, not the job's colour. `[skip ci]` in a commit
message skips it; the Actions budget is tight, so push seldom.

Deploys are started from a separate private repository, staging first. The live site serves `build-info.json` with
the commit it was built from.

## 3. What is built and live

- **Live:** commit `fefee9577` (branch `claude/realism-next-4`), since 31 December 2026. Roll back to `c357e2a1a`.
  Its full unit run: 25,409 passed, 0 failed, 4 skipped.
- **On offer:** 597 scenario sets at 302 test centres, listed A to Z under each centre, each with a drawing of its
  way. At most six sets a centre (owner's decision).
- Free drive at every centre, mock tests, guided practice, manoeuvres.
- Junction and roundabout lines drawn as the owner sketched them; traffic lights and signal crossings from map
  data with corrections in `content/lights.json` and `content/crossings.json`; zig-zags at crossings.
- Other road users: cars, buses at real width, cyclists, people on foot including children, prams, dogs and
  wheelchairs; roadworks; rain, fog, snow, night.
- The learner's car is blue (`#2878d8`) everywhere. The second pair of door mirrors is hidden from outside.
- Accounts, packs and payments; reviews on the paywall; background music on the menus; pages for search engines.
- The last fix to go live: parallel parking no longer fills a phone's memory (`src/world/terrain.ts`, `drape()`;
  page memory 431 MB before, 145 MB after).

## 4. The next version

Branch `claude/realism-next-5`, head `28768aeb3`. Not on staging, not live. It holds, among much else: shorter
waits and fewer knots between other cars, busier streets, right-turning cars that judge the learner's speed, six
centres moved to their right addresses, faster opening, a drive on a phone starting 2 to 2.5 s sooner, one more set.

Joined on 2 January 2027, on `claude/blissful-cerf-mtp4uo` (this branch goes on from `claude/realism-next-5`): Morden 1 and Heckmondwike 1
(their known-road figures are 49 % and 47 %), the 26 right turns at lights, and the closer camera in questions about people on foot.

**More sets at the centres with one** (the owner, 2 January 2027: two more each; centres with five or six are left alone). 204 centres have one set on
offer; 201 are being done, on `claude/two-more-1` to `-8` (`tools/centres/sets/BRIEF.md`, "Two more at the centres with one"). Left out: East Kilbride,
Hastings and Warwick, whose maps are too small or in the wrong place. They are made on `50407c0bc` and have to be driven again once the traffic's rules are final.

The traffic fixes are joined (2 January 2027, ten commits up to `1510d190b`), after a bench of 165 drives a side: none red against three, longest stand 46.6 s
against 78.4. Not joined: the cure for cars that vanish (`18ee38d7e`), which brought close passes.

52 parked cars that read as the next one coming are out of 43 sets on offer (`tools/centres/far_kerb.mjs`), and the words that spoke of them (`parked_words.mjs`).
Run both over every new set as it is joined, and `parked_words.mjs` over every set on the same map.

**Never merge a helper branch whole. Pick the named commits.** Many commits on those branches were tried and dropped.

Before it can go to staging: one bench run of everything joined, every set driven once in its own traffic, the full
unit suite, the browser suite, and a round of pictures looked at by eye.

## 5. Decisions and why

| Decision | Why |
|---|---|
| Nothing goes live without the owner's yes for that deploy; staging first | Owner's rule. Rollbacks too |
| One world engine, centres as data (`docs/adr/0001-single-world-babylon.md`) | Hundreds of centres cannot each be hand-built |
| A set needs at least 50 % of its way on roads known to be used on tests | Below that it is a drive near the centre, not test practice. Two exceptions named above |
| At most six sets a centre; at least seven questions a set | Owner's cap; more sets added little and cost a great deal to check |
| 22 centres are not on offer | Owner's decision: their sets could not reach the bar |
| Only centres with a paying member's request are built from requests | Owner's decision, to spend effort where it is asked for |
| Pulling out in front of another car fails a mock test | Owner: as on the real test |
| Every question must test something the learner can see | Owner's test drive: a bus in front made a question about something hidden. Asking again after stopping at lights is redundant |
| Learner's car blue, in its own lane, never on the divider line | Owner's correction; red is for other cars |
| Nobody on foot heads into the road where there is no crossing | Owner's correction: it read as a bug |
| Explanations go in the tutorial, not on the screen; no em dashes in UI copy | `AGENTS.md` rule 1 |
| VR headset wording is out for now | Owner's decision until headset mode is finished |
| Set data may sit in this public repository; pictures, films and marked routes may not | The routes are the product. The owner will make the repository private once the main build is done; do not change its visibility yourself |
| Changes to how the learner's car drives need the owner's say first | Owner's rule. Two such commits wait: `47adb4437`, `a568d3184` |
| The link with the mobile app (authorize, exchange, entitlement, centre list) is not changed alone | It is a contract with the app's developer |
| Failing tests are mended, never skipped or loosened; no force-push | `AGENTS.md` |

## 6. Known bugs and open ends

- **Red test on the next version:** `tests/unit/setBuilder.test.ts`, "refuses a turn with one after another
  coming" (Grantham Somerby 5). 1 failed, 25,562 passed in the last full run (on `5dba75b36`). The mend is
  `7a801b48b` with `f28fe0e98`, not yet joined. No full run has been read on the head `28768aeb3`.
- **Hartlepool 1, `burn-road-crossing`:** the words say "the crossing just ahead", but a stop line comes first (24 m on) and the
  person on foot is 55 m off. Found by `word_reads.mjs`'s new `line` check; its picture is still to be looked at, then the words mended.
- **Macclesfield 1, `green-pull-up`:** pulls up 14 m from a car parked over the road (`stand_clear.mjs`'s new rule asks 20 m of new sets,
  since Ayr 2 stopped right opposite a van). Its picture is still to be looked at.
- **Parallel parking crash:** the owner reported the browser crashing. A memory fault was found and fixed, but the
  cause was never proven on the owner's own device. Waiting to hear whether it still happens.
- Nobody crosses at crossings in free drives, mock tests and lessons; only in scenario sets.
- Other cars sometimes vanish from view, and sometimes stand too long at small roundabouts. Cures exist (above)
  but are not joined.
- One set where a cyclist is brushed by a standing car (Letchworth 1); one van question still wrong (Dorchester 3).
- About 22 sets end some 350 m after their last question.
- Five sets ask about a turn the map bans; whether to hide them is undecided.
- Centres still in the wrong place: Warwick, Grantham, Mitcham. Hastings and East Kilbride need bigger maps.
  Sutton Coldfield, plain "Leeds", South Croydon and the lorry centres await the owner.
- 45 signal crossings left out because they knot drives.
- Menu music is untested on a real iPhone.
- Search: the `app.` site tells search engines to stay out, the theory site has no `llms.txt`, Bing is not
  verified. Recheck around 25 January 2027. Nobody can promise a ranking.
- Scratch branches wait for the owner to delete: `claude/live-*`, `claude/next3-*`, `claude/next-pair-1`,
  `claude/ahead-check*`, `claude/realism-next-2`, `claude/paisley-next`, `claude/next-ladder-try`,
  `claude/junction-lines`, `claude/pulled-up`.

## 7. What is next

1. Hear from the owner on the parallel parking crash.
2. The new sets of `claude/two-more-*`: driven again on the joined traffic, then joined (`tools/centres/sets/gather.mjs`).
3. The full suite, every set on offer driven once, browser tests and pictures.
4. Staging, as soon as those are green: the owner asked for it on 2 January 2027. Live still needs the owner's own yes.
5. Then third and fourth sets for the centres with fewer than four (the owner, the same day); those with more are left alone.
6. Later, each needing the owner's word: how the learner's car drives; the centre-list questions in section 6;
   people crossing in free drives; screen recordings of every part of the test; Ireland and other countries (the
   UK is to be finished first); making this repository private.

## 8. How to work here

```sh
npm run build          # typecheck, check public/routes, build to dist-sim, draw every set's way
npm run sets           # after changing a route or a set
npx vitest run tests/unit/<file>.test.ts
PW_CHROMIUM=/opt/pw-browsers/chromium npx playwright test tests/browser/<file>.spec.ts --trace off
```

- One heavy run at a time; the browser tests serve `dist-sim`, so do not rebuild under them.
- A helper's report is a claim. Rerun what it names before keeping its commit.
- Look at the pictures, not only the numbers.
- Take figures from the source (the live site, the job log, the data files), not from notes, this one included.
