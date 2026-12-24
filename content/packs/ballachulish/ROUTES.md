# Ballachulish decision route

One "Decisions only" practice route (the build-all order, row 258) from the Ballachulish test centre, Mountain Rescue Centre, Glencoe, PH49 4HP
(checked on gov.uk's centre finder, 23 December 2026). Built from OpenStreetMap data and
`content/sources/pass2/ballachulish-evidence.json`, December 2026. A practice route, not a confirmed test route. How it was
chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** No recorded traces. One source names roads: a published route list (drivingtesttips.biz), undated. Roads it names: B863, A82, West Laroch, East Laroch, Albert Road, Croft Road, Oban Road.
So every road is *likely*, none *confirmed*. The junctions are our own reading of where those roads meet.

## Loan Fern and West Laroch (scene `ballachulish-route-1`, 5.3 km): ready

Round Lorn Drive to the B863, along the A82 to Ballachulish, left through the village by Loanfern and Loan Fern to West Laroch, right on to the A82, back to Glencoe, and left on to the B863.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Emerging left: Lorn Drive on to the B863 | A white car from the right | Mirrors, signal left; look right, give way; look right and left, go |
| 2 | Left turn, someone crossing the side road: the A82 into the village road | A pedestrian crossing the end of the road | Mirrors, signal left; wait; look into the road, left mirror, go |
| 3 | Pedestrian stepping out: Loanfern | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 4 | Pedestrian stepping out: Loan Fern | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 5 | Pull up on West Laroch | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 6 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 7 | Emerging right: the village road on to the A82 | A grey car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 8 | Left turn, someone crossing the side road: the A82 into the B863 | A pedestrian crossing the end of the road | Mirrors, signal left; wait; look into the road, left mirror, go |

**The mix:** emerging left (1), left turns with someone crossing (2, 8), pedestrians stepping out (3, 4), the pull-up and move-off pair (5, 6) and emerging right (7). Not here: lights, a roundabout, a mini-roundabout, a crossing and a right turn across traffic.

### Checker

`node tools/centres/check_route.mjs ballachulish-1`: 5.3 km; **75%** on likely roads (A82 3377 m, West Laroch 585 m, Lorn Drive 369 m, Loan Fern 247 m, tertiary-23183239 243 m, Loanfern 226 m, tertiary-138787222 91 m, residential-27826183 57 m); 3 of 8 at known junctions
(The A82 and the B863; The A82 and the village road). All rules met.

### Drives

`ROUTES=ballachulish-1 npx vitest run tests/unit/decisionDrive.centre.test.ts` and `ALONE=ballachulish-1 npx vitest run tests/unit/decisionDrive.alone.test.ts`: all four drives (the right answers, traffic patterns 4 and 14, Skip ahead) and the drive alone pass, run after the last change (23 December 2026).
