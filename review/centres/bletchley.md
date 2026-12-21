# Bletchley: review of new routes (bletchley-3, bletchley-4)

## bletchley-3: Bletchley: Church Green Road and Shelley Drive
Drive checks: pending
| # | Challenge / stage | Verdict | Why (one line) |
|---|---|---|---|
| 1 | leave-test-centre / approach (at the line) | Minor | Line (411.8,-272.7) at the service way's end (heading ~281), Wilton Avenue left to the south (end (399.1,-246.7)), van coming south from the north (right) in the lane being joined: right. `explain` "...from the right was close, in the lane you were joining." ungrammatical. |
| 2 | leave-test-centre / clear | OK | Look right, left, right, go. |
| 3 | rickley-mini-left / approach (at the line) | OK | mini-21585897 arms: Church Green Road east in (105), Church Green Road west (222, 1st exit), Rickley Lane (306): left is the first exit; the red car from Rickley Lane goes round past the car's entry on to Church Green Road west: give way right. |
| 4 | rickley-mini-left / clear | OK | Red car out on Church Green Road west at (190.1,-322.7). |
| 5 | shenley-road-left / approach (at the line) | Minor | Line (-322.1,-184.9) at Church Green Road's end (heading ~265), Shenley Road (30 mph) left to the south, blue car coming south from the north (right) in the lane being joined: right. `explain` "...from the right was close, in the lane..." ungrammatical. |
| 6 | shenley-road-left / clear | OK | Look right, left, right, go. |
| 7 | shelley-drive-left / approach (waiting) | OK | Car (-376.8,153.1) on Newton Road 8 m before Shelley Drive's node (-378.8,161), Shelley Drive left (east); the walker at (-366.9,159.8) is still in the mouth at the edge of the eastbound lane: wait (HC 170) right. |
| 8 | shelley-drive-left / clear | OK | Walker at (-369,152.1), off the carriageway; check left and left mirror, turn. |
| 9 | buckingham-road-right / approach (at the line) | Minor | Line (-97.7,29.4) at Milton Grove's end (heading ~348), Buckingham Road (30 mph) right (end heading ~62), grey car from the right in the near lane: right. `pulled-out` "close, close." and `explain` "...was close, close." garbled. |
| 10 | buckingham-road-right / clear | OK | Look right, left, right, go. |
| 11 | buckingham-pull-up / approach | OK | Stop (172.8,-54) on Buckingham Road (30 mph), 34 m past Cottingham Grove's end, no junction ahead within 80 m, no bus stop near. |
| 12 | buckingham-pull-up / stopped | OK | Handbrake, neutral, cancel signal. |
| 13 | buckingham-move-off / check | Minor | Wait for the cyclist right, but `pulled-into-cyclist` says "beside you, in your blind spot" while at the pause it is at (154.4,-45.8), 20 m behind. |
| 14 | buckingham-move-off / clear | OK | Mirror, blind spot, go. |
| 15 | church-green-left / approach (waiting) | OK | Car (508.8,-115.2) on Buckingham Road 13 m before Church Green Road's node (521.4,-117.1), road left (heading ~333); walker at (517.5,-124.3) on the side road's centreline: wait right. |
| 16 | church-green-left / clear | OK | Walker past the kerb at (509.8,-122.1); check and turn. |
Route vs evidence: Minor. Roads and challenges follow ROUTES.md route 3, but ROUTES.md gives the pull-up three ways: the table "west of Church Green Road", "Different from routes 1 and 2" "west of Cottingham Grove's end" (it is 34 m east of it) and "Choices" "east of Milton Grove".
Counts: OK 12, Minor 4, Wrong 0

## bletchley-4: Bletchley: Rickley Lane and Whaddon Way
Drive checks: pending
| # | Challenge / stage | Verdict | Why (one line) |
|---|---|---|---|
| 1 | leave-test-centre / approach (at the line) | Minor | Same way out as route 3 (line (561.4,127.3), left on to Wilton Avenue southbound, silver van from the north 28 m away in the lane being joined): right. `explain` "...from the right was close, in the lane you were joining." ungrammatical. |
| 2 | leave-test-centre / clear | OK | Look right, left, right, go. |
| 3 | rickley-pull-up / approach | OK | Stop (295.6,9.4) on Rickley Lane, 74 m past mini-21585897 and 39 m before Corrigan Close, no junction opposite, no bus stop near (matches ROUTES.md's 73 m / 38 m). |
| 4 | rickley-pull-up / stopped | OK | Handbrake, neutral, cancel signal. |
| 5 | rickley-move-off / check | Minor | Wait for the cyclist right, but `pulled-into-cyclist` says "beside you, in your blind spot" while at the pause it is at (307.4,24.7), 19 m behind. |
| 6 | rickley-move-off / clear | OK | Mirror, blind spot, go. |
| 7 | whaddon-mini-left / approach (at the line) | OK | mini-254111524 arms: Rickley Lane in (128), Whaddon Way south-west (224, 1st exit), Whaddon Way north (31): left is the first exit; the red car from Whaddon Way north goes round past the car's entry to the same exit: give way right. |
| 8 | whaddon-mini-left / clear | OK | Red car gone on along Whaddon Way at (-94.1,-379.7). |
| 9 | warwick-road-left / approach (waiting) | OK | Car (-707.9,202.6) on Whaddon Way (30 mph) 11 m before Warwick Road's node (-716.8,209.1), road left (heading ~141); walker at (-710.2,215.2) 1.4 m from Warwick Road's centreline, crossing: wait right. |
| 10 | warwick-road-left / clear | OK | Walker on the far footway at (-704.5,209.6); check and turn. |
| 11 | buckingham-road-left / approach (at the line) | Minor | Left on to Buckingham Road (30 mph) with the blue car from the west in the lane being joined: right. But the pause (-610.7,535.3) is 11.9 m from Buckingham Road's centreline (Tattenhoe Lane's map end stops 6.6 m short of it), about 6 m further back than the other emerging lines; and `explain` "...from the right was close, in the lane..." ungrammatical. |
| 12 | buckingham-road-left / clear | OK | Look right, left, right, go. |
| 13 | church-green-right / approach (at the line) | Wrong | Line (-179.8,220.4) is at Shenley Road's end (Church Green Road 6.9 m), but the grey car's `when` point (-2.0,199.2) is 179 m east along Church Green Road and its path (`shen-car`) ends at (-31.8,202.8), 149 m short of the junction. It never reaches the junction, yet `pulled-out` marks going as dangerous ("from the right, close, close. The examiner had to stop the car") and the safe answer is to wait. At 9 m/s it is about 20 s away: pulling out is safe. |
| 14 | church-green-right / clear | Minor | The `clear` point is the end of the grey car's path, 149 m away; `hesitation` and `explain` say "the grey car had gone by", which it never does (follows from 13). |
| 15 | rickley-mini-right / approach (at the line) | OK | mini-21585897: from Church Green Road west (in at 222) the exits are Rickley Lane (306) then Church Green Road east (105): right, the last exit; the white car from the east comes round 2.8 m past the car's nose to Church Green Road west: give way right. |
| 16 | rickley-mini-right / clear | OK | White car gone out west at (338.5,78.8). |
Route vs evidence: OK, follows ROUTES.md route 4 (Wilton Avenue, Church Green Road, Rickley Lane, Whaddon Way, Warwick Road, Lancaster Gate, Tattenhoe Lane, Buckingham Road, Shenley Road, Church Green Road) and its eight challenges.
Counts: OK 11, Minor 4, Wrong 1
