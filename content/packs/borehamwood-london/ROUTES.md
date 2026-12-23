# Borehamwood (London) decision route

**Evidence weak (50% on traced roads, 15 traces).** One "Decisions only" practice route (the build-all order, 22 December 2026, row 65) from the Borehamwood (London) test centre, Unit 1 Stirling Court, Stirling Way, Borehamwood WD6 2BT (gov.uk's Find a driving test centre, read 22 December 2026: not moved). Built from OpenStreetMap data and the published evidence in `content/sources/pass2/borehamwood-london-evidence.json`. A practice route, not a confirmed test route. How it was chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: routepov.com's 15 recorded traces, **a thin record** (Stirling Way and Barnet Lane 13 of 15, Stirling Corner 11). Every road is *likely*, none *confirmed*. The share is 49.7% before rounding: Stirling Court, the centre's own way in (105 m), is not a traced road and counts against it. High Street, Allum Lane, Shenley Road and Elstree Way are 2 km out.

**Seven challenges, by the owner's decision of 22 December 2026** (`tools/centres/challengeCount.mjs`). Eight were tried: the longer way by Farriers Way holds eight 300 m apart but is 46% on traced roads, under the 50% bar. By Ashley Drive the loop meets the bar and is 2.0 km, which holds seven.

## Barnet Lane and Stirling Way (scene `borehamwood-london-route-1`, 2.0 km)

Out of Stirling Court, left up Stirling Way, left along Ripon Way, the first exit at the Balmoral Drive roundabout down Ashley Drive, left on to Furzehill Road, the second exit at the Furzehill Road roundabout, along Barnet Lane, the first exit at Stirling Corner, up Stirling Way and left into Stirling Court. Departure 51.64730, -0.25321; return 51.64729, -0.25328.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Emerging left: Stirling Court on to Stirling Way (51.64717, -0.25261) | A white car from the right | Mirrors, signal left; look right, give way; look right and left, go |
| 2 | Roundabout, left: Ripon Way at the Balmoral Drive roundabout (51.64864, -0.25556) | A grey car from the right | Mirrors, signal left; look right, give way; look right, go |
| 3 | Pull up on Ashley Drive (51.64707, -0.25871) | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 4 | Move off (51.64706, -0.25875) | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 5 | Roundabout, ahead: Furzehill Road at the Furzehill Road roundabout (51.64512, -0.26099) | A blue car from the right | Interior mirror, no signal; look right, give way; look right, go |
| 6 | Roundabout, left: Barnet Lane at Stirling Corner (51.64335, -0.25534) | A red car from the right | Mirrors, signal left; look right, give way; look right, go |
| 7 | Left turn, someone crossing the side road: Stirling Way into Stirling Court (51.64708, -0.25256) | A pedestrian crossing the end of the road | Mirrors, signal left; wait; look into the road, left mirror, go |

**The mix**: emerging left (1), three roundabouts (2, 5, 6), the pull-up and move-off pair (3, 4), a left turn with someone crossing (7). **Not here: a crossing, lights, a mini-roundabout, emerging right and a right turn across traffic**. The signal crossing on Barnet Lane is driven with no challenge: it is under 300 m from Stirling Corner, one of the two known junctions the route needs. The loop is all left turns, and the lights at Stirling Corner are on the A1 and Barnet Road arms only.

Exits are counted on the real roads: at the Balmoral Drive roundabout from Ripon Way (from the east), Ashley Drive is the first; at the Furzehill Road roundabout from Furzehill Road (from the north), Farriers Way is the first and Barnet Lane the second; at Stirling Corner from Barnet Lane, Stirling Way is the first.

### Checker

`node tools/centres/check_route.mjs borehamwood-london-1`: 2.0 km; **50%** on likely roads; at known junctions: 2 of 7 (5 at the Furzehill Road roundabout, 6 at Stirling Corner); spacing met; the review checks pass. All rules met.

### Drive

`ROUTES=borehamwood-london-1 npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=2400000`: **6 of 6** (run in four parts side by side with `-t`, each check once). **Listed.** No new examiner sentences.

Route map: `content/sources/pass2/borehamwood-london/borehamwood-london-route-1.png`.
