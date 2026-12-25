# Mallaig decision route

**Evidence weak: 87% of the length is on roads the sources name; the only source is an older published list, with no recorded traces.**

One "Decisions only" practice route (the build-all order, 23 December 2026, row 250) from the Mallaig test centre, Mallaig and Morar Community Centre, West Bay, Mallaig, PH41 4PX
(gov.uk's Find a driving test centre, read 23 December 2026). Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/mallaig-evidence.json`, December 2026. A practice route, not a confirmed test route. How it was
chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** An older published route list (intensivelessons.co.uk, undated) names 5 roads, used for their names only. In all 0 roads are *confirmed* (two sources) and 5 *likely* (one).

**Start and finish.** On Loch Nevis Terrace, 1 km from the test centre by road, heading down to East Bay; the drive ends on Coteachan Hill, 150 m from the start. Start 57.00881, -5.82151; end 57.00772, -5.82006.

## East Bay and the harbour (scene `mallaig-route-1`, 3.0 km)

Down Loch Nevis Terrace, left along East Bay to the harbour, on at the roundabout and round the harbour block, left at the roundabout into Station Road, back along East Bay, right into Loch Nevis Terrace, and right up Coteachan Hill.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Emerging left: Loch Nevis Terrace on to East Bay | A white car from the right | Mirrors, signal left; look right, give way; look right and left, go |
| 2 | Pull up on East Bay | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 3 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 4 | Pedestrian stepping out: East Bay | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 5 | Zebra crossing: East Bay | A pedestrian on the crossing | Interior mirror, slow; wait; look both ways, go |
| 6 | Roundabout, left: Harbour Road at the harbour roundabout | A grey car from the right | Mirrors, signal left; look right, give way; look right, go |
| 7 | Pedestrian stepping out: East Bay | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 8 | Right turn across oncoming traffic: East Bay into Loch Nevis Terrace | A blue car coming towards | Mirrors, signal right; wait; check the side road, turn |

**The mix**: emerging left (1), the pull-up and move-off pair (2, 3), pedestrians stepping out (4, 7), a zebra crossing (5), a roundabout (6) and a right turn across oncoming traffic (8). **Not here:** traffic lights (the town has none at a junction) and emerging right.

**Known junctions** (4 of 8): Loch Nevis Terrace at East Bay (1); East Bay zebra crossing (5); Harbour roundabout (6); Loch Nevis Terrace at East Bay (8) (*our reading*: the sources list roads, not junctions).

**Challenge positions** (lat, lon): 1 57.00958, -5.82074; 2 57.00703, -5.82219; 3 57.00700, -5.82219; 4 57.00417, -5.82379; 5 57.00523, -5.82850; 6 57.00624, -5.82944; 7 57.00449, -5.82276; 8 57.00962, -5.82114.

### Checker

`node tools/centres/check_route.mjs mallaig-1`: 3.0 km; **87%** on confirmed or likely roads; 4 of 8 at known junctions; closest two challenges 308 m apart (the pull-up and move-off pair aside). All rules met. Longest roads: East Bay 2179 m, Loch Nevis Terrace 305 m, Station Road 181 m, Harbour Road 176 m, Coteachan Hill 80 m, trunk-95222572 34 m, Loch Nevis Crescent 22 m, Gillies Park 3 m.

### Drive

**7 of 7 of the drive test's checks** (the authoring rules, the planned way clear of parked cars, the right answers, traffic patterns 4 and 14, Skip ahead, and every challenge alone), run after the last change. **No button: weak evidence: owner's decision.** 0% of the drive is on traced roads, under the 50% bar.

New examiner sentences without a voice clip: none.

### Held back: two scenarios to change first (25 December 2026)

- `east-bay-left` (1): the car is on the through road where it goes round the hairpin, and is told to give way at a line that is not there. The road that gives way is Mallaigvaig Road, where the white car comes from. The car also goes right round the bend (178°), not left.
- `terrace-right` (8): the same hairpin the other way: a right turn across the blue car, on the road that carries on round the bend.

Both need another place, or a question that is right whoever gives way.
