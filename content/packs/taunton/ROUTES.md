# Taunton decision route

One "Decisions only" practice route (the build-all order, 22 December 2026, row 82) from the Taunton test centre,
Unit L2, Acres Hill Business Park, off Venture Way, Taunton TA2 8RX (gov.uk's centre finder, read for the postcode on
22 December 2026, gives this address). Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/taunton-evidence.json`, December 2026. A practice route, not a confirmed test route. How it
was chosen and built: `HOW_WE_BUILT_IT.md`. Route map: `content/sources/pass2/taunton/taunton-route-1.png`.

**Evidence.** One source names roads: routepov.com's 9 recorded traces (Crown Close, Priorswood Road and Venture Way
9 of 9, Western Relief Road and Yallands Hill 6, Bridgwater Road, Obridge Viaduct and St Andrew's Road 5). So every
road is *likely*, none *confirmed*. The page names roads, not which stretch of each. fskdriving.co.uk and YouTube
were not searched in this build's time (*to do for a second route*).

## Venture Way and Priorswood Road (scene `taunton-route-1`, 2.3 km)

West along Sovereign Way, right and north up Crown Close, left on to Venture Way, south-west along Venture Way to its
give way line by Merlin Industrial Park, right and north-west up Venture Way, left at its end on to Priorswood Road
(the old road), right on to the main Priorswood Road, north-east along it to the Nerrols Farm Roundabout, the fourth
exit on to Venture Way, south down Venture Way, right at the junction by the business park, left into Crown Close,
and left into Sovereign Way.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Emerging, left turn: Crown Close on to Venture Way | A white car coming along Venture Way from the right | Mirrors, signal left; look right, give way; look right and left, go |
| 2 | Emerging, right turn: Venture Way's give way line by Merlin Industrial Park | A blue car coming down Venture Way from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 3 | Left turn: the end of Venture Way into Priorswood Road (the map has the give way signs on Priorswood Road) | A pedestrian crossing Priorswood Road | Mirrors, signal left; wait; look left, left mirror, go |
| 4 | Pedestrian stepping out: Priorswood Road | Someone crossing from the left | Mirror, hold back; go once they are across |
| 5 | Roundabout, turn right (fourth exit): Priorswood Road at the Nerrols Farm Roundabout | A silver car coming round from the right | Mirrors, signal right; look right, give way; look right again, go |
| 6 | Right turn across oncoming traffic: Venture Way, towards Crown Close | A red car coming the other way | Mirrors, signal right; wait; check the side road, turn |
| 7 | Pull up on Crown Close | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 8 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |

**The mix**: emerging left (1, 3) and right (2), a roundabout (5), a right turn across oncoming traffic (6) and the
pull-up and move-off pair (7, 8); the eighth is someone stepping out (4). **Not here: lights, a mini-roundabout, a
pedestrian crossing.** The scene has no mini-roundabout and no zebra; its only lights are the signal crossings on the
roundabout's Nerrols Drive and north-east Priorswood Road arms, which this loop does not use (a second route out by
Yallands Hill would pass one). The crossing with an island on Priorswood Road by the bus stop is uncontrolled, and 40 m
from the turn on to the main road: driven, not assessed.

**Known junctions** (3 of 8, all *our reading* of the traced roads): Crown Close at Venture Way (1), Venture Way's
west end at Priorswood Road (3) and the Nerrols Farm Roundabout (5). The give way line on Venture Way (2), the right
turn by the business park (6) and the pull-up on Crown Close (7, 8) are on traced roads but not at a junction of two;
the pedestrian (4) is on Priorswood Road.

**The 50% bar, plainly.** The checker's 87% counts by road name: Venture Way 909 m, Priorswood Road 685 m and Crown
Close 430 m. All three are on every one of the 9 traces, but the page does not say which stretch. Two caveats, ours:
about 95 m of the "Priorswood Road" length is the old road between Venture Way's end and the main road (the same
name on the map, and the only way from Venture Way's west end to the main road), and Venture Way's two arms south of
the Merlin Industrial Park junction and by the business park are counted whole. Not counted: Sovereign Way 184 m (the
centre's way out, which the trace read starts and ends on) and the roundabout's carriageway 111 m.

**The start and the finish.** The drive starts on Sovereign Way beside the test centre (51.02674, -3.07971), facing
west towards Crown Close, and ends on Sovereign Way coming back from Crown Close (about 51.0267, -3.0801). The trace
read on routepov.com starts and ends at 51.02702, -3.07948 and leaves along Sovereign Way and north up Crown Close,
the only way out to Venture Way.

**Real layout.** The Nerrols Farm Roundabout has five arms: coming from the south-west on Priorswood Road they are
Nerrols Drive (first exit), Priorswood Road north-east (second), Waterleaze (third) and Venture Way (fourth), so "take
the fourth exit" is as on the road; the approach is two lanes and the car takes the right-hand one. The map gives
Venture Way three give way lines: at its west end (3), on the arm from Crown Close where it meets the arm from Merlin
Industrial Park (2), and on the arm from Crown Close where it meets the road down from the roundabout. So coming back
from the roundabout, the road ahead runs on into the business park and the way to Crown Close is a right turn (6).
Driven, not assessed (each within 300 m of an assessed one): right out of Sovereign Way, right from the old road on to
the main Priorswood Road, left into Crown Close and left into Sovereign Way.

### Checker

`node tools/centres/check_route.mjs taunton-1`: 2.3 km; **87%** on likely roads (as above); 3 of 8 at known
junctions; spacing met (closest 302 m, the pull-up and move-off pair aside); the review checks (next-road order, gaps,
road users reaching the car's way) all met. All rules met; the mix lacks lights, a mini-roundabout and a crossing.

### Drive

`ROUTES=taunton-1 npx vitest run tests/unit/decisionDrive.centre.test.ts`: **6 of 6**. **Listed.**

Fixed on the way (in the route):

- The first plan left the roundabout by Nerrols Drive and came straight back in: a point placed on the roundabout
  itself to steer the plan was within reach of Nerrols Drive's way in. The plan is now steered by points on the roads
  either side only.
- The first drive passed 5 of 6: Skip ahead was never offered, every gap between one challenge's end and the next
  direction being under 260 m. The pedestrian is now 13 m earlier and the roundabout's direction 24 m later (95 m
  before its give way line), which leaves about 280 m of open road on Priorswood Road between them.
- The pull-up stops on clear kerb on Crown Close: the move to the kerb starts 22 m past the parked car before it, and
  the stop is over 30 m short of the next.

**New examiner sentences**: none (all eight directions have clips).

**For a later route**: out by the roundabout's north-east arm (Priorswood Road, its signal crossing, Yallands Hill and
the Western Relief Road, 6 of 9 traces), or west to the Priorswood Roundabout and Obridge Viaduct (5 of 9);
St Andrew's Road and Bridgwater Road beyond. The uncontrolled island crossing on Priorswood Road, and the left turn
off the main road into the old road, are places this route does not assess.

### Ready for release, 23 December 2026

With the app's own parked cars: the plain drive, traffic patterns 4 and 14, Skip ahead and each challenge alone pass;
the checker has nothing not met and the pull-up check nothing to put right.
