# Stevenage: review of the new route (stevenage-2)

## stevenage-2: Stevenage: Sish Lane and Haycroft Road
Drive checks: pending
| # | Challenge / stage | Verdict | Why (one line) |
|---|---|---|---|
| 1 | leave-test-centre / approach | OK | The car park's way out meets Primett Road (30 mph) from the west; the right turn goes south to (-513.6,-121.3). Mirrors, signal right. |
| 2 | leave-test-centre / line | OK | Cyclist northbound at (-515.5,-122), 18 m south, 0.5 m on the northbound side of the unmarked centre: in the near lane, from the right. Look both ways, give way. |
| 3 | leave-test-centre / clear | OK | Cyclist at (-525.8,-168.4) has gone north. Look both ways, go. |
| 4 | sish-crossing / approach | Minor | Crossing signal-1511520670 on Sish Lane (30 mph) at (42,126.8); mirror, slow is right. But `where` "the signal crossing past Pike End" names a road that is not there: in the scene Pike End runs off Pound Avenue, about 140 m north; the roads at the crossing are two stubs named Sish Lane (52532149, 52532148). |
| 5 | sish-crossing / line | OK | Car waits behind the dir 1 stop line (along 333.7). Pedestrian walks square across and at (42.03,125) is 1.8 m into the car's lane. Wait at red. (The file comment says "from the far pavement"; by the scene they start on the near, north side. Not shown to users.) |
| 6 | sish-crossing / clear | OK | Pedestrian at (42.2,132.5), 5.5 m south of centre, on the far pavement. Check both ways, go. |
| 7 | barclay-left / approach | OK | Barclay Crescent (530.5,93.1) is the next road on the left after instructAt (464.8,94.3) (Broadview, at (520,92.9), is on the right). Mirrors, signal left. |
| 8 | barclay-left / mouth | OK | barclay-pedestrian walks east to west across Barclay Crescent about 7 m in from Sish Lane's centreline; at (528,85.8) mid-mouth. Wait short of the turn (HC H2). |
| 9 | barclay-left / clear | OK | Pedestrian at (520.5,85.5), 10 m west of Barclay's centreline, off the carriageway. Look into Barclay Crescent, go. |
| 10 | haycroft-pull-up / approach | Minor | Stop (444,-224.3) is legal: Haycroft Road 30 mph, no bus stop near. But the nearest junction is Chelsom Close, on the left 17.5 m behind (461.2,-221), while the stop-at-junction message names Barclay Crescent, 65 m back. |
| 11 | haycroft-pull-up / stopped | OK | Handbrake, neutral, cancel signal. |
| 12 | haycroft-move-off / check | OK | pass-car at (462,-222.8) is 18 m behind, pulling out. Mirror and blind spot, wait. |
| 13 | haycroft-move-off / clear | OK | pass-car at (420.9,-231) is 23.6 m ahead. Mirror, blind spot, go. |
| 14 | haycroft-mini / approach | OK | mini-21973587 entries: Haycroft Road (east), Letchmore Road north and south-west. For the car heading west, the left turn and first exit is Letchmore Road south-west (to (-198.3,-95.7)). Signal left. |
| 15 | haycroft-mini / line | OK | letchmore-car comes south down Letchmore Road from the north (the right) and at (-183.9,-122) is about to cross into the exit the car takes. Give way. |
| 16 | haycroft-mini / clear | OK | letchmore-car at (-211.4,-76.1) has gone on south-west. Look right, go. |
| 17 | high-street-zebra / approach | OK | zebra-218463548 on High Street at (-384.6,17), 12 m round the bend from Letchmore Road. Mirror, slow. |
| 18 | high-street-zebra / zebra | OK | Pedestrian square across from the far side (6 m right) to the near side; at (-385.5,17.3) 0.9 m into the car's lane. The car stops 7.8 m short. Wait. |
| 19 | high-street-zebra / clear | OK | Pedestrian at (-390.3,18.9), 6 m left, on the near pavement. Look both ways, go. |
| 20 | drapers-left / approach | OK | Drapers Way (30 mph) ends on Primett Road at (-529.5,-182.8) from the east; the left turn goes south to (-525.6,-172). Mirrors, signal left. |
| 21 | drapers-left / line | Wrong | Checked PRIMETT_CAR against primett-road-4430008 (2 lanes of 3 m, no centre line): at the line pause the silver car (-525.8,-168.6) is 0.2 m on the southbound side of the centreline, 15 m away and closing at 9 m/s. Its path stays within ±0.9 m of the centre past the junction, so it straddles the middle, partly in the lane the car turns into. `explain` and the hesitation message ("going straight on in the far lane, past you"; waiting is a minor fault) mark a learner down for waiting for a car that is not in the far lane. Keep it in its lane here (left of centre by about 1.5 m) or accept waiting. |

Route vs evidence: OK. Roads and order match ROUTES.md route 2 (Primett Road, the Lytton Way roundabout, Trinity Road, Sish Lane, Barclay Crescent, Haycroft Road, Letchmore Road, the Pound Avenue mini-roundabout, High Street, Drapers Way); the eight challenges are its table's eight. Its row 2 has the same "past Pike End" naming as the route.
Counts: OK 18, Minor 2, Wrong 1
