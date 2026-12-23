# Oxford (Cowley) decision route

**Evidence weak**: 54% of the length is on traced roads (under 60%), from one source of 8 traces. **Not listed**: the drive checks are 5 of 6 (below).

One "Decisions only" practice route (the build-all order, 22 December 2026, row 95) from the Oxford (Cowley) test
centre, James Wolfe Road, Cowley, Oxford OX4 2PY (checked on gov.uk's Find a driving test centre, 22 December 2026).
Built from OpenStreetMap data and the published evidence in `content/sources/pass2/oxford-cowley-evidence.json`,
December 2026. A practice route, not a confirmed test route. How it was chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: routepov.com's 8 recorded traces from James Wolfe Road (James Wolfe Road and
Oxford Road 8, Hollow Way 7, Eastern By-pass Road, London Road, The Slade and Windmill Road 5, Horspath Driftway 4).
So every road is *likely*, none *confirmed*, and 8 traces is a thin sample. fskdriving.co.uk and YouTube were not read
in this pass.

## Hollow Way, The Slade and Dene Road (scene `oxford-cowley-route-1`, 2.3 km)

Out of James Wolfe Road, right on to Hollow Way, left at the mini-roundabout on to The Slade, north along it, left
into Peat Moors, by Bulan Road on to Dene Road, south-east down Dene Road and right on to Hollow Way, ending at the
James Wolfe Road junction.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Emerging right: James Wolfe Road on to Hollow Way | A white car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 2 | Mini-roundabout, turn left: Hollow Way to The Slade | A blue car coming round from the right | Mirrors, signal left; look right, give way; look right, go |
| 3 | Signal crossing: The Slade | A pedestrian crossing | Slow, stop at the line; go once clear and green |
| 4 | Pull up on The Slade | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 5 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 6 | Pedestrian stepping out: Dene Road | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 7 | Pedestrian stepping out: Dene Road | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 8 | Emerging right: Dene Road on to Hollow Way | A black car from the right | Mirrors, signal right; look right, give way; look right and left, go |

**The mix**: emerging right (1, 8), a mini-roundabout (2), a signal crossing with its lights (3), the pull-up and
move-off pair (4, 5) and pedestrians stepping out (6, 7). **Not here: a roundabout, emerging left and a right turn
across traffic**: the loop has no roundabout bigger than the mini, and both give ways are right turns.

**Known junctions** (2 of 8): James Wolfe Road's end on Hollow Way (1) and the Hollow Way, The Slade and Horspath
Driftway mini-roundabout (2), each where traced roads meet (*our reading*).

**Start and finish.** Leaves from James Wolfe Road by the centre (78, 429 in the scene) heading north-west. **Ends
short**: on Hollow Way at the James Wolfe Road junction, about 230 m from the centre: the planner cannot turn into
James Wolfe Road from Hollow Way in either direction (its junction is 7 m from where the map splits Hollow Way into
two ways).

### Checker

`node tools/centres/check_route.mjs oxford-cowley-1`: 2.3 km; **54%** on likely roads (The Slade 669 m, Hollow Way 425
m, James Wolfe Road 157 m; Dene Road, 737 m, is not traced); 2 of 8 at known junctions; spacing met (closest 302 m,
the pull-up and move-off pair aside); the review checks pass. All rules met.

### Drive

`ROUTES=oxford-cowley-1 npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=2400000`: **5 of 6**: the
rules, the planned way, the right answers and both traffic patterns pass (pattern 14 since the blue car goes on round
the mini-roundabout past the learner). The Skip ahead run fails: with Peat Moors kept quiet until the car is through (a narrow street where pattern 14 had the car and an
oncoming car stand face to face for 68 s), no stretch between challenges is long enough for Skip ahead to be offered,
and the test expects one. **Not listed.**

Fixed on the way (in the route): the route first came back by Bulan Road (61% on traced roads), which has room for
only seven challenges 300 m apart; the pull-up moved from Dene Road (cars parked on the far kerb) to The Slade.

Not fixed (engine limits, recorded): the planner cannot reach the Eastern By-pass Road from Horspath Driftway, nor
Horspath Road from it, so the loop by Horspath Driftway, the by-pass and Horspath Road (77% on traced roads) could not
be built; and it cannot turn into James Wolfe Road (above).

## 23 December 2026: listed

Changed: The Slade mini-roundabout kept clear earlier; no stretch is long enough for Skip ahead. All six checks pass on the app's own parked cars (`claude/new-centres-2`). This replaces every "unlisted" above.
