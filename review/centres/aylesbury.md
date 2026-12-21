# Aylesbury: review of new routes (aylesbury-3, aylesbury-4)

## aylesbury-3: Aylesbury: Smeaton Close and Rabans Lane west
Drive checks: pending
| # | Challenge / stage | Verdict | Why (one line) |
|---|---|---|---|
| 1 | leave-test-centre / approach (at the line) | Minor | Right turn on to Smeaton Close is right (line (146.5,-121.6) 5 m from Smeaton Close, end (172.5,-109.5) on it heading SE); give way to the white car is right. But `pulled-out` message "turning in past you, close, close." and `explain` "turning in past you was close, close." are garbled (doubled word, broken sentence). |
| 2 | leave-test-centre / clear | OK | Look right, left, right, go; left look message right for a right turn into the far lane. |
| 3 | trenchard-roundabout / approach | OK | Checked the ring (coldharbour-way-4626229, clockwise): from Smeaton Close (bearing 33) the exits are Coldharbour Way east (94), Trenchard Street (174), Coldharbour Way west (270): third exit, a right turn, correct. Coldharbour Way 40 mph. |
| 4 | trenchard-roundabout / line | OK | Line (422.5,215.4) at Smeaton Close's entry; clear roundabout, look right, go. |
| 5 | rabans-mini-left / approach (at the line) | OK | Line 7 m from mini-10615431 on Brunel Road; Rabans Lane north-east is on the right; the red car's path comes round the disc 3 m from the car's nose, so give way is right. |
| 6 | rabans-mini-left / clear | OK | Red car gone down Brunel Road at the `clear` point (-27.8,-139.9). |
| 7 | rabans-lane-left / approach (at the line) | Minor | Line (-214.2,-72.9) at Edison Road's end, left on to Rabans Lane, van from the right in the lane being joined: right. `explain` "the white van was coming along Rabans Lane from the right was close" is ungrammatical. |
| 8 | rabans-lane-left / clear | OK | Look right, left, right, go. |
| 9 | brunel-pull-up / approach | OK | Stop (41.7,-80.2) on Brunel Road (30 mph in scene), 58 m before Telford Close, ~110 m past the mini-roundabout, no bus stop near; mirrors then signal left. |
| 10 | brunel-pull-up / stopped | OK | Handbrake, neutral, cancel signal; hazards and horn feedback only. |
| 11 | brunel-move-off / check | Minor | Wait for the cyclist is right, but `pulled-into-cyclist` says the cyclist was "beside you, in your blind spot" while at the pause it is at (25.5,-90.2), 19 m behind and in the mirror. |
| 12 | brunel-move-off / clear | OK | Mirror, blind spot, go; blind spot missing serious is in line with DL25 move off safety. |
| 13 | chelsea-road-turn / approach (waiting) | OK | Wait (-46.6,156.3) on Arncott Way 9 m before Chelsea Road's mouth (-55.3,158.3), Chelsea Road on the right; oncoming green car has priority. |
| 14 | chelsea-road-turn / clear | OK | Check into Chelsea Road, turn. |
| 15 | brunel-roundabout-left / approach | OK | Checked the ring (clockwise, centre (224.9,106.3)): from Arncott Way in (299) the next exit is Brunel Road (322): first exit, left, correct. |
| 16 | brunel-roundabout-left / line | OK | Line (205.6,99.7) at Arncott Way's entry; clear, look right, go. |
Route vs evidence: OK, follows ROUTES.md route 3 (Smeaton Close, Trenchard Street roundabout, Coldharbour Way, Brunel Road, Rabans Lane, Edison Road, Arncott Way, Chelsea Road) and its eight challenges in order.
Counts: OK 13, Minor 3, Wrong 0

## aylesbury-4: Aylesbury: Bicester Road and Belgrave Road
Drive checks: pending
| # | Challenge / stage | Verdict | Why (one line) |
|---|---|---|---|
| 1 | leave-test-centre / approach (at the line) | Minor | Line (-99.3,438.8) at the end of Smeaton Close's arm (heading 220), Brunel Road on the right (end (-125.9,428.2) heading ~292): right turn and give way to the white car from the right are right. `pulled-out` message "from the right, close, close." and `explain` "from the right was close, close." are garbled. |
| 2 | leave-test-centre / clear | OK | Look right, left, right, go. |
| 3 | bicester-mini-left / approach (at the line) | OK | Line 8 m from mini-29921457 on Rabans Lane (heading 30); Bicester Road west is the left turn (end heading ~310); the red car from Bicester Road east crosses in front: give way right. Bicester Road is the A41 in reality, so the `where` "on to the A41" and the signal message "on to Bicester Road" agree. |
| 4 | bicester-mini-left / clear | OK | Red car gone on along Bicester Road west at (129.7,-84.4). |
| 5 | jackson-lights / approach (red) | Minor | Signals-2 is at the node; arms checked: from Bicester Road (in at 140) Jackson Road is at 48 (right), A41 ahead (319), Dickens Way left: right turn is correct. `speed-up` marked dangerous ("Sped up at a red light") at a moving pause still 20 m+ short of the line; serious would fit (the `red-light` go is the dangerous one). |
| 6 | jackson-lights / clear (green) | Minor | On green, turning right, the checks that matter are oncoming traffic from the A41 ahead and people on the crossing; `explain` "Look both ways into Jackson Road" and `check-junction` mention only Jackson Road. |
| 7 | grafton-road-turn / approach (waiting) | OK | Wait (367,-312) on Belgrave Road (30 mph, heading 82), Grafton Road's mouth 7 m on, to the right (end heading ~159); blue car oncoming 38 m away: wait right. |
| 8 | grafton-road-turn / clear | OK | Check into Grafton Road, turn. |
| 9 | meadowcroft-right / approach (at the line) | Minor | Line (402.5,-58.7) at Grafton Road's end (heading ~117), Meadowcroft right (end heading ~195), silver car from the right: right. `pulled-out` "from the right, close, close." and `explain` "...from the right was close, close." garbled. |
| 10 | meadowcroft-right / clear | OK | Look right, left, right, go. |
| 11 | rabans-pull-up / approach | Minor | Stop (6.5,54.8) on Rabans Lane (30 mph) is legal, but Meredith Drive joins on the right 16 m ahead (node (-7.4,63.7)): ROUTES.md's "no side road between" Intalbury Avenue and Faraday Road is wrong. Beyond HC 243's 10 m, so the marking stands. |
| 12 | rabans-pull-up / stopped | OK | Handbrake, neutral, cancel signal. |
| 13 | rabans-move-off / check | Minor | Waiting for the cyclist is right, but `pulled-into-cyclist` says "beside you, in your blind spot" while at the pause it is at (21.7,41.6), 20 m behind and in the mirror. |
| 14 | rabans-move-off / clear | OK | Mirror, blind spot, go. |
| 15 | brunel-mini-left / approach (at the line) | OK | Line 9 m from mini-10615431 on Rabans Lane north-east; left on to Brunel Road; the yellow car from Rabans Lane west goes round past the car's entry to Brunel Road: give way right. |
| 16 | brunel-mini-left / clear | OK | Yellow car out on Brunel Road at (-287.9,298.6). |
Route vs evidence: OK, follows ROUTES.md route 4 (Brunel Road, Rabans Lane, Bicester Road/A41, Jackson Road, Belgrave Road, Grafton Road, Meadowcroft) and its eight challenges; one wrong note in ROUTES.md on the pull-up (row 11).
Counts: OK 10, Minor 6, Wrong 0
