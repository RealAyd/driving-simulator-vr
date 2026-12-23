# Brodick (Isle of Arran) decision route

One "Decisions only" practice route (the build-all order, row 262) from the Brodick (Isle of Arran) test centre, Royal Mail Delivery Office, Mayish Road, Brodick, KA27 8AU
(checked on gov.uk's centre finder, 23 December 2026). Built from OpenStreetMap data and
`content/sources/pass2/brodick-isle-of-arran-evidence.json`, December 2026. A practice route, not a confirmed test route. How it was
chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** No recorded traces. One source names roads: a published route list (drivingtesttips.biz), undated. Roads it names: Shore Road, Alma Road, Knowe Road, Hillview Road, Lamlash Road.
So every road is *likely*, none *confirmed*. The junctions are our own reading of where those roads meet.

## Alma Road and Shore Road (scene `brodick-isle-of-arran-route-1`, 3.3 km): ready

West along Alma Road, left on to Shore Road, left into Glencloy Road, round Sheean Drive, back along Glencloy Road, right along the length of Shore Road, and right into Alma Road.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Emerging left: Alma Road on to Shore Road | A white car from the right | Mirrors, signal left; look right, give way; look right and left, go |
| 2 | Left turn, someone crossing the side road: Shore Road into Glencloy Road | A pedestrian crossing the end of the road | Mirrors, signal left; wait; look into the road, left mirror, go |
| 3 | Right turn across oncoming traffic: Glencloy Road into Sheean Drive | A grey car coming towards | Mirrors, signal right; wait; check the side road, turn |
| 4 | Emerging left: Sheean Drive on to Glencloy Road | A blue car from the right | Mirrors, signal left; look right, give way; look right and left, go |
| 5 | Pull up on Shore Road | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 6 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 7 | Pedestrian stepping out: Shore Road | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 8 | Right turn across oncoming traffic: Shore Road into Alma Road | A red car coming towards | Mirrors, signal right; wait; check the side road, turn |

**The mix:** emerging left (1, 4), a left turn with someone crossing (2), right turns across traffic (3, 8), the pull-up and move-off pair (5, 6) and a pedestrian stepping out (7). Not here: lights, a roundabout, a mini-roundabout and a crossing (none in the village).

### Checker

`node tools/centres/check_route.mjs brodick-isle-of-arran-1`: 3.3 km; **72%** on likely roads (Shore Road 1694 m, Alma Road 724 m, Glencloy Road 472 m, Sheean Drive 414 m, unclassified-80507137 4 m, Brathwic Place 4 m, Glen Avenue 4 m, Springbank Way 3 m); 2 of 8 at known junctions
(Alma Road and Shore Road, west end; Alma Road and Shore Road, east end). All rules met.

### Drives

`ROUTES=brodick-isle-of-arran-1 npx vitest run tests/unit/decisionDrive.centre.test.ts` and `ALONE=brodick-isle-of-arran-1 npx vitest run tests/unit/decisionDrive.alone.test.ts`: all four drives (the right answers, traffic patterns 4 and 14, Skip ahead) and the drive alone pass, run after the last change (23 December 2026).
