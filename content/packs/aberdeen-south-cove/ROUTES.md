# Aberdeen South (Cove) decision routes

Two "Decisions only" practice routes (a Premium request for "Aberdeen", 19 December 2026; the owner's decision: build
both Aberdeen centres, two routes here) from the Aberdeen South (Cove) test centre at Moss Road, Gateway Business Park,
Nigg, Aberdeen AB12 3GQ (DVSA's postcode; gov.uk's centre finder could not be opened from this machine: *to recheck
there*). Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/aberdeen-south-cove-evidence.json`, December 2026. Practice routes, not confirmed test routes.
How they were chosen and built: `HOW_WE_BUILT_IT.md`.

**The site.** Every current listing read gives Moss Road, Gateway Business Park, Nigg, AB12 3GQ, reached from Wellington
Road. One aggregator (pass 1) lists an "Aberdeen South" centre on Wellington Road, AB12 3JG: an older listing, not used.
The park's roads, Moss Road and Gateway Drive, leave by the roundabout on Wellington Road (the old road past Charleston,
not the A956 dual carriageway, which carries the same name on the map). Both routes start on Gateway Drive, about
250 m from the centre: the two little roundabouts on Moss Road and at its end are too tight for the simulator's
splitter islands. *To confirm: where in the park tests start and finish.*

**Evidence.** Weak. One usable source, a template centre page (drivebot.co.uk), not first-hand: it gives the address and
the way in from Wellington Road, and names the A956 Wellington Road and A92 dual carriageways, the Charleston flyover,
the Altens roundabouts and Cove Bay. Likely: Moss Road, Gateway Drive, Wellington Road and Cove Road (the way to Cove
Bay), the Wellington Road roundabout at Gateway Drive, the Wellington Road / Cove Road junction and the Charleston
junction. No local instructor's or learner's routes were found; route sellers, app sales pages and pages that could
not be read were not used. *For the owner: the bar is met on one template page; the routes are our own, chosen from the
map round the roads it names.*

## Wellington Road, Cove Road and Charleston (scene `aberdeen-south-cove-route-1`, 3.3 km)

From Gateway Drive, second exit north at the Wellington Road roundabout on to Wellington Road, right into Cove
Road, east past Blackhill Road (pulling up and moving off), Charleston Road and round Charlestown Circle, right on to
Charleston Road and Cove Road west, right into Charleston Drive and round its loop, right back on to Cove Road, and left
on to Wellington Road, ending on the way back to the roundabout (the little roundabouts on the way into the centre
are too tight for the simulator).

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Roundabout, second exit: Gateway Drive at the Wellington Road roundabout | A blue car coming in from Wellington Road, on the right | Mirrors, signal right; look right, give way; look right again, go |
| 2 | Right turn: Wellington Road into Cove Road | A white car coming down Wellington Road | Mirrors, signal, wait; check Cove Road, go |
| 3 | Pull up on Cove Road, past Blackhill Road | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 4 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 5 | Emerging right: Charlestown Circle on to Charleston Road | A red car coming up from Cove Road, on the right | Mirrors, signal right; look, give way; look both ways, go |
| 6 | Right turn: Cove Road into Charleston Drive | An orange car coming along Cove Road | Mirrors, signal, wait; check Charleston Drive, go |
| 7 | Emerging right: Charleston Drive on to Cove Road | A black car coming along Cove Road from Wellington Road, on the right | Mirrors, signal right; look, give way; look both ways, go |
| 8 | Emerging left: Cove Road on to Wellington Road | A silver car coming down Wellington Road, on the right | Mirrors, signal left; look right, give way; look both ways, go |

**The mix** (rule 4): a large roundabout (1), right turns (2, 6), emerging right (5, 7) and left (8) and the pull-up and
move-off pair (3, 4). **No traffic lights or pedestrian crossing**: the only lights near the centre are on the A956 at
Charleston, and the only marked crossing is the zebra on Charleston Road just past Charlestown Circle (too close to
challenge 5); route 2 has both. **No mini-roundabout**: the only one, in Gateway Crescent, is in a cul-de-sac.

**Known junctions** (3 of 8): the Wellington Road roundabout at Gateway Drive (1) and the Wellington Road / Cove Road
junction (2, 8).

### Checker

`node tools/centres/check_route.mjs aberdeen-south-cove-1`: 3.3 km; **53%** on confirmed or likely roads (Cove Road,
Wellington Road and Gateway Drive; Charleston Drive, Charlestown Circle and Charleston Road are named by no source);
**3 of 8 at known junctions**; spacing met (closest 329 m, the pull-up and move-off pair aside); the mix lacks lights, a
mini-roundabout and a crossing (above). All rules met.

## The A956 and Charleston Road (scene `aberdeen-south-cove-route-2`, 4.4 km)

From Gateway Drive, second exit north at the Wellington Road roundabout on to Wellington Road, right at the
A956 lights, the A956 north-east, right at the Charleston Road North lights, Charleston Road North south (pulling up and
moving off past Charleston Park), Charleston Road over the zebra, Cove Road west, left on to Wellington Road, and ahead
(second exit) at the roundabout on to Wellington Road south-west.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Roundabout, second exit: Gateway Drive at the Wellington Road roundabout | A blue car coming in from Wellington Road, on the right | Mirrors, signal right; look right, give way; look right again, go |
| 2 | Traffic lights, right turn: Wellington Road on to the A956 | Red | Mirrors, signal right, wait at the line; look both ways, go on green |
| 3 | Traffic lights, right turn: the A956 into Charleston Road North | Red | Mirrors, signal right, wait at the line; look, go on green |
| 4 | Pull up on Charleston Road North, past Charleston Park | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 5 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 6 | Zebra crossing: Charleston Road by Charlestown Circle | A pedestrian stepping on from the left | Interior mirror, slow down, wait; look both ways, go |
| 7 | Emerging left: Cove Road on to Wellington Road | A silver car coming down Wellington Road, on the right | Mirrors, signal left; look right, give way; look both ways, go |
| 8 | Roundabout, ahead (second exit): Wellington Road on to Wellington Road south-west | A grey car coming round from Wellington Road south-west, on the right | Interior mirror, no signal; look right, give way; look right again, go |

**The mix** (rule 4): traffic lights (2, 3), large roundabouts (1, 8), right turns at the lights (2, 3), a pedestrian
crossing (6), emerging left (7) and the pull-up and move-off pair (4, 5). Emerging right is on route 1. **No
mini-roundabout** (route 1, above). Challenges 1 and 7 are at the same junctions as route 1's 1 and 8: the centre's only
way out is the Wellington Road roundabout, and Cove Road is the only way back from Charleston. The route ends past the
roundabout: the first exit into Gateway Drive leaves the simulated car no room between its kerb and splitter island.

**Known junctions** (4 of 8): the Wellington Road roundabout at Gateway Drive (1, 8), the A956 / Wellington Road lights
(2) and the Wellington Road / Cove Road junction (7).

### Checker

`node tools/centres/check_route.mjs aberdeen-south-cove-2`: 4.4 km; **68%** on confirmed or likely roads (Wellington Road
2016 m, Cove Road 830 m, Gateway Drive 137 m; Charleston Road and Charleston Road North are named by no source); **4 of 8
at known junctions**; spacing met (closest 337 m, the pull-up and move-off pair aside); the mix lacks a mini-roundabout
and emerging right (above). All rules met.
