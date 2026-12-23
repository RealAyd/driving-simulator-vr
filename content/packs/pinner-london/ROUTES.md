# Pinner (London) decision route

One "Decisions only" practice route (the build-all order, 21 December 2026, row 13) from the Pinner test centre,
221 Tolcarne Drive, Pinner HA5 2DZ (DVSA's postcode; gov.uk's centre finder could not be opened from this machine:
*to recheck there*). Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/pinner-london-evidence.json`, December 2026. A practice route, not a confirmed test route. How it
was chosen and built: `HOW_WE_BUILT_IT.md`.

**The site.** All 9 of routepov.com's recorded test traces start at the position we were given, on the arm of Tolcarne
Drive east of its bend. The route starts and finishes there.

**Evidence.** One source names roads: routepov.com's 9 recorded traces (Chamberlain Way, Cuckoo Hill and Tolcarne Drive
9, Pinner Green 7, Eastcote Road and High Road Eastcote 6, Joel Street and Pinner Road 5). So every road is *likely*,
none *confirmed*.

## Cuckoo Hill and Joel Street (scene `pinner-london-route-1`, 4.2 km)

Out of the test centre's arm on to Tolcarne Drive, Chamberlain Way, right on to Cuckoo Hill, High Road Eastcote, right
at the Joel Street mini-roundabout, south down Joel Street, left on to Tolcarne Drive and back into the arm.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Leaving the test centre: emerging left on to Tolcarne Drive | A white car from the right | Mirrors, signal left; look right, give way; look right and left, go |
| 2 | Emerging right: Chamberlain Way on to Cuckoo Hill | A red car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 3 | Pull up on High Road Eastcote | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 4 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 5 | Mini-roundabout, right turn: High Road Eastcote on to Joel Street | A black car from the right | Mirrors, signal right; look right, give way; look right again, go |
| 6 | Pedestrian stepping out: Joel Street | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 7 | Zebra crossing: Joel Street by Tolcarne Drive | A pedestrian on the zebra | Slow, stop at the line; go once across |
| 8 | Left turn, someone crossing the side road: Tolcarne Drive into the test centre's arm | A pedestrian crossing the arm's mouth | Mirrors, signal left; wait; look in, go |

**The mix** (rule 4): emerging left (1) and right (2), the pull-up and move-off pair (3, 4), a mini-roundabout (5), a
pedestrian stepping out (6), a zebra (7), a turn with someone crossing (8). **Not here: traffic lights, a roundabout
and a right turn across traffic**: the traced roads near the centre have none on a loop of the usual length.

**Known junctions** (4 of 8): the test centre's arm (1, 8), Chamberlain Way at Cuckoo Hill (2), the High Road
Eastcote and Joel Street mini-roundabout (5), each *our reading* (traced roads meet there).

### Checker

`node tools/centres/check_route.mjs pinner-london-1`: 4.2 km; **99%** on likely roads; **4 of 8 at known junctions**;
spacing met (closest 325 m, the pull-up and move-off pair aside). All rules met.

### Drive

`ROUTES=pinner-london-1 npx vitest run tests/unit/decisionDrive.centre.test.ts`: **6 of 6**. **Listed.**

Fixed on the way (in the route): the white car's path moved 0.3 m out from the parked cars on Tolcarne Drive; the
cyclist starts behind the car; Cuckoo Hill's instruction comes at Tolcarne Drive's bend with a quiet circle there
(traffic pattern 4 met the car head on on the bend); a quiet circle at the Joel Street and Tolcarne Drive turn until
the car is through (pattern 14 stood there); the quiet circle at the arm's mouth trimmed to the mouth (pattern 14 had a
car waiting on Tolcarne Drive inside it).
