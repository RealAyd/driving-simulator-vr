# Boston decision route

**Evidence weak: 53% of the route is on traced roads** (the bar is 50%; under 60% is said here).

One "Decisions only" practice route (the build-all order, row 138) from the Boston test centre, Redstone Industrial
Estate, Unit 2, Plot 3, Boston PE21 8AL (gov.uk's centre finder, read 22 December 2026). Built from OpenStreetMap data
and the published evidence in `content/sources/pass2/boston-evidence.json`, December 2026. A practice route, not a
confirmed test route. How it was chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** routepov.com's recorded traces (London Road 19, Redstone Road 19, Spalding Road 19, Sleaford Road 18,
Swineshead Road 16, West End Road 16, Chain Bridge Road 13, John Adams Way 13 (of 19)); drivingtesttips.biz (free
route sheets; intensivelessons.co.uk repeats them, counted once); Bodyguards Driving (instructor, blog of drives on
the Boston routes). Every source is about the present site.

## Spalding Road, West Street and London Road (scene `boston-route-1`, 4.1 km)

Out of the Redstone Road estate and left on to Spalding Road (A16), left at the Liquorpond Street roundabout, ahead at
the George Street lights, round the Queen Street mini-roundabouts on to West Street, over the Town Bridge into Market
Place and South Street, right on to John Adams Way over the Haven Bridge, left into High Street and London Road, right
at the A16 roundabout and back up Spalding Road to Redstone Road.

| # | Challenge | Road users | Right answer | Where |
|---|---|---|---|---|
| 1 | Emerging, left turn: The end of Redstone Road, left on to Spalding Road | A white car from the right | Mirrors, signal left; look right, give way; look right and left, go | 52.96783, -0.02867 |
| 2 | Roundabout, turn left (first exit): Spalding Road at the Liquorpond Street roundabout, left on to Liquorpond Street | A blue car coming round from the right | Mirrors, signal left; look right, give way; look right again, go | 52.97393, -0.02787 |
| 3 | Traffic lights, ahead: Liquorpond Street, the George Street and Queen Street lights, ahead | Red lights, then green | Interior mirror, slow and stop at the line; look right and left, go | 52.97471, -0.02916 |
| 4 | Zebra crossing: Market Place, the zebra crossing | A pedestrian on the zebra | Interior mirror, slow and stop; look both ways, go | 52.97741, -0.02376 |
| 5 | Pulling up on the left: High Street, on the straight | A cyclist behind | Mirrors, place, signal left; Park, cancel the signal | 52.97142, -0.02534 |
| 6 | Moving off: High Street, from the kerb | The cyclist coming past | All-round checks, wait; again, go | 52.97122, -0.02548 |
| 7 | Roundabout, turn right (third exit): London Road at the A16 roundabout, right on to Spalding Road | A black car coming round from the right | Mirrors, signal right; look right, give way; look right again, go | 52.96567, -0.02717 |
| 8 | Pedestrian crossing: Spalding Road, the signal crossing | Red lights, a pedestrian crossing | Interior mirror, slow and stop; look both ways, go | 52.96650, -0.02785 |

Starts at 52.96946, -0.03088, ends at 52.96918, -0.03113. It ends on Redstone Road, by the centre.

**The mix**: emerging left (1), two roundabouts (2, 7), a lights junction ahead (3), a zebra (4), a signal crossing
(8), the pull-up and move-off pair (5, 6). **Not here: a right turn across traffic, emerging right, or a
mini-roundabout as a challenge**: the loop turns right only at roundabouts and at South Square, where the real
junction has lights the map does not give for this arm (a give way there would be wrong), and the West Street
mini-roundabouts are under 300 m from the lights.

**Speed limits**: 40 mph on Spalding Road and John Adams Way, 30 mph on Liquorpond Street, Queen Street and London
Road, 20 mph on South Street; none posted on Redstone Road.

**Known junctions** (5 of 8): Redstone Road at Spalding Road (1); Liquorpond Street roundabout (Spalding Road, John
Adams Way) (2); Liquorpond Street and George Street lights (3); London Road roundabout (A16, Spalding Road) (7);
Spalding Road signal crossing (8).

**Examiner sentences needing a voice clip**: none new.

### Checker

`node tools/centres/check_route.mjs boston-1`: 4.1 km; **53%** on traced roads (the eight the traces use most), 91% on those and the published route sheets' roads; 5 of 8 at known junctions. All rules met. Roads: Spalding Road 913 m, Redstone Road 711 m, High Street 604 m, London Road 478 m, West Street 381 m, Queen Street 186 m, South Square 139 m, Liquorpond Street 130 m.

### Drive

`ROUTES=boston-1 npx vitest run tests/unit/decisionDrive.centre.test.ts`: **6 of 6**. **Listed.**

The same six with the app's own set of parked cars (useVehicleSet('traffic'), which the checks do not set, so the cars
at the kerbs stand elsewhere in them): **6 of 6**, 22 December 2026.

Fixed on the way: the zebra stop moved back so the car stands clear of the person crossing. After looking at every
paused picture in the app: the zebra decision is taken 20 m from the crossing rather than 33 m, since a bend hid it,
and the roundabouts' quiet circles were drawn inside the ring. The camera at the give way lines is turned further
right than on earlier routes, so the car waited for is in the picture. After review: the pull-up is on High Street,
before London Road, 0.3 m from the kerb, on a stretch no car is parked on (on London Road the app parked a car where
the car stopped); a quiet circle on the narrow stretch before the last roundabout.
