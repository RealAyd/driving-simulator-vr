# Wolverhampton decision routes

Two "Decisions only" practice routes from the Wolverhampton test centre at Spring Road, Spring Road Industrial Estate,
Ettingshall, Wolverhampton WV4 6JX (gov.uk's Find a driving test centre, searched for WV4 6JX on 11 December 2026: car,
motorcycle modules 1 and 2, ADI parts 2 and 3). Built from OpenStreetMap data and the evidence in
`content/sources/pass2/wolverhampton-evidence.json`, December 2026, to the owner's review standard
(`../OWNER_REVIEW_STANDARD.md`) and the evidence bar for routes built from 12 December 2026 (at least 50% of the length on
confirmed or likely roads, at least 2 of 8 challenges at junctions a source names, a varied mix rotated across the
routes). Wolverhampton is not a Premium request. Practice routes, not confirmed test routes. How they were chosen and
built: `HOW_WE_BUILT_IT.md`. Route maps: `content/sources/pass2/wolverhampton/wolverhampton-route-1.png` and
`wolverhampton-route-2.png`.

**The address.** gov.uk's pin (52.563499, -2.102296) and the postcode point both fall on the estate's own road. Not
moved: the Ashland Street lists are the centre before this one (used for roads further out only), and DVSA's approved
centre at the Science Park (Coxwell Avenue) is not on gov.uk on 11 December 2026. *Recheck gov.uk before release.*

**Start and finish.** OpenStreetMap has no DVSA building here. Satellite imagery (Esri World Imagery, viewed, not kept)
shows a manoeuvring yard and a small building 95 m west of the pin, with a strip of bays beside the estate road, the
layout of a multi-purpose centre. The estate road (way 318277193) and the one-way loop round the island at its mouth (way
318277194) are named "Driving Test Centre" in `osm-patches.json`. Both routes:

- **Departure**: the car starts on the estate road at 52.563501, -2.102740, facing east, and leaves by the loop's north
  lane on to Spring Road at 52.563479, -2.101367 (the blind T-junction Drive Johnson's describes): right for route 1, left
  for route 2.
- **Return**: off Spring Road into the loop's south lane (from the north for route 1, the south for route 2), back west
  along the estate road, finishing at about 52.56351, -2.10270.

*Which building and yard are DVSA's, where the bays open on to the estate road, and the loop's in and out lanes are to
confirm on site.*

**Evidence** (point 1 of the standard).

- **routepov.com/centres/wolverhampton**: 15 GPS traces of real tests from Spring Road (5.9 to 9.6 miles, 15 to 24
  minutes). The roads they use: Manor Road 15 of 15, Spring Road 15, Birmingham New Road 11, Millfields Road 9,
  Ettingshall Road 7, Parkfield Road 7, Oxford Street 6, Wolverhampton Street 6. The route pages are closed to automated
  reading by the site's robots file: only the centre page was read.
- **fskdriving.co.uk/test-routes/wolverhampton**: no page (404).
- **YouTube** (titles and the lines YouTube's search pages show; no video could be watched, so no timestamps): Rio
  Driving School's routes 01 to 06 from Spring Road (no roads readable); Inclusive Driving's guides to the Bilston and
  Coseley roundabouts, the Coseley Road island, the Bilston Road and Ettingshall Road lights, Dudley Road and Goldthorn
  Hill; Gillz Driving School's "double roundabouts at Coseley Island"; Ikefam Driving School's Bilston and Coseley
  roundabout guide; Testroute's routes by Spring Road and Manor Road, Sedgley, Highfields, Greenleighs and Green Lanes;
  others with no roads in what can be read.
- **Drive Johnson's** (an instructor's tip): the 15 mph estate, the blind T-junction out on to Spring Road, the railway
  bridge to the left.
- **drivingtesttips.biz** and **Driving Test Coach** (generated guides): dual carriageways (the A4123 Birmingham New
  Road), multi-lane roundabouts, the ring road.
- **The old route lists** (DVSA's, from Ashland Street): roads further out only.

11 confirmed and 8 likely roads, 5 confirmed and 11 likely junctions or features.

**Real layout** (point 3). Birmingham New Road (A4123) and the Black Country Route (A463) are dual carriageways, mapped as
one-way pieces. Coseley Road Island and the Bilston roundabout are close together (about 160 m); from the Black Country
Route the first exit at Coseley Road Island is Coseley Road, and from Coseley Road the first exit at the Bilston
roundabout is Millfields Road. Ettingshall Road joins Bilston Road (A41) on its westbound side only, so the right turn
from Ettingshall Road towards Bilston, and the A41 back from Wolverhampton Street, could not be planned as mapped; the
first plan for route 1 by Ettingshall Road and Bilston Road was dropped (`HOW_WE_BUILT_IT.md`). No arm is left out of the
scene.

## Route 1: Coseley and Bilston (scene `wolverhampton-route-1`, 4.8 km)

South and east, back by Millfields Road: right out of the estate on to Spring Road, a pull-up on Spring Road, Manor Road
south to the Birmingham New Road lights (left), Birmingham New Road to the Black Country Route, east past the Spring Vale
roundabouts, Coseley Road Island (first exit), Coseley Road, the Bilston roundabout (first exit), Millfields Road west over
its signal crossing, left at the Manor Road lights, Manor Road and Spring Road south and back into the estate.

| # | Challenge (type) | Where (lat, lon) | Road users | Right answer | Evidence |
|---|---|---|---|---|---|
| 1 | Leaving the test centre: emerging, right turn | The estate's way out, right on to Spring Road (52.563479, -2.101367) | A white car coming up Spring Road from the right, in the near lane | Mirrors, signal right; look right, give way; look right and left, go | Drive Johnson's (the blind T-junction), routepov (Spring Road 15 of 15) |
| 2 | Pulling up on the left | Spring Road, south of the estate (52.560061, -2.101433) | None | Place, mirrors, signal left; handbrake, neutral, cancel | Spring Road 15 of 15 |
| 3 | Moving off | Spring Road, from the kerb (52.560061, -2.101433) | A cyclist coming past from behind | Mirror and blind spot, give way; mirror and blind spot again, go | Spring Road 15 of 15 |
| 4 | Pedestrian crossing at the lights, left turn | Manor Road at the Birmingham New Road lights, left on to Birmingham New Road (52.555056, -2.100851) | Red; a pedestrian crossing Birmingham New Road's mouth | Mirrors, signal left, slow down, stop; on green, look both ways, go | routepov (Manor Road 15, Birmingham New Road 11) |
| 5 | Roundabout, left turn (first exit) | The Black Country Route at Coseley Road Island, on to Coseley Road (52.561810, -2.083360) | A grey car coming round from Coseley Road, on the right | Mirrors, signal left; look right, give way; look right again, go | Three channels' videos (Coseley Road island); Black Country Route (two sources) |
| 6 | Roundabout, left turn (first exit) | Coseley Road at the Bilston roundabout, on to Millfields Road (52.563371, -2.083613) | A red car coming round from High Street, on the right | Mirrors, signal left; look right, give way; look right again, go | Three channels' videos (the Bilston roundabouts); Millfields Road 9 of 15 |
| 7 | Pedestrian crossing at the traffic lights | Millfields Road, the signal crossing by Ward Street (52.564807, -2.094389) | Red; a pedestrian crossing | Interior mirror, slow down, stop; on green, look both ways, go | routepov (Millfields Road 9 of 15) |
| 8 | Pedestrian crossing at the lights, left turn | Millfields Road at the Manor Road lights, left into Manor Road (52.566242, -2.100978) | Red; a pedestrian crossing Manor Road's mouth | Mirrors, signal left, slow down, stop; on green, look both ways, go | routepov (Manor Road 15, Millfields Road 9); Testroute (Manor Road) |

**The mix** (rule 4): emerging right (1), the pull-up and move-off pair (2, 3), traffic lights with crossings (4, 7, 8)
and large roundabouts (5, 6). Route 2 has emerging left. No mini-roundabout is on these roads (the nearest named, Broad
Lanes, is off the Black Country Route in Bilston, and Oxford Street's is at the scene's edge), and no right turn could be
planned on the evidence roads (the right turns at the Birmingham New Road and Bilston Road lights are not open as mapped).

**Known junctions** (the bar): 6 of 8: the estate's exit (1), the Birmingham New Road and Manor Road lights (4), Coseley
Road Island (5), the Bilston roundabout (6), the Millfields Road signal crossing (7) and the Manor Road lights (8). Met.

**Overlap**: 93% of 4.8 km on confirmed or likely roads (Black Country Route 1.5 km, Millfields Road 1.2 km, Spring Road
0.8 km, Manor Road 0.5 km, Birmingham New Road 0.4 km). Met.

### Checker

`node tools/centres/check_route.mjs wolverhampton-1`: 4.8 km, 93% on confirmed or likely roads, 6 of 8 at known
junctions, spacing met; mix note: no mini-roundabout, emerging left or right turn.

## Route 2: Parkfield Road and Birmingham New Road (scene `wolverhampton-route-1`, 4.2 km)

North and west, back by Birmingham New Road: left out of the estate on to Spring Road, Manor Road north to the Parkfield
Road lights (left), Parkfield Road west with a pull-up, left at the Birmingham New Road lights, Birmingham New Road south
over the Walton Road lights and the signal crossing by Hill Avenue, left at the Manor Road lights, Manor Road and Spring
Road north and back into the estate.

| # | Challenge (type) | Where (lat, lon) | Road users | Right answer | Evidence |
|---|---|---|---|---|---|
| 1 | Leaving the test centre: emerging, left turn | The estate's way out, left on to Spring Road (52.563479, -2.101367) | A white car coming up Spring Road from the right, in the lane joined | Mirrors, signal left; look right, give way; look right again, go | Drive Johnson's (the blind T-junction, the railway bridge to the left) |
| 2 | Pedestrian crossing at the lights, left turn | Manor Road at the Parkfield Road lights, left on to Parkfield Road (52.566133, -2.101476) | Red; a pedestrian crossing Parkfield Road's mouth | Mirrors, signal left, slow down, stop; on green, look both ways, go | routepov (Manor Road 15, Parkfield Road 7) |
| 3 | Pulling up on the left | Parkfield Road, west of the lights (52.566734, -2.106490) | None | Place, mirrors, signal left; handbrake, neutral, cancel | Parkfield Road 7 of 15 |
| 4 | Moving off | Parkfield Road, from the kerb (52.566734, -2.106490) | A cyclist coming past from behind | Mirror and blind spot, give way; mirror and blind spot again, go | Parkfield Road 7 of 15 |
| 5 | Pedestrian crossing at the lights, left turn | Parkfield Road at the Birmingham New Road lights, left on to Birmingham New Road (52.566800, -2.115427) | Red; a pedestrian crossing Birmingham New Road's southbound side | Mirrors, signal left, slow down, stop; on green, look both ways, go | routepov (Birmingham New Road 11, Parkfield Road 7) |
| 6 | Pedestrian crossing at the traffic lights | Birmingham New Road at the Walton Road and Lawnswood Avenue lights, ahead (52.562360, -2.113080) | Red; a pedestrian on the crossing | Interior mirror, slow down, stop; on green, look both ways, go | routepov (Birmingham New Road 11 of 15) |
| 7 | Pedestrian crossing at the traffic lights | Birmingham New Road, the signal crossing by Hill Avenue (52.555853, -2.103581) | Red; a pedestrian crossing | Interior mirror, slow down, stop; on green, look both ways, go | Birmingham New Road 11 of 15 |
| 8 | Pedestrian crossing at the lights, left turn | Birmingham New Road at the Manor Road lights, left into Manor Road (52.555054, -2.101073) | Red; a pedestrian crossing Manor Road's mouth | Mirrors, signal left, slow down, stop; on green, look both ways, go | routepov (Manor Road 15, Birmingham New Road 11) |

**The mix**: emerging left (1), the pull-up and move-off pair (3, 4), left turns at lights (2, 5, 8) and crossings at
lights (6, 7). Route 1 has emerging right and the two roundabouts. The roads round the centre to the west are lights all
the way (no roundabout or mini-roundabout on them); see route 1 for the right turn.

**Shared with route 1, in the other direction** (point 6): Spring Road and Manor Road between the estate and Birmingham
New Road. The decisions differ: route 1 pulls up on Spring Road southbound and turns left out of Manor Road on to
Birmingham New Road; route 2 turns left off Birmingham New Road into Manor Road and comes back up Spring Road untested. At
the Manor Road and Parkfield Road lights route 1 turns left from Millfields Road, route 2 left from Manor Road.

**Known junctions**: 5 of 8: the estate's exit (1), the Manor Road lights (2), the Birmingham New Road and Parkfield Road
lights (5), the Walton Road and Lawnswood Avenue lights (6) and the Birmingham New Road and Manor Road lights (8). Met.

**Overlap**: 94% of 4.2 km on confirmed or likely roads (Birmingham New Road 1.7 km, Parkfield Road 1.0 km, Spring Road
0.8 km, Manor Road 0.5 km). Met.

### Checker

`node tools/centres/check_route.mjs wolverhampton-2`: 4.2 km, 94% on confirmed or likely roads, 5 of 8 at known
junctions, spacing met; mix note: no roundabout, mini-roundabout, emerging right or right turn (route 1 has the
roundabouts and emerging right).

## Drive results

`CENTRE=wolverhampton ROUTES=wolverhampton-N npx vitest run tests/unit/decisionDrive.centre.test.ts`, 13 December 2026:
six of six for each route (the authoring rules, the way clear of parked cars, the right answers to a pass, background
traffic patterns 4 and 14, Skip ahead).

| Route | Pattern 4: closest traffic, longest stand | Pattern 14: closest traffic, longest stand | Skip ahead |
|---|---|---|---|
| 1 | 1.53 m, 20.8 s (the Bilston roundabout) | 1.56 m, 21.0 s (the same) | 5 skips |
| 2 | 1.50 m, 19.2 s (the Parkfield Road pull-up) | 1.53 m, 19.2 s (the same) | 4 skips |

## Not used, and why

- **Ettingshall Road and Bilston Road** (Ettingshall Road 7 of 15; the Bilston Road and Ettingshall Road lights in a
  video): Ettingshall Road meets Bilston Road on its westbound side only as mapped; the turn towards Bilston and the A41
  back from Wolverhampton Street could not be planned. Driving it the other way, from Bilston Road into Ettingshall Road,
  needs the A41 from Wolverhampton Street, which could not be planned either.
- **Oxford Street and Wolverhampton Street, Bilston** (6 of 15 each): Oxford Street is at the scene's edge, and
  Wolverhampton Street leads only to the A41 lights above.
- **Dudley Road, Goldthorn Hill, Penn Road, Sedgley** (videos, the old lists): 1.5 km or more west, beyond the scene.
