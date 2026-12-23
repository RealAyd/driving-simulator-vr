# Ashford (London Middlesex) decision route

One "Decisions only" practice route (the build-all order, row 257) from the Ashford (London Middlesex) test centre, 18/19 Fir Tree Place, Church Road, Ashford, TW15 2PJ
(checked on gov.uk's centre finder, 23 December 2026). Built from OpenStreetMap data and
`content/sources/pass2/ashford-london-middlesex-evidence.json`, December 2026. A practice route, not a confirmed test route. How it was
chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** No recorded traces. One source names roads: a published route list (intensivelessons.co.uk), undated. Roads it names: Fordbridge Road, Church Road, Stanwell Road, Clockhouse Lane, Parkland Road, Town Tree Road, Convent Road, Woodthorpe Road, Feltham Hill Road, Kingston Road, London Road.
So every road is *likely*, none *confirmed*. The junctions are our own reading of where those roads meet.

## Church Road and Stanwell Road (scene `ashford-london-middlesex-route-1`, 4.6 km): ready

Along Church Road, left round the Clockhouse Lane roundabout, back by Parkland Grove, right on to Church Road, left at the Stanwell Road lights, left at the Fordbridge Road mini-roundabout, and along Fordbridge Road to Church Road.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Pedestrian crossing (lights): Church Road | A pedestrian on the crossing | Interior mirror, slow; wait; look both ways, go |
| 2 | Roundabout, left: Church Road at the Clockhouse Lane roundabout | A white car from the right | Mirrors, signal left; look right, give way; look right, go |
| 3 | Pull up on Parkland Grove | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 4 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 5 | Emerging right: Parkland Grove on to Church Road | A grey car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 6 | Traffic lights, left: Stanwell Road on to Stanwell Road | (lights red) | Mirrors, signal left; wait at the line; look, go on green |
| 7 | Mini-roundabout, left: Stanwell Road at the Fordbridge Road mini-roundabout | A blue car from the right | Mirrors, signal left; look right, give way; look right, go |
| 8 | Zebra crossing: Fordbridge Road | A pedestrian on the crossing | Interior mirror, slow; wait; look both ways, go |

**The mix:** a signal crossing (1), a roundabout (2), the pull-up and move-off pair (3, 4), emerging right (5), lights (6), a mini-roundabout (7) and a zebra crossing (8). Not here: a right turn across traffic.

### Checker

`node tools/centres/check_route.mjs ashford-london-middlesex-1`: 4.6 km; **84%** on likely roads (Stanwell Road 1367 m, Church Road 1256 m, Fordbridge Road 735 m, Parkland Grove 487 m, Clockhouse Lane 357 m, Parkland Road 162 m, B377 152 m, b378-228940767 11 m); 3 of 8 at known junctions
(Clockhouse Lane roundabout; Church Road and Stanwell Road lights; Stanwell Road and Fordbridge Road mini-roundabout). All rules met.

### Drives

`ROUTES=ashford-london-middlesex-1 npx vitest run tests/unit/decisionDrive.centre.test.ts` and `ALONE=ashford-london-middlesex-1 npx vitest run tests/unit/decisionDrive.alone.test.ts`: all four drives (the right answers, traffic patterns 4 and 14, Skip ahead) and the drive alone pass, run after the last change (23 December 2026).
