# Stafford decision routes

Two "Decisions only" practice routes from the Stafford test centre at Unit 7, Greyfriars Business Park, Frank Foley Way,
Stafford ST16 2RF (gov.uk's Find a driving test centre, searched for ST16 2RF on 9 December 2026; matched by DVSA's
centre data on passrates.uk, drivingtesttips.biz's centre page and Drive Johnson's). Two routes per centre (the owner's
decision, 8 December 2026). Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/stafford-evidence.json`, December 2026. Practice routes, not confirmed test routes. How they were
chosen and built: `HOW_WE_BUILT_IT.md`. The format: `../ROUTE_FORMAT.md`.

**The address.** Pass 1 found pages giving Weston Road (ST16 3RS) or Beaconside (ST18 0BF). Neither is on gov.uk: both
come from generated directory pages, and ST18 0BF is the Beaconside Health Centre's postcode. gov.uk, DVSA's data, Drive
Johnson's and drivingtesttips.biz all give Greyfriars Business Park, and the free route lists start and end at "DTC,
Greyfriars Way", the business park's road: the same site.

**Start and finish.** The centre's unit is not marked on the map. The route starts on the service road past the units
on the east side of the business park (way 708453440, named "Driving Test Centre" in `osm-patches.json`), where the
centre's postcode falls, and comes back to it. Both routes leave along Greyfriars Way and come back along it. *Which
unit, and where tests wait to leave the park, are to confirm.*

**Evidence.** One route-list publisher (drivingtesttips.biz, car routes 1 to 8, with intensivelessons.co.uk carrying the
same lists word for word, so counted once) and one instructor's tip (Drive Johnson's: tests very often go out on to the
A34 at Greyfriars, with roundabouts at both ends). 1 confirmed and 40 likely roads, 3 confirmed and 14 likely junctions.

## Route 1: Stone Road and Beaconside (scene `stafford-route-1`, 8.0 km)

Out along Greyfriars Way and the short arm of Greyfriars Place, left on to Greyfriars (the A34), ahead at the
Greyfriars roundabout on to Stone Road, north through the North Avenue lights, pulling up and moving off past Gordon
Avenue, through the Balfour Grove lights to the Beaconside roundabout, right on to Beaconside, right into Parkside
Avenue at the Andrus Way crossroads, round the Parkside Avenue loop, right out on to Beaconside, east and south to the
Sandon Road lights, right down Sandon Road through the Astonfields Road lights to the Browning Street mini-roundabout,
right along Browning Street, right at the lights on to Greyfriars, left into the arm of Greyfriars Place, and back along
Greyfriars Way.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Leaving the test centre: the end of Greyfriars Place, left on to Greyfriars (the A34) | A white car coming up Greyfriars from the right | Mirrors, signal left; look right, give way; look right and left, go |
| 2 | Stone Road, the signal crossing at the North Avenue and Holmcroft Road lights | Red; a pedestrian crossing from the car's left | Interior mirror, stop; on green, interior mirror, go |
| 3 | Pull up on Stone Road, past Gordon Avenue | None close | Choose the straight clear of the junction, mirrors, signal; handbrake, neutral, cancel signal |
| 4 | Move off | A cyclist coming up Stone Road from behind, past the car | Mirror and blind spot, wait; again, go |
| 5 | Beaconside roundabout from Stone Road, third exit, right on to Beaconside | A black car coming round from Beaconside, on the right, off on the A34 | Mirrors, signal right; look right, give way; look right again, go |
| 6 | Beaconside, right into Parkside Avenue at the crossroads with Andrus Way | A silver car coming along Beaconside towards the car | Mirrors, signal right; wait; look into Andrus Way and Parkside Avenue, go |
| 7 | The end of Parkside Avenue, right on to Beaconside | A blue car coming along Beaconside from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 8 | Sandon Road at the Browning Street mini-roundabout, right into Browning Street | A yellow car coming along Browning Street from the right, round on to Gaol Road | Mirrors, signal right; look right, give way; look right again, go |

**The mix** (rule 4), all of it: traffic lights with a pedestrian crossing (2), a large roundabout (5) and a
mini-roundabout (8), emerging left (1) and right (7), a right turn across oncoming traffic (6) and the pull-up and
move-off pair (3, 4). The route also drives through the Greyfriars roundabout, the Balfour Grove, Paton Drive, Sandon
Road and Astonfields Road lights and the Browning Street lights between the challenges.

**Known junctions** (rule 3): the checker counts 4 of 8: Greyfriars Place at Greyfriars, the way on to the A34 (1, s1
and s2), the North Avenue lights (2), the Beaconside roundabout (5) and the Browning Street mini-roundabout (8). The
route also drives the lists' Greyfriars roundabout, the Beaconside and Sandon Road lights, and the Browning Street lights.

**Overlap** (rule 3): 82% of 8.0 km on confirmed or likely roads (Beaconside 2.02 km, Stone Road 1.91, Sandon Road 1.58,
Greyfriars Way 0.44, Greyfriars 0.29, Browning Street 0.19). Not named by any source: Parkside Avenue (1.01 km), the
centre's service road and the roundabout's ring.

**Not copied.** The lists' roads are joined here in an order of our own: no list goes round Parkside Avenue, and none
pulls up on Stone Road.

### Checker

`node tools/centres/check_route.mjs stafford-1`: passes (8.0 km, 82% on confirmed or likely roads, 4 of 8 at known
junctions, spacing met, the whole mix).

### Choices

- **Why this route.** Drive Johnson's tip says tests very often go out on to the A34 at Greyfriars; the lists then take
  Stone Road north through the North Avenue lights to the Beaconside roundabout, Beaconside to Sandon Road, and Sandon
  Road back to the Browning Street mini-roundabout. Parkside Avenue, a loop off Beaconside, gives the right turn across
  oncoming traffic and the emerging right turn the main roads lack.
- **Leaving.** The end of Greyfriars Way runs straight on into the short arm of Greyfriars Place, so the first give way
  is on to Greyfriars, one way north with two lanes, 45 m on. The Greyfriars roundabout, 130 m further, is too close to
  be a challenge of its own (rule 4 spacing): it is driven through, straight on.
- **The crossing at the North Avenue lights.** The signal crossing on Stone Road on the car's side of the junction,
  shown red with someone crossing; the whole set is held green otherwise, since the crossing is mapped as part of the
  junction's set.
- **The pull-up.** Stone Road north of the lights has two lanes each way at 30 mph and nothing parked; the car pulls up
  about 80 m past Gordon Avenue, shifted 0.5 m to the kerb, and the cyclist passes in the second lane. (Parkside Avenue
  was tried first: its closes come every 50 to 60 m, with cars parked opposite.)
- **Parkside Avenue.** A crossroads with Andrus Way opposite, so the look into Andrus Way is asked as well as the look
  into Parkside Avenue. The car waits 0.9 m left of its line (as planned, the oncoming car passed too close).

### Found on the map

- **The centre's unit is not marked**: the business park (way 549573266) is at the south end of Greyfriars Way, with
  the service road past its east units (way 708453440) named "Driving Test Centre" in `osm-patches.json`.
- **Greyfriars is a dual carriageway**, one way each side, with a link from the southbound side into Greyfriars Place.
- **Crossroads drawn as one way through another** (Freemen Street and Henry Street across Oxford Gardens) are not joined
  in the scene, so the planner cannot turn there: routes avoid them.
- **The Beaconside roundabout** is drawn as several ways round a ring; through points on the ring are not counted by the
  planner, so road users' paths are planned from the roads before and after it.

### Drives

`CENTRE=stafford ROUTES=stafford-1 npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=600000`: 6 of 6
pass (the decision rules, the way clear of parked cars, and the drives without traffic, with traffic patterns 4 and 14,
and with Skip ahead), 22 minutes. Without traffic: a pass with no faults, every pause as depicted, each road user at its
point, nothing hit, nothing off the road, no red light run.

Fixed on the way (`HOW_WE_BUILT_IT.md` section 5): the car waiting to turn right into Parkside Avenue moved left, the
corner into the way in at the end, and the mouth of Wogan Street kept clear with traffic.

## Open items

- Which unit of the business park is the centre, and where tests wait to leave it.
- A second first-hand source (an instructor's or a learner's account) for the roads beyond Greyfriars.
- Signal phases, give way markings and crossing positions are taken from the map, not surveyed.
- Played in the app and every paused picture checked; then staging and the owner's drive.
