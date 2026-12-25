# Greenock decision route

One "Decisions only" practice route (a Premium request, 21 December 2026) from the Greenock test centre, 19A Union
Street, Greenock PA16 8DD (both centre pages read and DVSA's postcode; gov.uk's centre finder could not be opened from
this machine: *to recheck there*). Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/greenock-evidence.json`, December 2026. Practice route, not a confirmed test route. How it was
chosen and built: `HOW_WE_BUILT_IT.md`. Route 2 is not built.

**The site.** On Union Street in the West End's grid, between Campbell Street and Robertson Street; no car park on the
map. The route starts and finishes at the kerb on Union Street.

**Evidence.** Two centre pages give the address (drivingtesttips.biz, intensivelessons.co.uk); a list of five routes
from the centre (drivingtesttips.biz, so counted once with its centre page) shows most tests leaving along Union Street,
left into Patrick Street, and right at the Brougham Street lights on to Grey Place and Dalrymple Street (the A770), and
coming back by Brougham Street and Campbell Street. Confirmed: Union Street. Likely: Patrick Street, Brougham Street,
Grey Place and Dalrymple Street, Campbell Street. Route sellers were not used.

**Shortfall (the owner's rule for Premium requests: built anyway, noted here).** 37% of the route is on roads the
sources name (the bar is 50%): the grid's one-way streets (below) take the loop off the list's roads, and the list's way
back (Campbell Street on to Union Street) is not open to the route planner. 3 of 8 challenges are at known junctions.

## Union Street and Dalrymple Street (scene `greenock-route-1`, 2.3 km)

South-east along Union Street from the test centre, left into Patrick Street, left at the Brougham Street lights, left
down Robertson Street and left on to Union Street again, left into Jamaica Street, up West Blackhall Street, right on to
Dalrymple Street (pulling up and moving off), Laird Street and Argyle Street, West Stewart Street, Houston Street and
Robertson Street, and right on to Union Street back to the test centre.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Turning left into Patrick Street from Union Street | Someone walking across its mouth | Mirrors, signal left; wait; check and the left mirror, go |
| 2 | Traffic lights, left turn: Patrick Street on to Brougham Street | Red | Mirrors, signal left, wait at the line; look both ways, go on green |
| 3 | Emerging left: Robertson Street on to Union Street | An orange car from the right, in the lane the car turns into | Mirrors, signal left; look right, give way; look right, left, right, go |
| 4 | Turning left into Jamaica Street from Union Street | Someone walking across its mouth | Mirrors, signal left; wait; check and the left mirror, go |
| 5 | Emerging right: West Blackhall Street on to Dalrymple Street | A red car coming along Dalrymple Street from the right | Mirrors, signal right; look right, give way; look right, left, right, go |
| 6 | Pull up on Dalrymple Street | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 7 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 8 | Emerging right: Robertson Street on to Union Street | A grey car from the right, in the near lane | Mirrors, signal right; look right, give way; look right, left, right, go |

**The pull-up** (6, 7). On West Stewart Street a car at the kerb leaves others 1.0 m, too little to pass, so it is on Dalrymple Street. It is given 181 m after the emerging right (5): under the usual 300 m, the most room found at a safe place on this loop.

**The mix** (rule 4): traffic lights (2), emerging left (3) and right (5, 8), left turns past pedestrians (1, 4) and the
pull-up and move-off pair (6, 7). **Not here:** a roundabout, a mini-roundabout, a right turn across traffic and a
pedestrian crossing: the town centre's roundabouts and signal crossings are east and south of the grid (Dalrymple
Street, Inverkip Street), for a second route.

The corners from Jamaica Street, West Blackhall Street and Laird Street are tight: the car's way is kept wide of the
kerbs there (`shifts`).

### Checker

`node tools/centres/check_route.mjs greenock-1`: 2.3 km; **37%** on confirmed or likely roads (Union Street 297 m,
Dalrymple Street 243 m, Patrick Street 204 m and Brougham Street; NOT MET, above); **3 of 8 at known junctions** (1, 2,
5); spacing met (closest 305 m, the pull-up and move-off pair aside); the mix lacks a roundabout, a mini-roundabout, a
right turn and a crossing (above).

### Drive test

`ROUTES=greenock-1 npx vitest run tests/unit/decisionDrive.centre.test.ts`, 21 December 2026: **6 of 6** (the authoring
rules, the planned way clear of parked cars, the right answers, traffic patterns 4 and 14, and Skip ahead). Robertson
Street is narrow with cars parked along it: while challenges 2 and 8 are in hand it is kept clear of background traffic
(their quiet areas), or the car can stand behind a car coming up it for longer than the drive allows.
