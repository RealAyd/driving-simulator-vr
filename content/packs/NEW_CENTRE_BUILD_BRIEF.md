# Building a requested centre: evidence and two routes

For each centre named in your task, one after another: its evidence file, then TWO Scenarios decision routes
(`<slug>-1`, `<slug>-2`), genuinely different drives from the same centre, each with the whole mix from
ROUTE_TEMPLATE_RULES section 4 where the area allows.

Slug: the centre's id in `content/centres/test-centres.json` if it has one, else its name lowercased and hyphenated
(add `-london` for London centres, as the others do). Run `npm ci` first if node_modules is missing. Commit only on the
branch named in your task (create it from reliability/starting-up) and push only there:
`for i in 1 2 3 4; do git push -q -u origin <branch> && break; sleep $((2**i)); done`.

Read first: AGENTS.md, CLAUDE.md, docs/WORKING-PROCEDURE.md, and `content/packs/OWNER_REVIEW_STANDARD.md`, which every
route must meet in full.

**Step 1, evidence (pass 2).** Follow `content/sources/pass2/INSTRUCTIONS.md` exactly and write
`content/sources/pass2/<slug>-evidence.json` (see chadderton-evidence.json for the shape). Read the centre's pass 1 notes
in `content/sources/pass1/out/`. Settle the CURRENT site (gov.uk's Find a driving test centre first) and say which
sources show it. If the centre has moved or closed, or the address cannot be settled, commit the evidence, push, and go
on to the next centre.

**Step 2, the routes.** Follow `content/packs/BATCH_BUILD_BRIEF.md` exactly (what to read, what files to make, its "Do
not" list: never edit runner.ts, route.ts, plan.ts, traffic or other shared engine files or other centres' files). Make
route 1 then route 2: `<camel>Route1.ts` / `<camel>Route1Paths.ts`, `<camel>Route2.ts` / `<camel>Route2Paths.ts`, scenes
`public/scenes/<slug>-route-1.json.gz` and `-route-2.json.gz`, `content/packs/<slug>/` ROUTES.md, HOW_WE_BUILT_IT.md,
osm-patches.json if needed. Closest worked example: Chadderton (reworked to the owner's standard); also Stafford and
Tolworth (tolworth-london).

Shared files you may touch, only to add your centres:
- src/decision/routes/index.ts: the imports and one list line per centre.
- src/decision/routeCentres.ts: `<slug>:'<Name>'`.
- sim/index.html: two Scenarios buttons `data-decision-route="<slug>-1"` and `"<slug>-2"`, labelled "<Name> route 1" and
  "<Name> route 2", same markup as the others, --c colours different from the buttons next to them.
- tests/unit/decision.test.ts: straight-ahead keys `<slug>-N:<id>` only if needed.
- Do not list sources in public/legal/credits.html or anywhere public (the owner's decision, 12 December 2026).
- content/centres/REQUESTED_QUEUE.md: the centre's status to "built (<date>)".

Owner's Scenarios rules every route keeps (the decision tests check these):
- Mirrors come first: interior mirror, then the door mirror on the turn side, then the signal, then looks, then go or
  give way.
- Moving off and pulling up are always signalled.
- A hazard already in view needs no look.
- Red light: interior mirror, then Stop. Green at a crossing: interior mirror, then Go.
- "Look both ways" always looks both ways; at a crossroads also look into the side road opposite.
- No position-right on one-lane roads.
- Mixed hazards along the route.

Route points on a road driven both ways: see that section in `content/packs/ROUTE2_BUILD_BRIEF.md` (fixed 12 December 2026).

Done for each route: `node tools/centres/check_route.mjs <slug>-N` passes (or each unmet rule is one the area cannot
meet, explained in ROUTES.md); `npx tsc --noEmit -p .` passes; `npx vitest run tests/unit/decision.test.ts` passes;
`CENTRE=<slug> ROUTES=<slug>-N npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=600000` passes (6
drives); `npm run build` passes. Commit each route on its own ("<Name>: route 1") and push. One heavy test at a time.

Rules:
- Never print secrets or tokens. No requester details anywhere.
- Commit trailer lines:
  Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
  Claude-Session: https://claude.ai/code/session_015af959rJn3V8bArv4CGJ7V
- Do NOT merge into reliability/starting-up or main, do NOT deploy, do NOT create pull requests. If the engine needs
  changing, say so and move on.
- If the evidence is too weak to place a route honestly, say why rather than inventing roads.

Report per OWNER_REVIEW_STANDARD point 9, plus the address check and each commit SHA, to the session that started you
with send_message (claude-code-remote MCP server), and also end your turn with it.
