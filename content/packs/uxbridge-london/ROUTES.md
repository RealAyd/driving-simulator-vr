# Uxbridge (London) decision routes

Two "Decisions only" practice routes (a Premium request, 19 December 2026; two routes per centre, the owner's rule)
from the Uxbridge (London) test centre at Unit 7, Trade City Business Park, off Cowley Mill Road, Uxbridge UB8 2DB
(DVSA's postcode; gov.uk's centre finder could not be opened from this machine: *to recheck there*). Built from
OpenStreetMap data and the published evidence in `content/sources/pass2/uxbridge-london-evidence.json`, December 2026.
Practice routes, not confirmed test routes. How they were chosen and built: `HOW_WE_BUILT_IT.md`.

**The site.** Every current listing read gives Unit 7, Trade City, off Cowley Mill Road, UB8 2DB (one gives the
estate's street address, 21 Cowley Mill Road); none gives an older address. The position we were given is inside the
Trade City estate. Its road has no name on the map and leaves by the signalled crossroads with Cowley Mill Road,
opposite Waterloo Road; both routes start and finish on it, by the units. *To confirm: where in the estate tests start
and finish.*

**Evidence.** Three usable sources, none first-hand: a one-route list (intensivelessons.co.uk) whose first steps fit
the current centre (right out on to Cowley Mill Road, right on to Cowley Road) and whose rest is a mix-up with roads
round Hendon, 20 km away (not used); a centre page naming the A4007 (drivingtesttips.biz); and a driving school's page
on the test area naming Cowley Mill Road, Cowley Road, the A4020, Oxford Road and Hillingdon Road. Confirmed: Cowley
Mill Road and Cowley Road. Likely: Hillingdon Road, Oxford Road, High Road and the A4007 (Slough Road, Saint John's
Road, Rockingham Road), the test centre's exit at the Cowley Mill Road lights and the Cowley Mill Road / Cowley Road
lights. Route sellers and generated pages were not used.

## Cowley Mill Road and Hillingdon Road (scene `uxbridge-london-route-1`, 3.9 km)

Right out of the test centre at the Cowley Mill Road lights, Cowley Mill Road east (pulling up and moving off), right on
to Cowley Road, left into The Greenway, the zebra crossing by Whitehall Road, left at the Hillingdon Road lights over
the pedestrian crossing, Hillingdon Road north, first exit at the Hillingdon Road roundabout (High Street, Park Road),
Hillingdon Road west and the town-centre one-way system on to Cowley Road, right at the Cowley Mill Road lights, and
left back into the test centre at its lights.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Traffic lights, emerging right: the test centre's road on to Cowley Mill Road | Red | Mirrors, signal right, wait at the line; look both ways, go on green |
| 2 | Pull up on Cowley Mill Road, between Mill Avenue and Bridge Road | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 3 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 4 | Zebra crossing: The Greenway by Whitehall Road | A pedestrian stepping on from the left | Interior mirror, slow down, wait; look both ways, go |
| 5 | Traffic lights and pedestrian crossing, emerging left: The Greenway on to Hillingdon Road | Red; a pedestrian on the crossing at the stop line | Mirrors, signal left, slow down, wait; check, go on green |
| 6 | Roundabout, first exit: Hillingdon Road at High Street and Park Road | A blue car coming round from Park Road, on the right | Mirrors, signal left; look right, give way; look right again, go |
| 7 | Traffic lights, right turn: Cowley Road into Cowley Mill Road | Red | Mirrors, signal right, wait at the line; look, go on green |
| 8 | Traffic lights, left turn: Cowley Mill Road back into the test centre | Red, Waterloo Road traffic crossing | Mirrors, signal left, wait at the line; check, go on green |

**The mix** (rule 4): traffic lights (1, 5, 7, 8: the area is signal-controlled at every junction the evidence
names), a large roundabout (6), pedestrian crossings (4, 5), emerging right (1) and left (5), a right turn (7) and the
pull-up and move-off pair (2, 3). **No mini-roundabout**: the nearest on these roads is the Cowley Business Park one,
1 km south on Cowley Road, past the loop; route 2 has the Slough Road mini-roundabout.

**Known junctions** (3 of 8): the test centre's exit at the Cowley Mill Road lights (1, 8) and the Cowley Mill Road /
Cowley Road lights (7).

### Checker

`node tools/centres/check_route.mjs uxbridge-london-1`: 3.9 km; **68%** on confirmed or likely roads (Hillingdon Road
1261 m, Cowley Road 855 m, Cowley Mill Road 615 m; The Greenway 752 m and the test centre's road 461 m are named by no
source); **3 of 8 at known junctions**; spacing met (closest 305 m, the pull-up and move-off pair aside); the mix lacks
only a mini-roundabout (above). All rules met.

## Saint John's Road and Rockingham Road (scene `uxbridge-london-route-2`, 2.9 km)

Left out of the test centre at the Cowley Mill Road lights, Cowley Mill Road west (pulling up and moving off), right at
the Slough Road mini-roundabout on to Saint John's Road, Rockingham Road and its zebra crossing by Waterloo Road,
Rockingham Bridge, New Windsor Street, How's Road and Wellington Road, right out on to Cowley Road, right at the Cowley
Mill Road lights across oncoming traffic, and left back into the test centre at its lights over its crossing.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Traffic lights, emerging left: the test centre's road on to Cowley Mill Road | Red | Mirrors, signal left, wait at the line; look both ways, go on green |
| 2 | Pull up on Cowley Mill Road, between Wallingford Road and Ashley Road | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 3 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 4 | Mini-roundabout, right turn: Cowley Mill Road on to Saint John's Road (A4007) | A red car coming round from Saint John's Road, on the right | Mirrors, signal right; look right, give way; look right again, go |
| 5 | Zebra crossing: Rockingham Road (A4007) by Waterloo Road | A pedestrian stepping on from the left | Interior mirror, slow down, wait; look both ways, go |
| 6 | Emerging, turn right: Wellington Road on to Cowley Road | A grey car coming up Cowley Road from the right | Look right, signal right, give way; look right and left, go |
| 7 | Traffic lights, right turn: Cowley Road into Cowley Mill Road, on green | A white car coming the other way, going straight over | Mirrors, signal right; wait in the junction; look into Cowley Mill Road, go |
| 8 | Traffic lights, left turn, someone crossing: Cowley Mill Road back into the test centre | Red; a pedestrian on the test centre's crossing | Mirrors, signal left, slow down, wait; check, go on green |

**The mix**: traffic lights (1, 7, 8), a mini-roundabout (4), pedestrian crossings (5, 8), emerging left (1) and right
(6), a right turn across oncoming traffic (7) and the pull-up and move-off pair (2, 3). **No large roundabout**: the
town-centre one-way system is a signal-controlled gyratory, not a give-way roundabout; route 1 has the Hillingdon Road
roundabout.

**Shared with route 1, testing something new.** Both routes leave by the test centre's lights (route 1 right, route 2
left) and come back in by them from Cowley Mill Road (route 1 on red with traffic crossing; route 2 with a pedestrian on
the test centre's own crossing). Both turn right at the Cowley Mill Road / Cowley Road lights from Cowley Road: route 1
stops at the red, route 2 waits in the junction on green for an oncoming car. The pull-ups are on different stretches
of Cowley Mill Road (east and west of the test centre).

**Known junctions** (3 of 8): the test centre's exit at the Cowley Mill Road lights (1, 8) and the Cowley Mill Road /
Cowley Road lights (7).

### Checker

`node tools/centres/check_route.mjs uxbridge-london-2`: 2.9 km; **73%** on confirmed or likely roads (Cowley Mill Road
822 m, Cowley Road 615 m, Saint John's Road 437 m, Rockingham Road 315 m; the test centre's road 458 m, How's Road,
Wellington Road and New Windsor Street are named by no source); **3 of 8 at known junctions**; spacing met (closest
302 m, the pull-up and move-off pair aside); the mix lacks only a large roundabout (above). All rules met.
