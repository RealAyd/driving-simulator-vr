# Aberdeen North decision routes

One "Decisions only" practice route (a Premium request for "Aberdeen", 19 December 2026; the owner's decision: route 1
here, two routes at Aberdeen South (Cove)) from the Aberdeen North test centre on Cloverhill Road, Bridge of Don,
Aberdeen AB23 8FE. Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/aberdeen-north-evidence.json`, December 2026. A practice route, not a confirmed test route. How
it was chosen and built: `HOW_WE_BUILT_IT.md`.

**The site.** Settled on Cloverhill Road, Bridge of Don (AB23 8FE), shared with the goods vehicle testing station: the
position we were given is there and the map names the building "Aberdeen North Driving Test Centre". DVSA's postcode in
our list, AB22 8GT, is Davidson House on Balgownie Road, 1.5 km south-west: the older site, where the published route
sheets start (a 2014 gov.uk proposal moved the centre to the testing station). *To recheck on gov.uk's centre finder,
which could not be opened from this machine.* The route starts and finishes on Cloverhill Road by the centre.

**Evidence.** One route list (drivingtesttips.biz, nine routes, repeated by intensivelessons.co.uk: counted once), not
first-hand and from the older site, so its starts and finishes are not used. Its steps fit the current roads. Likely:
The Parkway, Scotstown Road, Ellon Road and North Donside Road; the Scotstown roundabout, North Donside Road / Scotstown
Road and Gordon Place / Scotstown Road.

## Ellon Road, The Parkway and Scotstown Road (scene `aberdeen-north-route-1`, 3.7 km)

Right out of Cloverhill Road on to Broadfold Road, Ellon Road north over its signal crossing, The Parkway west, first
exit at the Scotstown roundabout, Scotstown Road south (pulling up and moving off past Gordon Place) over the signal
crossing at North Donside Road, North Donside Road east, left at the Ellon Road lights, and left from Broadfold Road back
into Cloverhill Road.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Leaving the test centre, emerging right: Cloverhill Road on to Broadfold Road | A black car coming along Broadfold Road, on the right | Mirrors, signal right; look, give way; look both ways, go |
| 2 | Pedestrian crossing at the traffic lights: Ellon Road | Red; a pedestrian crossing | Interior mirror, slow down, wait; check, go on green |
| 3 | Roundabout, first exit: The Parkway at the Scotstown roundabout | A blue car coming round from The Parkway west, on the right | Mirrors, signal left; look right, give way; look right again, go |
| 4 | Pull up on Scotstown Road, past Gordon Place | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 5 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 6 | Pedestrian crossing at the traffic lights: Scotstown Road at North Donside Road | Red; a pedestrian crossing | Interior mirror, slow down, wait; check, go on green |
| 7 | Traffic lights, left turn: North Donside Road on to Ellon Road | Red | Mirrors, signal left, wait at the line; look both ways, go on green |
| 8 | Left turn into Cloverhill Road, back to the centre | A pedestrian crossing its end | Mirrors, signal left; wait; check, go |

**The mix** (rule 4): traffic lights (2, 6, 7), pedestrian crossings (2, 6), a large roundabout (3), emerging right (1)
and the pull-up and move-off pair (4, 5). **No emerging left, right turn or mini-roundabout**: Ellon Road is a dual
carriageway (left in and out of Broadfold Road) and Scotstown Road is one way south from the roundabout, so the only loop
back to the centre turns left throughout; the nearest mini-roundabout is not on it.

**Known junctions** (3 of 8): the Scotstown roundabout (3), Gordon Place / Scotstown Road (4) and North Donside Road /
Scotstown Road (6).

### Checker

`node tools/centres/check_route.mjs aberdeen-north-1`: 3.7 km; **80%** on confirmed or likely roads (The Parkway 1020 m,
Scotstown Road 890 m, Ellon Road 562 m, North Donside Road 477 m; Broadfold Road and Cloverhill Road are named by no
source); **3 of 8 at known junctions**; spacing met (closest 320 m, the pull-up and move-off pair aside); the mix lacks
emerging left, a right turn and a mini-roundabout (above). All rules met.
