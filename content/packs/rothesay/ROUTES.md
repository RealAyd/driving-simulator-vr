# Rothesay decision route

One "Decisions only" practice route (the build-all order, row 283) from the Rothesay test centre, 9 King Street, Rothesay, PA20 0DG
(checked on gov.uk's centre finder, 23 December 2026). Built from OpenStreetMap data and
`content/sources/pass2/rothesay-evidence.json`, December 2026. A practice route, not a confirmed test route. How it was
chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: 17 recorded traces (routepov.com). Roads used most: High Street and Mill Street 12, Barone Road and King Street 10, Battery Place, Craigmore Road, East Princes Street and Mountstuart Road 8.
So every road is *likely*, none *confirmed*. The junctions are our own reading of where those roads meet.

## Battery Place and Mountstuart Road (scene `rothesay-route-1`, 4.0 km): ready

By Castlehill Street and High Street to Castle Street, down Bishop Street, along the front by East Princes Street, Battery Place and Mountstuart Road, right up Leopold Road, back by Crichton Road and Fauldtrees Road to Mountstuart Road and the front, and by Bishop Street, High Street and Mill Street to King Street.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Left turn, someone crossing the side road: High Street into Castle Street | A pedestrian crossing the end of the road | Mirrors, signal left; wait; look into the road, left mirror, go |
| 2 | Pedestrian stepping out: East Princes Street | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 3 | Pull up on Battery Place | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 4 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 5 | Right turn across oncoming traffic: Mountstuart Road into Leopold Road | A white car coming towards | Mirrors, signal right; wait; check the side road, turn |
| 6 | Emerging left: Fauldtrees Road on to Mountstuart Road | A grey car from the right | Mirrors, signal left; look right, give way; look right and left, go |
| 7 | Pedestrian stepping out: Battery Place | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 8 | Right turn, someone crossing the side road: Bishop Street into Castle Street | A pedestrian crossing Castle Street | Mirrors, signal right; wait; look right and left, go |

**The mix:** a left turn with someone crossing (1), a right turn with someone crossing (8), pedestrians stepping out (2, 7), the pull-up and move-off pair (3, 4), a right turn across traffic (5), and emerging left (6). **At the end of Bishop Street** the main road (the B881) itself turns the corner and the map shows no give way line, so who has priority is not known: a person crossing has it either way. Not here: emerging right; lights and a crossing (none on the loop), and the East Princes Street mini-roundabout is driven but is not a challenge: road users pass too close to the give way line there.

### Checker

`node tools/centres/check_route.mjs rothesay-1`: 4.0 km; **63%** on likely roads (Mountstuart Road 995 m, Battery Place 668 m, East Princes Street 396 m, Bishop Street 318 m, Crichton Road 306 m, High Street 234 m, Castle Street 228 m, King Street 203 m); 2 of 8 at known junctions
(High Street and Castle Street; Mountstuart Road and Leopold Road). All rules met.

### Drives

`ROUTES=rothesay-1 npx vitest run tests/unit/decisionDrive.centre.test.ts` and `ALONE=rothesay-1 npx vitest run tests/unit/decisionDrive.alone.test.ts`: all four drives (the right answers, traffic patterns 4 and 14, Skip ahead) and the drive alone pass, run after the last change (23 December 2026).
