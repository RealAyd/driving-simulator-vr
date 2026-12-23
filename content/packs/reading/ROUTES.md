# Reading decision route

One "Decisions only" practice route (the build-all order, 21 December 2026, row 8) from the Reading test centre, Suite
A, 1st Floor, Pacific House, Imperial Way, Reading RG2 0TD (DVSA's postcode; gov.uk's centre finder could not be opened
from this machine: *to recheck there*). Built from OpenStreetMap data and `content/sources/pass2/reading-evidence.json`,
December 2026. A practice route, not a confirmed test route. How it was built: `HOW_WE_BUILT_IT.md`.

**The site.** All 15 of routepov.com's recorded test traces start on Imperial Way, 50 m north-east of the Worton Drive
roundabout: the route starts there. It ends 180 m short of it on Imperial Way, at Tidman Road (see HOW_WE_BUILT_IT.md).

**Evidence.** One source names roads, routepov.com's 15 recorded traces (Basingstoke Road, Imperial Way, Northumberland
Avenue and Whitley Wood Road 15 of 15, Hartland Road and Whitley Wood Lane 14, Shinfield Road 12, Whitley Street 10).
No second source read in this pass, so every road is *likely*, none *confirmed*; the route is almost wholly on them.

## Hartland Road and Northumberland Avenue (scene `reading-route-1`, 3.4 km)

Imperial Way north-east, Basingstoke Road north through its signal crossing, right into Hartland Road and over its zebra,
round the Northumberland Avenue gyratory, Northumberland Avenue south over its zebra, Whitley Wood Road west through its
signal crossing, right (the third exit) at the Whitley Wood Lane roundabout, pulling up and moving off on Whitley Wood
Lane, and back across Basingstoke Road into Imperial Way.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Pedestrian crossing (lights): Basingstoke Road | A pedestrian, red then green | Mirror, slow down, wait; look both ways, go |
| 2 | Right turn across oncoming traffic: Basingstoke Road into Hartland Road | A grey car coming the other way | Mirrors, signal right; wait; check in, go |
| 3 | Zebra crossing: Hartland Road | A pedestrian | Mirror, slow down; wait; look both ways, go |
| 4 | Zebra crossing: Northumberland Avenue | A pedestrian | Mirror, slow down; wait; look both ways, go |
| 5 | Pedestrian crossing (lights): Whitley Wood Road | A pedestrian, red then green | Mirror, slow down, wait; look both ways, go |
| 6 | Roundabout, turn right (third exit): Whitley Wood Road to Whitley Wood Lane | A white car coming round from the right | Mirrors, signal right; look right, give way; look right again, go |
| 7 | Pull up on Whitley Wood Lane, before Poldark Place | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 8 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |

**The mix**: signal crossings (1, 5), zebras (3, 4), a roundabout (6), a right turn (2), the pull-up pair (7, 8).
**Not here: a mini-roundabout and emerging left or right**: none on these roads within 300 m of the next challenge (the
Imperial Way and Northumberland Avenue gyratories come within 300 m of a crossing or the right turn, so they are driven).

**Known junctions** (2 of 8): Basingstoke Road at Hartland Road (2) and the Whitley Wood Lane roundabout (6), each *our
reading*.

### Checker

`node tools/centres/check_route.mjs reading-1`: 3.4 km; **95%** on likely roads; **2 of 8 at known junctions**; spacing
met (closest 332 m, the pull-up pair aside). All rules met.

### Drive

After the roundabout lane layout fix (22 December 2026), `ROUTES=reading-1 npx vitest run tests/unit/decisionDrive.centre.test.ts`: **3 of 6**. The Whitley Wood Lane roundabout now passes (the right-answers drive passes). With traffic and with Skip ahead the car stands 50.6 s at (423.0, -309.1) (the limit is 47 s). Still unlisted (not in `src/decision/routes/index.ts`).

Before it:

`ROUTES=reading-1 npx vitest run tests/unit/decisionDrive.centre.test.ts`: **not passing**. The first run stood for good
at the Basingstoke Road crossing: the car stops 2 m short of where the pause was set, so the pause never came (fixed:
the crossings' stop points moved to where the car stops, and their pedestrians wait at the kerb). Re-run, the right
answers now reach the Whitley Wood Lane roundabout, where **the car's own planned way round the island hits its
chevrons** (`roundabout-3-whitley-wood-road-41989160-end-chevrons-0` at scene (249.0, 597.3)). The traffic and Skip ahead
drives were not re-run after the fixes. **Unlisted** (not in `src/decision/routes/index.ts`, no button) until the
roundabout's island is fixed (an `osm-patches.json` fix to the island or the planner's way round it).

## 23 December 2026: listed

Changed: the car's line moved .5 m left at the Whitley Wood Lane roundabout; Hartland Road's divide and the end of Northumberland Avenue kept clear of background traffic. All six checks pass on the app's own parked cars (`claude/new-centres-2`). This replaces every "unlisted" above.
