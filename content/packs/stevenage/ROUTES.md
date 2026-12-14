# Stevenage decision routes

One "Decisions only" practice route from the Stevenage test centre, 3 Drapers Way, Stevenage SG1 3DT (gov.uk's Find a
driving test centre, searched for SG1 3DT on 14 December 2026: car tests). A requested centre (Premium), built on 14
December 2026 to the owner's review standard (`../OWNER_REVIEW_STANDARD.md`), from OpenStreetMap data and the published
evidence in `content/sources/pass2/stevenage-evidence.json`. A practice route, not a confirmed test route. How it was
chosen and built: `HOW_WE_BUILT_IT.md`. Route map: `content/sources/pass2/stevenage/stevenage-route-1.png`.

**Route 2 follows later** (the owner's decision, 14 December 2026: route 1 first). Its design is in
`HOW_WE_BUILT_IT.md`: an east loop by Lytton Way, Sish Lane, Barclay Crescent, Haycroft Road and Letchmore Road, with the
signal crossing on Sish Lane, the challenge type route 1 lacks.

**The address.** gov.uk gives 3 Drapers Way and a map pin at 51.910868, -0.208556, on Drapers Way between Primett Road
and High Street. routepov.com's recorded tests and the published lists agree (Drapers Way on 9 of 9 recorded tests; the
lists start "DTC ... Primett Rd"). Not moved.

**Start and finish.** OpenStreetMap does not tag the centre. The published lists leave from and come back to Primett
Road just south of Drapers Way, where a public car park lies on the west side of Primett Road, 50 m from the pin: a
one-way aisle (way 141257191) with one way in and out on Primett Road (way 141257156, at 51.910431, -0.208840).
Satellite imagery (Esri World Imagery) viewed, not kept. So:

- **Departure**: the car starts on the east side of the car park's aisle at 51.910518, -0.209063, facing the way out,
  and leaves on to Primett Road at 51.910431, -0.208840.
- **Return**: by Drapers Way and Primett Road, right into the same way in, finishing on the aisle beyond it at
  51.910210, -0.208738 (not on the stretch it starts on).

`osm-patches.json` names the three unnamed car park ways "Driving Test Centre" so the planner can use them. No street
imagery or instructor footage could be viewed here: *that the cars wait in this car park, and where, is to confirm on
site.*

## Evidence (the owner's standard, point 1)

- **gov.uk** (s0): the address and the pin. Names no route.
- **routepov.com/centres/stevenage** (s1): nine GPS traces recorded on real tests from the centre (5.1 to 12 miles, 13
  to 31 minutes; routes last updated 3 November 2026). The roads they use most: Drapers Way 9 of 9, High Street 9,
  Lytton Way 9, James Way 7, Hitchin Road 6, Almonds Lane 5, Letchmore Road 5, Stevenage Road 5. The individual trace
  pages were not read.
- **The ten published lists** (s2: drivingtesttips.biz; the same ten on intensivelessons.co.uk, counted once). The lists
  DVSA once published, all from "DTC ... Primett Rd": out by Drapers Way to High Street (right to the Letchmore Road
  mini-roundabout, or left to the James Way mini-roundabout and the one-way system), or by Primett Road to Lytton Way;
  west by Bridge Road, Fairview Road, Torquay Crescent and Julian's Road; north by Hitchin Road and Martins Way; east
  and south into the new town. Old, but every list starts and ends at the current site.
- **YouTube** (s3 to s6; titles and descriptions from the search page only, the videos could not be opened): recorded
  tests and route drives from the centre, 2017 to 2026. No road is named in what could be read.
- **fskdriving.co.uk**: could not be reached from this machine.

7 confirmed and 57 likely roads, 7 confirmed and 9 likely junctions. **The roads the recorded tests use most are in the
route**: Drapers Way, High Street, Lytton Way and Letchmore Road. James Way's mini-roundabout is driven through; Hitchin
Road is touched on the Old Town one-way system. Almonds Lane and Stevenage Road lie 1.5 km and more to the north and
east, beyond a scene the engine can build round the centre with this route in it.

## Route 1: the Old Town and Fairview Road (scene `stevenage-route-1`, 3.3 km)

A loop south, west and north round the Old Town: left out of the car park on to Primett Road, right into Drapers Way,
right on to High Street, south over the zebra crossing and left with the road into Letchmore Road, right at the Pound
Avenue mini-roundabout (third exit), Letchmore Road south into Trinity Road, the Lytton Way roundabout (third exit,
north), Lytton Way north, left into Bridge Road, right at its end on to Fairview Road (pulling up and moving off), ahead
at the Torquay Crescent mini-roundabout, right at the Julian's Road mini-roundabout, Julian's Road east to the Old Town
one-way system, High Street south through the James Way mini-roundabout and the zebra crossing, right into Drapers Way,
left on to Primett Road, and right into the test centre car park.

| # | Challenge (type) | Where (lat, lon) | Road users | Right answer | Evidence |
|---|---|---|---|---|---|
| 1 | Leaving the test centre: emerging, left turn | The car park's way out, left on to Primett Road (51.910417, -0.208955) | A white car coming up Primett Road from the right | Mirrors, signal left; look right, give way; look right and left, go | gov.uk (the centre); s2: "DTC ... Primett Rd" |
| 2 | Mini-roundabout, right turn (third exit) | Letchmore Road at the Pound Avenue mini-roundabout (51.908834, -0.205871) | A red car coming up Letchmore Road, on the right, over the mini-roundabout | Mirrors, signal right, left-hand side in (a small mini-roundabout); look right, give way; look right again, go | s2: High Street to the Letchmore Road mini-roundabout; Letchmore Road on 5 of 9 tests (s1) |
| 3 | Roundabout, right turn (third exit) | Trinity Road at the Lytton Way roundabout (51.907573, -0.207830) | A green car coming round from Lytton Way, on the right | Mirrors, signal right, right-hand lane in and round; look right, give way; look right again, go; right signal until past Trinity Road, the exit before, then left | s2: Trinity Road and Lytton Way; Lytton Way on 9 of 9 tests (s1) |
| 4 | Emerging, right turn | The end of Bridge Road, right on to Fairview Road (51.910924, -0.214310) | A blue car coming down Fairview Road from the right | Mirrors, signal right; look right, give way; look right and left, go | s2: Bridge Road and Fairview Road |
| 5 | Pulling up on the left | Fairview Road, past Mayles Close (51.914556, -0.215130) | None close | Choose the straight, mirrors, signal; handbrake, neutral, cancel signal | s2: Fairview Road |
| 6 | Moving off | Fairview Road, from the stop (51.914556, -0.215130) | A cyclist coming along from behind | Mirror and blind spot, wait; again, go | s2: Fairview Road |
| 7 | Zebra crossing | High Street, the zebra crossing 40 m north of Drapers Way (51.911391, -0.208147) | A pedestrian stepping on from the car's left | Interior mirror, slow down; wait; look both ways, go | High Street on 9 of 9 tests (s1); s2 |
| 8 | Right turn across oncoming traffic | Primett Road, right into the test centre car park (51.910472, -0.208837) | A silver car coming up Primett Road towards the car | Mirrors, signal right; wait; look into the way in, go | gov.uk (the centre); s2: back to "DTC" by Primett Road |

**The mix** (rule 4): emerging left (1) and right (4), a mini-roundabout (2), a large roundabout (3), the pull-up and
move-off pair (5, 6), a zebra crossing (7) and a right turn across oncoming traffic (8). **No traffic lights**: the Old
Town has none on these roads. The nearest signals are the crossing on Sish Lane, which route 2 is designed to take, and
a crossing on North Road at the edge of the scene.

**The roundabout rules** (the owner's, this week). Challenge 3 is a third exit: the car takes the right-hand lane in
and round, and the text says so (the state at the line, the approach's explanation, and "Keep the right signal on until
you pass Trinity Road, the exit before yours, then signal left"). Challenge 2's mini-roundabout is under 70 m round: the
car keeps the left of its lane in, and the explanation says so.

**Known junctions** (rule 3): 6 of 8 by the checker: the centre's way in and out (1, 8), the High Street and Letchmore
Road mini-roundabout (2), the Lytton Way and Trinity Road roundabout (3), the end of Bridge Road (4), and for 7 the
James Way mini-roundabout, where the instruction is given (the zebra itself is 180 m on). Counted strictly, at the
junction where the decision is taken: 5 of 8 (1, 2, 3, 4, 8).

**Overlap** (rule 3): 98% of 3.3 km on confirmed or likely roads (High Street 725 m, Lytton Way 723 m, Fairview Road
519 m, Julian's Road 375 m, Bridge Road 298 m, Letchmore Road 172 m, Trinity Road 167 m, Drapers Way 141 m, and Primett
Road). Not named by any source: the car park's ways.

**Shared roads within the route.** Primett Road between the car park and Drapers Way, and Drapers Way, are driven both
ways (out north and east, back west and south). The decisions differ: the way out (1) on the first pass, the way in (8)
on the second. High Street is driven in two separate stretches (south of Drapers Way going out, north of it coming
back).

### Checker

`node tools/centres/check_route.mjs stevenage-1`: 3.3 km, 98% on confirmed or likely roads, 6 of 8 at known junctions,
spacing met (the closest pair 301 m apart). One note: no traffic lights (see the mix). Passes.

### Choices

- **Why this route.** Drapers Way, High Street and Lytton Way are on all nine recorded tests and Letchmore Road on five;
  the published lists go west by Bridge Road, Fairview Road and Julian's Road and come back through the Old Town one-way
  system and High Street.
- **The way back.** Both published ways back end "Drapers Way, Primett Road, DTC". The last challenge is the right turn
  into the car park; its instruction is given on Primett Road, 300 m after the zebra's, so the left turn out of Drapers
  Way just before it is driven without an instruction.
- **The zebra.** High Street has three zebra crossings on the route. The one north of Drapers Way is used, coming back:
  the one by the James Way mini-roundabout is 25 m past the mini-roundabout, too close for an approach on the move.
- **Not used.** The underpass link from Lytton Way to Primett Road (unnamed in OpenStreetMap, no source names it). The
  Old Town one-way system is tagged as a roundabout in OpenStreetMap but is 900 m round: the engine drives it as one-way
  streets, and no roundabout challenge is set on it.
- **Tuning.** See `HOW_WE_BUILT_IT.md`.

### Drives

`ROUTES=stevenage-1 npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=600000`: not yet passed (work in progress, 14 December 2026). First run: the plain drives passed; with traffic, pattern 4 failed (the green car 3.6 m past its point at the roundabout) and pattern 14 failed (a bus at the end of Bridge Road 0.2 m from the car). Both then changed (the green car waits; the end of Bridge Road kept quiet until the car is in it); the re-run was not finished. The route is not yet in `src/decision/routes/index.ts`.
