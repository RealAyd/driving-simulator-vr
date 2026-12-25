# Leicester (Cannock Street) decision route

One "Decisions only" practice route (the build-all order, 21 December 2026, row 21) from the Leicester (Cannock Street)
test centre, 40 Cannock Street, Troon Industrial Estate, Leicester LE4 9HT (gov.uk's centre finder could not be opened
from this machine: *to recheck there*). Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/leicester-cannock-street-evidence.json`, December 2026. A practice route, not a confirmed test
route. How it was chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: routepov.com's 33 recorded traces, all starting on Cannock Street (Cannock Street
33, Barkbythorpe Road and Humberstone Lane 28, Gipsy Lane and Victoria Road East 23, Melton Road and Thurmaston Lane 22,
Barkby Road 19). So every road is *likely*, none *confirmed*.

## Barkbythorpe Road and Thurmaston Lane (scene `leicester-cannock-street-route-1`, 2.7 km)

North-west up Cannock Street, left on to Barkbythorpe Road, left on to Humberstone Lane, past the Troon Way roundabout
on to Thurmaston Lane, the lights at the Victoria Road East roundabout and its first exit on to Waterside Road, left
into Tuxford Road, left on to Cannock Street round its southern loop, right on to Wenlock Way and right back on to
Cannock Street.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Emerging left: Cannock Street on to Barkbythorpe Road | A white car from the right | Mirrors, signal left; look right, give way; look right and left, go |
| 2 | Emerging left: Barkbythorpe Road on to Humberstone Lane | A blue car from the right | Mirrors, signal left; look right, give way; look right and left, go |
| 3 | Pull up on Thurmaston Lane | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 4 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 5 | Traffic lights, left: Thurmaston Lane at the Victoria Road East roundabout | (lights red) | Mirrors, signal left; wait at the line; look, go on green |
| 6 | Pedestrian stepping out: Waterside Road | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 7 | Emerging right: Cannock Street on to Wenlock Way | A red car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 8 | Emerging right: Wenlock Way on to Cannock Street | A grey car from the right | Mirrors, signal right; look right, give way; look right and left, go |

**The pull-up** (3, 4). Further along Thurmaston Lane a car at the kerb leaves others 1.4 m, too little to pass, so it is on the two-lane part just past the roundabout. It is given 188 m after the left turn on to Humberstone Lane (2): under the usual 300 m, as past there it has lanes for the next junction, then is one lane wide.

**The mix**: emerging left (1, 2) and right (7, 8), the pull-up and move-off pair (3, 4), lights (5), a pedestrian
stepping out (6). **Not here: a roundabout or mini-roundabout challenge, a right turn across traffic and a pedestrian
crossing** (the Troon Way and Victoria Road East roundabouts are driven but carry no challenge; no mini-roundabout in
the area).

### Checker

`node tools/centres/check_route.mjs leicester-cannock-street-1`: 2.7 km; **67%** on likely roads (Thurmaston Lane 740 m,
Cannock Street 639 m, Barkbythorpe Road 354 m, Humberstone Lane 85 m); 4 of 8 at known junctions; the spacing as above. All
rules met.

### Drive

`ROUTES=leicester-cannock-street-1 npx vitest run tests/unit/decisionDrive.centre.test.ts`: **6 of 6**. **Listed.**

Fixed on the way (in the route): the start moved on to the north-west-bound lane (the car did not move off); the red
car's path down Wenlock Way planned straight on past Cannock Street (it had turned into the car's way); the cyclist set
going about 150 m behind the pull-up; the car's way eased 0.8 m right through the left turn into Tuxford Road (a wheel
touched the kerb).
