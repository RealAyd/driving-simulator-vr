# Atherton (Manchester) decision routes

Two "Decisions only" practice routes (a Premium request for "Wigan", 20 December 2026: Wigan has no test centre, so the
owner chose Atherton, the nearest, 8 km; two routes per centre, the owner's rule) from the Atherton (Manchester) test
centre, Gibfield Park Avenue, Atherton M46 0SU (DVSA's postcode; gov.uk's centre finder could not be opened from this
machine: *to recheck there*). Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/atherton-manchester-evidence.json`, December 2026. Practice routes, not confirmed test routes.
How they were chosen and built: `HOW_WE_BUILT_IT.md`.

**The site.** OpenStreetMap has the building as "Practical Driving Test Centre", 5 Gibfield Park Avenue, M46 0SU, next
to the position we were given; every listing read gives Gibfield Park Avenue (one gives M46 0SY). Its way in (no name on
the map: named "Driving Test Centre" in our copy, `osm-patches.json`) leaves the south side of Gibfield Park Avenue
between the avenue's two roundabouts. Both routes start and finish on it, by the car park.

**Evidence.** Thin: three usable free sources, none first-hand and none a route list. Two centre pages give the address
on Gibfield Park Avenue (drivingtesttips.biz, intensivelessons.co.uk); drivingtesttips.biz and a driving school's
Tyldesley page (drivejohnsons.co.uk) name the A58 and the A577 as roads tests use. Confirmed: Gibfield Park Avenue, the
A577 (Wigan Road) and the A58 (2 km north-west, out of reach). Likely: the test centre's way out on Gibfield Park Avenue,
and the Talbot Roundabout (our reading: where the centre's roads meet the A577). Route sellers were not used.

**Shortfall (the owner's rule for Premium requests: built anyway, noted here).** The roads the sources name cover about a
third of each route. The checker reports more because its name matching drops "Way" and "Avenue", so Gibfield Park Way
counts as Gibfield Park Avenue; no source names Gibfield Park Way. Each route has 3 challenges at known junctions.

## Bag Lane and Wigan Road (scene `atherton-manchester-route-1`, 2.9 km)

Right out of the test centre on to Gibfield Park Avenue, round its roundabout on to Bag Lane, ahead at the Nelson Street
mini-roundabout, right at the Gloucester Street lights, ahead (the second exit) at the small Wigan Road roundabout, west
along Wigan Road (the A577) to the Talbot Roundabout (right, the fourth exit), Gibfield Park Way north (pulling up and
moving off), round the Gibfield Park Way roundabout, and right back into the test centre from Gibfield Park Avenue.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Leaving the test centre, emerging right on to Gibfield Park Avenue | An orange car from the right, in the near lane | Mirrors, signal right; look right, give way; look right, left, right, go |
| 2 | Mini-roundabout, ahead: Bag Lane at Nelson Street | A red car from Nelson Street, on the right, going across to Wood Street | Interior mirror, no signal; look right, give way; look right again, go |
| 3 | Traffic lights, right turn: Bag Lane into Gloucester Street | Red | Mirrors, signal right, wait at the line; look both ways, go on green |
| 4 | Roundabout, ahead (second exit): Gloucester Street on to Wigan Road | A black car coming round from Wigan Road, on the right | Interior mirror, no signal on the approach; look right, give way; look right again, go |
| 5 | Roundabout, turn right (fourth exit): the Talbot Roundabout, Wigan Road to Gibfield Park Way | A blue car coming round from Gibfield Park Way, on the right | Mirrors, signal right; look right, give way; look right again, go |
| 6 | Pull up on Gibfield Park Way, north of the Talbot Roundabout | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 7 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 8 | Right turn across oncoming traffic: Gibfield Park Avenue into the test centre | A grey car coming the other way | Mirrors, signal right; wait; check the way in, go |

**The mix** (rule 4): traffic lights (3), a large roundabout (5) and a small one (4), a mini-roundabout (2), emerging
right (1), right turns (3, 8) and the pull-up and move-off pair (6, 7). **Not here: emerging left and a pedestrian
crossing**: none on this loop (the area's signal crossings are on the A577 in the town centre, past the loop); route 2
has both.

**Known junctions** (3 of 8): the test centre's way out (1, 8) and the Talbot Roundabout (5).

### Checker

`node tools/centres/check_route.mjs atherton-manchester-1`: 2.9 km; **56%** on confirmed or likely roads as the checker
counts them (Wigan Road 571 m, Gibfield Park Avenue 399 m, and Gibfield Park Way 657 m by its name matching; by the
named roads alone, about 33%); **3 of 8 at known junctions**; spacing met (closest 315 m, the pull-up and move-off pair
aside); the mix lacks emerging left and a pedestrian crossing (above). All rules met.

