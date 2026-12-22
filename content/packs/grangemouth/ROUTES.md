# Grangemouth decision route

**Unlisted (no button): drive 2 of 6.** The right-answers drive comes to every pause as depicted, but at the last
roundabout (Beancross Road and Caledon Green) the car touches the bollards on two splitter islands (the engine's
roundabout lane path: a fix is on another branch), and the car it gives way to there passes 2.1 m from it (the check
asks for 2.2 m). To be driven again once the lane path fix is in.

One "Decisions only" practice route (the build-all order, 22 December 2026, row 136) from the Grangemouth test centre,
Unit 7, Grangemouth Business Centre, 3 Roseland Hall, Grangemouth FK3 8WJ (gov.uk's centre finder, read 22 December
2026). Built from OpenStreetMap data and the published evidence in `content/sources/pass2/grangemouth-evidence.json`,
December 2026. A practice route, not a confirmed test route. How it was chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: routepov.com's 25 recorded traces. Its page lists only the eight roads used most
(Beancross Road 25, Roseland Hall 22, Caledon Green 18, Bo'ness Road 17, Inchyra Road 17, Station Road 16, Earl's Gate
Roundabout 15, Earl's Road 15). Every road is *likely*, none *confirmed*.

## Beancross Road and Newlands Road (scene `grangemouth-route-1`, 2.6 km)

Down Roseland Hall, right along Caledon Green, left at the roundabout down Beancross Road, left at the Beancross
Roundabout along Newlands Road, round by Chisholm Place, back along Newlands Road over the lights, right at the
Beancross Roundabout up Beancross Road, right at the roundabout into Caledon Green and left into Roseland Hall.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Emerging right: Roseland Hall on to Caledon Green | A white car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 2 | Pull up on Beancross Road | A cyclist behind | Mirrors, signal; Park, cancel signal |
| 3 | Move off | The cyclist coming past | Look all round, wait; again, go |
| 4 | Roundabout, left turn: Beancross Road on to Newlands Road | A grey car coming round from Beancross Road | Mirrors, signal left; look right, give way; look right again, go |
| 5 | Traffic lights, ahead: Newlands Road at Chisholm Place | (lights red) | Interior mirror, stop at the line; go on green |
| 6 | Roundabout, turn right: Newlands Road on to Beancross Road | A blue car coming round from Beancross Road | Mirrors, signal right; look right, give way; look right again, go |
| 7 | Pedestrian stepping out: Beancross Road | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 8 | Roundabout, turn right: Beancross Road into Caledon Green | A black car from Caledon Green | Mirrors, signal right; look right, give way; look right again, go |

**The mix**: emerging right (1), the pull-up and move-off pair (2, 3), roundabouts (4, the first exit; 6 and 8, right
turns), lights (5), a pedestrian stepping out (7). **Not here: a mini-roundabout, emerging left, a right turn across
traffic and a pedestrian crossing challenge**: the scene has no mini-roundabout or zebra, and the loop's other
junctions are too close to these for the 300 m spacing. The signal crossing on Beancross Road is driven over.

**Known junctions** (2 of 8): Roseland Hall and Caledon Green (1), and the Caledon Green and Beancross Road roundabout
(8): where two traced roads meet (*our reading*).

**The end.** The route ends on Roseland Hall, by the centre.

**Driven twice.** Beancross Road between the two roundabouts (540 m) and Caledon Green are driven out and back, in
opposite lanes.

### Checker

`node tools/centres/check_route.mjs grangemouth-1`: 2.6 km; **68%** on likely roads (Beancross Road 1447 m, Caledon
Green 205 m, Roseland Hall 146 m); 2 of 8 at known junctions; spacing met (closest 302 m, the pull-up and move-off pair
aside). All rules met.

### Drive

`ROUTES=grangemouth-1 npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=2400000`: **2 of 6** (the
authoring rules and the planned way pass). **Unlisted.** The bollards touched: entering the last roundabout from
Beancross Road (-316.3, -136.8) and leaving it into Caledon Green (-307.3, -172.7).

Tried (and taken out): moving the way 0.5 m to the left through the entry and the exit (`shifts`): both bollards were
still touched, and a wheel went on the pavement at the exit. A loop without that roundabout is not possible: it is the
centre's only way out and back.
