# Lanark decision route

One "Decisions only" practice route (the build-all order, row 183) from the Lanark test centre, Lanark Agricultural Centre, Lanark, ML11 9AX
(checked on gov.uk's centre finder, 23 December 2026). Built from OpenStreetMap data and
`content/sources/pass2/lanark-evidence.json`, December 2026. A practice route, not a confirmed test route. How it was
chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: 27 recorded traces (routepov.com). Roads used most: Acorn Road 27, Ayr Road, Hyndford Road, Lanark Road and Stanmore Road 20, Wellgate 18, St Leonard Street 16, Cleghorn Road 15.
So every road is *likely*, none *confirmed*. The junctions are our own reading of where those roads meet.

## Hyndford Road and St Leonard Street (scene `lanark-route-1`, 6.3 km): ready

From the Agricultural Centre along Acorn Road to its roundabout, along Hyndford Road past the Ladyacre Road roundabout, up Wellgate, along High Street and St Leonard Street, right by Woodstock Road and St Vincent Place to Ladyacre Road, and back along Hyndford Road.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Roundabout, left: Acorn Road at the Acorn Road roundabout | A white car from the right | Mirrors, signal left; look right, give way; look right, go |
| 2 | Pull up on Hyndford Road | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 3 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 4 | Roundabout, ahead: Hyndford Road at the Ladyacre Road roundabout | A grey car from the right | Interior mirror, no signal; look right, give way; look right, go |
| 5 | Pedestrian crossing (lights): High Street | A pedestrian on the crossing | Interior mirror, slow; wait; look both ways, go |
| 6 | Zebra crossing: Woodstock Road | A pedestrian on the crossing | Interior mirror, slow; wait; look both ways, go |
| 7 | Roundabout, left: Ladyacre Road at the Ladyacre Road roundabout | A blue car from the right | Mirrors, signal left; look right, give way; look right, go |
| 8 | Roundabout, right: Hyndford Road at the Acorn Road roundabout | A red car from the right | Mirrors, signal right; look right, give way; look right, go |

**The mix:** roundabouts (1, 4, 7, 8), the pull-up and move-off pair (2, 3), a signal crossing (5) and a zebra crossing (6). Not here: a mini-roundabout as a challenge, emerging at a give way line and a right turn across traffic.

### Checker

`node tools/centres/check_route.mjs lanark-1`: 6.3 km; **81%** on likely roads (Hyndford Road 4228 m, Acorn Road 344 m, High Street 272 m, St Leonard Street 267 m, Woodstock Road 220 m, Wellgate 195 m, Ladyacre Road 173 m, Wellgatehead 154 m); 4 of 8 at known junctions
(Acorn Road and Hyndford Road roundabout; Hyndford Road and Ladyacre Road roundabout). All rules met.

### Drives

`ROUTES=lanark-1 npx vitest run tests/unit/decisionDrive.centre.test.ts` and `ALONE=lanark-1 npx vitest run tests/unit/decisionDrive.alone.test.ts`: all four drives (the right answers, traffic patterns 4 and 14, Skip ahead) and the drive alone pass, run after the last change (23 December 2026).
