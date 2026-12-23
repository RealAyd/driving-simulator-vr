# Orkney decision route

One "Decisions only" practice route (the build-all order, 23 December 2026, row 218) from the Orkney test centre, The Kirkwall Auction Mart, Hatston Industrial Estate, Kirkwall, Orkney, KW15 1FL
(gov.uk's Find a driving test centre, read 23 December 2026). Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/orkney-evidence.json`, December 2026. A practice route, not a confirmed test route. How it was
chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** routepov.com's 10 recorded traces name Grainshore Road 9, Ayre Road 8, Berstane Road 7, Bignold Park Road 7, East Road 7, Holm Branch Road 7, Junction Road 7, Old Finstown Road 7. In all 0 roads are *confirmed* (two sources) and 7 *likely* (one).

**Start and finish.** On Grainshore Road by the auction mart, heading south-east into Kirkwall; the drive comes back along the same road towards it. Start 58.99376, -2.97857; end 58.99247, -2.97611.

## Kirkwall, Ayre Road and Junction Road (scene `orkney-route-1`, 4.1 km)

Down Grainshore Road, the first exit at the Pickaquoy Road roundabout on to Ayre Road, on across the Burgh Road mini-roundabout, right at the Kiln Corner roundabout down Junction Road, right at the mini-roundabout along Pickaquoy Road, the second exit at the roundabout on to Grainshore Road, and back up to the auction mart.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Pull up on Grainshore Road | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 2 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 3 | Roundabout, left: Grainshore Road at the Pickaquoy Road roundabout | A white car from the right | Mirrors, signal left; look right, give way; look right, go |
| 4 | Mini-roundabout, ahead: Ayre Road at Burgh Road | A grey car from the right | Interior mirror, no signal; look right, give way; look right, go |
| 5 | Mini-roundabout, right: Junction Road at Pickaquoy Road | A blue car from the right | Mirrors, signal right; look right, give way; look right, go |
| 6 | Zebra crossing: Pickaquoy Road | A pedestrian on the crossing | Interior mirror, slow; wait; look both ways, go |
| 7 | Roundabout, ahead: Pickaquoy Road at the Ayre Road roundabout | A red car from the right | Interior mirror, no signal; look right, give way; look right, go |
| 8 | Pedestrian stepping out: Grainshore Road | A pedestrian crossing | Interior mirror, slow and stop; go once across |

**The mix**: the pull-up and move-off pair (1, 2), two passes of one roundabout from different roads, turning left (3) and going ahead (7), two mini-roundabouts (4, 5), a zebra crossing (6) and a pedestrian stepping out (8). **Not here:** traffic lights (Kirkwall has none on the map), and a right turn across oncoming traffic, emerging left and emerging right: every junction on this loop is a roundabout, and the side roads off Grainshore Road are dead ends.

**Known junctions** (4 of 8): Pickaquoy Road roundabout (3); Burgh Road mini-roundabout (4); Pickaquoy Road mini-roundabout (5); Pickaquoy Road roundabout (7) (*our reading*: the sources list roads, not junctions).

**Challenge positions** (lat, lon): 1 58.99064, -2.97255; 2 58.99062, -2.97251; 3 58.98630, -2.97053; 4 58.98474, -2.96398; 5 58.98016, -2.96333; 6 58.98238, -2.97003; 7 58.98611, -2.97103; 8 58.98971, -2.97100.

### Checker

`node tools/centres/check_route.mjs orkney-1`: 4.1 km; **74%** on confirmed or likely roads; 4 of 8 at known junctions; closest two challenges 411 m apart (the pull-up and move-off pair aside). All rules met. Longest roads: Grainshore Road 1875 m, Pickaquoy Road 915 m, Ayre Road 607 m, Junction Road 545 m, a965-114126113 53 m, Kiln Corner Roundabout 27 m, Crowness Road 6 m, Castle Street 4 m.

### Drive

**7 of 7 of the drive test's checks** (the authoring rules, the planned way clear of parked cars, the right answers, traffic patterns 4 and 14, Skip ahead, and every challenge alone), run after the last change. **Ready.**

New examiner sentences without a voice clip: none.
