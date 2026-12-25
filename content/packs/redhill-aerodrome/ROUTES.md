# Redhill Aerodrome decision route

One "Decisions only" practice route (the build-all order, 23 December 2026, row 135) from the test centre: Redhill Aerodrome Driving Test Centre, First Floor, Redhill Aerodrome Business Centre, Kings Mill Lane, Redhill RH1 5JZ (gov.uk's
centre finder, read 23 December 2026). Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/redhill-aerodrome-evidence.json`. A practice route, not a confirmed test route. How it was built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: routepov.com, 15 recorded traces; its road counts are out of 9 (Kings Mill Lane 9, Mason's Bridge Road 7, Kings Cross Lane 5, Axes Lane, Clay Lane, Coopers Hill Road and Crab Hill Lane 3). Every road is *likely*, none *confirmed*.

## Kings Mill Lane and Mason's Bridge Road (scene `redhill-aerodrome-route-1`, 4.9 km)

South-west along Kings Mill Lane, right on to Mason's Bridge Road, left along Three Arch Road, all the way round the hospital roundabout and back, right into Bushfield Drive, Yeoman Way and Spencer Way, right on to Mason's Bridge Road, left up Kings Mill Lane and right into the aerodrome.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Emerging right: Kings Mill Lane on to Mason's Bridge Road | A white car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 2 | Pull up on Mason's Bridge Road | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 3 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 4 | Roundabout, all the way round: Three Arch Road at the hospital roundabout | A grey car from the right | Mirrors, signal right; look right, give way; look right, go |
| 5 | Right turn across oncoming traffic: Three Arch Road into Bushfield Drive | A blue car coming towards | Mirrors, signal right; wait; check the side road, turn |
| 6 | Pedestrian stepping out: Bushfield Drive | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 7 | Emerging right: Spencer Way on to Mason's Bridge Road | A red car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 8 | Right turn across oncoming traffic: Kings Mill Lane into the test centre | A black car coming towards | Mirrors, signal right; wait; check the side road, turn |

**Not here: traffic lights, a pedestrian crossing challenge and emerging left**: the nearest lights are on the A23, past the hospital roundabout.

**Known junctions** (2 of 8): Kings Mill Lane and Mason's Bridge Road (1), where two traced roads meet, and the centre's own way in off Kings Mill Lane (8) (*our reading, the second a weaker one*).

**Driven twice.** Kings Mill Lane (1.2 km) is driven out and back, in opposite lanes: it is the only public road at the centre. The earlier block looked only for loops that never repeat a road.

### Checker

`node tools/centres/check_route.mjs redhill-aerodrome-1`: 4.9 km; **70%** on traced roads; 2 of 8 at known junctions; all rules met.
Roads: Kings Mill Lane 2348 m, Mason's Bridge Road 1062 m, Three Arch Road 682 m, Bushfield Drive 410 m, Spencer Way 133 m, Yeoman Way 88 m, Driving Test Centre 56 m, unclassified-515095912 16 m.

### Drives

Right answers, traffic patterns 4 and 14, Skip ahead, and the drive alone: **all pass** (23 December 2026), after the last change. **Listed.**
