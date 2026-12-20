# Glasgow (Baillieston) decision routes

Two "Decisions only" practice routes from the Glasgow (Baillieston) test centre, 341 Springhill Parkway, Business Park,
Glasgow G69 6GA. A requested centre (Premium), built on 15 December 2026 to the owner's review standard
(`../OWNER_REVIEW_STANDARD.md`), from OpenStreetMap data and the published evidence in
`content/sources/pass2/glasgow-baillieston-evidence.json`. A practice route, not a confirmed test route. How they were
chosen and built: `HOW_WE_BUILT_IT.md`.

**The address.** routepov.com's centre page gives 341 Springhill Parkway, G69 6GA, the postcode in the centre list,
whose position (55.86076, -4.11246) is in the business park north of Springhill Parkway. gov.uk's finder was not
re-run on this build: *to confirm*. Not moved (the recorded traces were updated 29 August 2026).

**Start and finish.** OpenStreetMap does not tag the centre. Parkway Court (way 82494352) is the business park's road
off Springhill Parkway, 30 m west of the position. So:

- **Departure**: the car starts on Parkway Court at 55.861018, -4.112869, facing Springhill Parkway, and turns right
  on to it at 55.860595, -4.112985.
- **Return**: along Springhill Parkway from the east, right into Parkway Court, finishing at 55.861203, -4.112867.

No street imagery could be viewed here: *where the test cars wait is to confirm on site.* No map fixes were needed (no
`osm-patches.json`).

## Evidence (the owner's standard, point 1)

- **routepov.com/centres/glasgow-baillieston** (s1): fifteen GPS traces recorded on real tests from the centre (5.1 to
  9.3 miles, 13 to 23 minutes). The roads they use most: Springhill Parkway 15 of 15, Easterhouse Road 14, Edinburgh
  Road 12, Westerhouse Road 9, Gartcosh Road 7, Auchinlea Road 6, Commonhead Road 6, Dungeonhill Road 6. The individual
  trace pages were not read.
- Pass 1's other finds are template or paid pages (not used).

One source, so every road is *likely*, none confirmed: 5 roads placed, and 5 junctions where two of the traced roads
meet (judged from the map; the source names roads, not junctions). **The three roads the recorded tests use most make
up the route**: Springhill Parkway, Edinburgh Road and Easterhouse Road. Westerhouse Road, Auchinlea Road, Gartcosh
Road, Commonhead Road and Dungeonhill Road lie north of the M8, for route 2.

## Route 1: Edinburgh Road and Easterhouse Road (scene `glasgow-baillieston-route-1`, 3.0 km)

A loop west, south and east: right out of Parkway Court on to Springhill Parkway, ahead at its roundabout with
Springhill Drive North and South (second exit), Springhill Parkway north-west to its end, left on to Edinburgh Road
(the A8, eastbound), through the Springcroft Drive lights, left at the Easterhouse Road lights, Easterhouse Road north
over the signal crossing to the Rhindmuir Road loop, Springcroft Road north-west (pulling up and moving off past
Springcroft Avenue), ahead at the roundabout at Springhill Parkway's east end, Springhill Parkway west, and right back
into Parkway Court.

| # | Challenge (type) | Where (lat, lon) | Road users | Right answer | Evidence |
|---|---|---|---|---|---|
| 1 | Leaving the test centre: emerging, right turn | The end of Parkway Court, right on to Springhill Parkway (55.860595, -4.112985) | A white car coming along Springhill Parkway from the right | Mirrors, signal right; look right, wait; look both ways, go | s1: Springhill Parkway 15/15 |
| 2 | Roundabout, ahead | Springhill Parkway at its roundabout with Springhill Drive North and South (55.860412, -4.118541) | A green car coming round from Springhill Drive North | Interior mirror, no signal; look right, wait; look right, go | s1: Springhill Parkway 15/15 |
| 3 | Emerging, left turn | The end of Springhill Parkway, left on to Edinburgh Road (55.857876, -4.125071) | A blue car coming along Edinburgh Road from the right at 40 mph | Mirrors, signal left; look right, wait; look both ways, go | s1: both roads |
| 4 | Traffic lights, left turn | Edinburgh Road at the Easterhouse Road lights (55.854531, -4.111777) | Red, then green | Mirrors, signal left, slow; wait; left mirror and look left, go | s1: both roads |
| 5 | Pedestrian crossing at the traffic lights | Easterhouse Road, the signal crossing south of Rhindmuir Road (55.856996, -4.107580) | A pedestrian crossing on the red | Interior mirror, slow; wait; check both ways, go | s1: Easterhouse Road 14/15 |
| 6 | Pulling up on the left | Springcroft Road, past Springcroft Avenue (55.858436, -4.110354) | None close | Choose the straight, mirrors, signal; handbrake, neutral, cancel | Map (not named by the source) |
| 7 | Moving off | Springcroft Road, from the stop (55.858436, -4.110354) | A cyclist coming along from behind | Mirror and blind spot, wait; again, go | Map (not named by the source) |
| 8 | Right turn across oncoming traffic | Springhill Parkway, right into Parkway Court (55.860498, -4.112848) | A silver car coming along Springhill Parkway towards the car | Mirrors, signal right; wait; look into Parkway Court, go | s1: Springhill Parkway 15/15 |

**The mix** (rule 4): emerging right (1) and left (3), a roundabout (2), traffic lights (4), a signal crossing (5), the
pull-up and move-off pair (6, 7) and a right turn across oncoming traffic (8). **No mini-roundabout**: there is none on
the traced roads near the centre (the nearest, on Springhill Road, is 1.2 km south-west, off the traced roads).

**Known junctions** (rule 3): 5 of 8 by the checker: the centre's way in and out (1, 8), Springhill Parkway at Edinburgh
Road (3), the Easterhouse Road lights (4) and the signal crossing on Easterhouse Road (5).

**Overlap** (rule 3): 75% of 3.0 km on likely roads (Springhill Parkway 931 m, Edinburgh Road 884 m, Easterhouse Road
412 m). Not named by the source: Springcroft Road (438 m), Parkway Court and the roundabouts' rings.

**Why Springcroft Road, not Easterhouse Road north.** The first design went on up Easterhouse Road past the Brodie
Drive lights to Springhill Parkway (89% on likely roads). In the headless drive the car could not leave the Rhindmuir
Road loop north on to Easterhouse Road without touching either the kerb or the bollard on the splitter island there
(the engine draws the lane under 2 m wide at that point). Springcroft Road leaves the loop on its west side, cleanly.

### Checks

`node tools/centres/check_route.mjs glasgow-baillieston-1`: 3.0 km, 75% on likely roads, 5 of 8 at known junctions,
spacing met (the closest pair 304 m apart, apart from the pull-up and move-off pair); not on the route: a
mini-roundabout (see above).

### Drives

`ROUTES=glasgow-baillieston-1 npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=600000`: 6 of 6 passed (15 December 2026):
authoring rules, plan clear of parked cars, clean drive, traffic patterns 4 and 14, Skip ahead. Fixes on the way:
the ring car's path starts past a car parked on Springhill Drive North, and the car's line is shifted out from the
bollards on the splitter islands and the kerb corners at the Springhill Parkway roundabouts and the Rhindmuir Road loop.

## Route 2: Easterhouse and Westerhouse Road (scene `glasgow-baillieston-route-2`, 3.9 km)

Built on 16 December 2026 to the owner's brief for route 2s: variety beside route 1, fewer shared places, and a new
situation wherever a place is shared. North over the M8, as route 1's notes planned: left out of Parkway Court, east
on Springhill Parkway round its east roundabout to the Easterhouse Road lights, left over the Jimmy Young Bridge,
Easterhouse Road north to Westerhouse Road (9 of 15 traces), west to Bogbain Road, Wardie Road, Baldinnie Road,
Aberdalgie Road back to Easterhouse Road, south over the bridge, right at the lights into Springhill Parkway, and
right into Parkway Court. Auchinlea Road (6 of 15) lies 300 m further west, past the Bogbain Road turn: the way back
from it to Easterhouse Road is a maze of estate roads, so the loop turns south at Bogbain Road instead.

**What route 1 does.** Roads: Parkway Court, Springhill Parkway west of the centre, Edinburgh Road, Easterhouse Road
south of the M8, the Rhindmuir Road loop, Springcroft Road. Junctions: Parkway Court out (right) and in (right), the
Springhill Drive roundabout, the end of Springhill Parkway at Edinburgh Road, the Easterhouse Road lights on Edinburgh
Road, the signal crossing on Easterhouse Road, the roundabout at Springhill Parkway's east end (driven through).
Challenge types: emerging right and left, a roundabout, lights, a signal crossing, pulling up and moving off with a
cyclist, a right turn across an oncoming car.

| # | Challenge | Where | What it tests | Evidence |
|---|---|---|---|---|
| 1 | Leaving the test centre: emerging, left turn | The end of Parkway Court, left on to Springhill Parkway | A silver car coming from the left, going straight on in the far lane: not in your way, so go (waiting is the fault) | The centre's way in and out (likely) |
| 2 | Traffic lights, left turn, a cyclist ahead | Springhill Parkway at the Easterhouse Road lights, left | Red, a cyclist waiting at the line: stop behind; green, the cyclist moves off first: go once they are clear, keeping back | The Springhill Parkway lights on Easterhouse Road (likely) |
| 3 | Pulling up on the left | Westerhouse Road, past Easterhouse Road | Choosing the place, clear of the junction | Westerhouse Road (likely) |
| 4 | Moving off | Westerhouse Road | A blue car pulling out to come past from behind | Westerhouse Road (likely) |
| 5 | Left turn, a car waiting opposite | Westerhouse Road, left into Bogbain Road | A car coming the other way, waiting to turn right into Bogbain Road: it gives way to you, so go (waiting is the fault) | Westerhouse Road (likely) |
| 6 | Emerging right | The end of Baldinnie Road, right on to Aberdalgie Road | Looking both ways; a white car coming from the left in the lane being joined: give way, then go | Map only |
| 7 | Traffic lights, right turn | Easterhouse Road at the Springhill Parkway lights, right into Springhill Parkway | Green, an oncoming car going ahead: wait in the junction, then go | The Springhill Parkway lights on Easterhouse Road (likely) |
| 8 | Right turn, someone crossing the side road | Springhill Parkway, right into Parkway Court | No oncoming traffic; someone walking across the end of Parkway Court: give way to them, then go | The centre's way in and out (likely) |

**Places shared with route 1, and what changes there.**

- Parkway Court's end on Springhill Parkway, going out (the only way out): route 1 turns right and gives way to a car
  from the right; route 2 turns left, with a car from the left that it does not wait for.
- Parkway Court's end, coming back (the only way back): route 1 waits for an oncoming car; route 2 has none and gives
  way to someone crossing the end of Parkway Court.
- Springhill Parkway between Parkway Court and its east roundabout, and that roundabout: driven by both, no challenge.

New to route 2: everything north of the M8, the Easterhouse Road lights at Springhill Parkway (both ways), the bridge.

**Engine note (for whoever builds the next route here).** The car follows the route's line by its progress along it,
searching near where it was; a route point (an `endAt`) nearer a later pass of the same road than the first is placed
on the later pass, and every challenge after it then waits for it. Route 2's first `endAt` had to be on its own lane,
not between the two, as Springhill Parkway is driven both ways beside Parkway Court.

### The checker (`node tools/centres/check_route.mjs glasgow-baillieston-2`)

```
glasgow-baillieston-2 (Glasgow (Baillieston): Easterhouse and Westerhouse Road): 3.9 km
  On confirmed or likely roads: 58%
  Roads: Easterhouse Road 817 m, Westerhouse Road 749 m, Springhill Parkway 700 m, Baldinnie Road 508 m, Aberdalgie Road 349 m, Wardie Road 277 m, The Jimmy Young Bridge 152 m, Bogbain Road 146 m
  1. leave-test-centre            emerging-left              0 m  at Parkway Court and Springhill Parkway, the centre's way in and out
  2. springhill-lights            lights                   332 m (+332)  at The Springhill Parkway lights on Easterhouse Road
  3. westerhouse-pull-up          pull-up                 1250 m (+918)
  4. westerhouse-move-off         move-off                1322 m (+71)
  5. bogbain-left                 other                   1830 m (+508)
  6. baldinnie-right              emerging-right          2772 m (+943)
  7. easterhouse-right            lights+right-turn       3380 m (+608)  at The Springhill Parkway lights on Easterhouse Road
  8. parkway-court-right          right-turn              3789 m (+409)  at Parkway Court and Springhill Parkway, the centre's way in and out
  At known junctions: 4 of 8
  Mix: not on this route: roundabout, mini-roundabout, crossing (allowed where the area lacks one, or the centre's other route has it; say so in ROUTES.md)

Known junctions used: Parkway Court and Springhill Parkway, the centre's way in and out (glasgow-baillieston-2); The Springhill Parkway lights on Easterhouse Road (glasgow-baillieston-2)
```

No rule unmet: 58% of the length on likely roads (the bar is 50%), 4 of 8 challenges at known junctions (the bar is 2).

- **Mix, not on this route**: a roundabout and a signal crossing (route 1 has both, its challenges 2 and 5; route 2's
  two roundabouts are driven through with no challenge, each too close to a challenge for the 300 m spacing), and a
  mini-roundabout (none in the area; route 1 has none either).
- **Not named by the source**: Baldinnie Road (508 m), Aberdalgie Road (349 m), Wardie Road (277 m), Bogbain Road
  (146 m): the way back from Westerhouse Road to Easterhouse Road.

### Drives

`CENTRE=glasgow-baillieston ROUTES=glasgow-baillieston-2 npx vitest run tests/unit/decisionDrive.centre.test.ts` (16
December 2026): 6 of 6 passed: the authoring rules; the planned way and every road user's clear of parked cars; driven
with the right answers to a pass, each pause as depicted, nothing hit, never off the road; with background traffic,
patterns 4 and 14; and with Skip ahead. `npx vitest run tests/unit/decision.test.ts` passes.
