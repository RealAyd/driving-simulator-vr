# Building a centre's second route (route 2)

Build a SECOND Scenarios decision route (route 2) for each of these Driving Practice test centres, one after another, in this order: the centres named in your task

The owner has now decided every centre gets two routes (this replaces "one route per centre" in the brief). Each centre already has route 1 (id `<slug>-1`). Route 2 (id `<slug>-2`) must be a genuinely different drive from the same test centre: different main roads and a different mix of challenges where the area allows, still with the whole mix from ROUTE_TEMPLATE_RULES section 4.

Repository: you are in a checkout of RealAyd/driving-simulator-vr at branch reliability/starting-up. Commit on your own branch the branch named in your task (create it from reliability/starting-up) and push only there: `for i in 1 2 3 4; do git push -q -u origin the branch named in your task && break; sleep $((2**i)); done`. Run `npm ci` first if node_modules is missing.

Read first:
- AGENTS.md, CLAUDE.md, docs/WORKING-PROCEDURE.md (project rules: no em dashes in UI copy, cut helper text, run the tests covering your change before committing).
- content/packs/BATCH_BUILD_BRIEF.md: the procedure. Follow it, except: use id `<slug>-2`, files `<camel>Route2.ts` and `<camel>Route2Paths.ts`, scene `public/scenes/<slug>-route-2.json.gz`, and you DO commit and push (to your branch only).
- A centre with two routes, for the shape: Morden (London): src/decision/routes/mordenRoute1.ts, mordenRoute2.ts and their Paths files, content/packs/morden-london/ROUTES.md, public/scenes/morden-route-2.json.gz.
- Each centre's existing route 1 files, content/packs/<slug>/ (ROUTES.md, HOW_WE_BUILT_IT.md, osm-patches.json) and content/sources/pass2/<slug>-evidence.json. Add route 2 to that centre's ROUTES.md and HOW_WE_BUILT_IT.md.

Also for each centre (these shared files you may touch, only to add route 2):
- src/decision/routes/index.ts: the import and the list entry, next to route 1.
- sim/index.html: a Scenarios button `data-decision-route="<slug>-2"` right after the route 1 button, same markup, a different --c colour (see brentwood-2 and morden-london-2).
- tests/unit/decision.test.ts: straight-ahead challenge keys `<slug>-2:<id>` only if needed.
- public/legal/credits.html: add any new sources under the centre's heading.
- If src/decision/routeCentres.ts or its test needs the route-2 id, add it.

Owner's Scenarios rules every route must keep (the decision tests check these):
- Mirrors come first: the interior mirror, then the door mirror on the turn side, then the signal, then looks, then go or give way.
- Moving off and pulling up are always signalled.
- A hazard already in view needs no look.
- Red light: interior mirror, then Stop. Green at a crossing: interior mirror, then Go.
- Always "Look both ways"; never a single look right or look left.
- No position-right on one-lane roads.
- Mixed hazards along the route.

Done for each centre means: `node tools/centres/check_route.mjs <slug>-2` passes (or each rule it reports is one the area cannot meet, explained in ROUTES.md); `npx vitest run tests/unit/decision.test.ts` passes; `CENTRE=<slug> ROUTES=<slug>-2 npx vitest run tests/unit/decisionDrive.centre.test.ts` passes; `npm run build` passes. Then commit that centre ("<Centre name>: route 2") and push, before starting the next centre. One heavy test at a time (low memory). Don't run the whole unit suite at once.

Rules:
- Never print secrets or tokens.
- Commit trailer lines:
  Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
  Claude-Session: https://claude.ai/code/session_015af959rJn3V8bArv4CGJ7V
- Do NOT merge into reliability/starting-up or main, do NOT deploy (staging or production), do NOT create pull requests, do NOT touch other centres' files or engine files (runner.ts, route.ts, plan.ts). If the engine needs changing, say so in your report and move on.
- If the evidence is too weak to place a second route honestly, skip that centre and say why rather than inventing roads.
- Never use em dashes in UI copy.

When all are done (or skipped), report briefly, per centre: the commit SHA; route 2 (start, main roads, the challenges in order, length); the checker, decision-test and drive-test results with failures quoted; anything the owner should confirm (for example an unnamed road). Send that report to the session that started you with send_message if you can, and also end your turn with it.

## Known engine limit (until fixed)

The runner places a route point (a stop, a pause, where an instruction is said) at the nearest point on the WHOLE
path (`along()` in `src/decision/runner.ts`; `tools/centres/check_route.mjs` does the same). On a road the route drives
both ways, a stop shifted towards the kerb can land nearer the other pass, and the car is then held there for good.
Until the fix lands: don't shift a stop or pull-up towards the kerb on a road the route also drives the other way;
say in ROUTES.md where you left one unshifted because of this. (Found on Grantham route 2, 9 December 2026.)
