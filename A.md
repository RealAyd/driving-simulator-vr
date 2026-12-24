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
