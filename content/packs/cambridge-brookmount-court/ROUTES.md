# Cambridge (Brookmount Court) decision route

One "Decisions only" practice route (the build-all order, 21 December 2026, row 16) from the test centre at Units A and
B Brookmount Court, Kirkwood Road, Cambridge CB4 2QH (gov.uk's centre finder could not be opened from this machine:
*to recheck there*). Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/cambridge-brookmount-court-evidence.json`, December 2026. A practice route, not a confirmed test
route. How it was chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: routepov.com's 15 recorded traces, all starting on Kirkwood Road (Kings Hedges
Road, Kirkwood Road and Milton Road 15, Cambridge Road 12, Histon Road, Lovell Road and Milton Interchange 9, Chesterton
Road 8). So every road is *likely*, none *confirmed*.

## Kings Hedges Road and Milton Road (scene `cambridge-brookmount-court-route-1`, 3.1 km)

Right out of Kirkwood Road on to Kings Hedges Road, south-east to Milton Road, left and north up Milton Road, left at
the lights into Cambridge Science Park, west through the Science Park, out by Kings Hedges Drive, left at the lights on
to Kings Hedges Road and back into Kirkwood Road.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Leaving the test centre: emerging right, Kirkwood Road on to Kings Hedges Road | A white car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 2 | Signal crossing: Kings Hedges Road | A pedestrian crossing | Slow, stop at the line; go once clear and green |
| 3 | Pull up on Kings Hedges Road | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 4 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 5 | Traffic lights, left turn: Milton Road into Cambridge Science Park | (lights red) | Mirrors, signal left; wait at the line; look, go on green |
| 6 | Pedestrian stepping out: the Science Park road | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 7 | Left turn, someone crossing the side road: the Science Park road to the west | A pedestrian crossing its mouth | Mirrors, signal left; wait; look in, go |
| 8 | Traffic lights, left turn: Kings Hedges Drive on to Kings Hedges Road | (lights red) | Mirrors, signal left; wait at the line; look, go on green |

**The mix**: emerging right (1), a signal crossing (2), the pull-up and move-off pair (3, 4), lights (5, 8), a
pedestrian stepping out (6), a turn with someone crossing (7). **Not here: roundabouts, mini-roundabouts, emerging left
and a right turn.**

### Checker

`node tools/centres/check_route.mjs cambridge-brookmount-court-1`: 3.1 km; **61%** on likely roads (Kings Hedges Road
1014 m, Milton Road 516 m, Kirkwood Road 163 m); spacing met. **Not met: 1 of 8 at known junctions** (Kirkwood Road at
Kings Hedges Road). The Kings Hedges Road and Milton Road crossroads, where two traced roads meet, is passed without a
challenge: it is 230 m after the move-off, and OpenStreetMap's lights there are on its crossings only, so the scene has
no lights for the turn.

### Drive

After the roundabout lane layout fix (22 December 2026), `ROUTES=cambridge-brookmount-court-1 npx vitest run tests/unit/decisionDrive.centre.test.ts`: **2 of 6**. The Science Park roundabout's bollard is no longer hit. Every drive fails on the left turn from Kings Hedges Road on to Milton Road (pavement at 136.6, 545.2), as recorded below; one traffic run also puts the car's middle on the kerb leaving the Science Park roundabout (355.4, 59.0). Still unlisted (not in `src/decision/routes/index.ts`).

Before it:

The right-answers drive reaches every pause as depicted and passes, but hits a fixed object, so the traffic and Skip
ahead runs were not taken further. **Unlisted** (not in `src/decision/routes/index.ts`, no button) until these are fixed:

- **Roundabout lane path.** At the small roundabout just inside the Science Park, the planned lane runs outside the
  ring and the car hits the splitter bollard on the entry arm at scene (374.5, 57.3).
- The left turn from Kings Hedges Road on to Milton Road puts a wheel on the pavement at (136.6, 545.2).
- The known-junction bar above.
