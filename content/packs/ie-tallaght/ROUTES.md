# Tallaght decision route (Ireland's first)

> **Map-based, evidence below the bar.** Evidence: thin. One usable public source; nothing confirmed. The route is built from the map first. The
> checker's bar is met on *likely* roads alone (86% of the length, 3 of 8 challenges at known junctions), all from one
> driving school's free route-list page. Whether one source is enough for a first Irish route is the owner's decision.
>
> **Not offered in the app.** Ireland is not live (`LIVE_CENTRE_COUNTRIES` is `['gb']`). The route is in
> `DECISION_ROUTES` for the checker and the drive tests, and opens only by its address
> (`/?go=scenario/ie-tallaght-1`) or the test hook (`window.__drivingPractice.openDecision('ie-tallaght-1')`).
> No button, no test centre entry, not in any count (`src/decision/listedRoutes.ts`, `tests/unit/irelandRoute.test.ts`).

One "Decisions only" practice route from the RSA's Tallaght test centre at Premier Business Park, 52 Broomhill Road,
Tallaght, Dublin 24, D24 VE8E (from `content/centres/ie-test-centres.json`; rsa.ie could not be read by a machine, so
the address is still to check by hand: `content/centres/IE_CENTRES.md`). Built from OpenStreetMap data and the evidence in
`content/sources/pass2/ie-tallaght-evidence.json`, 22 December 2026. A practice route, not a confirmed test route.
Marked by the RSA scheme (`src/decision/marking.ts`): Grade 1, 2 and 3, the RSA's headings, its pass rule. How it was
chosen and built: `HOW_WE_BUILT_IT.md`.

**Start and finish.** The drive starts on Broomhill Road at the kerb by the centre, facing west, and ends on Broomhill
Road about 65 m in from Airton Road, on the way back to the centre: the planner ends a route within 80 m of its last
junction, and the centre is 350 m up the road with no junction between. *To confirm: where candidates pull out from
(the business park's own way out is a private road, not in the scene).*

## Route 1: Belgard Road and Cookstown Road (scene `ie-tallaght-route-1`, 2.7 km)

Broomhill Road, right on to Airton Road, left at the Belgard Road lights, Belgard Road south, right at the roundabout
(second exit) into Belgard Square North, ahead at the next roundabout, right at the lights into Cookstown Road, right
at the Fourth Avenue lights into Monarch Avenue, ahead over Belgard Road into Airton Road, left into Broomhill Road.

| # | Challenge | What the tester says | Road users | Right answer |
|---|---|---|---|---|
| 1 | Emerging right at the yield line: Broomhill Road on to Airton Road | "At the end of the road, turn right, please." | A blue car coming along Airton Road from the right | Mirrors, signal right; look right, yield; look right, left and right, go |
| 2 | Pull up on Airton Road, past Airton Close | "Pull in and stop on the left where it is safe, please." | A grey car behind | Mirrors, signal left; select Park, cancel the signal |
| 3 | Move off | "Move off when you're ready, please." | The grey car coming past | Drive, all-round checks, signal, wait; checks again, go |
| 4 | Belgard Road roundabout, two lanes in, second exit (right, 3 o'clock) into Belgard Square North | "At the roundabout, take the second exit, please." | A white car coming round from Belgard Square North, from the right | Right lane and a right signal (lane and signal question); mirrors, signal right; look right, yield; look right again, go |
| 5 | Belgard Square North at the Cookstown Road lights, right turn on green | "Turn right at the traffic lights, please." | A red car coming the other way, going straight ahead | Mirrors, signal right; wait in the junction; look into Cookstown Road, go (waiting on is a Grade 2 Progress fault) |
| 6 | Cookstown Road at the Fourth Avenue and Monarch Avenue lights, right turn from red | "Turn right at the traffic lights, please." | Red light; then green, the junction clear | Mirrors, signal right, slow down, stop; on green look both ways and go |
| 7 | Monarch Avenue, the signal crossing before Belgard Road | "Follow the road ahead, please." | Red light; a pedestrian stepping on from the left | Interior mirror, stop; on green, interior mirror, go |
| 8 | Airton Road, left into Broomhill Road | "Take the next road on the left, please." | A pedestrian crossing the end of Broomhill Road | Mirrors, signal left, wait for them; look in, left mirror, go |

**What it shows of Ireland.**

- *Yield.* The learner's words are "yield" and "yield line" throughout. The roundabout's way in has the map's YIELD
  signs (drawn in the scene). **The end of Broomhill Road has no sign on the map**, so the scene draws a yield line
  with no sign there. *To confirm on the ground: a YIELD or a STOP sign; a STOP sign would change challenge 1's answer
  (a full stop, whatever is coming).*
- *The roundabout by the clock.* Coming down Belgard Road the exits are Belgard Road (ahead, 12 o'clock) and Belgard
  Square North (to the right, 3 o'clock). The second exit is past 12, so: the right lane, a right signal on the way in,
  a left signal past the first exit. The checker measures it by the car's line (about 4 o'clock: the way in bends) and
  agrees on the lane.
- *Traffic lights.* Green follows red directly (no red and amber together): challenge 6 says so, and the scene's lights
  run that way. Nothing on the route mentions amber.
- *Turning right at lights.* Challenge 5 is the RSA's Progress rule: each safe gap not taken turning right at lights is
  a Grade 2.
- *Units and names.* No speed is stated in any text (the scene's signs and dial are km/h). "RSA", "tester", never
  "DVSA" or "examiner".

**The mix** (ROUTE_TEMPLATE_RULES section 4): emerging right, the pull-up and move-off pair, a large roundabout, two
sets of lights (a right turn across oncoming traffic, and a right turn from red), a signal pedestrian crossing, and a
left turn into a side road with someone crossing. **Not on this route: a mini-roundabout** (the three on the map here
are on car park roads) **and emerging left** (the loop leaves and returns by the same junction, and comes back into
Broomhill Road, not out of it). The lights at Airton Road and Belgard Road, turned left at on the way out, are driven
through with no decision: a challenge there would be under 300 m from the move-off.

**Overlap** (rule 3, from `node tools/centres/check_route.mjs ie-tallaght-1`): 2.7 km; **86% on likely roads**
(Airton Road 916 m, Broomhill Road 452 m, Belgard Square North 327 m, Belgard Road 326 m, Cookstown Road 314 m; not
named by the source: Monarch Avenue 340 m, opened in October 2025). **3 of 8 at known junctions** by the checker's
60 m rule: 1 and 8 at the Broomhill Road and Airton Road junction, 7 near the Airton Road and Belgard Road lights.
Read strictly it is 2 of 8: challenge 7's crossing is on Monarch Avenue, 50 m short of those lights, and the source
does not name Monarch Avenue. The roundabout where Belgard Road meets Belgard Square North (4) is named by no source
we count.

**Cookstown Road is our name for it.** The map leaves the road from Belgard Square North to the Fourth Avenue lights
unnamed. South Dublin County Council's scheme for it (Belgard North Link Road) describes it as Cookstown Road extended
to Belgard Square North, and the source lists Cookstown Road beside Belgard Square North; `osm-patches.json` names it
on our copy (the planner will not route through its two short unnamed pieces). Its street plates in the scene read
Cookstown Road. *To confirm: the name on the ground.*

## Map fixes (`osm-patches.json`)

| Fix | Why |
|---|---|
| Ways 840923808, 28531961 and 1442810210 named Cookstown Road | Unnamed on the map; two are under 40 m, which the planner will not route through |
| The signal at node 755778132 (a service road's mouth on Monarch Avenue) dropped | Read as a stop line both ways 8 m east of the signal crossing, so eastbound traffic stopped past the crossing; without it the crossing has its own stop line each side |

## Checks (22 December 2026)

- `node tools/centres/check_route.mjs ie-tallaght-1`: every rule met (exit 0); the mix as above.
- `ROUTES=ie-tallaght-1 npx vitest run tests/unit/decisionDrive.centre.test.ts`: the six checks pass (the authoring
  rules, the planned way, and the drive with the right answers: no traffic, patterns 4 and 14, and Skip ahead).
- `npx vitest run tests/unit/decision.test.ts tests/unit/irelandRoute.test.ts`: pass.

## Known limits, for the owner

- **Lane for a second exit straight ahead.** The engine's line into a two-lane roundabout takes the right lane for a
  second exit straight on (`src/world/roundaboutLanes.ts`, the GB rule the owner set). By the clock in Ireland an exit
  at 12 o'clock is taken from the left lane. This route avoids the case (its roundabout is entered from the north,
  where straight on is the first exit); a route that comes up Belgard Road from the south and goes ahead would show
  the car in the wrong lane until the engine's rule reads the country.
- **Voice.** Two directions are new sentences ("Pull in and stop on the left where it is safe, please.", "Turn right
  at the traffic lights, please."): no clip is recorded, so the device's voice says them. Nothing was recorded.
- **Pictures.** Camera angles are first choices, copied from like challenges: every paused picture is still to be
  looked at in the app.
- **The centre's own way out** (Premier Business Park) is not in the scene: the drive starts on Broomhill Road.
