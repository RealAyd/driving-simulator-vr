# Abergavenny decision route

**Evidence weak: 54% of the route is on traced roads, and the one source has only 5 traces** (the bar is 50%; under
60% is said here).

One "Decisions only" practice route (the build-all order, 22 December 2026, row 134) from the Abergavenny test centre,
Station Road, Abergavenny NP7 5HT (gov.uk's centre finder, read 22 December 2026). Built from OpenStreetMap data and
the published evidence in `content/sources/pass2/abergavenny-evidence.json`, December 2026. A practice route, not a
confirmed test route. How it was chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** One source names roads: routepov.com's 5 recorded traces (very few). Its page lists eight roads, each on
all five (Avenue Road, Chapel Road, Cross Street, Hereford Road, Merthyr Road, Monk Street, Monmouth Road, Old Hereford
Road). Every road is *likely*, none *confirmed*.

## Monmouth Road and Hereford Road (scene `abergavenny-route-1`, 2.8 km)

West along Station Road, right up Monmouth Road and Cross Street, right along Monk Street, on up Hereford Road, left at
the lights along Park Road, left down King Street, left along Lion Street, over Hereford Road into Lower Monk Street,
right at the mini-roundabout down Holywell Road, left on to Monmouth Road and left into Station Road.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Emerging right: Station Road on to Monmouth Road | A white car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 2 | Pedestrian crossing: Cross Street, the signal crossing | A pedestrian crossing, lights red | Interior mirror, stop; go on green |
| 3 | Traffic lights, left turn: Hereford Road into Park Road | (lights red) | Mirrors, signal left; stop at the line; look, go on green |
| 4 | Pedestrian stepping out: Lion Street | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 5 | Mini-roundabout, right turn: Lower Monk Street into Holywell Road | A black car from Holywell Road | Mirrors, signal right; look right, give way; look right again, go |
| 6 | Emerging left: Holywell Road on to Monmouth Road | A red car from the right | Mirrors, signal left; look right, give way; look right and left, go |
| 7 | Pull up on Monmouth Road | A cyclist behind | Mirrors, signal; Park, cancel signal |
| 8 | Move off | The cyclist coming past | Look all round, wait; again, go |

**The mix**: emerging right (1) and left (6), a signal crossing (2), lights (3), a pedestrian stepping out (4), a
mini-roundabout (5), the pull-up and move-off pair (7, 8). **Not here: a roundabout and a right turn across traffic**:
the town has no roundabout bigger than a mini on this loop (the A465's Hardwick roundabout, 600 m south, is large),
and the loop's one right turn into a side road (Monk Street into Lower Monk Street) is not on this way.

**Known junctions** (4 of 8): Station Road and Monmouth Road (1, and 8 beside it), the Cross Street crossing just
before Monk Street (2), and Lion Street where it meets Monk Street and Hereford Road (4): where the centre's road or
two traced roads meet (*our reading*).

**The end.** The route ends on Station Road about 50 m short of the centre: the planner ends a route at a junction, and
Station Road has none nearer.

**Driven twice.** Monmouth Road between Station Road and Holywell Road (480 m) is driven out and back, in opposite
lanes; the pull-up is on the way back.

### Checker

`node tools/centres/check_route.mjs abergavenny-1`: 2.8 km; **54%** on likely roads (Monmouth Road 981 m, Monk Street
203 m, Hereford Road 170 m, Cross Street 146 m); 4 of 8 at known junctions; spacing met (closest 304 m, the pull-up
and move-off pair aside). All rules met.

### Drive

`ROUTES=abergavenny-1 npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=2400000`: **6 of 6**.
**Listed.**

Fixed on the way (in the route): background traffic is kept off Park Road's west end, King Street and Lion Street from
the Park Road lights until the car is through them, and off Holywell Road from the mini-roundabout to Monmouth Road
(`quiet`, `quietUntil`): on those narrow streets a background car touched the car at the King Street corner, and
stood facing it on Lion Street and on Holywell Road, each waiting for the other.

**To know**: the shorter loop without Hereford Road, Park Road and Lion Street (2.1 km, 64% on traced roads) fits
eight challenges only at exactly 300 m apart, which leaves no gap for Skip ahead.

Checked again on 23 December 2026 on the current engine: the four drives, the drive alone, the checker and the pull-up check all pass.
