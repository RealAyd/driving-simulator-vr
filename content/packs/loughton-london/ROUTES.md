# Loughton (London) decision route

One "Decisions only" practice route (the build-all order, 22 December 2026, row 104) from the Loughton (London) test
centre, Crown Buildings, 284 High Road, Loughton IG10 1RB (checked on gov.uk's centre finder, 22 December 2026). Built
from OpenStreetMap data and the published evidence in `content/sources/pass2/loughton-london-evidence.json`, December
2026. A practice route, not a confirmed test route. How it was chosen and built: `HOW_WE_BUILT_IT.md`.

**Unlisted**: the drive check passes 5 of 6 (traffic pattern 4 fails at the Chigwell Lane lights; see Drive). The route
files and this pack are kept; the route is not in `src/decision/routes/index.ts`, `sim/index.html`,
`src/decision/routeCentres.ts` or `tests/unit/decision.test.ts`.

**Evidence.** One source names roads: routepov.com's 30 recorded traces (High Road 27, Church Hill 19, Rectory Lane 17,
Golding's Hill 16, Chigwell Lane and King's Green 15, Alderton Hill and Border's Lane 13). So every road is *likely*,
none *confirmed*.

## Church Hill and Border's Lane (scene `loughton-london-route-1`, 4.1 km)

North-east up Church Hill, right at the mini-roundabout into Rectory Lane, down Rectory Lane to the Chigwell Lane
lights, right into Border's Lane, west along Border's Lane, right at the mini-roundabout (the second exit) on to Traps Hill, and right
out of Traps Hill on to High Road.

**Starts and ends short of the centre's way in.** The drive starts on Church Hill, 110 m north-east of the centre's
way in (just past King's Green), and ends on High Road by the zebra crossing, 60 m past the way in on the other side of
the road. The way back comes out of Traps Hill 20 m south of the way in, so a start outside the centre would have the
car drive the same stretch of High Road twice, and the planner runs the way on past the last turn in line with that
start: begun there, the car took itself to be at the end of the route and never moved (drive run 1). The zebra crossing
on that stretch is therefore not a challenge.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Pedestrian stepping out: Church Hill | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 2 | Mini-roundabout, right turn: Church Hill into Rectory Lane | A green car from Rectory Lane, on the right, going over to Golding's Hill | Mirrors, signal right; look right, give way; look right again, go |
| 3 | Pull up on Rectory Lane | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 4 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 5 | Traffic lights, right turn: Rectory Lane into Border's Lane | A grey car coming up Chigwell Lane on its green | Mirrors, signal right, position; wait; check in, go |
| 6 | Pedestrian crossing at the traffic lights: Border's Lane | A pedestrian on the crossing, lights at red | Interior mirror, slow; wait; check both ways, go on green |
| 7 | Mini-roundabout, right (second exit): Border's Lane on to Traps Hill | A red car coming down Traps Hill, turning right into Alderton Hill | Mirrors, signal right; look right, give way; look right again, go |
| 8 | Emerging right: Traps Hill on to High Road | A blue car coming down High Road from the right | Mirrors, signal right; look right, give way; look right and left, go |

**The mix**: a pedestrian stepping out (1), mini-roundabouts (2, 7), the pull-up and move-off pair (3, 4), lights with a
right turn across oncoming traffic (5), a signal crossing (6) and emerging right (8). **Not here: a large roundabout
and emerging left**: the loop has no roundabout bigger than a mini (the nearest is by Loughton station, on the Alderton
Hill loop), and both of its turns out of a side road's end are right turns.

**Known junctions** (4 of 8, all *our reading*: places where traced roads meet): the Church Hill, Rectory Lane and
Golding's Hill mini-roundabout (2), the Rectory Lane, Chigwell Lane and Border's Lane lights (5), the Border's Lane,
Alderton Hill and Traps Hill mini-roundabout (7), and Traps Hill's end on High Road (8).

### Checker

`node tools/centres/check_route.mjs loughton-london-1`: 4.1 km; **81%** on likely roads (Rectory Lane 1,399 m, Border's
Lane 989 m, Church Hill 849 m, High Road 81 m; Traps Hill, 704 m, is not among the roads named); 4 of 8 at known
junctions; spacing met (closest 430 m, the pull-up and move-off pair aside). All rules met.

### Drive

`ROUTES=loughton-london-1 npx vitest run tests/unit/decisionDrive.centre.test.ts` (run 4, after the last change):
**5 of 6. Unlisted.** The authoring rules, the planned way, the drive with the right answers, traffic pattern 14 and
Skip ahead pass. **Traffic pattern 4 fails**: at the pause of challenge 5 (waiting at the Chigwell Lane lights to turn
right) a background car, `traffic-13`, stands at (837, 498) on Chigwell Lane, 20 m beyond the junction and facing the
car, inside the challenge's quiet circle there (`expected ['traffic-13 (837, 498)'] to deeply equal []`). It comes off
Barrington Green, the road beside Rectory Lane to the east, whose one-way end joins Chigwell Lane 25 m south of the
junction, inside the stretch the grey car comes along. In run 3, with one wider circle on the junction, the same car
stood at Barrington Green's end (840, 474), inside that circle.

To try next (not tried: the four drive runs were used): no quiet circle on Chigwell Lane between the junction and
Barrington Green's end, with the grey car set going from north of that end; or the right turn taken out of challenge 5
(the lights driven on green, and another challenge on Rectory Lane); or a map fix closing Barrington Green's one-way end
to the scene's traffic, if the owner agrees that is a fair reading of the map.

Fixed on the way (in the route): the start moved from High Road by King's Green to Church Hill (run 1: the car, in line
with the run-on of the route's end, never moved); the car waits 0.8 m to the left to turn right at the lights (run 2:
the grey car passed 2.0 m from its middle; 2.2 m is the least allowed); a quiet circle on the kink in Border's Lane at
The Campus, with challenge 6's instruction given before it (run 3, pattern 4: a bus met the car there and both stood
35 seconds); and the lights' quiet circles kept off Barrington Green (run 3).

**22 December 2026, still unlisted.** The Traps Hill mini-roundabout is a right turn, the second exit, with a right signal (Alderton Hill bears 47 degrees left of the way in, Traps Hill 58 right). Driven in a scratch copy with `claude/roundabout-lane-fix` merged: **5 of 6**, pattern 4 failing as before, a background car in the quiet circle of the Chigwell Lane lights.

## Release check, route 1 (23 December 2026)

Takes the place of the results above. After the last change, with the app's own parked cars: the plain drive, traffic
patterns 4 and 14, Skip ahead and the alone check pass; the checker has no NOT MET and the pull-up needs nothing put
right. Address checked on gov.uk's Find a driving test centre the same day. **Listed.**

Traffic pattern 4, which failed at the Chigwell Lane lights with the earlier parked cars, passes.
