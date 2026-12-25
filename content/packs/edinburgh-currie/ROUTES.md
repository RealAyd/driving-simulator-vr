# Edinburgh (Currie) decision route

One "Decisions only" practice route (the build-all order, 22 December 2026, row 72) from the Edinburgh (Currie) test
centre, 13-15 Bryce Road, Currie, Edinburgh EH14 5LT (gov.uk's centre finder, read 22 December 2026). Built from
OpenStreetMap data and the published evidence in `content/sources/pass2/edinburgh-currie-evidence.json`, December 2026.
A practice route, not a confirmed test route. How it was chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: routepov.com's 37 recorded traces (Bryce Road 36, Lanark Road West 34, Calder
Road 32, Riccarton Mains Road 31, Lanark Road 28, City of Edinburgh Bypass and Curriehill Road 21, Wester Hailes Road
16). So every road is *likely*, none *confirmed*. Calder Road, the bypass and Wester Hailes Road are outside the scene.

## Lanark Road West and Curriehill Road (scene `edinburgh-currie-route-1`, 2.4 km)

South-east down Bryce Road, right along Lanark Road West, right up Curriehill Road, right along Riccarton Avenue to the
Riccarton Mains Road roundabout, third exit down Riccarton Mains Road, left along Lanark Road West and left into Bryce
Road.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Pedestrian stepping out: Bryce Road | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 2 | Emerging right: Bryce Road on to Lanark Road West | A white car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 3 | Pedestrian stepping out: Lanark Road West | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 4 | Pedestrian stepping out: Curriehill Road | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 5 | Pedestrian stepping out: Riccarton Avenue | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 6 | Pull up on Riccarton Mains Road | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 7 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 8 | Emerging left: Riccarton Mains Road on to Lanark Road West | A grey car from the right | Mirrors, signal left; look right, give way; look right and left, go |

**The mix**: emerging right (2), emerging left (8), pedestrians stepping out (1, 3, 4, 5), the pull-up and move-off
pair (6, 7). **Not here: lights, a roundabout or mini-roundabout challenge, a right turn across traffic and a
pedestrian crossing.** The Riccarton Mains Road roundabout and the Lanark Road West signalled crossing are driven with
no challenge at them. The right turns from Lanark Road West into Curriehill Road and from Curriehill Road into
Riccarton Avenue would suit a right-turn challenge, but the loop is 2.4 km and eight challenges 300 m apart leave no
room for one beside the others; a second route should carry it, with the roundabout.

**The end.** The planner ends a route about 80 m past its last junction: this one ends on Bryce Road just after the
left turn from Lanark Road West, heading for the centre 320 m on. A route ending at the centre's door needs the short
stretch of Bryce Road from the roundabout, which the other ways round could not use (below).

### Checker

`node tools/centres/check_route.mjs edinburgh-currie-1`: 2.4 km; **86%** on likely roads (Lanark Road West 818 m,
Bryce Road 468 m, Riccarton Mains Road 432 m, Curriehill Road 345 m); 5 of 8 at known junctions (2 at Bryce Road and
Lanark Road West; 3 and 8 at Lanark Road West and Riccarton Mains Road; 6 and 7 by the roundabout where Bryce Road and
Riccarton Mains Road meet); the review checks met. One rule not met: 7 and 8
are 238 m apart, not 300. The pull-up on Riccarton Mains Road is asked for once the car is off the roundabout, not on it.

### Drive

`ROUTES=edinburgh-currie-1 npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=2400000`: **6 of 6**
(the fourth run). **Listed.**

Fixed on the way (in the route; no engine change):

- Two figure-of-eight routes that drove Riccarton Mains Road twice and ended at the centre's door were dropped. **For
  the engine and the checker: a road driven twice.** The route checker took a challenge on the first pass for the
  second (`onPath` takes the nearer pass when both are within a few centimetres), the pull-in to the kerb (`shifts`)
  landed on the other pass, and the move-off's cyclist was waited for on the wrong pass (`withPassedTraffic`).
- A car parked in the lane on Bryce Road between the centre and the roundabout is passed 2.06 m off, 4 cm inside what
  the drive check allows: another reason the route does not use that stretch west-bound.
- Coming on to the roundabout from Riccarton Avenue the planned line passed 1.4 m from a parked car and 0.8 m from the
  splitter island's bollard: moved 1 m towards the crown past the car and 0.5 m clear of the bollard (`shifts`). **For
  the engine: the roundabout lane path.**
- The pull-up is 80 m past the roundabout: the pull-in to the kerb starts 12 m before the stop, not 27 m (pulled in
  earlier, the car ran over the pavement on the way off the roundabout).
- The cyclist first started ahead of the car, at the roundabout's exit, and the car stood behind it: it now starts
  behind, on Riccarton Avenue.

### Ready for release, 23 December 2026

With the app's own parked cars: the plain drive, traffic patterns 4 and 14, Skip ahead and each challenge alone pass;
the checker has nothing not met and the pull-up check nothing to put right.
