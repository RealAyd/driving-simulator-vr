# Camborne decision route

One "Decisions only" practice route (the build-all order, 22 December 2026, row 105) from the Camborne test centre,
Carn Brea Leisure Centre, Station Road, Pool, Redruth TR15 3QS (gov.uk's centre finder could not be opened from this
machine: *to recheck there*). Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/camborne-evidence.json`, December 2026. A practice route, not a confirmed test route. How it
was chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: routepov.com's 29 recorded traces (Wilson Way 29, Agar Road and Fore Street 25,
Barncoose Terrace and Dudnance Lane 20, Church Road and Pendarves Street 18, Kerrier Way 17). So every road is
*likely*, none *confirmed*.

## Wilson Way and Agar Road (scene `camborne-route-1`, 2.9 km)

From Carn Brea Avenue, by the leisure centre's drive, along Carn Brea Lane, left on to Wilson Way, right on to Agar
Road, east along Agar Road, right at the lights into Druid's Road, right at the next lights on to Wilson Way (A3047),
west to the roundabout, first exit into Dudnance Lane, right into Station Road, and right at the mini-roundabout back
into Carn Brea Avenue. **It ends at the centre**, on Carn Brea Avenue between the leisure centre's way in and way out.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Emerging left: Carn Brea Lane on to Wilson Way | A white car coming off the roundabout, from the right | Mirrors, signal left; look right, give way; look right and left, go |
| 2 | Emerging right: Wilson Way on to Agar Road | A blue car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 3 | Pedestrian crossing: the signal crossing on Agar Road | A pedestrian crossing, the lights red | Interior mirror, slow down, wait; look both ways, go |
| 4 | Traffic lights, right turn: Agar Road into Druid's Road | The lights, red then green | Mirrors, signal right; wait at the line; look right and left, go |
| 5 | Roundabout, first exit: Wilson Way into Dudnance Lane | A grey car coming round from the right | Mirrors, signal left; look right, give way; look right again, go |
| 6 | Pull up on Dudnance Lane | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 7 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 8 | Right turn across oncoming traffic: Dudnance Lane into Station Road | A red car coming along Dudnance Lane | Mirrors, signal right; wait; check in, go |

**The mix**: emerging left (1) and right (2), a signal crossing (3), traffic lights (4), a roundabout (5), the pull-up
and move-off pair (6, 7) and a right turn across oncoming traffic (8). **Not a challenge here: a mini-roundabout.** The
route drives through one (Station Road at Carn Brea Avenue, on the way back in) with nothing asked: eight challenges
were already placed, and Pool's double mini-roundabout (Fore Street, Station Road, Church Road) is 200 m west of the
loop. The second set of lights (Druid's Road on to the A3047) is driven through with nothing asked: it is 200 m after
the first, inside the 300 m spacing.

**Known junctions** (3 of 8, all *our reading* of the traces' roads): the end of Carn Brea Lane on Wilson Way (1), on
the road every trace drives, where the centre's way out joins it; Wilson Way's end on Agar Road and Fore Street (2),
where three traced roads meet; and the Wilson Way and Dudnance Lane roundabout (5).

### Checker

`node tools/centres/check_route.mjs camborne-1`: 2.9 km; **70%** on likely roads (Wilson Way 879 m, Agar Road 627 m,
Dudnance Lane 559 m); 3 of 8 at known junctions; spacing met (closest 302 m, the pull-up and move-off pair aside); the
review checks (next road, gaps, the road user waited for) met. All rules met.

### Drive

`ROUTES=camborne-1 npx vitest run tests/unit/decisionDrive.centre.test.ts`: **6 of 6** (the authoring rules, the planned way, the right answers, traffic patterns 4 and 14, Skip ahead). **Listed.**

Fixed on the way (in the route):

- The Wilson Way and Dudnance Lane roundabout is small (a 9 m circle, with a bollard on each arm's island), and the
  car's planned way through it runs close: stopped at the give way line the car's front corner touched the bollard on
  Wilson Way's island, and going out it clipped the kerb of Dudnance Lane's mouth. The route eases the way 0.5 m to the
  left coming in and 0.3 m to the right going out (`shifts`), and stops 4 m further back from the line. **To take out
  when the engine's roundabout lane path keeps clear of the islands' bollards** (a known engine limit). Driven
  without stopping, the ways in from Dudnance Lane and from Wilson Way's north arm touch their arm's bollard too (the
  one from Dudnance Lane clears it with a 0.9 m shift).
- The loop is driven this way round because of the mini-roundabout at Station Road and Carn Brea Avenue: turning left
  there from Carn Brea Avenue, the planned way goes all the way round the mini-roundabout first (an engine limit); coming
  back up Station Road and turning right, it goes round as a driver does.
- The Druid's Road lights: the stop is 6 m short of the stop line, where the car stops for the red light.
- The cyclist passes the car pulled up on Dudnance Lane 2 m out from the lane's middle (closer, the gap was under the
  drive test's 2.2 m); the car pulls in 0.65 m.
- The second lights (Druid's Road on to Wilson Way) are kept clear of background traffic until the car is through
  (the lights challenge's `quietUntil`): in traffic pattern 4 a car standing in the junction was passed at 0.27 m.

## Release check, route 1 (23 December 2026)

Takes the place of the results above. After the last change, with the app's own parked cars: the plain drive, traffic
patterns 4 and 14, Skip ahead and the alone check pass; the checker has no NOT MET and the pull-up needs nothing put
right. Address checked on gov.uk's Find a driving test centre the same day. **Listed.**
