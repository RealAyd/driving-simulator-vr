# Kings Lynn decision routes

Two "Decisions only" practice routes from the Kings Lynn test centre at Rollesby Road, Hardwick Industrial Estate, Kings
Lynn, PE30 4LS (gov.uk's Find a driving test centre, searched for PE30 4LS on 12 December 2026: car, motorcycle modules
1 and 2, ADI part 3). Built from OpenStreetMap data and the evidence in `content/sources/pass2/kings-lynn-evidence.json`,
December 2026, to the owner's review standard (`../OWNER_REVIEW_STANDARD.md`) and the evidence bar for routes built from
12 December 2026 (80% of the length on confirmed or likely roads, 4 of 8 challenges at junctions a source names).
Practice routes, not confirmed test routes. How they were chosen and built: `HOW_WE_BUILT_IT.md`. Route maps:
`content/sources/pass2/kings-lynn/kings-lynn-route-1.png` and `kings-lynn-route-2.png`.

**The address.** gov.uk's pin (52.74692, 0.42097) is 25 m from the position we were given (52.7471, 0.42067). Pass 1's
Saddlebow Road address came from one pass-rate page only; gov.uk, routepov.com and drivingtesttips.biz's centre page all
give Rollesby Road. The free route lists start from an older site on Bergen Way, North Lynn.

**Start and finish.** OpenStreetMap marks the "Driving Test Centre" building (way 493917259) on the north side of
Rollesby Road at its corner with Oldmedow Road, with its car park and an aisle and service way running out on to
Rollesby Road (ways 903873240 and 903873238, named "Driving Test Centre" in `osm-patches.json`); satellite imagery (Esri
World Imagery, viewed, not kept) matches. Both routes:

- **Departure**: out of the service way's mouth on to Rollesby Road, 52.74699, 0.42107 (the car starts on it at
  52.74705, 0.42083), right to the Oldmedow Road corner 35 m west.
- **Return**: in by the same mouth from Rollesby Road, finishing on the aisle, 52.74737, 0.42004.

Rollesby Road east of the centre is a dead end (Saint Andrews Road and private yards), so every test leaves and comes
back by the Oldmedow Road corner. No street-level imagery or instructor footage could be viewed here: *which bays tests
use is to confirm on site.*

**Evidence** (point 1 of the standard).

- **routepov.com/centres/kings-lynn**: 10 GPS traces of real tests from Rollesby Road (5.2 to 11 miles), routes last
  updated 17 August 2026. The roads they use: Hardwick Road 10 of 10, Oldmedow Road 10, Scania Way 10, Lynn Road 7,
  Gaywood Road 6, Hansa Road 6, Queen Elizabeth Way 6, Gayton Road 5 (OpenStreetMap names). The route pages are closed
  to automated reading by the site's robots file: only the centre page was read.
- **fskdriving.co.uk/test-routes**: Greater Manchester centres only; no Kings Lynn page (404).
- **YouTube** (titles from YouTube's oEmbed; every page answered with YouTube's bot check): lucie boulter's "Jubilee
  roundabout Kings Lynn, 2nd exit, towards the Downham Market"; UK Test Routes' "Wisbech road, King's Lynn", "Pullover
  Roundabout King's Lynn" and "King's Lynn Driving Test Route 1 to 4 and 6 | Complete Test Route" (a route seller's free
  videos, so their names count as likely at most); Iain McLaughlan's "King's Lynn Driving Test routes 2 1 of 5" (no
  roads). No timestamps could be read.
- **drivingtesttips.biz** (routes 1 to 14, copied on intensivelessons.co.uk): written for the old Bergen Way site, so used
  only for roads and junctions further out. They name the three Gayton Road mini-roundabouts, the Queen Elizabeth Way
  (A149) roundabouts, the Gaywood Road and Lynn Road lights, the Goodwins Road mini-roundabout, the Vancouver Avenue
  (South Gates) roundabout, the Hardwick Road lights and roundabout, Nar Ouse Way's roundabouts and the A47.

7 confirmed and 24 likely roads, 1 confirmed and 12 likely junctions.

**Real layout** (point 3). Queen Elizabeth Way (A149) is a 60 mph single carriageway between the Jubilee Roundabout and
Gayton Road. The Gayton Road roundabout's ring is an unnamed way in OpenStreetMap; from Gayton Road its exits are Queen
Elizabeth Way north first, Lynn Road (B1145) second and Queen Elizabeth Way south third. The Jubilee Roundabout from Queen
Elizabeth Way's east arm: Queen Elizabeth Way west first, Greenyard Way second; from Greenyard Way, Queen Elizabeth Way
east first. The South Gates Roundabout has traffic lights on its Hardwick Road arm, so neither route is tested entering
it from there. No arm is left out of the scene.

## Route 1: Queen Elizabeth Way and Gaywood (scene `kings-lynn-route-1`, 10.2 km)

East and north by Queen Elizabeth Way, back through Gaywood and South Lynn: right out of the test centre on to Rollesby
Road, Oldmedow Road and Scania Way south, Greenyard Way to the Jubilee Roundabout (first exit), Queen Elizabeth Way north
to the Gayton Road roundabout (first exit), Gayton Road west through its three mini-roundabouts, Lynn Road over the Queen
Mary Road lights, Gaywood Road, left at the Tennyson Avenue lights, Tennyson Avenue and Tennyson Road south, ahead (first exit) at the
Goodwins Road mini-roundabout into Vancouver Avenue, the South Gates Roundabout (first exit), Hardwick Road east, Hansa
Road north, Oldmedow Road, Rollesby Road and back in.

| # | Challenge (type) | Where (lat, lon) | Road users | Right answer | Evidence |
|---|---|---|---|---|---|
| 1 | Leaving the test centre: emerging, right turn | The test centre's way out, right on to Rollesby Road (52.746898, 0.421077) | A white car coming along Rollesby Road from Oldmedow Road, on the right | Mirrors, signal right; look right, give way; look right and left, go | gov.uk (Rollesby Road); Oldmedow Road 10 of 10 tests (routepov) |
| 2 | Roundabout, left turn (first exit) | Greenyard Way at the Jubilee Roundabout, on to Queen Elizabeth Way north (52.741625, 0.427243) | A grey car coming round from Queen Elizabeth Way south, on the right | Mirrors, signal left; look right, give way; look right again, go | YouTube title (the Jubilee Roundabout); Queen Elizabeth Way 6 of 10 |
| 3 | Roundabout, left turn (first exit) | Queen Elizabeth Way at its roundabout with Gayton Road and Lynn Road, on to Gayton Road (52.753961, 0.448251) | A red car coming round from Lynn Road, on the right | Mirrors, signal left; look right, give way; look right again, go | Old lists (routes 7, 8, 12, 14); Gayton Road 5 of 10, Queen Elizabeth Way 6 of 10 |
| 4 | Mini-roundabout, ahead (first exit) | Gayton Road at the Elvington mini-roundabout (52.755270, 0.441135) | A blue car out of Elvington, on the right, already on the mini-roundabout | Interior mirror (left signal or none); look right, give way; look right again, go | Old lists ("Gayton Rd 3 x mini roundabouts"); Gayton Road 5 of 10 |
| 5 | Pedestrian crossing at the traffic lights | Gayton Road, the signal crossing on the way in to the Queen Mary Road lights (52.757181, 0.421116) | Red; a pedestrian crossing | Interior mirror, slow down, stop; on green, look both ways, go | Old lists (Lynn Road lights at Queen Mary Road); Lynn Road 7 of 10 |
| 6 | Pedestrian crossing at the lights, left turn | Gaywood Road at the Tennyson Avenue lights, left into Tennyson Avenue (52.757072, 0.411397) | Red; a pedestrian crossing Tennyson Avenue | Mirrors, signal left, slow down, stop; on green, look both ways, go | Old lists (Gaywood Road lights); Gaywood Road 6 of 10 |
| 7 | Mini-roundabout, first exit (nearly ahead) | Goodwins Road at the Vancouver Avenue mini-roundabout, into Vancouver Avenue (52.747006, 0.408458) | An orange car coming along Goodwins Road from the west, on the right, round to Vancouver Avenue | Interior mirror (left signal or none); look right, give way; look right again, go | Old lists (routes 2, 4, 9, 13) |
| 8 | Roundabout, left turn (first exit) | Vancouver Avenue at the South Gates Roundabout, on to Hardwick Road (52.744911, 0.402008) | A green car coming round from the town side, on the right | Mirrors, signal left; look right, give way; look right again, go | Old lists (the Vancouver Avenue roundabout); Hardwick Road 10 of 10 |

**The mix** (rule 4): large roundabouts (2, 3, 8), mini-roundabouts (4, 7), traffic lights with pedestrian crossings (5,
6) and emerging right (1). Route 2 has emerging left, a right turn at lights and the pull-up and move-off pair.

**Known junctions** (rule 3 and the new bar): 6 of 8: the Jubilee Roundabout (2), the Gayton Road roundabout (3), the
Elvington mini-roundabout (4), the Tennyson Avenue lights (6), the Goodwins Road mini-roundabout (7) and the South Gates
Roundabout (8). Met. The crossing (5) is at the Queen Mary Road lights the old lists name, on the Gayton Road side, where
the car meets the junction's first stop line; that is more than 60 m from the junction's mapped point, so the checker
does not count it.

**Overlap**: 97% of 10.2 km on confirmed or likely roads (Queen Elizabeth Way 2.0 km, Gayton Road 1.8 km, Oldmedow Road
1.7 km, Hardwick Road 0.8 km, Greenyard Way 0.7 km, Tennyson Road 0.5 km, Vancouver Avenue 0.5 km, Tennyson Avenue 0.5
km).

### Checker

`node tools/centres/check_route.mjs kings-lynn-1`: 10.2 km, 97% on confirmed or likely roads, 6 of 8 at known junctions,
spacing met; mix note: no emerging left, right turn, pull-up or move-off (route 2 has them).

### Choices

- **Why this route.** The roads all ten recorded tests use (Hardwick Road, Oldmedow Road, Scania Way) with the eastern
  loop six of them take (Queen Elizabeth Way, Gayton Road, Lynn Road, Gaywood Road), and the junctions the old lists name
  along it.
- **Oldmedow Road both ways.** It is the only way in and out of the centre, so route 1 leaves by it and comes back by it,
  with no challenge on the way back.

### Drives

`CENTRE=kings-lynn ROUTES=kings-lynn-1 npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=3600000`:
6 of 6 passed (13 December; the rules, the path and the no-traffic and Skip ahead drives in one run, traffic patterns 4
and 14 in the next, after the last tuning, which touched only where traffic is kept clear): the rules; the path and every
actor clear of the parked cars; driven with the right answers with no traffic, with traffic patterns 4 and 14, and with
Skip ahead.

## Route 2: Hardwick Road and Gayton Road (scene `kings-lynn-route-1`, shared, 10.4 km)

West and north through South Lynn and Gaywood, back by Queen Elizabeth Way: right out of the test centre, Oldmedow Road
west, left on to Hansa Road, right at the Hardwick Road lights, Hardwick Road west to the South Gates Roundabout (third
exit, Vancouver Avenue), ahead at the Goodwins Road mini-roundabout, Goodwins Road, Tennyson Road (pulling up and moving
off), Tennyson Avenue north, right at the Gaywood Road lights, Gaywood Road, Lynn Road and Gayton Road east, ahead at the
Elvington mini-roundabout, the Gayton Road roundabout (third exit), Queen Elizabeth Way south to the Jubilee Roundabout
(second exit), Greenyard Way, Scania Way, Oldmedow Road, Rollesby Road and back in.

| # | Challenge (type) | Where (lat, lon) | Road users | Right answer | Evidence |
|---|---|---|---|---|---|
| 1 | Emerging, left turn | The end of Oldmedow Road, left on to Hansa Road (52.742546, 0.411193) | A silver car coming down Hansa Road from the right | Mirrors, signal left; look right, give way; look right and left, go | Oldmedow Road 10 of 10, Hansa Road 6 of 10 tests |
| 2 | Pedestrian crossing at the lights, right turn | Hansa Road at the Hardwick Road lights, right on to Hardwick Road (52.740506, 0.410931) | Red; a pedestrian crossing Hansa Road | Mirrors, signal right, slow down, stop; on green, look both ways, go | Old lists (route 13, "Hardwick Rd T/L"); Hardwick Road 10 of 10, Hansa Road 6 of 10 |
| 3 | Mini-roundabout, ahead | Vancouver Avenue at the Goodwins Road mini-roundabout, ahead up Goodwins Road (52.746857, 0.408190) | An orange car from the other arm of Goodwins Road, on the left, already on the mini-roundabout turning right | Interior mirror, no signal; look right, give way; look right again, go | Old lists (routes 2, 4, 9, 13) |
| 4 | Pulling up on the left | Tennyson Road, past Exton's Road (52.749478, 0.408222) | None close | Choose the straight, mirrors, signal; handbrake, neutral, cancel signal | Old lists (Tennyson Road) |
| 5 | Moving off | Tennyson Road, from the kerb (52.749478, 0.408222) | A cyclist coming along from behind | Mirror and blind spot, wait; again, go | Old lists (Tennyson Road) |
| 6 | Mini-roundabout, ahead | Gayton Road at the Elvington mini-roundabout (52.755339, 0.440777) | A blue car coming the other way, already on the mini-roundabout turning right into Elvington | Interior mirror, no signal; look right, give way; look right again, go | Old lists ("Gayton Rd 3 x mini roundabouts"); Gayton Road 5 of 10 |
| 7 | Roundabout, right turn (third exit) | Gayton Road at its roundabout with Queen Elizabeth Way and Lynn Road, on to Queen Elizabeth Way south (52.754311, 0.448131) | A red car coming round from Queen Elizabeth Way south, on the right | Mirrors, signal right; look right, give way; look right again, go | Old lists (routes 7, 8, 12, 14); Gayton Road 5 of 10, Queen Elizabeth Way 6 of 10 |
| 8 | Roundabout, right turn (second exit) | Queen Elizabeth Way at the Jubilee Roundabout, on to Greenyard Way (52.741535, 0.427903) | A grey car coming round from Greenyard Way, on the right | Mirrors, signal right; look right, give way; look right again, go | YouTube title (the Jubilee Roundabout, a second exit); Queen Elizabeth Way 6 of 10 |

**The mix** (rule 4): emerging left (1), a right turn at traffic lights over a pedestrian crossing (2), mini-roundabouts
(3, 6), the pull-up and move-off pair (4, 5) and large roundabouts (7, 8). Emerging right is on route 1 (the only exit
from the centre is a right turn).

**Known junctions**: 5 of 8: the Hardwick Road lights at Hansa Road (2), the Goodwins Road mini-roundabout (3), the
Elvington mini-roundabout (6), the Gayton Road roundabout (7) and the Jubilee Roundabout (8). Met.

**Overlap**: 95% of 10.4 km on confirmed or likely roads (Queen Elizabeth Way 2.0 km, Gayton Road 1.8 km, Oldmedow Road
1.7 km, Hardwick Road 0.8 km, Greenyard Way 0.7 km, Tennyson Road 0.5 km, Vancouver Avenue 0.5 km, Tennyson Avenue 0.5
km).

**Different from route 1** (the owner's rule on shared roads). Opposite directions from Oldmedow Road's west arm on:
Hansa Road, Hardwick Road, Vancouver Avenue, Goodwins Road, Tennyson Road and Tennyson Avenue, Gaywood Road, Lynn Road,
Gayton Road, Queen Elizabeth Way, Greenyard Way and Scania Way are each driven one way by route 1 and the other way by
route 2. Where both routes are tested at the same junction, they come from opposite arms with different exits and traffic:
the Goodwins Road mini-roundabout (route 1 right from Goodwins Road, route 2 ahead from Vancouver Avenue), the Elvington
mini-roundabout (route 1 westbound, route 2 eastbound), the Gayton Road roundabout (route 1 first exit from Queen
Elizabeth Way, route 2 third exit from Gayton Road) and the Jubilee Roundabout (route 1 first exit from Greenyard Way,
route 2 second exit from Queen Elizabeth Way). *To confirm with the owner*: both routes leave and return by the same
1.7 km of Rollesby Road and Oldmedow Road in the same directions (the centre's only way in and out); neither is tested on
it except route 1's departure.

### Checker

`node tools/centres/check_route.mjs kings-lynn-2`: 10.4 km, 95% on confirmed or likely roads, 5 of 8 at known junctions,
spacing met; mix note: no emerging right (route 1 has it).

### Choices

- **Why this route.** Hansa Road and Hardwick Road westbound (6 and 10 of 10 tests), then the old lists' junctions round
  Gaywood and Gayton Road the other way round from route 1, back by Queen Elizabeth Way (6 of 10).
- **Not the west loop.** The evidence pass suggested a second route west by Wisbech Road and Saddlebow Road and back by
  the A47 and the Hardwick Roundabout. In the scene Saddlebow Road does not join the Saddlebow Interchange, and the planner
  cannot take any exit of the Hardwick Roundabout from the A47's slip, so that loop cannot be driven as depicted. Said here
  rather than drawn round it on other roads.
- **The South Gates Roundabout** is driven, not tested: from Hardwick Road its entry has traffic lights before the give
  way line, which the roundabout challenge does not depict.
- **One scene.** Route 2 covers the same ground as route 1, so it uses route 1's scene (as the Brentwood routes share
  theirs) and adds nothing to the download.

### Drives

`CENTRE=kings-lynn ROUTES=kings-lynn-2 npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=3600000`:
6 of 6 passed (13 December; the rules and the path in one run, the four drives in the next, after the wider line round
the South Gates Roundabout): the rules; the path and every actor clear of the parked cars; driven with the right answers
with no traffic, with traffic patterns 4 and 14, and with Skip ahead.

## Examiner sentences

Every instruction on both routes is already said on another route: no new voice clips are needed. Route 1: "When you're
ready, drive out of the test centre and turn right, please.", "At the roundabout, take the first exit, please." (three
times), "At the mini-roundabout, follow the road ahead, please.", "Follow the road ahead, please.", "At the traffic
lights, turn left, please.", "At the mini-roundabout, turn right, please." Route 2: "At the end of the road, turn left,
please.", "At the traffic lights, turn right, please.", "At the mini-roundabout, follow the road ahead, please." (twice),
"Pull up on the left at a convenient place, please.", "Move off when you're ready, please.", "At the roundabout, take the
third exit, please.", "At the roundabout, take the second exit, please."
