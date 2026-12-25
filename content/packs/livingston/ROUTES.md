# Livingston decision route

One "Decisions only" practice route (the build-all order, row 139) from the Livingston test centre, Houston Industrial
Estate, Livingston EH54 5DE (gov.uk's centre finder, read 22 December 2026). Built from OpenStreetMap data and the
published evidence in `content/sources/pass2/livingston-evidence.json`, December 2026. A practice route, not a
confirmed test route. How it was chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** routepov.com's recorded traces (Cousland Interchange 14, Cousland Road 14, Grange Road 14, Alderstone
Road 12, Houstoun Road 8, Livingston Road 8, Almond Interchange 6, Almond Link Road 6 (of 14)). The page of traces is
the only source that names roads and may be used, so every road is *likely*, none *confirmed*.

## Cousland Road, Livingston Road and Houstoun Road (scene `livingston-route-1`, 3.8 km)

Along Grange Road, ahead at the mini-roundabout on to Cousland Road, over its signal crossing to the Cousland
Interchange, down Livingston Road to the Houstoun Interchange, right at the first roundabout and ahead at the second
on to Houstoun Road, right at the lights into Grange Road and back to the centre.

| # | Challenge | Road users | Right answer | Where |
|---|---|---|---|---|
| 1 | Pedestrian stepping out: Grange Road, someone stepping out | A pedestrian crossing | Interior mirror, slow and stop; go once across | 55.90467, -3.50078 |
| 2 | Mini-roundabout, ahead: Grange Road at the Cousland Road mini-roundabout, ahead on to Cousland Road | A white car coming round from the right | Interior mirror, no signal; look right, give way; look right again, go | 55.90072, -3.50238 |
| 3 | Pedestrian crossing: Cousland Road, the signal crossing | Red lights, a pedestrian crossing | Interior mirror, slow and stop; look both ways, go | 55.90012, -3.50338 |
| 4 | Roundabout, turn right (second exit): The Livingston Road slip road at the first Houstoun Interchange roundabout, right on to Houstoun Road | A blue car coming round from the right | Mirrors, signal right; look right, give way; look right again, go | 55.90466, -3.51707 |
| 5 | Roundabout, ahead (second exit): Houstoun Road at the second Houstoun Interchange roundabout, ahead | A black car coming round from the right | Interior mirror, no signal; look right, give way; look right again, go | 55.90630, -3.51395 |
| 6 | Pulling up on the left: Houstoun Road, on the straight | A cyclist behind | Mirrors, place, signal left; Park, cancel the signal | 55.90736, -3.51110 |
| 7 | Moving off: Houstoun Road, from the kerb | The cyclist coming past | All-round checks, wait; again, go | 55.90747, -3.51075 |
| 8 | Traffic lights, right turn: Houstoun Road, right at the lights on to Grange Road | Red lights, then green | Mirrors, signal right; stop at the line; look right and left, go | 55.90887, -3.50609 |

Starts at 55.90565, -3.50201, ends at 55.90603, -3.50128. It ends in the centre's way in off Grange Road.

**The mix**: someone stepping out (1), a mini-roundabout (2), a signal crossing (3), two large roundabouts (4, 5), the
pull-up and move-off pair (6, 7) and a right turn at lights (8). **Not here: emerging left or right, or a right turn
across traffic away from lights**: every junction on the traced roads is a roundabout, a slip road or a set of lights.

**Speed limits**: 30 mph on Grange Road and Houstoun Road, 40 mph on Cousland Road past the crossing, 50 mph on
Livingston Road (no challenge on that stretch).

**Known junctions** (5 of 8): Grange Road at Cousland Road mini-roundabout (2); Cousland Road signal crossing (3);
Houstoun Road at the Houstoun Interchange (west) (4); Houstoun Road at the Houstoun Interchange (east) (5); Houstoun
Road and Grange Road lights (8).

**Examiner sentences needing a voice clip**: none new.

### Checker

`node tools/centres/check_route.mjs livingston-1`: 3.8 km; **83%** on traced roads (the eight the traces use most), 83% on those and the published route sheets' roads; 5 of 8 at known junctions. All rules met. Roads: Grange Road 1070 m, Houstoun Road 777 m, Livingston Road 550 m, Cousland Road 479 m, Cousland Interchange 291 m, primary-link-23382549 228 m, primary-link-306222493 133 m, Houstoun Interchange 122 m.

### Drive

`ROUTES=livingston-1 npx vitest run tests/unit/decisionDrive.centre.test.ts`: **6 of 6**. **Listed.**

The same six with the app's own set of parked cars (useVehicleSet('traffic'), which the checks do not set, so the cars
at the kerbs stand elsewhere in them): **6 of 6**, 22 December 2026.

Fixed on the way: the roundabouts' quiet circles drawn inside the ring, clear of the entry lines (a car waiting at one
counted as in the junction in hand); the car's line moved 0.6 m at the turn into the centre, where a wheel touched the
pavement. The camera at the give way lines is turned further right than on earlier routes, so the car waited for is in
the picture. After review: the mini-roundabout is asked as ahead, not a right turn (the way out is about 20 degrees
off straight on, and the only other exit is on the left), and its car is met closer in, under 3 s away.

### After the review, 25 December 2026

Challenges 7 and 8 are said 256 m apart, not 300: the words for the lights now come 74 m before the question, in time to act on. The two places are 330 m apart.
