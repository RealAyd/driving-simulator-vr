# Pembroke Dock: review of routes 3 and 4 (new since the live release)

## pembroke-dock-3: Pembroke Dock: Pennar and Military Road
Drive checks: pending
| # | Challenge / stage | Verdict | Why (one line) |
|---|---|---|---|
| 1 | leave-test-centre / instruction | OK | Scene: Admiralty Way (bearing 15) to Melville Terrace (194) is straight ahead at mini-29531891; Melville Street/Fort Road is a true crossroads at (-379.6,-320.1); The Terrace and Southampton Row are T-junctions on the far side, so "end of the road" is Victoria Road. |
| 1 | leave-test-centre / approach | OK | Mirrors then signal left; right signal serious (misleading); 20 mph matches the 20 limit (OSM maxspeed on Melville Terrace). |
| 1 | leave-test-centre / line | OK | Heading south, right is west: VIC_CAR comes from x -600 along victoria-road-1569418816 to the pause at (-430.9,-187.6); giving way is right, pulling out dangerous. |
| 1 | leave-test-centre / clear | OK | Fresh look right and look left before going, hesitation minor. |
| 2 | military-right / instruction | OK | Military Road is the first road on the right after instructAt (90 m on, only side road on that stretch). |
| 2 | military-right / approach | OK | MSPSL order, position just left of the middle (pause at x -89.3 is 1.6 m left of the Treowen centreline). |
| 2 | military-right / centre | OK | FERRY_CAR comes north up Ferry Road in its own lane (x -92.4 at z 509) across the Military Road mouth; wait correct, turning across dangerous. |
| 2 | military-right / clear | OK | Look into Military Road then go. |
| 3 | military-pull-up / approach | OK | Stop at (-444.6,456.2): 77 m past Phillips Lane, 44 m before Davies Lane; no crossing, bus stop or junction near (scene furniture/roads checked). |
| 3 | military-pull-up / stopped | OK | Handbrake, neutral, cancel signal; hazards feedback only. |
| 4 | military-move-off / check | OK | Cyclist (CYCLIST path) passes 3.4 m out from the parked car; wait after mirror/blind spot, moving off dangerous. |
| 4 | military-move-off / clear | OK | Fresh blind spot required (serious if missed), signal optional (neutral) with nobody to benefit. |
| 5 | links-mini / approach | OK | From the west (bearing 284) ahead to east (89); Links Drive is left (10), Stranraer Lane right (191): the signal distractor messages name the right roads. Note: this arm (military-road-3985018) is 30 mph in the scene; "at 20 mph" is the car's speed for a mini-roundabout, fine. |
| 5 | links-mini / line | OK | STRANRAER_CAR comes up Stranraer Lane from the right and over into Links Drive, across the car's way; give way correct. |
| 5 | links-mini / clear | OK | Fresh look right, hesitation minor. |
| 6 | military-emerge / approach | OK | Mirrors, signal left; right signal serious. |
| 6 | military-emerge / line | Minor | Pause `line` at (-108.6,516.7) is 14 m short of Treowen Road and 4 m short of where Ferry Road joins Military Road (-104.9,519.0) in the scene, so the "red car coming up Ferry Road from the right" turns into Military Road just ahead of the bonnet rather than passing along the road being joined; the decision (give way) is still right, but the stop is not at the give way line the `state` names ("At the end of Military Road"). |
| 6 | military-emerge / clear | OK | Look right and left, then go. |
| 7 | pembroke-mini / approach | OK | From the south (Pembroke Street, bearing 194) left into Melville Street (284); the north arm is one-way into the mini, so the white car "coming down Pembroke Street" is legal. |
| 7 | pembroke-mini / line | OK | PEMBROKE_CAR enters from the north and goes round clockwise past the car's entry to Melville Street, so it crosses the car's way; give way correct. |
| 7 | pembroke-mini / clear | OK | Fresh look right, hesitation minor. |
| 8 | admiralty-mini / approach | OK | From Melville Terrace (194) ahead to Admiralty Way (15); Whites Farm Way left, Meyrick Owen Way right: distractor messages correct. |
| 8 | admiralty-mini / line | OK | MEYRICK_CAR comes from the right (east) straight over into Whites Farm Way; give way correct. |
| 8 | admiralty-mini / clear | OK | Fresh look right, hesitation minor. |
Route vs evidence: OK, `through` follows ROUTES.md route 3 (Melville Terrace, Victoria Road, Bellevue Terrace, Treowen Road, Military Road, Pembroke Street, Melville Street); all stated speeds 20 mph match the scene's maxspeed on those roads.
Counts: OK 23, Minor 1, Wrong 0

## pembroke-dock-4: Pembroke Dock: High Street and Pembroke Road
Drive checks: pending
| # | Challenge / stage | Verdict | Why (one line) |
|---|---|---|---|
| 1 | leave-test-centre / instruction | OK | Scene: Admiralty Way to Melville Terrace is ahead at mini-29531891; Melville Street (bearing 105) is left of the southbound car at the Melville Terrace/Fort Road/Melville Street crossroads. |
| 1 | leave-test-centre / approach | OK | Mirrors, signal left; right signal serious. |
| 1 | leave-test-centre / line | OK | Melville Terrace carries `ends: give-way` at the crossroads in the scene (Fort Road/Melville Street is the major road); FORT_CAR comes from the west (right) straight over into Melville Street, the lane being joined; give way correct. |
| 1 | leave-test-centre / clear | OK | Look right and left (Melville Terrace opposite named), hesitation minor. |
| 2 | high-pull-up / approach | OK | Stop at (-430.9,440.9) on high-street-3985016: 73 m past High Street Close, no crossing/bus stop/junction within 50 m in the scene. |
| 2 | high-pull-up / stopped | OK | Handbrake, neutral, cancel signal. |
| 3 | high-move-off / check | OK | PASS_CAR comes along High Street from behind and out round the car; wait, moving off dangerous. |
| 3 | high-move-off / clear | OK | Fresh blind spot required, hesitation minor. |
| 4 | pembroke-crossing / approach | OK | Merged with the line (BEFORE): shown state "Approaching the crossing. The lights are red."; mirror before slowing, speed-up dangerous at red. (The unmerged approach state says "at 30 mph" on a 40 mph road, pembroke-road-145406551; never shown.) |
| 4 | pembroke-crossing / line | OK | Signal crossing signals-3 at (663.5,563.4); pedestrian crosses from the left (north kerb) on the car's red; going through red dangerous. |
| 4 | pembroke-crossing / clear | OK | On green check both ways, then go; hesitation minor. |
| 5 | bushhill-lights / approach | OK | Left-turn carriageway pembroke-road-1196825742 runs into Ferry Lane (a left turn, about 93 degrees); mirrors, signal left. |
| 5 | bushhill-lights / line | OK | Pedestrian on signal crossing signal-11105038616 over that lane, from the left kerb, late on the lights; HC rule 176 (green: give way to anyone still crossing): wait correct, going dangerous. |
| 5 | bushhill-lights / clear | OK | Look again along the crossing, then go. |
| 6 | bush-left / approach | OK | Merged with the line (BEFORE) at (797.4,195.3), "Turning left into Bush Street."; mirrors, signal left. (Ferry Lane is 40 mph in the scene; the unshown approach state says 20, fine as a turning speed.) |
| 6 | bush-left / line | OK | bush-street-1313123193 is one-way westward from Ferry Lane, so the turn in is legal; pedestrian crosses it 24 m in; HC rule 170 (give way to people crossing the road you turn into). |
| 6 | bush-left / clear | OK | Look into Bush Street again, then go. |
| 7 | laws-mini / approach | Minor | Speed-up distractor message (from giveWayRight) says the blue car was coming "up Laws Street, on your right": it is on the left (see line). |
| 7 | laws-mini / line | Wrong | Checked scene: the car comes along Bush Street from the east arm (bearing 99) heading west, so right is Laws Street north (9); LAWS_CAR comes up Laws Street from the south arm (189, z 219 to 44), on the car's LEFT, and passes the west side of the island. Under HC rule 188 the car gives way to traffic from the right; the blue car from the left gives way to it. Marking `go` dangerous ("Pulled out in front of the blue car ... on your right") and the explain "on your right, was there first" teach the wrong priority; also the frame (yaw -60, looking right, as in the other right-hand hazards) points away from the blue car, so the hazard may not be in view. Needs the blue car from Laws Street north (or Albion Road going round), or a different story. |
| 7 | laws-mini / clear | OK | Fresh look right, hesitation minor (fine once the hazard is fixed). |
| 8 | pier-roundabout / approach | OK | Ring in the scene runs E to S (Water Street) to W (Western Way) to N: from Water Street, Western Way is the first exit, left; signal left. |
| 8 | pier-roundabout / line | OK | RING_CAR comes from London Road (east, on the right) round past the Water Street entry to Western Way; give way correct. |
| 8 | pier-roundabout / clear | OK | Look again, then go. |
Route vs evidence: OK, `through` follows ROUTES.md route 4 (High Street, Pembroke Road, Ferry Lane, Bush Street, Laws Street, Water Street, Western Way); speeds: town roads 20 as stated; Pembroke Road and Ferry Lane 40 in the scene, no shown state claims otherwise.
Counts: OK 21, Minor 1, Wrong 1
