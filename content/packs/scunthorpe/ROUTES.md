# Scunthorpe decision route

**Evidence weak: 57% of the route is on traced roads (under 60%).** The loop needs the side streets between Normanby
Road and Frodingham Road, which no trace is counted on.

One "Decisions only" practice route (the build-all order, 22 December 2026, row 107) from the Scunthorpe test centre,
Onward Way, off Warren Road, Scunthorpe DN15 6XH (gov.uk's centre finder could not be read from this machine: *to
recheck there*). Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/scunthorpe-evidence.json`, December 2026. A practice route, not a confirmed test route. How it
was chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: routepov.com's 25 recorded traces (Warren Road 25, Normanby Road 21, Old Crosby
17, Brigg Road 16, Ashby Road 15, Frodingham Road 13, Oswald Road 12, Howdens Hill 11). So every road is *likely*, none
*confirmed*.

**The centre's road** has no name on the map (DVSA's address calls it Onward Way). It is named "Driving Test Centre" in
our copy (`osm-patches.json`), so the planner can turn into it.

## Normanby Road and Frodingham Road (scene `scunthorpe-route-1`, 2.9 km)

Out of the centre's road, right on to Warren Road, left at the mini-roundabout on to Normanby Road, right into Sheffield
Street East, left into Mulgrave Street South, right on to Berkeley Street and over Frodingham Road, left into Elizabeth
Street, left on to Parkinson Avenue, left on to Frodingham Road, north to its end, right on to Old Crosby, ahead at the
mini-roundabout on to Warren Road and left into the centre's road. The route ends on the centre's road, 80 m in.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Leaving the test centre, emerging right: the centre's road on to Warren Road | A blue car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 2 | Right turn across oncoming traffic: Normanby Road into Sheffield Street East | A red car coming up Normanby Road | Mirrors, signal right; wait; check in, go |
| 3 | Pedestrian stepping out: Mulgrave Street South | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 4 | Emerging left: Parkinson Avenue on to Frodingham Road | A black car from the right | Mirrors, signal left; look right, give way; look right and left, go |
| 5 | Pull up on Frodingham Road | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 6 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 7 | Pedestrian crossing at the traffic lights: Frodingham Road by Old Crosby | A pedestrian crossing at red | Interior mirror, slow; wait at the line; check both ways, go |
| 8 | Mini-roundabout, ahead: Old Crosby on to Warren Road | A white car from Normanby Road, on the right | Interior mirror, no signal; look right, give way; look right again, go |

**The mix**: emerging right (1) and left (4), a right turn across oncoming traffic (2), a pedestrian stepping out (3),
the pull-up and move-off pair (5, 6), a signal crossing (7) and a mini-roundabout (8). **Not here: a junction with
traffic lights and a large roundabout.** The nearest lights are the Doncaster Road crossroads at the south end of
Frodingham Road, a crossroads of two through ways the planner cannot turn at; the nearest large roundabout is where
Normanby Road meets Mannaberg Way and Phoenix Parkway, 0.6 km north of the loop (a second route could go up Normanby
Road to it, on a traced road). The checker counts challenge 7 as lights: it is a signal
crossing, not a junction.

**Known junctions** (3 of 8, *our reading* each): the centre's road at Warren Road (1), which every trace uses; the
signal crossing 45 m from where Frodingham Road meets Old Crosby (7); and the Warren Road mini-roundabout (8), where
Warren Road, Normanby Road and Old Crosby meet.

**Driven without a challenge**: the mini-roundabout the first time (left on to Normanby Road, 330 m from the start: too
close to challenge 1), Berkeley Street over Frodingham Road, the two signal crossings on Frodingham Road by Parkinson
Avenue and Berkeley Street and the one on Old Crosby, and the turn at the end of Frodingham Road (the three roads all
end there on the map, so it has no give way lines in the scene).

### Checker

`node tools/centres/check_route.mjs scunthorpe-1`: 2.9 km; **57%** on likely roads (Frodingham Road 707 m, Normanby Road
384 m, Old Crosby 326 m, Warren Road 250 m); 3 of 8 at known junctions; spacing met (closest 301 m, the pull-up and
move-off pair aside). All rules met.

### Drive

`ROUTES=scunthorpe-1 npx vitest run tests/unit/decisionDrive.centre.test.ts`: **6 of 6** (the fourth run, after the last
change to the route). **Listed.**

Fixed on the way (in the route):

- The pedestrian on Mulgrave Street South moved 22 m north: the first place was at a car parked at the kerb.
- The car's way kept 0.6 m to the left for 27 m coming off the mini-roundabout on to Normanby Road, a turn of nearly
  120 degrees (pattern 14 had it pass 0.15 m from a car waiting to come on to the mini-roundabout).
- Background traffic kept out of the crossroads at the end of Sheffield Street East until the car has turned into
  Mulgrave Street South (pattern 4 had the car and a car from Sheffield Street stand facing each other for 164 s), and
  out of Berkeley Street as far as Burke Street until the car is along it (pattern 14 had a car squeeze past at 0.23 m
  between the parked cars).

Thin, and passing: in pattern 4 a car coming up Elizabeth Street passes 0.30 m from the car as it turns on to Parkinson
Avenue (the limit is 0.25 m). No challenge is in hand there, so no quiet circle can cover it.

The pedestrian's pause is 37 m off (further, they were too small to see on a phone). The app parked a car on the start, so the car
could not move off: that car is taken away (`src/decision/kerbClear.json`). **6 of 6** after both.

## Release check, route 1 (23 December 2026)

Takes the place of the results above. After the last change, with the app's own parked cars: the plain drive, traffic
patterns 4 and 14, Skip ahead and the alone check pass; the checker has no NOT MET and the pull-up needs nothing put
right. Address checked on gov.uk's Find a driving test centre the same day. **Listed.**
