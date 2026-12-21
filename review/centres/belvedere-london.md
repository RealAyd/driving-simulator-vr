# Belvedere (London): review of new routes (belvedere-london-3, belvedere-london-4)

## belvedere-london-3: Belvedere: Picardy Road and Lower Road
Drive checks: pending
| # | Challenge / stage | Verdict | Why (one line) |
|---|---|---|---|
| 1 | leave-test-centre / approach (at the line) | Minor | Line (-591.7,391.5) at the end of the one-way service road (woolwich-road-5180220), left on to Woolwich Road (end heading ~272); the van from behind on the right is in the westbound lane being joined: right. `explain` "the white van was coming along Woolwich Road from behind on the right was close" is ungrammatical. |
| 2 | leave-test-centre / clear | OK | Van gone by at (-638.7,394.6); look right, left, right, go. |
| 3 | heron-hill-mini / approach (at the line) | OK | Checked mini-32438670's arms: Albert Road in at 166, Woolwich Road west 260 (1st), Heron Hill 6 (2nd), A206/Woolwich Road east 83 (3rd): second exit, ahead, correct; the red car's path from the east crosses 5.5 m in front of the line: give way right. No signal for ahead right. |
| 4 | heron-hill-mini / clear | OK | Red car gone west at (-508.3,374.7). |
| 5 | picardy-road-left / approach (at the line) | Minor | Line (-36,8.7) at Kentish Road's end (heading ~76), Picardy Road left to the north (end heading ~356); the silver car from the south (right) is in the lane being joined: right. `explain` "...from the right was close, in the lane..." ungrammatical. |
| 6 | picardy-road-left / clear | OK | Look right, left, right, go. |
| 7 | lower-road-right / approach (at the line) | Minor | Line (96.5,-389) at Picardy Road's end (heading 24), Lower Road (30 mph) right (end heading ~107), blue car from the right: right. `pulled-out` "from the right, close, close." and `explain` "...was close, close." garbled. |
| 8 | lower-road-right / clear | OK | Look right, left, right, go. |
| 9 | poplar-mount-turn / approach (waiting) | OK | Wait (610.8,-326.5) on Lower Road (heading 74), Poplar Mount 9 m on, to the right (end (624.4,-302.5) on Poplar Mount; Mitchell Close opposite on the left); green car oncoming 40 m: wait right. |
| 10 | poplar-mount-turn / clear | OK | Check into Poplar Mount, turn. |
| 11 | halt-robin-pull-up / approach | Wrong | Stop (240.5,-170) is 6.7 m past Gladeswood Road's junction on the same (left) side: Gladeswood Road (gladeswood-road-5180714) leaves Halt Robin Road at (246.3,-173.4) and runs south. The accepted answer `stop-past-junction` ("on the straight, clear of the side roads") teaches stopping within 10 m of a junction (HC 243). ROUTES.md places it "45 m east of Gideon Close" and does not mention Gladeswood Road. |
| 12 | halt-robin-pull-up / stopped | OK | Handbrake, neutral, cancel signal. |
| 13 | halt-robin-move-off / check | Minor | Wait for the cyclist right, but `pulled-into-cyclist` says "beside you, in your blind spot" while at the pause it is at (258.1,-179.1), 20 m behind; it also passes the car across Gladeswood Road's mouth (see 11). |
| 14 | halt-robin-move-off / clear | OK | Mirror, blind spot, go. |
| 15 | erith-road-right / approach (at the line) | Minor | Line (187.1,314.8) at Upper Park Road's end (arriving heading ~177), Erith Road right to the west (end (161.1,327.5)), black car from the west (right) in the near lane: right. `pulled-out` "close, close." and `explain` "...was close, close." garbled. |
| 16 | erith-road-right / clear | OK | Look right, left, right, go. |
Route vs evidence: OK, follows ROUTES.md route 3 (service road, Woolwich Road, Albert Road, Heron Hill, Kentish Road, Picardy Road, Lower Road, Poplar Mount, Halt Robin Road, Upper Park Road, Erith Road) and its eight challenges.
Counts: OK 10, Minor 5, Wrong 1

## belvedere-london-4: Belvedere: King Harolds Way and Little Heath Road
Drive checks: pending
| # | Challenge / stage | Verdict | Why (one line) |
|---|---|---|---|
| 1 | leave-test-centre / approach (at the line) | Minor | Same way out as route 3 (line (208.2,-588.5), left on to Woolwich Road westbound); the grey car from behind on the right is in the lane being joined: right. `explain` "...from behind on the right was close, in the lane you were joining." ungrammatical. |
| 2 | leave-test-centre / clear | OK | Grey car gone by at (162.8,-585.5); look right, left, right, go. |
| 3 | woolwich-mini-left / approach (at the line) | OK | mini-32438670: from Albert Road (in at 166) Woolwich Road west (260) is the first exit, left; the yellow car from the A206/Woolwich Road east goes ahead to the same exit across the car's entry: give way right. |
| 4 | woolwich-mini-left / clear | OK | Yellow car gone on west at (291.5,-605.2). |
| 5 | bedonwell-road-left / approach (waiting) | OK | Car (-462.1,-327.4) on Woolwich Road 12 m short of Bedonwell Road's mouth (node (-474.5,-326.5), road runs SSE: a left turn); the walker at (-471.2,-318.8) is on the side road's line, mid-mouth: wait (HC 170) is right. |
| 6 | bedonwell-road-left / clear | OK | Walker at (-463.4,-320.3), past the kerb on the far footway; left mirror and look, turn. |
| 7 | king-harolds-way-left / approach (at the line) | Minor | Line (-337.2,119.6) at Leckwith Avenue's end (heading ~149), King Harolds Way (30 mph) left (end heading ~72), blue car from the right in the lane being joined: right. `explain` "...from the right was close, in the lane..." ungrammatical. |
| 8 | king-harolds-way-left / clear | OK | Look right, left, right, go. |
| 9 | lenham-road-turn / approach (waiting) | OK | Wait (-44.4,-1) on Bedonwell Road (30 mph, heading ~66), Lenham Road 9 m on, to the right (end heading ~147); green car oncoming 38 m: wait right. |
| 10 | lenham-road-turn / clear | OK | Check into Lenham Road, turn. |
| 11 | little-heath-roundabout / approach | OK | Ring checked (four one-way pieces, clockwise): from Little Heath Road (west node) the first exit is Bedonwell Road north, then Belmont Road, then Bedonwell Road south: first exit, left, correct. |
| 12 | little-heath-roundabout / line | OK | Line (435.5,565.7) at Little Heath Road's entry; clear, look right, go. |
| 13 | bedonwell-pull-up / approach | OK | Stop (426.6,263.9) on Bedonwell Road (30 mph), 75 m short of Hythe Avenue, no other junction within 75 m, no bus stop near. |
| 14 | bedonwell-pull-up / stopped | OK | Handbrake, neutral, cancel signal. |
| 15 | bedonwell-move-off / check | Minor | Wait for the cyclist right, but `pulled-into-cyclist` says "beside you, in your blind spot" while at the pause it is at (421.1,283.2), 20 m behind. |
| 16 | bedonwell-move-off / clear | OK | Mirror, blind spot, go. |
Route vs evidence: OK, follows ROUTES.md route 4 (service road, the loop to the Woolwich Road mini-roundabout, Woolwich Road, Bedonwell Road, Leckwith Avenue, King Harolds Way, Lenham Road, Little Heath Road, Bedonwell Road north) and its eight challenges.
Counts: OK 13, Minor 3, Wrong 0
