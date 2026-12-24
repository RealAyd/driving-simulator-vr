# Medway (Ambley Road) decision route

One "Decisions only" practice route (the build-all order, row 278) from the Medway (Ambley Road) test centre, Ambley Road, Gillingham, ME8 0SJ
(checked on gov.uk's centre finder, 23 December 2026). Built from OpenStreetMap data and
`content/sources/pass2/medway-ambley-road-evidence.json`, December 2026. A practice route, not a confirmed test route. How it was
chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** No recorded traces. One source names roads: a published route list (drivingtesttips.biz), undated. Roads it names: Bailey Drive, Campus Way, Ambley Road, Grosvenor Road, Will Adams Way, Sovereign Boulevard, Hoath Way, Hempstead Road, Hempstead Valley Drive, Hoath Lane, Woodside, Maidstone Road, London Road, Watling Street.
So every road is *likely*, none *confirmed*. The junctions are our own reading of where those roads meet.

## Bailey Drive and Hoath Way (scene `medway-ambley-road-route-1`, 4.5 km): ready

Left on to Bailey Drive, by the Grosvenor Road, Will Adams Way and Sovereign Boulevard roundabouts, along Sovereign Boulevard, and back by Hoath Way and Ambley Road to Bailey Drive.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Emerging left: Campus Way on to Bailey Drive | A white car from the right | Mirrors, signal left; look right, give way; look right and left, go |
| 2 | Roundabout, left: Bailey Drive at the Grosvenor Road roundabout | A grey car from the right | Mirrors, signal left; look right, give way; look right, go |
| 3 | Roundabout, right: Grosvenor Road at the Will Adams Way roundabout | A blue car from the right | Mirrors, signal right; look right, give way; look right, go |
| 4 | Roundabout, right: Will Adams Way at the Sovereign Boulevard roundabout | A red car from the right | Mirrors, signal right; look right, give way; look right, go |
| 5 | Pedestrian crossing (lights): Sovereign Boulevard | A pedestrian on the crossing | Interior mirror, slow; wait; look both ways, go |
| 6 | Pull up on Ambley Road | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 7 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 8 | Left turn, someone crossing the side road: Bailey Drive into Campus Way | A pedestrian crossing the end of the road | Mirrors, signal left; wait; look into the road, left mirror, go |

**The mix:** emerging left (1), roundabouts (2, 3, 4), a signal crossing (5), the pull-up and move-off pair (6, 7) and a left turn with someone crossing (8). Not here: lights as a junction, a mini-roundabout and a right turn across traffic.

### Checker

`node tools/centres/check_route.mjs medway-ambley-road-1`: 4.5 km; **87%** on likely roads (Hoath Way 1052 m, Sovereign Boulevard 759 m, Bailey Drive 728 m, Ambley Road 557 m, Will Adams Way 309 m, Grosvenor Road 261 m, Campus Way 237 m, Bowater Roundabout 148 m); 5 of 8 at known junctions
(Campus Way at Bailey Drive; Bailey Drive and Grosvenor Road roundabout; Grosvenor Road and Will Adams Way roundabout; Will Adams Way and Sovereign Boulevard roundabout). All rules met.

### Drives

`ROUTES=medway-ambley-road-1 npx vitest run tests/unit/decisionDrive.centre.test.ts` and `ALONE=medway-ambley-road-1 npx vitest run tests/unit/decisionDrive.alone.test.ts`: all four drives (the right answers, traffic patterns 4 and 14, Skip ahead) and the drive alone pass, run after the last change (23 December 2026).
