# Birmingham (Kings Heath) decision route

**Evidence weak**: 58% of the length is on traced roads (under 60%).

One "Decisions only" practice route (the build-all order, 21 December 2026, row 53) from the Birmingham (Kings Heath)
test centre, 955 Alcester Road South, Birmingham B14 5JA (gov.uk's centre finder could not be opened from this machine:
*to recheck there*). Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/birmingham-kings-heath-evidence.json`, December 2026. A practice route, not a confirmed test
route. How it was chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: routepov.com's 15 recorded traces (Alcester Road South 15, Stotfold Road 13, The
Maypole 11, Hawkhurst Road 9, Druids Lane and Millpool Hill Alcester Road South 8, Bells Lane and Maypole Lane 7). So
every road is *likely*, none *confirmed*.

## Alcester Road South and Stotfold Road (scene `birmingham-kings-heath-route-1`, 2.3 km)

West along Hawkhurst Road, left on to Alcester Road South, left into Stotfold Road, left up Henlow Road, left along
Sladepool Farm Road, left down Alcester Road South past the centre, the first exit at The Maypole on to Maypole Lane,
left up Henlow Road and left into Hawkhurst Road.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Emerging left: Hawkhurst Road on to Alcester Road South | A white car from the right | Mirrors, signal left; look right, give way; look right and left, go |
| 2 | Pull up on Stotfold Road | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 3 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 4 | Emerging left: Henlow Road on to Sladepool Farm Road | A blue car from the right | Mirrors, signal left; look right, give way; look right and left, go |
| 5 | Pedestrian stepping out: Alcester Road South | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 6 | Signal crossing: Alcester Road South by Hawkhurst Road | A pedestrian crossing | Slow, stop at the line; go once clear and green |
| 7 | Roundabout, first exit: The Maypole on to Maypole Lane | A grey car coming round from Druids Lane | Mirrors, signal left; look right, give way; go |
| 8 | Left turn, someone crossing the side road: Henlow Road into Hawkhurst Road | A pedestrian crossing its mouth | Mirrors, signal left; wait; look in, go |

**The mix**: emerging left (1, 4), the pull-up and move-off pair (2, 3), someone stepping out (5), a signal crossing
(6), a roundabout (7), a turn with someone crossing (8). **Not here: a mini-roundabout, emerging right and a right
turn.** The loop runs clockwise, so every turn is to the left: the dual carriageway past the centre is crossed only at
the Hawkhurst Road gap, and a loop the other way round could not be closed back to the centre without driving The
Maypole twice.

**Known junctions**: Hawkhurst Road at Alcester Road South (1, and 6 within 50 m of it) and The Maypole (7), where
traced roads meet.

### Checker

`node tools/centres/check_route.mjs birmingham-kings-heath-1`: 2.3 km; **58%** on likely roads (Alcester Road South
691 m, Stotfold Road 221 m, Maypole Lane 198 m, Hawkhurst Road 195 m); 3 of 8 at known junctions; spacing met (closest
301 m, the pull-up and move-off pair aside). All rules met.

### Drive

`ROUTES=birmingham-kings-heath-1 npx vitest run tests/unit/decisionDrive.centre.test.ts`: **6 of 6**. **Listed.**

Fixed on the way (in the route): the pull-up moved into the gap between the cars parked on Stotfold Road, pulled
right in to the kerb, with the direction given 43 m before it; the car's
way held 0.35 m to the right on the corner from Stotfold Road into Henlow Road (the lane path put a wheel on the
pavement), with a quiet circle there until the car is round (traffic pattern 4 had a car turning into Stotfold Road);
a quiet circle on the approach to the Alcester Road South crossing (pattern 14 had traffic queued there); the blue car
on Sladepool Farm Road kept clear of the cars parked at its kerb.
