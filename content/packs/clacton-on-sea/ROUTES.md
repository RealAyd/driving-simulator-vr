# Clacton-on-Sea decision routes

Two "Decisions only" practice routes from the Clacton-on-Sea test centre, 103 - 105 Carnarvon Road, Clacton-on-Sea,
CO15 6QA (gov.uk's Find a driving test centre, searched for CO15 6QA on 13 December 2026: car and ADI part 3 tests). A
requested centre (12 December 2026, not Premium), built on 13 December 2026 to the owner's review standard
(`../OWNER_REVIEW_STANDARD.md`; point 7 as the owner set it on 12 December: at least 50% of the length on confirmed or
likely roads, at least 2 of 8 challenges at known junctions, a varied mix rotated across the centre's routes), from
OpenStreetMap data and the published evidence in `content/sources/pass2/clacton-on-sea-evidence.json`. Practice routes,
not confirmed test routes. How they were chosen and built: `HOW_WE_BUILT_IT.md`. Route maps:
`content/sources/pass2/clacton-on-sea/clacton-on-sea-route-1.png` and `clacton-on-sea-route-2.png`.

**The address.** gov.uk, routepov.com and the published lists all give 103 - 105 Carnarvon Road. Pass 1 found pages
also giving Centenary Way: not the current site.

**Start and finish.** OpenStreetMap tags the building "DSA" (way 85641596, office=government, 103-105 Carnarvon Road) on
the south side of the Carnarvon Road roundabout, between Carnarvon Road and Wellesley Road. No car park is mapped. The
published lists leave by the roundabout and Pier Avenue and come back by Hayes Road and Carnarvon Road, so both routes
start on Wellesley Road behind the building, just south of the roundabout, and end there:

- Route 1 starts facing south (51.79395, 1.15178) and leaves down Wellesley Road; it comes back up Carnarvon Road and
  round the roundabout (first exit) on to Wellesley Road (end 51.79405, 1.15183).
- Route 2 starts facing north (51.79330, 1.15155) and leaves through the roundabout (first exit, Wellesley Road north);
  it comes back by Hayes Road, Carnarvon Road and the roundabout, ending as route 1 does.

*Where the cars wait to leave is to confirm on site* (our reading: on Wellesley Road behind the building).

## Evidence (the owner's standard, point 1)

- **routepov.com/centres/clacton-on-sea**: 30 recorded tests from Carnarvon Road (updated 3 August 2026). The roads they
  use most: Carnarvon Road 25 of 30, Holland Road 22, Wellesley Road 22, Marine Parade East 19, St Johns Road 18, St Osyth
  Road 18, Old Road 16, West Road 16. The individual route pages were not read.
- **fskdriving.co.uk/test-routes/clacton-on-sea**: no page for this centre (404).
- **YouTube**: Olisdrivingschool's route videos (routes 1 to 4, a five-exit roundabout, 2020 to 2025): titles and
  chapters only (the video pages need a sign-in here); the chapters name kinds of hazard (lights, pedestrian crossings,
  a hill start, roundabout lane choice), not roads. Driving School TV's "I Drove The Clacton Test Route" (chapters:
  seafront, junction signals, roundabouts, one-way streets). Trainee Driving Academy's three real tests from the centre
  (titles only). None of these could be read beyond the search page.
- **drivingtesttips.biz** (routes 1 to 5, free to read): turn-by-turn lists from the same site on Carnarvon Road. Used
  for road and junction names only; no list is copied. They name every junction counted as known below.

8 confirmed and 18 likely roads, 10 likely junctions. What this means for the routes: every test uses Carnarvon Road and
most use Wellesley Road; from there the evidence goes east by High Street, Holland Road and the seafront (Marine Parade
East), and west by Old Road and St Osyth Road. The town centre's one-way streets shape both loops: Rosemary Road and
High Street run east only towards Carnarvon Road, Pier Avenue south of Rosemary Road runs north only, and the A133
gyratory takes Wellesley Road north and Olivers Road west.

## Route 1: Holland Road and the seafront (scene `clacton-on-sea-routes`, 2.9 km)

East and back: down Wellesley Road, the first exit at the Pier Avenue mini-roundabout, Pier Avenue, Rosemary Road east
through its lights, High Street ahead over the Carnarvon Road lights, Holland Road, right into St Pauls Road, right out
on to Marine Parade East (pulling up and moving off), Anglefield, Carnarvon Road north-west over its signal crossings,
and the first exit at the Carnarvon Road roundabout back on to Wellesley Road.

| # | Challenge (type) | Where (lat, lon) | Road users | Right answer | Evidence |
|---|---|---|---|---|---|
| 1 | Mini-roundabout, left turn (first exit) | Wellesley Road at the Pier Avenue mini-roundabout (51.790785, 1.150517) | A red car coming down Pier Avenue, on the right | Mirrors, signal left; look right, give way; look right again, go | Wellesley Road 22 of 30 (routepov.com); the list's "Roundabout left Pier Avenue" |
| 2 | Traffic lights, ahead | High Street at the Carnarvon Road lights (51.790894, 1.156109) | None (red, then green) | Interior mirror, slow down; wait; look both ways, go | Carnarvon Road 25, Holland Road 22 (routepov.com); "Carnarvon Rd T/L right High St / Holland Rd" (list) |
| 3 | Right turn across oncoming traffic | Holland Road, right into St Pauls Road (51.793325, 1.161381) | A silver car coming down Holland Road | Mirrors, signal right; wait; look into St Pauls Road, go | Holland Road 22 (routepov.com); "Right St Pauls Rd" (list) |
| 4 | Emerging, right turn | The end of St Pauls Road, right on to Marine Parade East (51.790896, 1.163031) | A blue car coming along Marine Parade East from the right | Mirrors, signal right; look right, give way; look right and left, go | Marine Parade East 19 (routepov.com) |
| 5 | Pulling up on the left | Marine Parade East, west of St Pauls Road (51.789191, 1.159480) | None close | Choose the straight, mirrors, signal; handbrake, neutral, cancel signal | Marine Parade East 19 (routepov.com) |
| 6 | Moving off | Marine Parade East, from the kerb (51.789191, 1.159480) | A cyclist coming along from behind | Mirror and blind spot, wait; again, go | As 5 |
| 7 | Pedestrian crossing (signals) | Carnarvon Road, the signal crossing by Station Road (51.792574, 1.154467) | A pedestrian crossing from the car's left | Interior mirror, slow down; wait; check both ways, go | Carnarvon Road 25 (routepov.com) |
| 8 | Roundabout, left turn (first exit) | Carnarvon Road at its roundabout with Wellesley Road (51.794451, 1.152262) | A green car coming round from Wellesley Road north, on the right | Mirrors, signal left; look right, give way; look right again, go | Carnarvon Road, Wellesley Road (routepov.com); every list's roundabout |

**The mix** (point 7): a mini-roundabout (1), traffic lights (2), a right turn across oncoming traffic (3), emerging
right (4), the pull-up and move-off pair (5, 6), a signal crossing (7) and a roundabout (8). Not on this route: emerging
left (route 2 has it).

**Known junctions**: 4 of 8: the Pier Avenue mini-roundabout (1), the Carnarvon Road and High Street lights (2), Holland
Road and St Pauls Road (3) and the Carnarvon Road roundabout (8).

**Overlap**: 98% of 2.9 km on confirmed or likely roads (Carnarvon Road 0.63 km, Wellesley Road 0.47 km, High Street
0.44 km, Marine Parade East 0.43 km, St Pauls Road 0.30 km, Holland Road 0.23 km, Rosemary Road, Anglefield, Pier
Avenue). Not named by any source: Station Road (the few metres from the Rosemary Road lights to High Street).

### Checker

`node tools/centres/check_route.mjs clacton-on-sea-1`: 2.9 km, 98% on confirmed or likely roads, 4 of 8 at known
junctions, spacing met (the closest pair 305 m apart, instruction to instruction). Passes.

### Choices

- **Why this route.** The evidence's east side: High Street to Holland Road, St Pauls Road to the seafront, Marine Parade
  East and back up Carnarvon Road, in the order the one-way streets allow. 2.9 km: the town is compact, and every stretch
  between challenges is on roads the recorded tests use.
- **Real layout** (point 3): the Pier Avenue mini-roundabout has three arms; Pier Avenue south is the first exit from
  Wellesley Road. The Carnarvon Road roundabout has Wellesley Road north (a pair), Carnarvon Road, Wellesley Road south and
  St Andrew's Road (in only); from Carnarvon Road, Wellesley Road south is the first exit.
- **Examiner wording** (point 4): every instruction matches the layout. New sentences: none (every sentence is one the
  app already speaks).

### Drive results

`CENTRE=clacton-on-sea ROUTES=clacton-on-sea-1 npx vitest run tests/unit/decisionDrive.centre.test.ts`: 6 of 6 (the
authoring rules, the planned way clear of parked cars, the right answers to a pass with every pause as depicted, with
traffic patterns 4 and 14, and with Skip ahead).

- Pattern 4: closest traffic 0.93 m (a car waiting at the High Street junction as the car drove past), longest stand
  15.5 s (at the kerb on Marine Parade East, waiting for the cyclist).
- Pattern 14: closest traffic 0.89 m, longest stand 24.8 s (queued at the Carnarvon Road lights).

## Route 2: Old Road and Anchor Road (scene `clacton-on-sea-routes`, 2.9 km)

West and back: north through the Carnarvon Road roundabout (first exit), Wellesley Road to Olivers Road, Old Road south
over the Coppins Road mini-roundabout (first exit) and its zebra crossing, right at the St Osyth Road mini-roundabout,
the first exit at the Alton Park Road mini-roundabout, Anchor Road (pulling up and moving off), Old Road south, Rosemary
Road West, Pier Avenue, left at the Rosemary Road lights, left into Hayes Road, left out on to Carnarvon Road, and the
roundabout back on to Wellesley Road.

| # | Challenge (type) | Where (lat, lon) | Road users | Right answer | Evidence |
|---|---|---|---|---|---|
| 1 | Roundabout, left turn (first exit) | Wellesley Road at the Carnarvon Road roundabout (51.794472, 1.151997) | A green car coming round from Carnarvon Road, on the right | Mirrors, signal left; look right, give way; look right again, go | Wellesley Road 22 (routepov.com); every list's roundabout |
| 2 | Mini-roundabout, left turn (first exit) | Old Road at the Coppins Road mini-roundabout (51.796907, 1.149648) | A red car coming along Coppins Road, on the right | Mirrors, signal left; look right, give way; look right again, go | Old Road 16 (routepov.com); "Olivers Rd Left Old Rd 2nd roundabout ahead" (list) |
| 3 | Zebra crossing | Old Road, the zebra crossing by Page Road (51.794304, 1.148279) | A pedestrian crossing from the car's left | Interior mirror, slow down; wait; look both ways, go | Old Road 16 (routepov.com) |
| 4 | Mini-roundabout, left turn (first exit) | St Osyth Road at the Alton Park Road mini-roundabout (51.793080, 1.145784) | A blue car coming along St Osyth Road from the west, on the right | Mirrors, signal left; look right, give way; look right again, go | St Osyth Road 18 (routepov.com); "Alton Park Rd Roundabout left St Osyth Rd" (list) |
| 5 | Pulling up on the left | Anchor Road, east of Upper Park Road (51.791794, 1.145655) | None close | Choose the straight, mirrors, signal; handbrake, neutral, cancel signal | "Right Anchor Rd", "Left Anchor Rd" (list) |
| 6 | Moving off | Anchor Road, from the kerb (51.791794, 1.145655) | A cyclist coming along from behind | Mirror and blind spot, wait; again, go | As 5 |
| 7 | Traffic lights, left turn | Rosemary Road at the Jackson Road lights (51.790107, 1.151090) | None (red, then green) | Interior and left mirrors, signal left, slow down; wait; look both ways, go | "Pier Avenue Left Rosemary Rd Ahead T/L" (list) |
| 8 | Emerging, left turn | The end of Hayes Road, left on to Carnarvon Road (51.793619, 1.153245) | A white car coming along Carnarvon Road from the right | Mirrors, signal left; look right, give way; look right and left, go | Carnarvon Road 25 (routepov.com); "Left Hayes Rd Left Carnarvon Rd" in every list |

**The mix** (point 7): a roundabout (1), two mini-roundabouts (2, 4), a zebra crossing (3), the pull-up and move-off pair
(5, 6), traffic lights (7) and emerging left (8). Not on this route: emerging right and a right turn across oncoming
traffic (route 1 has both).

**Known junctions**: 5 of 8: the Carnarvon Road roundabout (1), the Coppins Road mini-roundabout (2), the Alton Park
Road mini-roundabout (4), the Rosemary Road lights (7), Hayes Road and Carnarvon Road (8).

**Overlap**: 92% of 2.9 km on confirmed or likely roads (Old Road 0.62 km, Wellesley Road 0.56 km, Hayes Road 0.42 km,
Anchor Road 0.34 km, Alton Park Road 0.23 km, St Osyth Road 0.18 km, Olivers Road 0.17 km, Pier Avenue, Rosemary Road,
Carnarvon Road). Not named by any source: Rosemary Road West (0.18 km).

### Checker

`node tools/centres/check_route.mjs clacton-on-sea-2`: 2.9 km, 92% on confirmed or likely roads, 5 of 8 at known
junctions, spacing met (the closest pair 303 m apart). Passes.

### Choices

- **Why this route.** The evidence's west side, as the published lists take it: Wellesley Road north, Olivers Road, Old
  Road and its two mini-roundabouts, St Osyth Road, Alton Park Road and Anchor Road, then back by the town centre and
  Hayes Road, the way back in that every list uses.
- **Not challenges, driven**: the St Osyth Road mini-roundabout (right turn; 165 m after the zebra, too close for a
  challenge of its own), the end of Anchor Road (right on to Old Road) and the Rosemary Road West mini-roundabout, both
  within 300 m of the pull-up and the lights.
- **Real layout** (point 3): the Coppins Road and Alton Park Road mini-roundabouts have three arms each; the exit taken
  is the first. From Wellesley Road south, Wellesley Road north is the first exit (St Andrew's Road comes in only).
- **Shared roads** (point 6): both routes use Wellesley Road by the centre and the Carnarvon Road roundabout, from
  different arms: route 1 comes in from Carnarvon Road (first exit, Wellesley Road south); route 2 comes in from
  Wellesley Road south (first exit, Wellesley Road north). Route 2's Hayes Road comes on to Carnarvon Road north of route
  1's signal crossing, going the same way, with no challenge shared.

### Drive results

`CENTRE=clacton-on-sea ROUTES=clacton-on-sea-2 npx vitest run tests/unit/decisionDrive.centre.test.ts`: 6 of 6.

- Pattern 4: closest traffic 0.30 m (a car coming down Hayes Road past the car, between the cars parked there), longest
  stand 19.9 s (at the Alton Park Road mini-roundabout, waiting for the blue car).
- Pattern 14: closest traffic 0.66 m (Hayes Road again), longest stand 20.0 s (the same mini-roundabout).

## Still to do

Played in the app and every paused picture checked (camera angles are first choices), the start on Wellesley Road
confirmed on site, then staging and the owner's drive.
