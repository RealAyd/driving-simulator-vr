# Hawick decision route

**Evidence weak: 93% of the length is on roads the sources name; 46% is on the roads most used by the 26 recorded traces.**

One "Decisions only" practice route (the build-all order, 23 December 2026, row 214) from the Hawick test centre, Driving Test Centre Hawick Burnfoot Community Hub, 89 Brunfoot Road, Hawick, TD9 8EJ
(gov.uk's Find a driving test centre, read 23 December 2026). Built from OpenStreetMap data and the published evidence in
`content/sources/pass2/hawick-evidence.json`, December 2026. A practice route, not a confirmed test route. How it was
chosen and built: `HOW_WE_BUILT_IT.md`.

**Evidence.** routepov.com's 26 recorded traces name Burnfoot Road 24, Appletreehall Road 23, Guthrie Drive 19, Eildon Road 13, Galalaw Road 13, Wilton Hill 13, Henderson Road 10, Stirches Road 9. An older published route list (intensivelessons.co.uk, undated) names 39 roads, used for their names only. In all 8 roads are *confirmed* (two sources) and 31 *likely* (one).

**Start and finish.** On Queen's Drive by the test centre at Burnfoot, heading for Burns Road; the drive ends back on it. Start 55.43644, -2.76694; end 55.43641, -2.76693.

## Burnfoot Road and Wilton Hill (scene `hawick-route-1`, 4.8 km)

Along Queen's Drive, right into Burns Road, right on to Burnfoot Road and down Wilton Hill, left at the North Bridge roundabout along Mansfield Road, on up Hamilton Road, left on to Burnfoot Road, and right into Queen's Drive.

| # | Challenge | Road users | Right answer |
|---|---|---|---|
| 1 | Emerging right: Burns Road on to Burnfoot Road | A white car from the right | Mirrors, signal right; look right, give way; look right and left, go |
| 2 | Pedestrian crossing (lights): Burnfoot Road | A pedestrian on the crossing | Interior mirror, slow; wait; look both ways, go |
| 3 | Pull up on Burnfoot Road | A cyclist behind | Mirrors, place, signal; handbrake, neutral, cancel signal |
| 4 | Move off | The cyclist coming past | Mirror and blind spot, wait; again, go |
| 5 | Roundabout, left: Wilton Hill at the North Bridge roundabout | A grey car from the right | Mirrors, signal left; look right, give way; look right, go |
| 6 | Pedestrian stepping out: Mansfield Road | A pedestrian crossing | Interior mirror, slow and stop; go once across |
| 7 | Emerging left: Hamilton Road on to Burnfoot Road | A blue car from the right | Mirrors, signal left; look right, give way; look right and left, go |
| 8 | Right turn across oncoming traffic: Burnfoot Road into Queen's Drive | A red car coming towards | Mirrors, signal right; wait; check the side road, turn |

**The mix**: emerging right (1) and left (7), a signal crossing (2), the pull-up and move-off pair (3, 4), a roundabout (5), a pedestrian stepping out (6) and a right turn across oncoming traffic (8). **Not here:** traffic lights at a junction and a mini-roundabout (neither is on these roads).

**Known junctions** (5 of 8): Burns Road at Burnfoot Road (1); Burnfoot Road crossing (2); North Bridge roundabout (5); Hamilton Road at Burnfoot Road (7); Burnfoot Road at Queen's Drive (8) (*our reading*: the sources list roads, not junctions).

**Challenge positions** (lat, lon): 1 55.43675, -2.76430; 2 55.43542, -2.76851; 3 55.43424, -2.77386; 4 55.43422, -2.77389; 5 55.42855, -2.78465; 6 55.42975, -2.77492; 7 55.43827, -2.75964; 8 55.43642, -2.76484.

### Checker

`node tools/centres/check_route.mjs hawick-1`: 4.8 km; **93%** on confirmed or likely roads (46% on the roads most used by the traces); 5 of 8 at known junctions; closest two challenges 341 m apart (the pull-up and move-off pair aside). All rules met. Longest roads: Burnfoot Road 1644 m, Hamilton Road 1066 m, Mansfield Road 1059 m, Wilton Hill 569 m, Queen's Drive 278 m, Burns Road 113 m, Fairhurst Drive 9 m, Wilton Hill Terrace 8 m.

### Drive

**7 of 7 of the drive test's checks** (the authoring rules, the planned way clear of parked cars, the right answers, traffic patterns 4 and 14, Skip ahead, and every challenge alone), run after the last change. **No button: weak evidence: owner's decision.** 46% of the drive is on traced roads, under the 50% bar.

New examiner sentences without a voice clip: none.
