# High Wycombe decision route

One "Decisions only" practice route (the build-all order, row 144) from the High Wycombe test centre, Holiday Inn,
Junction 4, Handy Cross Roundabout, High Wycombe HP11 1TL (gov.uk's centre finder, read 22 December 2026). Built from
OpenStreetMap data and the published evidence in `content/sources/pass2/high-wycombe-evidence.json`, December 2026. A
practice route, not a confirmed test route. How it was chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** routepov.com's recorded traces (John Hall Way 20, Handy Cross Roundabout 16, Marlow Hill 14, Marlow Road
13, New Road 10, West Wycombe Road 9, Crendon Street 7, Hughenden Road 7 (of 20)); drivingtesttips.biz (free route
sheets; intensivelessons.co.uk repeats them, counted once); Navigator Driver Training (instructor, YouTube: a drive of
the Marlow test route from the present centre). The route sheets start from the older Wellington Road site, so they
count only for roads away from the present one; the video is a first-hand drive from the present site.

## John Hall Way, Cressex Road and Marlow Road (scene `high-wycombe-route-1`, 3.1 km)

Along John Hall Way through the Crest Road lights, right at the Holmers Farm Way roundabout on to Cressex Link, right
at the lights on to Cressex Road, over the zebra, left at the mini-roundabout on to Marlow Road, ahead at the
Desborough Avenue mini-roundabout and the Marlow Hill lights, and right down Marlow Hill towards Handy Cross.

| # | Challenge | Road users | Right answer | Where |
|---|---|---|---|---|
| 1 | Traffic lights, ahead: John Hall Way, the Crest Road lights, ahead | Red lights, then green | Interior mirror, slow and stop at the line; look right and left, go | 51.61396, -0.77206 |
| 2 | Roundabout, turn right (third exit): John Hall Way at the Holmers Farm Way roundabout, right on to Cressex Link | A white car coming round from the right | Mirrors, signal right; look right, give way; look right again, go | 51.61359, -0.77861 |
| 3 | Traffic lights, right turn: Cressex Link, right at the lights on to Cressex Road | Red lights, then green | Mirrors, signal right; stop at the line; look right and left, go | 51.61593, -0.77843 |
| 4 | Zebra crossing: Cressex Road, the zebra crossing | A pedestrian on the zebra | Interior mirror, slow and stop; look both ways, go | 51.61622, -0.77525 |
| 5 | Mini-roundabout, left turn: Cressex Road at the Marlow Road mini-roundabout, left on to Marlow Road | A blue car coming round from the right | Mirrors, signal left; look right, give way; look right again, go | 51.61552, -0.76852 |
| 6 | Pulling up on the left: Marlow Road, on the straight | A cyclist behind | Mirrors, place, signal left; Park, cancel the signal | 51.61660, -0.76747 |
| 7 | Moving off: Marlow Road, from the kerb | The cyclist coming past | All-round checks, wait; again, go | 51.61679, -0.76726 |
| 8 | Traffic lights, ahead: Marlow Road, the Marlow Hill lights, ahead | Red lights, then green | Interior mirror, slow and stop at the line; look right and left, go | 51.61821, -0.76280 |

Starts at 51.61352, -0.76996, ends at 51.61369, -0.76752. It ends on Marlow Hill about 220 m short of the centre,
before the Handy Cross roundabout: driven on round it to the centre, the car hits the chevrons on the island (the
known roundabout lane-path limit).

**The mix**: three sets of lights (1 and 8 ahead, 3 right), a large roundabout (2), a zebra (4), a mini-roundabout (5)
and the pull-up and move-off pair (6, 7). **Not here: a right turn across traffic away from lights, or emerging left
or right**: every junction on the traced roads near the centre is a roundabout or a set of lights.

**Speed limits**: 40 mph on John Hall Way and Marlow Hill, 30 mph on Cressex Link, Cressex Road and Marlow Road.

**Known junctions** (5 of 8): John Hall Way and Crest Road lights (1); John Hall Way roundabout at Holmers Farm Way
(2); Cressex Road and Coronation Road lights (3); Cressex Road at Marlow Road mini-roundabout (5); Marlow Road and
Marlow Hill lights (8).

**Examiner sentences needing a voice clip**: none new.

### Checker

`node tools/centres/check_route.mjs high-wycombe-1`: 3.1 km; **65%** on traced roads (the eight the traces use most), 87% on those and the published route sheets' roads; 5 of 8 at known junctions. All rules met. Roads: Marlow Hill 771 m, Cressex Road 690 m, John Hall Way 630 m, Marlow Road 578 m, Cressex Link 279 m, unclassified-240352071 18 m, a4010-1497377201 16 m, a4010-1493937143 16 m.

### Drive

`ROUTES=high-wycombe-1 npx vitest run tests/unit/decisionDrive.centre.test.ts`: **6 of 6**. **Listed.**

The same six with the app's own set of parked cars (useVehicleSet('traffic'), which the checks do not set, so the cars
at the kerbs stand elsewhere in them): **6 of 6**, 22 December 2026.

Fixed on the way: the last challenge moved from the School Close lights to the Marlow Hill lights before them (88 m
apart, the first set changed to red under the car as the second was held for the challenge). The camera at the give
way lines is turned further right than on earlier routes, so the car waited for is in the picture. After review: the
car now pulls in to 0.4 m from the kerb on Marlow Road (it has three lanes there, and the car had stopped 1.8 m out).
A small quiet circle on Cressex Road, where cars met between parked ones.
