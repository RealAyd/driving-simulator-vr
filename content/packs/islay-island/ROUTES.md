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
| 5 | Emerging right: School Lane on to School Street | A grey car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 6 | Right turn across oncoming traffic: Shore Street into Hawthorn Lane | A blue car coming towards | Mirrors, signal right; wait; check the side road, turn |
| 7 | Emerging right: High Street on to Main Street | A red car from the right | Mirrors, signal right; look right, give way; look right and left, go |

**The mix:** emerging left (1), the pull-up and move-off pair (2, 3), a pedestrian stepping out (4), emerging right (5, 7) and a right turn across traffic (6). Seven challenges: no eighth fits 300 m from the others. Not here: lights, a roundabout, a mini-roundabout and a crossing (none in Bowmore).

### Checker

`node tools/centres/check_route.mjs islay-island-1`: 2.3 km; **68%** on likely roads (Low Road 348 m, Moss Road 345 m, High Street 268 m, Hawthorn Lane 225 m, School Street 220 m, Shore Street 218 m, Jamieson Street 187 m, Main Street 185 m); 3 of 7 at known junctions
(Jamieson Street and Main Street; School Lane and School Street; High Street and Main Street). All rules met, with seven challenges as allowed where eight do not fit.

### Drives

`ROUTES=islay-island-1 npx vitest run tests/unit/decisionDrive.centre.test.ts` and `ALONE=islay-island-1 npx vitest run tests/unit/decisionDrive.alone.test.ts`: all four drives (the right answers, traffic patterns 4 and 14, Skip ahead) and the drive alone pass, run after the last change (23 December 2026).
