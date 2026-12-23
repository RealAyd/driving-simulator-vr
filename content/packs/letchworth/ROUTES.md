# Letchworth decision route

One "Decisions only" practice route (the build-all order, 22 December 2026, row 123) from the Letchworth test centre,
Jackmans Place, Letchworth Garden City SG6 1RF (gov.uk's Find a driving test centre, read 22 December 2026). Built
from OpenStreetMap data and the published evidence in `content/sources/pass2/letchworth-evidence.json`, December 2026.
A practice route, not a confirmed test route. How it was chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: routepov.com's recorded traces (its page says 24 routes recorded and counts its
roads out of 25: Pixmore Avenue 25, Baldock Road 23, Birds Hill, Jackmans Place and Letchworth Gate 16, Baldock Lane,
Bridge Road and Norton Road 13). So every road is *likely*, none *confirmed*. Only the eight roads used most are
published; the single-route pages are closed to robots and were not read. fskdriving.co.uk has no page for this
centre; no YouTube route video was read.

**Start and finish.** The test centre's own way in from Jackmans Place (51.978607, -0.215164), named "Driving Test
Centre" in `osm-patches.json`; the drive ends back inside it (51.978656, -0.215232).

## Baldock Road and Pixmore Avenue (scene `letchworth-route-1`, 3.4 km)

Left out of the test centre and round Jackmans Place to Baldock Road, right along Baldock Road, ahead at the Pixmore
Avenue roundabout, over the signal crossing, right at the lights into Norton Way South, ahead at the Pixmore Way
roundabout, through the two mini-roundabouts, right at the Norton Way North roundabout into Birds Hill, right into
Pixmore Avenue, left into Jackmans Place and left into the test centre.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Emerging right: Jackmans Place on to Baldock Road | A white car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 2 | Pedestrian crossing (signals): Baldock Road | A pedestrian on the crossing | Interior mirror, slow down; wait; look both ways, go |
| 3 | Traffic lights, right turn: Baldock Road, right at the lights on to Norton Way South | The lights at red, then green | Mirrors, signal right; stop at the line; look right and left, go on green |
| 4 | Roundabout, ahead (second exit): Norton Way South at the Pixmore Way roundabout, ahead, the second exit | A blue car coming round from the right | Interior mirror, no signal; look right, give way; look right again, go |
| 5 | Mini-roundabout, ahead: Norton Way South at the Hillshott mini-roundabout, ahead | A black car coming round from the right | Interior mirror, no signal; look right, give way; look right again, go |
| 6 | Right turn across oncoming traffic: Birds Hill into Pixmore Avenue | An orange car coming along Birds Hill | Mirrors, signal right; wait; check in, go |
| 7 | Pull up on Pixmore Avenue | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 8 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |

**The mix**: emerging right (1), a signal crossing (2), traffic lights with a right turn (3), a roundabout (4), a
mini-roundabout (5), a right turn across oncoming traffic (6) and the pull-up and move-off pair (7, 8). **Not here:
emerging left**: the loop is driven clockwise, so its give-way ends are right turns. The zebra crossings on Norton Way
South and Pixmore Avenue and the Norton Way North roundabout are driven through without a challenge (each is within
300 m of one).

**Known junctions** (2 of 8): Jackmans Place at Baldock Road (1) and Pixmore Avenue at Birds Hill (6), each where two
traced roads meet (*our reading*: the source names roads, not junctions).

**Real layout.** At the Pixmore Way roundabout the car comes from the south: Pixmore Way west is the first exit,
Norton Way South the second, so "take the second exit" is as on the road. At the Hillshott mini-roundabout the black
car comes out of Hillshott, on the right, and turns right, across the car's way.

**Challenge positions** (lat, lon): 1 51.976402, -0.211787; 2 51.973114, -0.219626; 3 51.972212, -0.223425;
4 51.975694, -0.223820; 5 the Hillshott mini-roundabout, 51.97785, -0.22375; 6 51.982167, -0.218067; 7 and 8 51.979342, -0.215994.

### Checker

`node tools/centres/check_route.mjs letchworth-1`: 3.4 km; **68%** on likely roads (Baldock Road 920 m, Jackmans
Place 515 m, Pixmore Avenue 444 m, Birds Hill 435 m); 2 of 8 at known junctions; spacing met (closest 301 m, the
pull-up and move-off pair aside); the review checks pass (gaps of 2.6 to 3.0 s where going is marked dangerous). All
rules met.

### Drive

`ROUTES=letchworth-1 npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=2400000`: **6 of 6** (the
authoring rules, the planned way clear of parked cars, the right answers, traffic patterns 4 and 14, Skip ahead), run
after the last change. **Listed.**

Fixed on the way (in the route): the car's line moved 0.7 m to the right on the way out of the test centre (a wheel
was on the pavement turning on to Jackmans Place); the pull-up placed between the cars parked on the far kerb of
Pixmore Avenue; the mini-roundabout challenge set at the Hillshott mini-roundabout, with the black car turning right
out of Hillshott so that it crosses the car's way (a car turning left there never would).

No new examiner sentences: every instruction is one already recorded.

## Review corrections (22 December 2026)

Challenges 7 and 8: the pull-up stopped at the Phoenix Park bus stop, 12 m past the middle of Wissen Drive's mouth. It is now 13 m further on, 25 m from Wissen Drive and about 14 m past the bus stop, and the cyclist moves back in sooner, clear of a car parked opposite.

The drive test now stands the parked cars where the app does (it had another set). The car's line is 0.5 m further right on the last turn, back into the test centre: in traffic pattern 14 the car ran wide there on to the pavement.
