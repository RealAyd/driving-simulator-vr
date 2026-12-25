# Lairg decision route

**56% of the route is on listed roads, under 60%.** Culbuie Road and Laundry Road, about 1 km, bring the loop back and are not in the list.

One "Decisions only" practice route (the build-all order, row 271) from the Lairg test centre, Fire Station, Main Street, Lairg, IV27 4DB
(checked on gov.uk's centre finder, 23 December 2026). Built from OpenStreetMap data and
`content/sources/pass2/lairg-evidence.json`, December 2026. A practice route, not a confirmed test route. How it was
chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** No recorded traces. One source names roads: a published route list (drivingtesttips.biz), undated. Roads it names: Main Street, A836, A839, A838, Saval Road, Manse Road, Lochside, Ord Place, Clash Breac, Sallachy Road.
So every road is *likely*, none *confirmed*. The junctions are our own reading of where those roads meet.

## Main Street and Saval Road (scene `lairg-route-1`, 2.5 km): ready

West along Main Street, right on to the A836, right by Manse Road and Saval Road, right on Culbuie Road, right on to Laundry Road and right on to Main Street.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Pull up on Main Street | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 2 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 3 | Right turn across oncoming traffic: the A836 into Manse Road | A white car coming towards | Mirrors, signal right; wait; check the side road, turn |
| 4 | Pedestrian stepping out: Saval Road | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 5 | Pedestrian stepping out: Saval Road | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 6 | Right turn across oncoming traffic: Culbuie Road into Laundry Road | A grey car coming towards, turning in | Mirrors, signal right; wait; check the side road, turn |
| 7 | Pedestrian stepping out: Laundry Road | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 8 | Emerging right: Laundry Road on to Main Street | A blue car from the right | Mirrors, signal right; look right, give way; look right and left, go |

**The mix:** the pull-up and move-off pair (1, 2), a right turn across traffic (3), pedestrians stepping out (4, 5, 7) and emerging right (6, 8). Not here: lights, a roundabout, a mini-roundabout and a crossing (none in the village).

### Checker

`node tools/centres/check_route.mjs lairg-1`: 2.5 km; **56%** on likely roads (Laundry Road 684 m, Main Street 512 m, Saval Road 433 m, Culbuie Road 335 m, A836 261 m, Manse Road 193 m, Savel Road 68 m, Glen Burn 9 m); 3 of 8 at known junctions
(Main Street and Laundry Road; The A836 and Manse Road). All rules met.

### Drives

`ROUTES=lairg-1 npx vitest run tests/unit/decisionDrive.centre.test.ts` and `ALONE=lairg-1 npx vitest run tests/unit/decisionDrive.alone.test.ts`: all four drives (the right answers, traffic patterns 4 and 14, Skip ahead) and the drive alone pass, run after the last change (23 December 2026).

### After the review, 25 December 2026

Laundry Road is the road that gives way at Culbuie Road (the give way sign is on the map), so challenge 6 is a right turn across a car coming towards.
