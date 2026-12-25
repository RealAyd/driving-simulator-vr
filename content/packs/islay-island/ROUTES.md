# Islay Island decision route

One "Decisions only" practice route (the build-all order, row 269) from the Islay Island test centre, Council Offices, Jamieson Street, Bowmore, PA43 7HL
(checked on gov.uk's centre finder, 23 December 2026). Built from OpenStreetMap data and
`content/sources/pass2/islay-island-evidence.json`, December 2026. A practice route, not a confirmed test route. How it was
chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** No recorded traces. One source names roads: a published route list (drivingtesttips.biz), undated. Roads it names: Main Street, Shore Street, Jamieson Street, High Street, School Street, School Lane, Flora Street, Moss Road.
So every road is *likely*, none *confirmed*. The junctions are our own reading of where those roads meet.

## Main Street and Moss Road (scene `islay-island-route-1`, 2.3 km): ready

Jamieson Street, left down Main Street, Low Road, right on to Moss Road, left on to Flora Street, right by School Lane and School Street to Shore Street, right into Hawthorn Lane, right along High Street, and right by Main Street to Jamieson Street.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Emerging left: Jamieson Street on to Main Street | A white car from the right | Mirrors, signal left; look right, give way; look right and left, go |
| 2 | Pull up on Low Road | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 3 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 4 | Pedestrian stepping out: Moss Road | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 5 | Emerging left: Moss Road on to Flora Street | A grey car from the right | Mirrors, signal left; look right, give way; look right and left, go |
| 6 | Pedestrian stepping out: School Street | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 7 | Right turn across oncoming traffic: Shore Street into Hawthorn Lane | A blue car coming towards | Mirrors, signal right; wait; check the side road, turn |
| 8 | Emerging right: High Street on to Main Street | A red car from the right | Mirrors, signal right; look right, give way; look right and left, go |

**The mix:** emerging left (1, 5), the pull-up and move-off pair (2, 3), pedestrians stepping out (4, 6), a right turn across traffic (7) and emerging right (8). Not here: lights, a roundabout, a mini-roundabout and a crossing (none in Bowmore).

### Checker

`node tools/centres/check_route.mjs islay-island-1`: 2.3 km; **68%** on likely roads (Low Road 348 m, Moss Road 345 m, High Street 268 m, Hawthorn Lane 225 m, School Street 220 m, Shore Street 218 m, Jamieson Street 187 m, Main Street 185 m); 3 of 8 at known junctions
(Jamieson Street and Main Street; High Street and Main Street). 1 and 2, and 4 and 5, are 262 m apart (below).

### Drives

`ROUTES=islay-island-1 npx vitest run tests/unit/decisionDrive.centre.test.ts` and `ALONE=islay-island-1 npx vitest run tests/unit/decisionDrive.alone.test.ts`: all four drives (the right answers, traffic patterns 4 and 14, Skip ahead) and the drive alone pass, run after the last change (23 December 2026).

### After the review, 25 December 2026

Challenges 4 and 5 are 262 m apart, not 300: the person steps out further along Moss Road, so the words come after the turn into it.

The car pulls up (2) before Low Road narrows to one lane (3.5 m): at the old place a car at the kerb left others 1.3 m. Challenges 1 and 2 are now 262 m apart, not 300: there is no other wide, straight kerb on this road.
