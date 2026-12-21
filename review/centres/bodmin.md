# Bodmin: review of the new routes (bodmin-3, bodmin-4)

## bodmin-3: Bodmin: Lostwithiel Road and Beacon Road
Drive checks: pending
| # | Challenge / stage | Verdict | Why (one line) |
|---|---|---|---|
| 1 | leave-test-centre / line | OK | Scene: service-791283981 ends on Beatrice Road (30 mph) at (488,341); right turn goes south-west to endAt (458.5,362.8). leave-car at (470.6,351.6) is 1.8 m north of the centreline, in the NE-bound lane, so it is the near lane, from the right. Signal right, look right, give way is right. |
| 2 | leave-test-centre / clear | OK | leave-car at (506,323.5) is past. Fresh look right and look left before go is right. |
| 3 | carminow-emerge / approach | OK | Normandy Way is 30 mph in the scene, so `state` "at 30 mph" is right. Mirrors then signal right. |
| 4 | carminow-emerge / line | OK | Normandy Way ends on Carminow Road at (590,684); the right turn goes west to endAt (541.3,694.1). carminow-car at (571.6,683.6) is west of the junction in the eastbound (near) lane. Give way is right. Creep marked serious because the view was clear: fair. |
| 5 | carminow-emerge / clear | OK | Car past to the east (619.5,678.6). Look right and left, go. Note: the scene has Carminow Road at 60 mph; no text claims 30 on it. |
| 6 | lostwithiel-emerge / approach | OK | Respryn Road joins Lostwithiel Road by the stub respryn-road-232716669; the left turn goes south to (186.8,412). Mirrors then signal left. |
| 7 | lostwithiel-emerge / line | OK | lost-car comes south down Lostwithiel Road from (95.8,239.7), which is to the right at the stub's end. Give way is right. |
| 8 | lostwithiel-emerge / clear | OK | Fresh look right, look left, go. |
| 9 | halgavor-roundabout / approach | OK | Ring (secondary-232716663, one way) checked: from the north entry at (296.1,787.1) the exits are 1 Lostwithiel Road south (300,806.8), 2 Halgavor Park (281.9,799.5), 3 Lostwithiel Road north (286.1,789.1). Third exit is right, and a right signal on the approach is right; message on signalling left after Halgavor Park is right. |
| 10 | halgavor-roundabout / line | OK | ring-car enters from Halgavor Park and at (285.8,790.5) is on the ring coming to the north entry, from the right. Give way is right. |
| 11 | halgavor-roundabout / clear | OK | ring-car at (303.5,805.3) leaving by Lostwithiel Road south. Look right, go. |
| 12 | college-mini / approach | OK | mini-600489172 entries: College Lane (west, on the left), Lostwithiel Road north and south. Ahead is Lostwithiel Road north. The green car at College Lane gives way to traffic from its right (the car), so going on without stopping is right; no signal for ahead is right. |
| 13 | beacon-pull-up / approach | Minor | Place is fine (Beacon Road 30 mph, 92 m past Bosvenna View's south end, 62 m short of its north end, no bus stop within 38 m). But Bosvenna View is a loop that meets Beacon Road at both ends, so `where` "north of Bosvenna View" is loose ("between the two ends of Bosvenna View"). |
| 14 | beacon-pull-up / stopped | OK | Handbrake, neutral, cancel signal; hazards feedback only. |
| 15 | beacon-move-off / check | OK | cyclist at (-554.2,-418.1) is 15 m behind the car at the kerb. Mirror and blind spot, wait is right; going is dangerous. |
| 16 | beacon-move-off / clear | OK | cyclist at (-559.2,-459.6) has gone by. Mirror, blind spot, go; signal right neutral. |
| 17 | st-nicholas-emerge / approach | OK | Crinnick's Hill (30 mph) ends on St Nicholas Street at (-423,-803); the turn to endAt (-412,-749.3) goes south, a (sharp) right. Mirrors then signal right. |
| 18 | st-nicholas-emerge / line | OK | stnic-car goes north; at (-421.5,-779.9) it is south of the junction, 2.7 m west of the centreline (northbound, near lane), from the right. Give way is right. |
| 19 | st-nicholas-emerge / clear | OK | stnic-car at (-418.6,-824.2) gone north towards Turf Street. Look right and left, go. |

Route vs evidence: Minor. The roads and order match ROUTES.md route 3, but its table row 5 (College Lane mini-roundabout) says "a green car coming down Lostwithiel Road, round into College Lane ... look right, give way; look right, go", while the route has the green car waiting at College Lane and the answer is to go on without stopping (the route is right; the notes are stale).
Counts: OK 18, Minor 1, Wrong 0

## bodmin-4: Bodmin: Fore Street and Westheath Avenue
Drive checks: pending
| # | Challenge / stage | Verdict | Why (one line) |
|---|---|---|---|
| 1 | leave-test-centre / line | OK | Same junction as bodmin-3 (scene shifted): service-791283981 on to Beatrice Road (30 mph); leave-car in the near (NE-bound) lane from the right. Signal right, look right, give way. |
| 2 | leave-test-centre / clear | OK | leave-car past at (1105,668.6). Look right and left, go. |
| 3 | lostwithiel-emerge / approach | OK | Normandy Way (normandy-way-1418284302, 30 mph) ends on Lostwithiel Road at (594.9,409.8); right turn goes north to (576.3,379.5). Mirrors then signal right. |
| 4 | lostwithiel-emerge / line | OK | lost-car at (587.8,393.5) is north of the junction, about 1.9 m east of the centreline: southbound, near lane, from the right. Give way. |
| 5 | lostwithiel-emerge / clear | OK | lost-car at (614,437.9) gone south. Look right and left, go. |
| 6 | fore-left / approach | Wrong | `instruction` "Take the next road on the left, please." is given at instructAt (181.4,-415) on St Nicholas Street, but Crinnick's Hill (crinnick-s-hill-43843969, two-way) joins on the left at (176,-458), 43 m later and about 60 m before Fore Street (202.1,-516.1). Checked in scene bodmin-route-4. The next road on the left is Crinnick's Hill, not Fore Street: instructAt needs to move past (176,-458) (or say "second road on the left"). Mirrors, signal left and slowing for the pedestrian are right. |
| 7 | fore-left / line | OK | Fore Street (one way, away from Turf Street) is a left turn from Turf Street heading NNE. The fore-pedestrian path is square across Fore Street about 5 m in, from the far (north) side towards the car; at (199.5,-522.2) it is mid-crossing. Wait (HC rule H2/170) is right; horn at the pedestrian serious. |
| 8 | fore-left / clear | OK | Pedestrian at (193.5,-515.5) is on the near pavement. Look into Fore Street, go. |
| 9 | higher-bore-pull-up / approach | Minor | Place is fine and legal (Higher Bore Street, 30 mph, single way from St Leonards (-663,-605) to Lower Bore Street (-439,-614), no side road or bus stop within 100 m of (-561.2,-602)). But the stop-at-junction message "drivers turning in from the side road" (and ROUTES.md "The side roads behind") names a side road that the scene does not have near here. |
| 10 | higher-bore-pull-up / stopped | OK | Handbrake, neutral, cancel signal. |
| 11 | higher-bore-move-off / check | OK | cyclist at (-546.3,-605.2) is 15 m behind (car faces west). Mirror and blind spot, wait. |
| 12 | higher-bore-move-off / clear | OK | cyclist at (-588.2,-602.2) has gone by. Mirror, blind spot, go. |
| 13 | westheath-crossing / approach | OK | Signal crossing signal-12478710075 on Westheath Avenue (30 mph) at (-1004.9,-371.3), about 160 m past mini-60978680; `state` "at 30 mph" right. Interior mirror, slow down; speed-up dangerous with someone on the crossing. |
| 14 | westheath-crossing / line | OK | Car stops 8.4 m short of the crossing's middle, behind the dir -1 stop line. Pedestrian walks square across from the far (right) kerb and at (-1005.8,-373.8) is 2.5 m right of centre, in the opposite lane. Wait at red. |
| 15 | westheath-crossing / clear | Minor | Pedestrian at (-1000.8,-368) is 5.2 m left of centre, on the near pavement, so going is right. But `state` is "Still at the crossing." while `explain` and the hesitation message say the lights were green; say "The lights have turned green." in `state`, as other routes do (the pause keeps `lights:'red'`, the house pattern). |
| 16 | rock-lane-turn / approach | OK | St Mary's Road heading north; Rock Lane joins on the right at (-968.1,-141.6) and is the next road on the right after instructAt (-986,-78.1) (checked: no other road ends between). Mirrors, signal, position right. |
| 17 | rock-lane-turn / centre | OK | oncoming-car at (-958.7,-175.4) is coming south on St Mary's Road 1.7 m east of the centreline (its own lane), about 41 m away. Wait is right. Flashing headlights minor. |
| 18 | rock-lane-turn / clear | OK | oncoming-car at (-973.9,-112.4) is past. Look into Rock Lane, go. |
| 19 | st-nicholas-emerge / approach | OK | Harleigh Road (30 mph) ends on St Nicholas Street at (303,-61); the right turn goes south-east to (338.8,-22). Mirrors then signal right. |
| 20 | st-nicholas-emerge / line | OK | stnic-car goes north-west; at (315.5,-44.4) it is south-east of the junction, 1.6 m on its own left (the near lane), from the right. Give way. |
| 21 | st-nicholas-emerge / clear | OK | stnic-car at (281.9,-82.2) has gone north-west. Look right and left, go. |

Route vs evidence: OK. Roads and order match ROUTES.md route 4 (Beatrice Road, Normandy Way, Lostwithiel Road, St Nicholas Street, Turf Street, Fore Street, Lower and Higher Bore Street, St Leonards, Westheath Avenue, St Mary's Road, Rock Lane, Harleigh Road); the eight challenges are the table's eight.
Counts: OK 18, Minor 2, Wrong 1
