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

## Wigan Road and Flapper Fold Lane (scene `atherton-manchester-route-2`, 3.6 km)

Left out of the test centre on to Gibfield Park Avenue, round its roundabout on to Gibfield Park Way south (pulling up
and moving off), left (the first exit) at the Talbot Roundabout, east along Wigan Road (the A577) through its small
roundabout into Atherton, the signal crossing on Mealhouse Lane, left at the Flapper Fold Lane lights over the crossing,
left at the Gloucester Street mini-roundabout, Gloucester Street west, right at the Bag Lane lights (not a challenge
here: route 1's), Bag Lane, the Nelson Street mini-roundabout, Gibfield Park Avenue, and left back into the test centre.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Leaving the test centre, emerging left on to Gibfield Park Avenue | An orange car from the right, in the lane the car turns into | Mirrors, signal left; look right, give way; look right, left, right, go |
| 2 | Pull up on Gibfield Park Way, south of its roundabout with Gibfield Park Avenue | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 3 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 4 | Roundabout, turn left (first exit): the Talbot Roundabout, Gibfield Park Way to Wigan Road | A blue car coming round from Wigan Road west, on the right | Mirrors, signal left; look right, give way; look right again, go |
| 5 | Pedestrian crossing at the traffic lights: Mealhouse Lane by Sumner Street | Red; a pedestrian crossing from the left | Interior mirror, slow down, wait; check both ways, go on green |
| 6 | Traffic lights and pedestrian crossing, left turn: Mealhouse Lane into Flapper Fold Lane | Red; a pedestrian on the crossing the car turns over | Mirrors, signal left, slow down, wait; check, go on green |
| 7 | Mini-roundabout, turn left: Flapper Fold Lane on to Gloucester Street | A red car coming along Gloucester Street, on the right | Mirrors, signal left; look right, give way; look right again, go |
| 8 | Turning left into the test centre from Gibfield Park Avenue | Someone walking across the way in | Mirrors, signal left; wait; check the way in and the left mirror, go |

**What it adds to route 1** (rule 5): it leaves the other way (emerging left), pulls up on the other side of Gibfield
Park Way, takes the Talbot Roundabout from another entry to the first exit, drives Wigan Road the other way, and has the
pedestrian crossings and a left turn into a mini-roundabout. **Not here: emerging right and a right turn across
traffic**: route 1 has both.

**Known junctions** (3 of 8): the test centre's way out (1, 8) and the Talbot Roundabout (4).

### Checker

`node tools/centres/check_route.mjs atherton-manchester-2`: 3.6 km; **60%** on confirmed or likely roads as the checker
counts them (Wigan Road 716 m, Gibfield Park Avenue 406 m, Mealhouse Lane 388 m, and Gibfield Park Way 654 m by its name
matching; by the named roads alone, about 42%); **3 of 8 at known junctions**; spacing met (closest 305 m, the pull-up
and move-off pair aside); the mix lacks emerging right and a right turn (above). All rules met.
