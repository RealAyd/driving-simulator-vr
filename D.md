# Review D: 34 routes (270 scenarios, 540 questions)
Paths: src/decision/routes/<file>:<line>. Distances are metres along the car's planned way. "To the line" is to where the car stops.

## oban-1: OK 12, Minor 2, Wrong 2
- [Wrong] glenshellach-pedestrian/approach (obanRoute1.ts:421, 428): the words say "Follow the road ahead", but Glenshellach Road ends 33 m past the pause, at a T with Glenmore Road and Glenshellach Terrace (those two run straight through, 11° off a line; the car's road joins them at 58°). The car turns right there and the pedestrian is round that corner, 13 m to the right, not on the road ahead. FIX: move the scene 95 m on, past the junction and the railway bridge: instructAt p(-111.3,309.1); approach pause p(-102.2,301.2), state 'On Glenshellach Terrace.'; held pause p(-75.5,280.4); endAt p(-32.9,249.1); the pedestrian's way from (-66.4,265.7) to (-58.7,277.5) (same 14 m, same seconds); where 'Glenshellach Terrace, someone stepping out'. The words can then stay.
- [Wrong] glenshellach-pedestrian/held (obanRoute1.ts:430): the car stands at the mouth of Glenshellach Road, about to turn right on to another road, and "Go" with no look, mirror or signal is the full answer: it teaches driving out of a junction without looking. FIX: the same move.
- [Minor] lynn-lights/approach: "At the lights, turn right" is said 41 m before the line (3 s at 30 mph). FIX: instructAt p(358.3,429.8), 75 m before.
- [Minor] lynn-lights/clear (obanRoute1.ts:343): Soroba Road goes on opposite with its own stop line, so traffic may come towards the learner on the same green; the marking for turning right on green (set 17) never says to give way to it. FIX, message of check-junction: "Green means go only if the way is clear: turning right, give way to anyone coming towards you. Check the junction before you move off." (called FIX-17 below).

## omagh-1: OK 10, Minor 3, Wrong 3
Northern Ireland: the briefing says "not a DVA result", no words name the DVSA or a speed, and the car never drives above 25 mph, so nothing here breaks the 45 mph limit for new drivers.
- [Wrong] gortrush-pedestrian/approach (omaghRoute1.ts:125, 131): "Follow the road ahead", but at (7,138) the estate road carries straight on and the car turns left, 90°, into another arm of the estate. The pedestrian is crossing that side road, not the road ahead; no left mirror or left signal is asked for. FIX: move the scene 70 m on, past the turn: instructAt p(23.5,157.2); approach pause p(30.3,167.1); held pause p(48.9,195.2); endAt p(79.6,237.6); the pedestrian's way from (62.0,205.6) to (49.9,212.6). (Or keep the place as a left turn: "Take the next road on the left, please." with sets 44 and 103.)
- [Wrong] gortrush-pedestrian/held (omaghRoute1.ts:133): the car stands at the corner about to turn left and "Go" with no mirror or signal is the full answer. FIX: the same move.
- [Wrong] gortrush-pull-up/approach (omaghRoute1.ts:174-175): "Pull up on the left" is said 27 m before the estate road ends at a T, where the car turns left with no direction given; a learner would look for a place before the T. FIX: move the stop and the move-off 30 m on, so the words come after the corner: instructAt p(184.3,370.1); approach pause p(212.3,349.4); stopped, and gortrush-move-off's instructAt and both pauses, p(232.5,334.7); gortrush-move-off's endAt p(260.7,314.0); the kerb shift with them.
- [Minor] mullaghmenagh-right/approach: said 43 m before the line. FIX: instructAt p(-37.1,-95.7), 75 m before.
- [Minor] derry-road-roundabout/approach: the fourth exit is a full turn back along the A5, not "right on to the A5". FIX: title 'Roundabout, all the way round (fourth exit)', where 'the A5 at the Derry Road Roundabout, fourth exit, back along the A5'.
- [Minor] gortrush-turn/approach: "Take the next road on the right" is said 49 m before the turn on a 50 mph road. FIX: instructAt p(157.3,-283.4), 100 m before (just past the roundabout; no other road on the right).

## orkney-1: OK 16, Minor 0, Wrong 0

## oswestry-1: OK 12, Minor 2, Wrong 2
- [Wrong] roft-emerge/approach and roft-emerge/clear (oswestryRoute1.ts:301-310): the priority is the wrong way round, so both questions are wrong. Roft Street does not end at Smithfield Road: it runs straight through the crossroads, and the give way lines are on Smithfield Road and Ferrers Road (OpenStreetMap give way nodes, and the scene's own road ends: Smithfield Road and Ferrers Road 'give-way', Roft Street none). The grey car comes out of Smithfield Road over its give way line and must give way to the learner, yet "Go" is marked dangerous and the words say "At the end of the road" and "At the give way line". FIX: make it a right turn from the road with priority: title 'Right turn across oncoming traffic', where 'Roft Street, right into Smithfield Road', instruction 'Take the next road on the right, please.' (already recorded), the marking of sets 13 and 14 (as maesbury-right), state 'Waiting to turn right into Smithfield Road.', and the grey car coming towards the learner along Roft Street, from (-575,-534) to (-449,-672) and on past.
- [Minor] leg-mini/approach (oswestryRoute1.ts:365): where says "right on to Leg Street", but Leg Street is on the left there; the road on the right is Salop Road. FIX, where: 'English Walls at the Leg Street mini-roundabout, right on to Salop Road'.
- [Minor] maesbury-right/approach (oswestryRoute1.ts:39, 483, 485): "Waiting to turn right into Maesbury Road" but the car stands 18 m short of it (6 to 9 m on the other routes). FIX: every stop 10 m on, p(46.6,-205.5).

## peebles-1: OK 13, Minor 1, Wrong 2
- [Wrong] kingsland-square-right/approach (peeblesRoute1.ts:31, 74, 76): "Waiting to turn right into Kingsland Square." but the car is stopped 30 m short of the turn (6 to 9 m on most routes). A learner should drive on to the turning point, and "Go" from there is marked dangerous although the white car, 1.6 s from the turn when the question comes, is long past before the learner could reach it (about 5 s). FIX: every stop 22 m on, p(-301.8,-109.3); the white car's places can stay.
- [Minor] high-crossing/approach (peeblesRoute1.ts:38): "On High Street" but the car is still on Eastgate, 25 m before High Street begins. FIX, state: 'On Eastgate, the High Street crossing just ahead.'
- [Wrong] young-right/approach (peeblesRoute1.ts:39, 435, 437): the same as kingsland-square-right: stopped 30 m short of Young Street, before Old Town Vennel, with "Go" marked dangerous. FIX: every stop 22 m on, p(-73.2,598.9); the red car's places can stay.

## penzance-1: OK 15, Minor 0, Wrong 1
- [Wrong] alverton-zebra/approach (penzanceRoute1.ts:66): "Follow the road ahead, please." but 20 m past the zebra the car turns right, 84°, across the oncoming lane into Buriton Row, inside the same scenario; Alverton Road goes on ahead. It is the last direction the learner gets, and it is the wrong one. The two zebra answers themselves are right. FIX, instruction: 'Take the next road on the right, please.' (already recorded; no other road on the right is drawn before Buriton Row).

## perth-arran-road-1: OK 14, Minor 2, Wrong 0
- [Minor] arran-lights/clear (perthArranRoadRoute1.ts:45): "At the stop line." but the car stands on the crossing: the scene puts the junction's stop line 5 m past the signal crossing on Arran Road (crossing at 781.1 m along the road, line at 786.2 m), and the crossing's own drawn line is behind the car's nose. (From the drawing code; not looked at in the app.) FIX: in the scene, put Arran Road's stop line 2.5 m before the crossing; the stop 5 m back, p(-179.4,-48.1).
- [Minor] bute-lights/clear (perthArranRoadRoute1.ts:893): the same on Bute Drive: the car drives over the signal crossing at red and stops 8 m past it. FIX: in the scene, the stop line before the crossing; the stop 13.5 m back, p(-141.9,-37.7). Bute Drive also goes on opposite (line 976): FIX-17.

## peterhead-1: OK 14, Minor 1, Wrong 1
- [Minor] south-right/approach (peterheadRoute1.ts:32; the same in `where`, :64): "At the end of Driving Test Centre" reads as a road's name; the road out is unnamed on the map. FIX: state 'At the end of the test centre\'s road, at the edge of South Road.'; where 'Leaving the test centre: the end of its road, right on to South Road'.
- [Wrong] driving-test-centre-right/approach (peterheadRoute1.ts:42 and :486): the learner is held 29 m before the side road "waiting to turn right" and a go counts as dangerous, but the black car (about 3 s off) is past the turn before the learner could get to it. An examiner expects the car to move up to the turn and wait there. FIX: both stops p(74.1,-10.0) (8.5 m before the side road), end p(28.7,-35.3); the car's places stay; state 'Waiting to turn right into the test centre.' (where: 'South Road, right into the test centre').

## pitlochry-1: OK 14, Minor 1, Wrong 1
- [Minor] moulin-lights/clear (pitlochryRoute1.ts:107): right on green with Atholl Road going on opposite (its own stop line); nothing about giving way to oncoming traffic. FIX-17.
- [Wrong] st-colm-mini/approach (pitlochryRoute1.ts:33, 237 and the rules at :270-280): the white car comes from straight ahead and drives straight on past the learner's right; its way never comes nearer than 3.5 m to the learner's, and there is no road on the right. Going is not dangerous, but it is marked dangerous, with the words "coming round the mini-roundabout from your right". FIX: let the white car turn right at the mini-roundabout, into St Colm Place, across the learner's way: after [85.8,-234.6],[84.1,-229.9] use [83.4,-225],[82.4,-220.2],[79.4,-218.1],[75.8,-219.6],[72.3,-222.1],[64.9,-224.6],[51.9,-225.1],[42.6,-219.5],[37.2,-211.4],[32,-186.6]; the clear question when it is at p(64.9,-224.6); explain "Interior mirror and no signal on the approach: you were going ahead. Give way: the white car coming towards you was turning right, across your way." and the same in the pulled-out message.

## plymouth-1: OK 15, Minor 1, Wrong 0
- [Minor] victoria-lights (plymouthRoute1.ts:191): "the lights at Agaton Road": the side road at these lights is Ernesettle Road (Agaton Road is 90 m away). FIX: where 'Victoria Road, the lights at Ernesettle Road'.

## poole-1 (7 scenarios): OK 11, Minor 2, Wrong 1
- [Minor] waterloo-lights/approach (pooleRoute1.ts:180-182, path `through`): the left turn into Waterloo Road has its own lane with its own lights (OSM way 146605037, drawn in the scene on the left); the car stays in the two lanes the map marks "ahead" and "right" and turns left from them. The words are right, the lane shown is not. FIX: take the car by the left-turn lane: pause p(-248.1,-275.1), stop p(-268.6,-270.2), lights p(-275.3,-268.2), out on to Waterloo Road at (-301,-239).
- [Minor] fleetsbridge-lights (pooleRoute1.ts:230): "the lights at the crossing": there is no crossing at these lights, on the map or in the scene (they let traffic in and out of the shops on the right). FIX: where 'Waterloo Road, the lights before Fleetsbridge'.
- [Wrong] harwell-turn/approach (pooleRoute1.ts:37, 408): the learner is held 31 m before Harwell Road (beside Didcot Road on the left) "waiting to turn right" and a go counts as dangerous, but when the question comes the grey car is 1.6 s from the turn, so it is long past before the learner could get there. FIX: both stops p(237.2,112.8) (8.5 m before Harwell Road), instructAt p(208.4,153.1), end p(289.4,127.1); the car's places stay.

## pwllheli-1: OK 15, Minor 1, Wrong 0
- [Minor] bro-llwyn-right/approach (pwllheliRoute1.ts:35, 309, 311): the car waits to turn right 25 m before Bro Llwyn (6 to 9 m on most routes); the blue car is past the turn before the learner could reach it. FIX: both stops p(-160.4,-716.1), instructAt p(-225.3,-689.9), end p(-130.0,-678.9); the car's places stay.

## redhill-aerodrome-1: OK 14, Minor 1, Wrong 1
- [Minor] three-arch-roundabout/approach (redhillAerodromeRoute1.ts:236, 237): the fourth exit goes all the way round, back along the road the learner came on, not "right on to Three Arch Road". FIX: title 'Roundabout, all the way round (fourth exit)', where 'Three Arch Road at the hospital roundabout, fourth exit, back along Three Arch Road'.
- [Wrong] test-centre-turn/approach (redhillAerodromeRoute1.ts:39, 481, 483): the learner is held 27 m before the test centre's entrance "waiting to turn right" and a go counts as dangerous, but the black car, 1.6 s from the turn when asked, is long past before the learner could get there. FIX: both stops p(576.2,-255.8) (9 m before it), instructAt p(488.3,-236.4), end p(593.9,-211.7); the car's places stay.

## rhyl-1: OK 15, Minor 1, Wrong 0
- [Minor] marsh-lights/clear (rhylRoute1.ts:175): right on green with Greenfield Place opposite (its own stop line); nothing about giving way to oncoming traffic. FIX-17.

## rothesay-1: OK 15, Minor 1, Wrong 0
- [Minor] leopold-right/approach (rothesayRoute1.ts:33, 291, 293): the car waits to turn right 21 m before Leopold Road (6 to 9 m on most routes). FIX: both stops p(437.7,-587.3), instructAt p(373.5,-568.3), end p(457.3,-546.3); the car's places stay.

## sale-1: OK 15, Minor 1, Wrong 0
- [Minor] wardle-lights/approach (saleRoute1.ts:407): the direction is given 10 m before the question and 30 m before the stop line. FIX: instructAt p(425.3,-404.7) (75 m before).

## sevenoaks-1: OK 13, Minor 3, Wrong 0
- [Minor] argyle-lights/clear (sevenoaksRoute1.ts:62): right on green with Pembroke Road opposite, across London Road (its own stop line, facing the car once Argyle Road has bent round); nothing about giving way to oncoming traffic. FIX-17.
- [Minor] the-drive-left/approach (sevenoaksRoute1.ts:418): the words have the grey car "coming along London Road from the right"; to the right of The Drive the road is Tubs Hill (London Road starts at the junction and goes left). FIX: in this question's marking 'Tubs Hill' for 'London Road' (no-signal, look-before-waiting, pulled-out, explain); state and second question stay.
- [Minor] london-road-lights/clear (sevenoaksRoute1.ts:482): right on green with London Road going on opposite (its own stop line). FIX-17.

## skegness-1: OK 15, Minor 0, Wrong 1
- [Wrong] roman-zebra/approach (skegnessRoute1.ts:35, 194, 200): "Follow the road ahead" and "On Roman Bank", but the car is on Lincoln Road, whose two one-way lanes (arrows left and right on the map) end 41 m past the question at Roman Bank; the car takes the left one and the zebra is just round that corner. The words do not say which way to go, and no left mirror or left signal is asked for. (Yielding on the zebra itself is right, so the second question is fine.) FIX: instruction 'At the end of the road, turn left, please.' (recorded), state 'On Lincoln Road, the end of the road just ahead.', where 'Lincoln Road, left on to Roman Bank, someone on the zebra crossing', marking sets 44 and 103 with ROAD 'Roman Bank'.

## skipton-1: OK 13, Minor 3, Wrong 0
- [Minor] keighley-lights/approach (skiptonRoute1.ts, id keighley-lights: state and where): "On Carleton Road", but for its last 55 m to the lights the road is Skipton Old Road on the map and in the scene. FIX: 'Skipton Old Road' for 'Carleton Road' in the state and in `where`.
- [Minor] keighley-pedestrian/approach (skiptonRoute1.ts:230, 234): the marking says the pedestrian "had stepped off the kerb into the road", but at the question they are still 4.2 m back from the kerb (on the other routes they are at the kerb). Slowing down is right all the same. FIX: approach when.at p(71.6,-88.8) (the kerb); instructAt and the start p(5.1,-171.3), 46 m before the question, so that they have time to walk there.
- [Minor] carleton-pedestrian/approach (skiptonRoute1.ts:464, 468): the same, 4.4 m back from the kerb. FIX: approach when.at p(-577.1,-889.2); instructAt and the start p(-561.3,-784.9).

## slough-london-1: OK 13, Minor 3, Wrong 0
- [Minor] langley-lights/clear (sloughLondonRoute1.ts:126): right on green with High Street opposite (its own stop line); nothing about giving way to oncoming traffic. FIX-17.
- [Minor] high-street-lights/clear (sloughLondonRoute1.ts:420): the car drives over the signal crossing on London Road with its lights at red and stops at the junction's line 9.4 m past it. FIX: in the scene, London Road's stop line 2.5 m before the crossing; the stop 15 m back, p(412.6,836.4).
- [Minor] waterside-left/approach (sloughLondonRoute1.ts:483-484 and `through`): "Take the next road on the left" is said 34 m before the stop, and the next road on the left is the slip road for this very turn (one-way into Waterside Drive, 17 m before the stop, drawn in the scene): the car drives past it and turns left at the main junction. The marking (give way to the pedestrian) is right. FIX: take the car in by the slip: [788,-754] in `through` between [794,-717] and [652,-792]; both stops about p(787.0,-758.5); instructAt and the start p(786.9,-664.6), 75 m before the slip (not tried in the app). At the least: instructAt and start p(791.1,-680.8).

## steeton-1: OK 11, Minor 5, Wrong 0
- [Minor] station-right/approach (steetonRoute1.ts:65): said 33 m before the end of the road. FIX: instructAt p(330.5,-270.1), 75 m before.
- [Minor] skipton-lights/clear (steetonRoute1.ts:124): right on green with School Street opposite (its own stop line); nothing about giving way to oncoming traffic. FIX-17.
- [Minor] thornhill-turn/approach (steetonRoute1.ts:296): said 42 m before the stop. FIX: instructAt p(-297.8,202.7), 60 m before (just past Pot Lane, so that Thornhill Road is still the next on the right).
- [Minor] clough-left/approach (steetonRoute1.ts:401): the car waits to turn LEFT with its middle 1.4 m to the right of the middle of Clough Avenue, all of it on the wrong side, where anyone turning in must pass. The answer is right. FIX: in the app, see OVER THE MIDDLE at the end.
- [Minor] station-lights/approach (steetonRoute1.ts:470): said 17 m before the question, 38 m before the line. FIX: instructAt p(130.5,200.2), 75 m before.

## stirling-1: OK 15, Minor 1, Wrong 0
- [Minor] randolph-left/approach (stirlingRoute1.ts, id randolph-left): the words have the black car "coming along Randolph Terrace from the right"; to the right of Williamfield Avenue the road is Main Street (Randolph Terrace starts at the junction and goes left). FIX: in this question's marking 'Main Street' for 'Randolph Terrace' (no-signal, look-before-waiting, pulled-out, explain); state and second question stay.

## stornoway-1: OK 15, Minor 1, Wrong 0
- [Minor] macaulay-left/clear (stornowayRoute1.ts, actor macaulay-left-car): once it has gone by, the red car drives on down the wrong carriageway. Macaulay Road splits 61 m to the left of the stop; its path takes the northbound one-way half (through (-245.9,-467.1), (-247.5,-456.8), (-248,-452.9)), against the traffic, in plain view of the car following it. FIX: its path after (-243.7,-478.6) down the southbound half, as the car's own way goes: (-241.6,-464.5), (-239.3,-455.2), (-237.1,-433.8), (-237.3,-413.7), (-239.3,-388), (-247.1,-351.5).
(Not a fault: the words use only the map's Gaelic street names, while the title is in English. The street signs carry both; the English name in brackets, for example "Sràid Sheumais (James Street)", would help a learner.)

## sunderland-1: OK 11, Minor 3, Wrong 0
- [Minor] riverbank-right/approach (sunderlandRoute1.ts, actor riverbank-right-car): the white car comes up the wrong half of Castletown Way: to the right of the junction the road is split, and it drives north along the half that is one-way south (the very half the learner turns into) until 15 m before its place at the question. Because its way lies on the learner's, the marking also says "The white car was 0.4 s away." when it is 33 m, 3.3 s, away. FIX: its path before (398.8,-124.5) along the other half: (354.9,20.3), (360.1,-35.8), (367.7,-59.1), (375.2,-72.5), (381.1,-83.1), (400.6,-125.8), in the left lane of it.
- [Minor] wessington-lights/approach (id wessington-lights): "At the lights, turn left, please." is said 24 m before the question and 45 m before the stop, on a 50 mph road. FIX: instructAt p(258.3,86.6), 75 m before the stop.
- [Minor] castletown-way-lights/approach (id castletown-way-lights): "At the lights, turn left, please." is said 23 m before the question and 44 m before the stop. FIX: instructAt p(395.6,-161.6), 75 m before the stop.
(Looked at, not a fault: wessington-roundabout asks for no signal. The exit is 39° left of the way the car faces, but it is the second one, Castellian Road being the first, so no signal on the approach and left after the first exit is right.)
