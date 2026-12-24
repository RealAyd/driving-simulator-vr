# Review A: 35 routes, two verdicts a scenario (16 a route; 14 for arbroath-1 and armagh-1)

Files are in /home/user/cyc-wt/src/decision/routes/. Distances are along the car's planned way, in metres; "approach" is the first question of a scenario. A FIX that moves a point keeps the words, so it needs no new recording.

## basingstoke-1: OK 15, Minor 1, Wrong 0
- [Minor] sullivan-pedestrian/approach (basingstokeRoute1.ts:136): the person starts inside the mouth of Bliss Close (1.3 m in from its edge), so they walk out of a side road; the words say "stepped off the kerb". FIX: move it all 12 m back along Sullivan Road: walk from p(365.3,-445.5) to p(361.9,-432.0); approach pause p(305.8,-427.3), held stop p(343.8,-440.4).

## bridlington-1: OK 15, Minor 1, Wrong 0
- [Minor] hilderthorpe-lights/approach (bridlingtonRoute1.ts:367): "At the traffic lights, turn right, please." is said 25 m before the question and 50 m before the stop line, under 2 s at 30 mph. FIX: instructAt:p(635.9,-307.1) (75 m before the question; no junction in between).

## dudley-1: OK 14, Minor 1, Wrong 1
- [Wrong] first-avenue-pull-up/approach (dudleyRoute1.ts:213): the panel says "On First Avenue at 30 mph." Every part of First Avenue is 20 mph on the map (OSM maxspeed). It teaches the wrong limit. FIX: state:'On First Avenue.'
- [Minor] second-avenue-pedestrian/approach (dudleyRoute1.ts:443, :455, the unsafe message and the explain): "from between the parked cars", "cars parked along the other side", but the app parks only one car near (10 m short of where they step out; the next are 40 m back and 80 m on). FIX: where:'Second Avenue, someone stepping out', state:'On Second Avenue at 20 mph.', and the words every other route uses: 'The pedestrian had stepped off the kerb into the road ahead. Slow down and stop for them. The examiner had to stop the car.' and 'Interior mirror, then slow down and stop: someone was stepping off the kerb ahead.'

## dumfries-1: OK 15, Minor 1, Wrong 0
- [Minor] annan-left/approach (dumfriesRoute1.ts:406): "At the end of the road, turn left, please." is said on Braemar Avenue, 16 m before that road's own end, where the car also turns left, so it is heard for the wrong junction. FIX: instructAt:p(110.1,-177.6) (on Balmoral Road, 42 m before the line).

## erith-london-1: OK 14, Minor 1, Wrong 1
- [Wrong] bronze-age-roundabout/approach (erithLondonRoute1.ts:170-172, rules :190-192): the third exit is about 60 degrees past straight ahead (exits at 62, 150 and 242 degrees clockwise from the way in; the car turns right by 103), but it is marked as going ahead: no signal is the answer and a right signal is a serious fault. Highway Code 186: signal right for an exit to the right. FIX: turn:'right', title:'Roundabout, turn right (third exit)', where:'Anderson Way at the Bronze Age Way roundabout, right, the third exit, on to Picardy Manorway', and the marking its own anderson-roundabout uses (sets 36 and 6). Same instruction.
- [Minor] norman-lights/approach (erithLondonRoute1.ts:243): the lane question wants the left lane (going ahead, two lanes), but the car is in the right lane from the roundabout before to the one after. FIX: a shift of left:3.5 from p(-500.1,623.0) to p(-584.2,619.4).

## grangemouth-1: OK 13, Minor 2, Wrong 1
- [Wrong] wood-roundabout/approach (grangemouthRoute1.ts:252-253, rules :270-275): the second exit (South Lumley Street) is about 40 degrees past straight ahead and the road turns right by 60 (exits at 44, 220 and 340), but a right signal is a serious fault ("Signal for a turn you are not making"). bridlington-1 bessingby-roundabout, the same shape, asks for the right signal. FIX: turn:'right', title:'Roundabout, turn right (second exit)', where:'South Marshall Street at the Wood Street roundabout, right, the second exit, on to South Lumley Street', and the marking of sets 15 and 6. Same instruction.
- [Minor] dundas-left/approach (grangemouthRoute1.ts:350, :352, :358): the red car comes along Kerse Road; Union Road is only to the left of the junction. FIX: "coming along Kerse Road from the right" in those three places.
- [Minor] newlands-lights/clear (grangemouthRoute1.ts:35, :201-202): the car waits on top of the signal crossing (crossing 1.8 m ahead of the car's middle). FIX: line and clear pauses at p(659.0,515.8).

## hastings-ore-1: OK 16, Minor 0, Wrong 0

## inverness-longman-drive-1: OK 15, Minor 1, Wrong 0
- [Minor] henderson-pedestrian/held (invernessLongmanDriveRoute1.ts:246): the person crosses at the mouth of the side road on the right and ends standing in the middle of it (2.1 m in from its edge). FIX: move it all 12 m back along Henderson Drive: walk from p(370.7,212.4) to p(357.3,208.3); approach pause p(381.6,153.0), held stop p(369.9,191.2), instructAt p(387.3,133.8).

## lowestoft-mobbs-way-1: OK 14, Minor 2, Wrong 0
- [Minor] millennium-lights/approach (lowestoftMobbsWayRoute1.ts:258): "At the traffic lights, turn right, please." is said 32 m before the question and 53 m before the stop. FIX: instructAt:p(693.7,-695.8) (75 m before the question).
- [Minor] millennium-lights/clear (lowestoftMobbsWayRoute1.ts:265-266): the car waits on top of the signal crossing (its middle is 0.6 m past it). FIX: line and clear pauses at p(783.6,-698.8).

## macclesfield-1: OK 15, Minor 1, Wrong 0
- [Minor] park-green-lights/approach (macclesfieldRoute1.ts:259): "At the traffic lights, turn right, please." is said 24 m before the question and 45 m before the stop. FIX: instructAt:p(-268.4,299.9) (75 m before the question).

## northwich-1: OK 14, Minor 2, Wrong 0
- [Minor] chester-road-lights/approach (northwichRoute1.ts:130): "At the traffic lights, turn left, please." is said 25 m before the question and 50 m before the stop. FIX: instructAt:p(-67.2,336.5) (75 m before the question).
- [Minor] winnington-lane-lights/approach (northwichRoute1.ts:421): the same, 25 m and 50 m. FIX: instructAt:p(-101.2,-395.2) (75 m before the question; the side roads between have no lights).

## norwich-peachman-way-1: OK 16, Minor 0, Wrong 0

## nottingham-colwick-1: OK 15, Minor 1, Wrong 0
- [Minor] private-road-5-right/approach (nottinghamColwickRoute1.ts:41, :493, :495): "Waiting to turn right into Private Road No. 5", but the car stands 16 m short of it (6 to 8 m is usual). FIX: all three pauses at p(317.4,330.3).

## reading-1: OK 14, Minor 2, Wrong 0
- [Minor] hartland-right/approach (readingRoute1.ts:137): "Take the next road on the right, please." is said 37 m before the stop, under 3 s at 30 mph. FIX: instructAt:p(-210.9,-189.7) (75 m before; no other road on the right).
- [Minor] whitley-pull-up/stopped (readingRoute1.ts:468, and the same point at :517, :523, :525): the car pulls up right across from bus stop "Spencer Road" (3 m on, other side). FIX: stop at p(-4.4,394.8), 14 m past the bus stop on its own side and 15 m short of the other; approach pause p(9.0,415.9).

## scarborough-1: OK 16, Minor 0, Wrong 0

## swindon-2: OK 13, Minor 1, Wrong 2
- [Wrong] buffer-emerge/approach (swindonRoute2.ts:38, :219-222, rules from :235): the words say "At the end of the road, turn left, please.", the left signal is right and a right signal serious, and the blue car comes "from the right". The car turns RIGHT (The Buffer heads 28 degrees, the car leaves east along Cowleaze at 91, towards the Sparcells roundabout; endAt is 39 m east of the junction) and the blue car comes from the LEFT (29 m, 3.6 s), into the lane the learner joins. A learner who sees the road and signals right is marked serious. FIX: turn:'right', title:'Emerging, right turn', where:'The end of The Buffer, right on to Cowleaze', instruction:'At the end of the road, turn right, please.' (recorded, used all over), the marking of sets 1 and 2, with "from the left" for the blue car: 'The blue car coming along Cowleaze from the left was close, in the lane you were joining. The examiner had to stop the car.', explain 'Interior and right mirrors, then signal right. Give way: the blue car coming along Cowleaze from the left was close.', and the camera turned left (yaw:70, not -70, at :38 and :231). Or turn the blue car's path round to come from the right; then sets 1 and 2 fit as they stand.
- [Wrong] buffer-emerge/clear (swindonRoute2.ts:232): the same turn the wrong way: "You are going left: a right signal misleads everyone round you" while the car goes right. FIX: set 2, with the fix above.
- [Minor] mustang-pull-up/stopped (swindonRoute2.ts:429, and the same point at :478, :486, :488): the marking says "Choose a place on the straight" but the car stops in a bend (the road turns 26 degrees within 15 m each side). FIX: stop at p(462.7,-306.3), approach pause p(487.7,-307.3).

## bromley-london-1: OK 16, Minor 0, Wrong 0

## cambridge-brookmount-court-1: OK 15, Minor 1, Wrong 0
- [Minor] park-left/approach (cambridgeBrookmountCourtRoute1.ts:38, :406, :413, :415, :427, :440, :445, :453, :457, :461; sets 70 and 71): "the road to the west": a learner cannot tell west from the car. FIX: "the side road" in those places (state:'Waiting to turn left into the side road.').

## cheetham-hill-manchester-1: OK 14, Minor 1, Wrong 1
- [Wrong] alderglen-pedestrian/approach (cheethamHillManchesterRoute1.ts:467-477): "Follow the road ahead, please." and "Alderglen Road, someone stepping out", but the person crosses Thorngate Road, round a 90 degree right turn (Alderglen Road goes straight on), and the car then turns right there with no instruction and no signal asked. On the road the learner was told to follow, nobody steps out. FIX: move it all back on to Alderglen Road, before Heatherdale Drive; same words: walk from p(-140.5,-115.8) to p(-146.7,-103.3); instructAt:p(-205.3,-142.7); approach pause p(-194.7,-137.1), held stop p(-157.3,-118.0), endAt p(-119.4,-97.7).
- [Minor] cheetham-hill-lights/approach (cheethamHillManchesterRoute1.ts:127): "At the lights, turn left, please." is said 21 m before the question and 41 m before the stop. FIX: instructAt:p(130.0,33.6) (75 m before the question).

## featherstone-1: OK 13, Minor 1, Wrong 2
- [Wrong] mill-green-right/approach (featherstoneRoute1.ts:346): "Take the next road on the right, please." is said on Holme Mill, 28 m before that road's end. The next road on the right there is Milldale Road, and the car turns left. FIX: instruction:'At the end of the road, turn left, then take the next road on the right, please.' (huddersfield-2 uses it), instructAt:p(-740.5,459.1) (60 m before the end of Holme Mill).
- [Wrong] springfield-right/approach (featherstoneRoute1.ts:408): "At the end of the road, turn right, please." is said on Redcar Road, 14 m before that road's own end, where the car turns left. FIX: instructAt:p(-600.0,106.9) (on Fontwell Road, 44 m before the line).
- [Minor] kittens-left/approach (featherstoneRoute1.ts:489, :502, :504, :510): the silver car comes along Northycote Lane; Cat and Kittens Lane is only to the left of the junction. FIX: "coming along Northycote Lane from the right" (:502, :504, :510) and "the drivers coming along Northycote Lane" (:489).

## ipswich-1: OK 14, Minor 0, Wrong 2
- [Wrong] central-pedestrian/approach (ipswichRoute1.ts:58, :63; path in ipswichRoute1Paths.ts CENTRAL_PEDESTRIAN): the words are said, and the question comes, while the car is still going round the Wentworth Road roundabout. "Follow the road ahead, please." is no instruction for a roundabout, and the person is past the exit, on the next road. FIX: move it all 60 m on along Central Avenue; same words: walk from p(-65.1,13.1) to p(-59.4,0.3); instructAt:p(0.7,34.9); approach pause p(-10.7,31.0), held stop p(-49.3,14.4), endAt p(-98.4,-7.8) (no side road or bus stop there).
- [Wrong] foxtail-mini/approach (ipswichRoute1Paths.ts:11 MINI_CAR; rules ipswichRoute1.ts:294-297): the black car from Foxtail Road turns left into the road the learner comes from. It leaves before it reaches the learner and never crosses the learner's way (a left turn on to Bluestem Road), so going is not dangerous there, but it is marked dangerous. FIX: take the black car straight over the mini-roundabout into the learner's exit: after [-746.7,17.5] use [-746.2,12.5],[-745.6,8.0],[-743.5,4.0],[-741.1,1.3],[-738.5,-1.7],[-735.7,-7.0],[-733.4,-12.5],[-729.0,-21.5],[-724.6,-30.5],[-720.3,-39.5] and on along Bluestem Road; the clear question when it is past [-724.6,-30.5]. Words unchanged.

## peterborough-1: OK 15, Minor 1, Wrong 0
- [Minor] fengate-lights/approach (peterboroughRoute1.ts:440): "At the lights, turn right, please." is said 21 m before the question and 41 m before the stop. FIX: instructAt:p(886.5,-7.2) (75 m before the question).

## portsmouth-1: OK 11, Minor 4, Wrong 1
- [Wrong] western-road-lights/approach (portsmouthRoute1.ts:465-469, rules :479 on): "At the lights, turn left, please.", and a left signal is asked for, but the car goes straight on. Its way heads 300 to 309 degrees from 30 m before the lights to 140 m after them; the other roads there all go off to the right, none to the left. It teaches a left signal for going ahead. Said only 21 m before the question too. FIX: no turn:'left'; title:'Traffic lights, ahead'; where:'Western Road, ahead at the lights on to Southampton Road'; instruction:'At the traffic lights, follow the road ahead, please.'; instructAt:p(-424.8,-294.3); the marking of sets 39 and 40.
- [Minor] compass-road-lights/approach (portsmouthRoute1.ts:64): "At the lights, turn right, please." is said 21 m before the question and 41 m before the stop, on a 40 mph road. FIX: instructAt:p(-684.3,-464.6) (75 m before the question).
- [Minor] southampton-road-lights/clear (portsmouthRoute1.ts:178-179): the car waits on top of the signal crossing (2.8 m behind the car's middle). FIX: line and clear pauses at p(-109.4,-558.8).
- [Minor] southampton-crossing/clear (portsmouthRoute1.ts:241; portsmouthRoute1Paths.ts:7): the person ends standing 1.9 m inside the opposite carriageway. FIX: end the walk on the central reservation, last point [249.0,-593.0], and the clear question's place the same.
- [Minor] northern-crossing/approach (portsmouthRoute1.ts:39, :402): "the signal crossing": the map has lights with two stop lines here but no crossing (the nearest is 152 m away; every other crossing scenario on my list has one), so none is drawn where the person walks. Not settled whether there is a real one. FIX: look at the place; if there is none, use the signal crossing the car passes on Northern Road at p(799.9,-108.7).

## worcester-1: OK 15, Minor 0, Wrong 1
- [Wrong] brindley-pedestrian/approach (worcesterRoute1.ts:440, :445-446; path in worcesterRoute1Paths.ts BRINDLEY_PEDESTRIAN): the words are said, and the question comes, while the car is still going round the Wainwright Road roundabout. "Follow the road ahead, please." is no instruction there (the car then leaves to the left), the panel says "On Brindley Road." when it is not, and the person is 57 m away and 70 degrees to the left, out of the picture. FIX: move it all 40 m on along Brindley Road; same words: walk from p(84.1,-118.9) to p(70.3,-121.6); instructAt:p(98.2,-189.2); approach pause p(94.4,-177.8), held stop p(82.1,-135.6), endAt p(75.8,-108.3).

## aberystwyth-park-avenue-1: OK 15, Minor 0, Wrong 1
- [Wrong] centre-right/approach (aberystwythParkAvenueRoute1.ts:41, :501, :503): "Waiting to turn right into the test centre's road", but the car waits 32 m short of it (6 to 8 m is usual). It teaches waiting far back, and going is marked dangerous though the car needs about 7 s from rest to reach the turn and the red car has passed it in 3.4 s. FIX: all three pauses at p(-526.5,-46.8); the clear question when the red car is behind that point; and "along Boulevard St Brieuc" for "along Park Avenue" (:527, :533), the name of the road it comes along.

## alness-1: OK 15, Minor 0, Wrong 1
- [Wrong] fyrish-right/approach (alnessRoute1.ts:39, :484, :486): "Waiting to turn right into Fyrish Way", but the car waits 31 m short of it. The same fault as aberystwyth-park-avenue-1 centre-right. FIX: all three pauses at p(8.5,-33.2); the clear question when the blue car is behind that point.

## alnwick-1: OK 14, Minor 2, Wrong 0
- [Minor] hotspur-left/approach (alnwickRoute1.ts:86, :99, :101, :107): the white car comes along Green Batt; Hotspur Street is only to the left of the junction. FIX: "coming along Green Batt from the right" (:99, :101, :107) and "the drivers coming along Green Batt" (:86).
- [Minor] west-acres-right/approach (alnwickRoute1.ts:196): "At the end of the road, turn right, please." is said on Ravensmede 55 m before the car turns right at a side road, where Ravensmede itself goes on; the end the words mean is one turn later. FIX: instruction:'Take the next road on the right, then at the end of the road, turn right, please.' (farnborough-1 uses it), same place.

## arbroath-1: OK 13, Minor 1, Wrong 0
- [Minor] westway-crossing/approach (arbroathRoute1.ts:409): "Follow the road ahead, please." is said on the mini-roundabout while the car is turning right there, off Dundee Road, which goes on ahead. FIX: instructAt:p(-55.5,515.4) (on Westway, 12 m before the question).

## armagh-1: OK 13, Minor 1, Wrong 0
- [Minor] barrack-hill-crossing/approach (armaghRoute1.ts:32): the panel says "On Barrack Hill, the crossing just ahead." but the car is on Hamiltonsbawn Road; Barrack Hill begins 35 m further on, past two side roads. FIX: state:'On Hamiltonsbawn Road, the crossing just ahead.'

## ashfield-1: OK 14, Minor 0, Wrong 2
- [Wrong] hamilton-roundabout/approach (ashfieldRoute1.ts:35, :235, :240-242): "At the give way line of the roundabout", but the car stops on the roundabout itself, 44 m past the place where it goes on to it, and the words are said as it goes on. The grey car joins from its left and would have to give way to it, but the marking says it comes "from your right" and that going on is dangerous. FIX: draft it again with the line at the real way in: all three pauses at p(959.4,68.3), instructAt:p(904.0,117.0), lane as it is; the approach question with the grey car on the roundabout near p(981,77) (2.8 s away, on the right), the clear question when it is past the learner's way in; its path has to go on from (960,56) and leave by Hamilton Road, north. Same words and marking (sets 36 and 6).
- [Wrong] hamilton-roundabout/clear (ashfieldRoute1.ts:242): the same place: standing still in the middle of a roundabout, "Still at the give way line". FIX: as above.

## ashford-kent-1: OK 10, Minor 2, Wrong 4
- [Minor] wellesley-crossing/approach (ashfordKentRoute1.ts:34): the panel says "On Wellesley Road, the crossing just ahead." but the car is on Station Road; Wellesley Road begins 39 m further on. FIX: state:'On Station Road, the crossing just ahead.'
- [Wrong] magazine-roundabout/approach (ashfordKentRoute1.ts:294-295, rules :312-322): the third exit goes off to the right, 90 degrees from the way in (the second, Barrow Hill, is the one straight ahead), but it is marked as going ahead: no signal is the answer and a right signal is a serious fault. The same fault as erith-london-1 bronze-age-roundabout. FIX: turn:'right', title:'Roundabout, turn right (third exit)', where:'Magazine Road at the Chart Road roundabout, right, the third exit, on to Chart Road', and the marking of sets 36 and 6. Same instruction.
- [Minor] chart-lights/approach (ashfordKentRoute1.ts:362): "At the lights, turn left, please." is said 20 m before the question and 41 m before the stop. FIX: instructAt:p(-449.5,-369.4) (75 m before the question; no lights in between).
- [Wrong] albert-right/approach (ashfordKentRoute1.ts:39, :427, :429): "Waiting to turn right into Albert Road", but the car waits 30 m short of it. The same fault as aberystwyth-park-avenue-1 centre-right. FIX: all three pauses at p(66.7,-406.8).
- [Wrong] albert-emerge/approach (ashfordKentRoute1.ts:41, :489-490; path ashfordKentRoute1Paths.ts:13): "At the end of Albert Road, at the edge of Canterbury Road", but the car stops 5 m past the corner, out in Canterbury Road, already facing along it. The blue car is then straight ahead (39 m, 1.7 s), not "from the right", and it goes up the one-way slip from Hardinge Road the wrong way. FIX: all three pauses at p(355.4,-250.3); the blue car straight on along Canterbury Road: after [360,-210] use [361.6,-219.3],[361.5,-230.8],[361.7,-242.8],[362.4,-260.9],[363.9,-278.9],[365.8,-296.8],[367.7,-314.7],[368.9,-326.7]; the approach question with it at p(361.6,-219.3) (3.1 s away), the clear question at p(363.4,-273.9). It is a crossroads (Hardinge Road is opposite), so instruction:'At the crossroads, turn right, please.' (5 routes use it).
- [Wrong] albert-emerge/clear (ashfordKentRoute1.ts:490): the same place: waiting in the middle of Canterbury Road, "Still at the give way line". FIX: as above.

## ayr-1: OK 15, Minor 0, Wrong 1
- [Wrong] heathfield-roundabout/approach (ayrRoute1.ts:423-424, rules :444-451): the learner is told "take the first exit", then a left signal is a serious fault: "A left signal on the approach says you are taking the first exit". That is what they were told to do, and the exit lies to the left (18 degrees left of the way in, 45 by 80 m). Highway Code 186 and the app's own rule: left signal for the first exit. FIX: turn:'left', title:'Roundabout, turn left (first exit)', where:'Heathfield Road at the Heathfield roundabout, left, the first exit, on to Heathfield Road', and the marking of sets 41 and 32 (grangemouth-1 beancross-roundabout uses them). Same instruction.

## bala-1: OK 11, Minor 2, Wrong 3
- [Minor] y-stryd-fawr-right/approach (balaRoute1.ts:68): "At the end of the road, turn right, please.", but it is a crossroads: Heol Arenig, a two-way road, goes on straight ahead. FIX: instruction:'At the crossroads, turn right, please.' (5 routes use it).
- [Wrong] ffordd-y-gerddi-right/approach (balaRoute1.ts:35, :205, :207): "Waiting to turn right into Ffordd y Gerddi", but the car waits 30 m short of it. The same fault as aberystwyth-park-avenue-1 centre-right. FIX: all three pauses at p(449.9,-151.0).
- [Minor] stryd-y-fron-right/approach (balaRoute1.ts:432): "At the end of the road, turn right, please.", but it is a crossroads: Maes Treflyn, a two-way road, is opposite. FIX: instruction:'At the crossroads, turn right, please.' (5 routes use it). (The red car is 51 m away, 5.4 s, in the route file, but the app brings it on to 3.6 s before it asks (src/decision/passing.ts), so waiting is right and that needs no change.)
- [Wrong] stryd-y-fron-right/clear (balaRoute1.ts:441): the answer is go, and waiting is marked as hesitation ("The red car had gone by and Stryd y Fron was clear"), but the question comes, and the picture stands still, with the red car right across the front of the learner's car, 4 m ahead of its bonnet. On a third of drives this is the first question there (passing.ts), so a learner who gives way to a car right in front of them is marked down. The only place on my list like it: elsewhere the road user is out of the car's way by then, or 12 m or more ahead of it. FIX: when:{actor:'stryd-y-fron-right-car',at:p(-406.9,-131.9)} (the app then asks with it 8 m past, 13 m away to the left).
- [Wrong] heol-tegid-right/approach (balaRoute1.ts:41, :505, :507): "Waiting to turn right into Heol Tegid", but the car waits 31 m short of it. FIX: all three pauses at p(102.3,-166.4).

## ballater-1: OK 13, Minor 1, Wrong 2
- [Wrong] victoria-right/approach (ballaterRoute1.ts:31, :72, :74): "Waiting to turn right into Victoria Road", but the car waits 30 m short of it. The same fault as aberystwyth-park-avenue-1 centre-right. FIX: all three pauses at p(-36.8,-173.4).
- [Minor] bridge-pedestrian/held (ballaterRoute1.ts:370): the car is shown stopped in the middle of the crossroads with Golf Road and Netherley Place while the person crosses 15 m beyond it. FIX: move it all 14 m on along Bridge Street: walk from p(38.3,-436.1) to p(48.7,-445.4); instructAt p(82.1,-392.2), approach pause p(74.9,-401.8), held stop p(52.9,-427.7).
- [Wrong] queens-right/approach (ballaterRoute1.ts:37, :467-468; path ballaterRoute1Paths.ts:17): the red car comes from the right and goes straight on along Viewfield Road, but from Queen's Road on that road is one-way the other way (from Station Square to Queen's Road). A car from the right can only turn left into Queen's Road there; in the clear question the red car is driving the wrong way up it. FIX: bring it from the learner's left, the way the one-way runs: path [22.7,-464.2],[0.6,-443.9],[-21.6,-423.7],[-39.3,-407.4],[-47.4,-398.5],[-56.2,-390.3],[-74.1,-374.4],[-92.1,-358.4],[-114.5,-338.5],[-141.3,-314.5],[-163.8,-294.6]; the approach question with it at p(-26.0,-419.6) (3.4 s away), the clear question at p(-71.1,-377.1); "from the left was close, in the lane you were joining" (:493), "The view left" (:495), "from the left" (:499), and the camera turned left (yaw:35 at :37 and :467: it comes from 20 to 40 degrees left of straight ahead).

## ballymena-1: OK 12, Minor 1, Wrong 3
- [Wrong] ballykeel-roundabout/approach (ballymenaRoute1.ts:125-126, rules :146-153): the learner is told "take the first exit", then a left signal is a serious fault: "A left signal on the approach says you are taking the first exit". The same fault as ayr-1 heathfield-roundabout. FIX: as macclesfield-1 union-roundabout, whose first exit is straight ahead too: turn:'left', title:'Roundabout, turn left (first exit)', where:'Larne Road Link at the Ballykeel Roundabout, the first exit, on to Larne Road Link', and the marking of sets 41 and 32. Same instruction.
- [Wrong] bridge-street-lights/approach (ballymenaRoute1.ts:250-253): "Follow the road ahead, please." is said 15 m before a fork. The road ahead is the A26 to North Road; the car leaves it by the left fork, on to Bridge Street, and has turned 60 degrees left 60 m on. It teaches no signal for that, and the words send the learner to the other road. FIX: turn:'left', title:'Traffic lights, left turn', where:'Larne Road Link, left at the lights on to Bridge Street', instruction:'At the traffic lights, turn left, please.', instructAt:p(-526.6,-633.5) (75 m before the question), and the marking of sets 45 and 46.
- [Minor] larne-road-crossing/clear (ballymenaRoute1.ts:321, :323): the car waits at the red light square across the mouth of Casement Street, 4 m short of the stop line. FIX: line and clear pauses at p(-387.1,-192.3), its front at the line.
- [Wrong] pennybridge-turn/approach (ballymenaRoute1.ts:41, :493, :495): "Waiting to turn right into Pennybridge Industrial Estate", but the car waits 28 m short of it. The same fault as aberystwyth-park-avenue-1 centre-right. FIX: all three pauses at p(413.4,312.6).
