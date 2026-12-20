# Stevenage decision routes

Two "Decisions only" practice routes from the Stevenage test centre, 3 Drapers Way, Stevenage SG1 3DT (gov.uk's Find a
driving test centre, searched for SG1 3DT on 14 December 2026: car tests). A requested centre (Premium), built on 14
December 2026 to the owner's review standard (`../OWNER_REVIEW_STANDARD.md`), from OpenStreetMap data and the published
evidence in `content/sources/pass2/stevenage-evidence.json`. A practice route, not a confirmed test route. How they were
chosen and built: `HOW_WE_BUILT_IT.md`. Route map: `content/sources/pass2/stevenage/stevenage-route-1.png`.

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

`ROUTES=stevenage-1 npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=600000`: 6 of 6 passed (15 December 2026): authoring rules, plan clear of parked cars, clean drive, traffic patterns 4 and 14, Skip ahead. The first run had failed both traffic patterns; the ring car at the Lytton Way roundabout now waits, and the bus has a quiet start at the end of Bridge Road.

## Route 2: Sish Lane and Haycroft Road (scene `stevenage-route-2`, 3.1 km)

Built on 16 December 2026 to the owner's brief for route 2s: variety beside route 1, fewer shared places, and a new
situation wherever a place is shared. An east loop, the one route 1's design notes planned: right out of the car park,
Primett Road south to the Lytton Way roundabout (first exit, no challenge), Trinity Road and Sish Lane east through the
signal crossing, left into Barclay Crescent, Haycroft Road west to the Letchmore Road mini-roundabout, Letchmore Road
south-west through the Pound Avenue mini-roundabout, High Street north over the zebra by Letchmore Road, left into
Drapers Way, left at its end on to Primett Road, and right into the car park.

**What route 1 does.** Roads: the car park, Primett Road and Drapers Way, High Street (the Old Town), Letchmore Road,
Trinity Road, Lytton Way north, Bridge Road, Fairview Road, Julian's Road. Junctions: the car park's way out (left) and
in (right), the Pound Avenue mini-roundabout (from High Street, third exit), the Lytton Way roundabout (from Trinity
Road, third exit), the end of Bridge Road, the Torquay Crescent and Julian's Road mini-roundabouts, the High Street zebra
north of Drapers Way. Challenge types: emerging left and right, a mini-roundabout, a roundabout, pulling up and moving
off with a cyclist, a zebra, a right turn across an oncoming car. No traffic lights.

| # | Challenge | Where | What it tests | Evidence |
|---|---|---|---|---|
| 1 | Leaving the test centre: emerging, right turn | The car park's way out, right on to Primett Road | Looking both ways; a cyclist coming up from the right in the near lane: give way, then go | The centre's way in and out (confirmed) |
| 2 | Pedestrian crossing at the lights | Sish Lane, the signal crossing past Pike End | Red, someone crossing: stop; green and clear: go, no signal | Sish Lane (likely) |
| 3 | Left turn, someone crossing the side road | Sish Lane, left into Barclay Crescent | Someone walking across the end of Barclay Crescent: they have priority, wait short of the turn, then go | Sish Lane and Barclay Crescent (likely) |
| 4 | Pulling up on the left | Haycroft Road, past Barclay Crescent | Choosing the place, clear of the junction | Haycroft Road (likely) |
| 5 | Moving off | Haycroft Road | A blue car pulling out to come past from behind | Haycroft Road (likely) |
| 6 | Mini-roundabout, left turn | Haycroft Road at the Letchmore Road mini-roundabout | A white car coming down Letchmore Road from the right: give way, then go | Letchmore Road and Haycroft Road mini-roundabout (confirmed) |
| 7 | Zebra crossing | High Street, the zebra by Letchmore Road, just round the bend | Someone on the zebra as the car comes round the bend: slow, stop, then go | High Street (confirmed) |
| 8 | Emerging left | The end of Drapers Way, left on to Primett Road | A silver car coming from the left, going straight on in the far lane: not in your way, so go (waiting is the fault) | Drapers Way and Primett Road (likely) |

**Places shared with route 1, and what changes there.**

- The car park's way out (both routes' challenge 1, the only way out): route 1 turns left and gives way to a white car
  from the right; route 2 turns right, looks both ways and gives way to a cyclist.
- The Lytton Way roundabout: route 1's challenge 3 (from Trinity Road, third exit); route 2 drives through it from
  Primett Road, first exit, with no challenge.
- Trinity Road and Letchmore Road between the Pound Avenue mini-roundabout and Trinity Road: driven by both, the other
  way, no challenge on route 2.
- The Pound Avenue mini-roundabout: route 1's challenge 2 (from High Street, third exit); route 2 comes from the other
  arm, also the third exit, with no challenge (the Letchmore Road mini-roundabout, 180 m before, is route 2's).
- High Street: route 1's zebra is the one north of Drapers Way; route 2's is a different one, by Letchmore Road, just
  round a bend.
- Drapers Way, Primett Road and the right turn into the car park (the way back for both): route 1's challenge 8 is the
  right turn in with an oncoming car; route 2's last challenge is the end of Drapers Way, before it, and the turn in is
  driven with no challenge.

New to route 2: Sish Lane and its signal crossing (the first traffic lights at this centre), Barclay Crescent, Haycroft
Road and the Letchmore Road mini-roundabout.

### The checker (`node tools/centres/check_route.mjs stevenage-2`)

```
stevenage-2 (Stevenage: Sish Lane and Haycroft Road): 3.1 km
  On confirmed or likely roads: 96%
  Roads: Sish Lane 817 m, Haycroft Road 705 m, Barclay Crescent 303 m, Primett Road 288 m, High Street 262 m, Letchmore Road 258 m, Trinity Road 169 m, Lytton Way 121 m
  1. leave-test-centre            emerging-right             0 m  at The centre's way in and out, Primett Road
  2. sish-crossing                lights+crossing          801 m (+801)
  3. barclay-left                 other                   1331 m (+530)  at Sish Lane and Barclay Crescent
  4. haycroft-pull-up             pull-up                 1701 m (+370)
  5. haycroft-move-off            move-off                1763 m (+62)
  6. haycroft-mini                mini-roundabout         2303 m (+541)  at Letchmore Road and Haycroft Road mini-roundabout
  7. high-street-zebra            crossing                2644 m (+340)  at High Street and Letchmore Road mini-roundabout
  8. drapers-left                 emerging-left           2950 m (+306)  at Drapers Way and Primett Road (end of Drapers Way)
  At known junctions: 5 of 8
  Mix: not on this route: roundabout, right-turn (allowed where the area lacks one, or the centre's other route has it; say so in ROUTES.md)

Known junctions used: The centre's way in and out, Primett Road (stevenage-2); Sish Lane and Barclay Crescent (stevenage-2); Letchmore Road and Haycroft Road mini-roundabout (stevenage-2); High Street and Letchmore Road mini-roundabout (stevenage-2); Drapers Way and Primett Road (end of Drapers Way) (stevenage-2)
```

No rule unmet: 96% of the length on confirmed or likely roads (the bar is 50%), 5 of 8 challenges at known junctions
(the bar is 2; challenge 7 counts by the Pound Avenue mini-roundabout nearby, so 4 strictly).

- **Mix, not on this route**: a roundabout and a right turn across oncoming traffic. Route 1 has both (its challenges 3
  and 8); route 2 has the traffic lights route 1 lacks.

### Drives

`CENTRE=stevenage ROUTES=stevenage-2 npx vitest run tests/unit/decisionDrive.centre.test.ts` (16 December 2026): 6 of
6 passed: the authoring rules; the planned way and every road user's clear of parked cars; driven with the right answers
to a pass, each pause as depicted, nothing hit, never off the road; with background traffic, patterns 4 and 14; and
with Skip ahead. Sish Lane is kept clear of traffic from the crossing to Barclay Crescent while the car drives it: with
traffic, a car coming out round the cars parked on its far side met the car there. `npx vitest run
tests/unit/decision.test.ts` passes.
