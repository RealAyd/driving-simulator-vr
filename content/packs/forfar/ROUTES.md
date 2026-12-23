# Forfar decision route

**Evidence weak: 73% of the length is on roads the sources name; 50% is on the roads most used by the 26 recorded traces.**

One "Decisions only" practice route (the build-all order, 23 December 2026, row 217) from the Forfar test centre, ASDA supercentre, Unit 1, New Road, Forfar, DD8 2AE
(gov.uk's Find a driving test centre, read 23 December 2026). Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/forfar-evidence.json`, December 2026. A practice route, not a confirmed test route. How it was
chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** routepov.com's 26 recorded traces name Brechin Road 19, Castle Street 17, Glamis Road 16, East High Street 15, Forfar Bypass 15, St. James Road 15, Dundee Road 14, Kirriemuir Road 13. An older published route list (intensivelessons.co.uk, undated) names 40 roads, used for their names only. In all 7 roads are *confirmed* (two sources) and 34 *likely* (one).

**Start and finish.** On New Road by the ASDA car park's way in, heading down to the St. James Road lights; the drive ends back on New Road. Start 56.64262, -2.88953; end 56.64202, -2.88876.

## Glamis Road and Castle Street (scene `forfar-route-1`, 4.2 km)

Right at the New Road lights on to St. James Road, on along Dundee Road, right into Lentlands Road, left on to Taranty Road, right into Lowson Avenue and on over its roundabout, right on to Glamis Road, left at the lights along Craig O'Loch Road, on round Queenswell Road, right at the Castle Street mini-roundabout, down Castle Street, left along East High Street, right at the East Port lights, right at the South Street mini-roundabout along Academy Street, on over the next into St. James Road, and right at the lights into New Road.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Traffic lights, right: New Road on to St. James Road | (lights red) | Mirrors, signal right; wait at the line; look, go on green |
| 2 | Right turn across oncoming traffic: Dundee Road into Lentlands Road | A white car coming towards | Mirrors, signal right; wait; check the side road, turn |
| 3 | Emerging right: Lowson Avenue on to Glamis Road | A grey car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 4 | Pull up on Craig O'Loch Road | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 5 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 6 | Mini-roundabout, right: Queenswell Road at Castle Street | A blue car from the right | Mirrors, signal right; look right, give way; look right, go |
| 7 | Pedestrian crossing (lights): East High Street | A pedestrian on the crossing | Interior mirror, slow; wait; look both ways, go |
| 8 | Traffic lights, right: East High Street on to South Street | (lights red) | Mirrors, signal right; wait at the line; look, go on green |

**The mix**: traffic lights, turning right (1, 8), a right turn across oncoming traffic (2), emerging right (3), the pull-up and move-off pair (4, 5), a mini-roundabout (6) and a signal crossing (7). **Not here:** a large roundabout (Forfar has none in the town; the one on Lowson Avenue is met without a challenge) and emerging left.

**Known junctions** (5 of 8): New Road lights (1); Lowson Avenue at Glamis Road (3); Castle Street mini-roundabout (6); East High Street crossing (7); East Port lights (8) (*our reading*: the sources list roads, not junctions).

**Challenge positions** (lat, lon): 1 56.64171, -2.88828; 2 56.63752, -2.89429; 3 56.64061, -2.89859; 4 56.64561, -2.89561; 5 56.64564, -2.89561; 6 56.64748, -2.88908; 7 56.64434, -2.88796; 8 56.64578, -2.88117.

### Checker

`node tools/centres/check_route.mjs forfar-1`: 4.2 km; **73%** on confirmed or likely roads (50% on the roads most used by the traces); 5 of 8 at known junctions; closest two challenges 420 m apart (the pull-up and move-off pair aside). All rules met. Longest roads: St. James Road 715 m, Craig O'Loch Road 520 m, East High Street 475 m, Queenswell Road 393 m, Castle Street 392 m, Academy Street 297 m, Glamis Road 291 m, Lowson Avenue 241 m.

### Drive

**7 of 7 of the drive test's checks** (the authoring rules, the planned way clear of parked cars, the right answers, traffic patterns 4 and 14, Skip ahead, and every challenge alone), run after the last change. **Ready.**

New examiner sentences without a voice clip: "At the lights, turn right, please.".
