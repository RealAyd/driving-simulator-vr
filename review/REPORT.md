# Scenario review 4: the newly built centres

92 routes, 1470 rows (one per challenge stage): **OK 1278, Minor 143, Wrong 49**. Read-only: no route, scene or engine code was changed.
92 of the Minor rows are one shared rule (the move-off blind spot, pattern 7), so 51 are particular to a route.

Per-stage tables: `review/centres/<centre>.md`. File and line numbers are on the build branch named in each centre file. The earlier reports are on `claude/review-1`, `-2` and `-3`.

## How it was checked

- Each route was measured on its own scene with the app's code: the car's planned way, every junction, roundabout arm, stop line, crossing and bus stop on it, and each road user's path at the moment the scene stops. "Driven" gaps include the app's own step that brings the road user closer.
- Every distinct instruction, explanation and fault message was read against the Highway Code (HC) and docs/EXAMINER-RULES.md. The reasons on OK rows are written from the measurements.
- Not done: the paused pictures were not looked at, and the 6 drive checks were not repeated (the builders ran them). Where the map itself is wrong, the scene was taken as the truth.
- Distances to a junction are from the nearest end of the car to the edge of the side road. HC 243 says 10 m.

## Patterns (one fix each would cover many)

1. **Pull-ups too near a junction, bus stop or bend, or away from the kerb** (17 Wrong). The pull-up check should measure side roads on both sides from the end of the car, bus stops on the left, bends, and the gap to the kerb.
2. **The road user waited for is not a conflict** (8 Wrong turn off or go straight on before the learner's way; 1 has already gone, coventry). The checker accepts anything within 4 m, which lets a car that turns into the learner's own road through. Use 2 m, as src/decision/gap.ts does.
3. **"Go, it had gone by" while it is still coming** (6 Wrong). The clear point is before the crossing point, or the path ends short of the junction. Worth an automatic check: at the clear stage the road user must be past the car's way.
4. **Roundabout exits** (5 wrong counts; 5 called "ahead" or "turn right" against the road's direction, so the signal is marked wrongly). Count every way out in the scene, small roads included, and take "ahead" from the turn, not from the road name.
5. **The instruction comes too late, or before another junction** (4 Wrong, several Minor). An instruction must come before the first pause, and after the junction before.
6. **"Follow the road ahead" just before the car turns** (Minor): nothing is said for turns between challenges.
7. **Moving off, clear stage** (Minor, every route): a missing blind spot check is `serious` with nobody there; the DL25 mark is usually a driving fault. One shared rule.
8. **Stops on a signal crossing** (Minor): where the scene's stop line sits on or past the crossing.
9. **4-lane roads** (Minor): the car drives in the right-hand of its two lanes while the app says left.
10. **Shared wording, not counted**: at lights with no crossing, the "no check" fault talks of "the crossing for anyone late across".

## Summary

| Branch | Route | Button | OK | Minor | Wrong |
|---|---|---|---|---|---|
| `claude/build-rows-129-136` | abergavenny-1 | yes | 15 | 1 | 0 |
| `claude/build-rows-129-136` | basildon-1 | yes | 15 | 1 | 0 |
| `claude/build-rows-129-136` | crewe-1 | yes | 15 | 1 | 0 |
| `claude/build-rows-129-136` | redditch-1 | yes | 12 | 2 | 2 |
| `claude/build-rows-129-136` | tunbridge-wells-1 | yes | 14 | 1 | 1 |
| `claude/build-rows-129-136` | southend-on-sea-1 | no | 13 | 3 | 0 |
| `claude/build-rows-137-144` | boston-1 | yes | 14 | 2 | 0 |
| `claude/build-rows-137-144` | dorchester-1 | yes | 14 | 1 | 1 |
| `claude/build-rows-137-144` | dunfermline-vine-1 | yes | 13 | 3 | 0 |
| `claude/build-rows-137-144` | folkestone-1 | yes | 15 | 1 | 0 |
| `claude/build-rows-137-144` | high-wycombe-1 | yes | 13 | 2 | 1 |
| `claude/build-rows-137-144` | livingston-1 | yes | 14 | 1 | 1 |
| `claude/build-rows-137-144` | stirling-1 | yes | 15 | 1 | 0 |
| `claude/build-rows-137-144` | wrexham-1 | yes | 13 | 3 | 0 |
| `claude/build-rows-97-120` | all five routes also on `claude/build-seven-challenges`, newer there: reviewed there | | | | |
| `claude/build-seven-challenges` | borehamwood-london-1 | yes | 13 | 1 | 0 |
| `claude/build-seven-challenges` | chorley-1 | yes | 12 | 3 | 1 |
| `claude/build-seven-challenges` | eastbourne-1 | yes | 14 | 1 | 1 |
| `claude/build-seven-challenges` | hamilton-1 | yes | 12 | 3 | 1 |
| `claude/build-seven-challenges` | irvine-1 | yes | 14 | 1 | 1 |
| `claude/build-seven-challenges` | lincoln-1 | yes | 15 | 1 | 0 |
| `claude/build-seven-challenges` | maidstone-1 | yes | 12 | 3 | 1 |
| `claude/build-seven-challenges` | nelson-1 | yes | 13 | 2 | 1 |
| `claude/build-rows-121-128` | halifax-1 | yes | 12 | 3 | 1 |
| `claude/build-rows-121-128` | heckmondwike-1 | yes | 15 | 1 | 0 |
| `claude/build-rows-121-128` | letchworth-1 | yes | 13 | 2 | 1 |
| `claude/build-rows-121-128` | kirkcaldy-1 | no | 13 | 1 | 2 |
| `claude/build-rows-108-115` | grimsby-coldwater-1 | yes | 14 | 2 | 0 |
| `claude/build-rows-108-115` | shrewsbury-1 | yes | 14 | 1 | 1 |
| `claude/build-rows-108-115` | weston-super-mare-1 | yes | 12 | 3 | 1 |
| `claude/build-rows-108-115` | widnes-1 | yes | 13 | 2 | 1 |
| `claude/build-rows-108-115` | hartlepool-1 | no | 13 | 1 | 2 |
| `claude/build-rows-108-115` | rotherham-1 | no | 13 | 3 | 0 |
| `claude/build-rows-108-115` | telford-1 | no | 15 | 1 | 0 |
| `claude/build-rows-108-115` | yeovil-1 | no | 13 | 2 | 1 |
| `claude/build-rows-100-107` | blackpool-1 | yes | 15 | 1 | 0 |
| `claude/build-rows-100-107` | camborne-1 | yes | 15 | 1 | 0 |
| `claude/build-rows-100-107` | hornchurch-london-1 | yes | 15 | 1 | 0 |
| `claude/build-rows-100-107` | newton-abbot-1 | yes | 15 | 1 | 0 |
| `claude/build-rows-100-107` | scunthorpe-1 | yes | 15 | 1 | 0 |
| `claude/build-rows-100-107` | yeading-london-1 | yes | 15 | 1 | 0 |
| `claude/build-rows-100-107` | dundee-1 | no | 14 | 2 | 0 |
| `claude/build-rows-100-107` | loughton-london-1 | no | 14 | 1 | 1 |
| `claude/build-rows-92-99` | southall-london-1 | yes | 14 | 1 | 1 |
| `claude/build-rows-92-99` | stoke-on-trent-cobridge-1 | yes | 14 | 1 | 1 |
| `claude/build-rows-92-99` | blyth-1 | no | 14 | 1 | 1 |
| `claude/build-rows-92-99` | oxford-cowley-1 | no | 14 | 1 | 1 |
| `claude/build-rows-84-91` | airdrie-1 | yes | 12 | 4 | 0 |
| `claude/build-rows-84-91` | cheltenham-1 | yes | 13 | 1 | 2 |
| `claude/build-rows-84-91` | darlington-1 | yes | 14 | 2 | 0 |
| `claude/build-rows-84-91` | glasgow-shieldhall-1 | yes | 13 | 2 | 1 |
| `claude/build-rows-84-91` | nuneaton-1 | yes | 14 | 1 | 1 |
| `claude/build-rows-84-91` | st-albans-1 | yes | 15 | 1 | 0 |
| `claude/build-rows-84-91` | bishops-stortford-1 | no | 14 | 1 | 1 |
| `claude/build-rows-76-83` | bradford-thornbury-1 | yes | 15 | 1 | 0 |
| `claude/build-rows-76-83` | bridgend-1 | yes | 15 | 1 | 0 |
| `claude/build-rows-76-83` | greenford-horsenden-lane-1 | yes | 13 | 3 | 0 |
| `claude/build-rows-76-83` | newport-gwent-1 | yes | 15 | 1 | 0 |
| `claude/build-rows-76-83` | speke-liverpool-1 | yes | 14 | 1 | 1 |
| `claude/build-rows-76-83` | stoke-on-trent-newcastle-under-lyme-1 | yes | 14 | 2 | 0 |
| `claude/build-rows-76-83` | taunton-1 | yes | 14 | 2 | 0 |
| `claude/build-rows-76-83` | york-1 | yes | 13 | 2 | 1 |
| `claude/build-rows-68-75` | bradford-heaton-1 | yes | 15 | 1 | 0 |
| `claude/build-rows-68-75` | chippenham-1 | yes | 15 | 1 | 0 |
| `claude/build-rows-68-75` | edinburgh-currie-1 | yes | 14 | 2 | 0 |
| `claude/build-rows-68-75` | leighton-buzzard-stanbridge-road-1 | yes | 14 | 2 | 0 |
| `claude/build-rows-68-75` | rugby-1 | yes | 13 | 2 | 1 |
| `claude/build-rows-68-75` | southport-liverpool-1 | yes | 15 | 1 | 0 |
| `claude/build-rows-68-75` | wakefield-1 | yes | 13 | 3 | 0 |
| `claude/build-rows-60-67` | barnsley-1 | yes | 13 | 1 | 2 |
| `claude/build-rows-60-67` | chester-1 | yes | 15 | 1 | 0 |
| `claude/build-rows-60-67` | crawley-1 | yes | 14 | 1 | 1 |
| `claude/build-rows-60-67` | doncaster-1 | yes | 14 | 1 | 1 |
| `claude/build-rows-60-67` | edinburgh-musselburgh-1 | yes | 14 | 2 | 0 |
| `claude/build-rows-60-67` | gateshead-1 | yes | 14 | 2 | 0 |
| `claude/build-rows-60-67` | worthing-1 | yes | 15 | 1 | 0 |
| `claude/build-rows-54-59` | banbury-1 | yes | 14 | 1 | 1 |
| `claude/build-rows-54-59` | bury-manchester-1 | yes | 15 | 1 | 0 |
| `claude/build-rows-54-59` | bury-st-edmunds-1 | yes | 13 | 2 | 1 |
| `claude/build-rows-54-59` | luton-1 | yes | 14 | 2 | 0 |
| `claude/build-rows-54-59` | wanstead-london-1 | yes | 15 | 1 | 0 |
| `claude/build-rows-54-59` | wednesbury-1 | yes | 14 | 1 | 1 |
| `claude/build-rows-52-53` | birmingham-kings-heath-1 | yes | 12 | 3 | 1 |
| `claude/build-rows-52-53` | lichfield-1 | yes | 15 | 1 | 0 |
| `claude/build-rows-44-51` | blackburn-with-darwen-1 | yes | 14 | 1 | 1 |
| `claude/build-rows-44-51` | southampton-maybush-1 | yes | 12 | 1 | 3 |
| `claude/build-rows-44-51` | coventry-1 | no | 14 | 1 | 1 |
| `claude/build-rows-44-51` | middlesbrough-1 | no | 14 | 2 | 0 |
| `claude/build-rows-44-51` | mill-hill-london-1 | no | 12 | 3 | 1 |
| `claude/build-rows-37-43` | barnet-london-1 | yes | 15 | 1 | 0 |
| `claude/build-rows-37-43` | rochdale-manchester-1 | yes | 15 | 1 | 0 |
| `claude/build-rows-37-43` | sheffield-handsworth-1 | yes | 15 | 1 | 0 |
| `claude/build-rows-37-43` | birmingham-shirley-1 | no | 15 | 1 | 0 |
| **Total** | 92 routes | | 1278 | 143 | 49 |

## Every Wrong item

- **redditch-1**, hewell-roundabout/approach (src/decision/routes/redditchRoute1.ts:86): Exit number wrong. From Elm Road the scene has Bowood Court as the first way out (38 deg round), then Hewell Road (97 deg). "Take the first exit", "the first exit is Hewell Road" and the title should be the second exit.
- **redditch-1**, windsor-roundabout/approach (src/decision/routes/redditchRoute1.ts:398): Exit number wrong. From Hewell Road the ways out are Wildmoor Close, Hewell Road, then Windsor Road: the third exit, not "the second exit" (instruction, title, where, "round past one exit"). Signalling right is correct.
- **tunbridge-wells-1**, norman-pull-up/approach (src/decision/routes/tunbridgeWellsRoute1.ts:819): Stops 6.7 m past the middle of Beech Street (left), 1.5 m from its mouth to the back of the car: inside HC 243's 10 m. Also 1.8 m from the kerb. The right answer says "clear of the junctions". Needs a place at least 10 m clear, at the kerb.
- **dorchester-1**, middle-farm-roundabout/approach (src/decision/routes/dorchesterRoute1.ts:376): Gap too big to be marked. The orange car is 63 m off, about 5.1 s from the learner's way when asked (7.9 s as written). EXAMINER-RULES section 4: under 4 s is too small at a roundabout, 4 to 6 s is never marked, yet going is dangerous. Bring the car to under 4 s.
- **high-wycombe-1**, marlow-pull-up/approach (src/decision/routes/highWycombeRoute1.ts:366): Stops 1.8 m from the kerb (3 lanes of 3.2 m, car 2.1 m left of the middle) while the state says "Stopped at the kerb". EXAMINER-RULES section 7: over 90 cm is serious. Pull in to within 45 cm.
- **livingston-1**, cousland-mini/approach (src/decision/routes/livingstonRoute1.ts:107): Not a right turn. From Grange Road, Cousland Road's far arm is 24 deg off straight on (181 deg round, second exit); the only turn is the arm to the left. "Turn right" and a required right signal are wrong: say second exit or follow the road ahead, no signal (HC 186).
- **chorley-1**, lyons-pull-up/approach (src/decision/routes/chorleyRoute1.ts:379): Stops 8.2 m past the middle of Gordon Street (left), 3 m from its mouth to the back of the car: inside HC 243's 10 m, though the answer says "clear of the junctions".
- **eastbourne-1**, royal-parade-pull-up/approach (src/decision/routes/eastbourneRoute1.ts:186): Stops at the mouth of Channel View Road, opposite it (the junction is 3.4 m behind the car's middle, on the right). HC 243: not opposite or within 10 m of a junction.
- **hamilton-1**, chantinghall-pull-up/approach (src/decision/routes/hamiltonRoute1.ts:357): Stops 6 m short of the middle of Cameron Crescent (left), about 1 m from its mouth to the front of the car: inside HC 243's 10 m and across the view out of it.
- **irvine-1**, century-court-right/approach (src/decision/routes/irvineRoute1.ts:471): Wrong place: "Waiting to turn right into Century Court" stops the car 30 m short of Century Court, in the running lane. Move the stop to about 8 m from the junction.
- **maidstone-1**, loose-pull-up/approach (src/decision/routes/maidstoneRoute1.ts:181): Stops 4 m from the kerb, in the right-hand of its two lanes on 4-lane Loose Road, while the state says "Stopped at the kerb". Also 8.1 m past the middle of Beech Hurst Close (right), inside HC 243's 10 m.
- **nelson-1**, brunswick-pull-up/approach (src/decision/routes/nelsonRoute1.ts:414): Stops at the Audley Court bus stop (left): the pole is 5.9 m behind the car's middle. HC 243: not at or near a bus stop.
- **halifax-1**, stretchgate-mini/approach (src/decision/routes/halifaxRoute1.ts:405): Marked as going ahead with no signal, but Stretchgate Lane is to the right (65 deg turn, 204 deg round). The road ahead is Sandbeds Road, the first exit. "Second exit" is right; it needs a right signal on the approach (HC 186), which is marked serious here.
- **letchworth-1**, pixmore-pull-up/approach (src/decision/routes/letchworthRoute1.ts:440): Stops at the Phoenix Park bus stop (left; the pole is 0.6 m behind the car's middle), and 7 m past the mouth of Wissen Drive (left). HC 243: not at a bus stop, nor within 10 m of a junction.
- **kirkcaldy-1**, leave-test-centre/clear (src/decision/routes/kirkcaldyRoute1.ts:62): The right answer is go, "the white car had gone by", but the white car is still 12 m away on the right and about 0.9 s from crossing the learner's way. Move the clear point to where it has passed.
- **kirkcaldy-1**, randolph-pull-up/approach (src/decision/routes/kirkcaldyRoute1.ts:363): Stops 12.4 m from the middle of the Randolph Place junction ahead (right), 7 m from the front of the car to its mouth: inside HC 243's 10 m, and the road starts bending 30 deg just past it. Not "on the straight, clear of the junctions".
- **shrewsbury-1**, battlefield-roundabout/approach (src/decision/routes/shrewsburyRoute1.ts:108): Not ahead: the third exit is to the right (100 deg turn, 222 deg round); Vanguard Way, the second, is the one ahead. "Third exit" is right, but the answer is no signal and a right signal is marked serious. HC 186: signal right.
- **weston-super-mare-1**, sunnyside-right/approach (src/decision/routes/westonSuperMareRoute1.ts:464): The blue car is not a conflict: its path turns off Sunnyside Road North into Addicott Road, the road the learner is leaving, and never enters the learner's way (nearest about 3 m). Going is marked dangerous with "in the lane you were joining/crossing". It should go on past the junction along Sunnyside Road North.
- **widnes-1**, marshgate-mini/approach (src/decision/routes/widnesRoute1.ts:183): The white car is not a conflict: it comes from Marshgate and leaves by Hale Road behind the learner, before the learner's way in, so it never crosses in front (nearest about 3 m). Going is marked dangerous. It should go round past the learner.
- **hartlepool-1**, southburn-right/approach (src/decision/routes/hartlepoolRoute1.ts:296): The blue car is not a conflict: its path turns off Stockton Road into Southburn Terrace, the road the learner is leaving, and never enters the learner's way (nearest about 3 m). Going is marked dangerous with "in the lane you were joining/crossing". It should go on past the junction along Stockton Road.
- **hartlepool-1**, burn-road-lights/approach (src/decision/routes/hartlepoolRoute1.ts:360): There is no junction here: these lights are a pedestrian crossing (crossing 25 m past the stop line, no side road). "Traffic lights, ahead" and the fault "with traffic crossing in front" are false. Make it a pedestrian crossing, or move it to junction lights.
- **yeovil-1**, thorne-roundabout/approach (src/decision/routes/yeovilRoute1.ts:232): Not ahead: Thorne Lane is to the right (116 deg turn, 234 deg round), past Higher Eastern Hill. "Second exit" is right, but the answer is no signal and a right signal is marked serious. HC 186: signal right.
- **loughton-london-1**, traps-mini/approach (src/decision/routes/loughtonLondonRoute1.ts:425): Not ahead: from Border's Lane the road ahead is Alderton Hill (first exit); Traps Hill is to the right (61 deg turn, 216 deg round). "Follow the road ahead", no signal and "there is no road to the right here" are wrong. Say turn right, or second exit; signal right (HC 186).
- **southall-london-1**, allenby-pull-up/approach (src/decision/routes/southallLondonRoute1.ts:60): Stops 10.1 m short of the middle of Braund Avenue (right), 5 m from the front of the car to its mouth: inside HC 243's 10 m.
- **stoke-on-trent-cobridge-1**, elder-pull-up/approach (src/decision/routes/stokeOnTrentCobridgeRoute1.ts:59): Stops 11.4 m past the middle of Elm Street (right), 6 m from its mouth to the back of the car: inside HC 243's 10 m.
- **blyth-1**, union-left/approach (src/decision/routes/blythRoute1.ts:403): The black car is not a conflict: its path turns off Union Street into Princess Louise Road, the road the learner is leaving, and never enters the learner's way (nearest about 3 m). Going is marked dangerous with "in the lane you were joining/crossing". It should go on past the junction along Union Street.
- **oxford-cowley-1**, slade-mini/approach (src/decision/routes/oxfordCowleyRoute1.ts:124): The blue car is not a conflict: it comes from Horspath Driftway and leaves by Hollow Way behind the learner, so it never crosses in front (nearest about 3 m). Going is marked dangerous. It should go round past the learner.
- **cheltenham-1**, hewlett-right/clear (src/decision/routes/cheltenhamRoute1.ts:357): The right answer is go, "the grey car had gone by", but it is still 14 m away on the right: its path stops 11 m short of the junction, so it never passes and vanishes in view. Run its path on along Hewlett Road past the learner.
- **cheltenham-1**, all-saints-left/approach (src/decision/routes/cheltenhamRoute1.ts:469): Two things. "At the end of the road, turn left" is said 13 m before the end of Victoria Place, where the car turns right; the left is at the next junction. And the black car turns off into All Saints Villas Road opposite, so it never comes along "the lane you were joining".
- **glasgow-shieldhall-1**, renfrew-right/approach (src/decision/routes/glasgowShieldhallRoute1.ts:62): The white car is not a conflict: its path turns off Renfrew Road into Bogmoor Road, the road the learner is leaving, and never enters the learner's way (nearest about 3 m). Going is marked dangerous with "in the lane you were joining/crossing". It should go on past the junction along Renfrew Road.
- **nuneaton-1**, barpool-mini/approach (src/decision/routes/nuneatonRoute1.ts:190): The grey car is not a conflict: it comes the other way along Tomkinson Road and goes straight on past the learner, who turns left into Barpool Road. It is not "coming round from your right" and never crosses the learner's way. Use a car that turns right into Barpool Road.
- **bishops-stortford-1**, pine-grove-right/clear (src/decision/routes/bishopsStortfordRoute1.ts:232): The right answer is go, "the grey car had gone by", but it is still 9 m away on the right and about to cross; its path then ends in the junction, so it vanishes in view. Run its path on along Pine Grove and set the clear point past the learner.
- **speke-liverpool-1**, banks-pull-up/approach (src/decision/routes/spekeLiverpoolRoute1.ts:123): Stops on a bend (the road turns about 34 deg within 20 m either side), just past the Blackburne Street corner. HC 243: not on a bend. The answer says "on the straight".
- **york-1**, jockey-roundabout/approach (src/decision/routes/yorkRoute1.ts:61): Exit number wrong. The scene's roundabout has three arms: from Monks Cross Drive the ways out are Jockey Lane (left), then Jockey Lane (right). The right turn is the second exit, not "the third exit" (instruction, title, where).
- **rugby-1**, addison-pull-up/approach (src/decision/routes/rugbyRoute1.ts:216): Stops at the Gilbert Avenue bus stop (left; the pole is 2.1 m ahead of the car's middle). HC 243: not at a bus stop.
- **barnsley-1**, pogmoor-right/clear (src/decision/routes/barnsleyRoute1.ts:60): The right answer is go, "the white car had gone by", but it is still 12 m away on the right, about 1 s from crossing the learner's way. Move the clear point to where it has passed.
- **barnsley-1**, gawber-pull-up/approach (src/decision/routes/barnsleyRoute1.ts:238): Stops where a bus stands: the Gawber Road/Rowland Road bus stop pole (left) is 9.7 m ahead. HC 243: not at or near a bus stop.
- **crawley-1**, bellevue-roundabout/approach (src/decision/routes/crawleyRoute1.ts:124): Exit number wrong for the scene. From Brighton Road the ways out are an unnamed one-way road (left, 20 mph), Brighton Road, then Bellevue Farm Road: the third exit, not "the second exit". If the unnamed road is not a public exit, take it out of the scene.
- **doncaster-1**, leger-right/clear (src/decision/routes/doncasterRoute1.ts:63): The right answer is go, "the white car had gone by", but it is still 15 m away on the right, about 1.3 s from crossing the learner's way. Move the clear point to where it has passed.
- **banbury-1**, deacon-pull-up/approach (src/decision/routes/banburyRoute1.ts:369): Stops 2.1 m from the kerb, on the middle line of Deacon Way just past a parked car, while the state says "Stopped at the kerb". EXAMINER-RULES section 7: over 90 cm is serious. Find a clear stretch of kerb.
- **bury-st-edmunds-1**, tayfen-roundabout/approach (src/decision/routes/buryStEdmundsRoute1.ts:190): Exit number and signal wrong. In the scene Ipswich Street (two-way) is the first way out; Tayfen Road west is the second and straight on (5 deg). Say "second exit", interior mirror, no signal on the approach (HC 186); a left signal says Ipswich Street. ROUTES.md line 45 counts three arms: there are four.
- **wednesbury-1**, wood-green-lights/approach (src/decision/routes/wednesburyRoute1.ts:362): The decision comes before the instruction: the scene stops at (195.5, -405.4) and asks for the signal, but "At the traffic lights, turn left" is only said at (180.3, -418.5), 20 m further on. Move instructAt back to well before the pause.
- **birmingham-kings-heath-1**, stotfold-pull-up/approach (src/decision/routes/birminghamKingsHeathRoute1.ts:128): Stops 1.2 m from the kerb while the state says "Stopped at the kerb" (EXAMINER-RULES section 7: over 90 cm is serious), and the instruction comes only 22 m before the stop.
- **blackburn-with-darwen-1**, commercial-return-pedestrian/approach (src/decision/routes/blackburnWithDarwenRoute1.ts:433): The instruction is wrong for the junction: "Follow the road ahead" is said 14 m before a roundabout where the car turns right by the third exit (129 deg). Say the exit, or give the instruction after the roundabout. The pedestrian decision is right.
- **southampton-maybush-1**, upper-brownhill-pull-up/approach (src/decision/routes/southamptonMaybushRoute1.ts:172): Stops 6.1 m short of the middle of Gemini Close (left), 1 m from its mouth to the front of the car: inside HC 243's 10 m and across the view out of it.
- **southampton-maybush-1**, lords-hill-centre-roundabout/approach (src/decision/routes/southamptonMaybushRoute1.ts:279): The instruction names the wrong roundabout: "take the first exit" is said as the car reaches the Andromeda Road roundabout, where it takes the second exit; the first exit asked about is at the next one, 80 m on. Move the instruction past the first roundabout.
- **southampton-maybush-1**, romsey-crossing/approach (src/decision/routes/southamptonMaybushRoute1.ts:405): "Wait at the line", but the car stops 4.4 m over the stop line with its nose on the crossing where the pedestrian is walking. EXAMINER-RULES section 2: over the stop line is a fault. Move the stop back about 7 m.
- **coventry-1**, bayton-north-right/approach (src/decision/routes/coventryRoute1.ts:385): The blue car is not coming: when the scene stops it is 52 m away on the left, driving away up Bayton Road, already past. The learner is told to wait for it "coming from the right, close" and going is dangerous. Set its point on the right, before the junction.
- **mill-hill-london-1**, copthall-right/clear (src/decision/routes/millHillLondonRoute1.ts:363): The right answer is go, "the red car had gone by", but it is still 17 m away on the right: its path ends there, so it never passes and vanishes in view. Run its path on along Bunn's Lane past the learner.

## Evidence share

ROUTES.md states the checker's share on every route but one. To put right:

- abergavenny-1: 54% on traced roads by the checker; ROUTES.md says the same. It carries "evidence weak" at the top. But src/decision/routeEvidence.json has no entry for this route, so the app shows no share.
- basildon-1: 79% on traced roads by the checker; ROUTES.md says the same. But src/decision/routeEvidence.json has no entry for this route, so the app shows no share.
- crewe-1: 50% on traced roads by the checker; ROUTES.md says the same. It carries "evidence weak" at the top. But src/decision/routeEvidence.json has no entry for this route, so the app shows no share.
- redditch-1: 61% on traced roads by the checker; ROUTES.md says the same. But src/decision/routeEvidence.json has no entry for this route, so the app shows no share.
- tunbridge-wells-1: 53% on traced roads by the checker; ROUTES.md says the same. It carries "evidence weak" at the top. But src/decision/routeEvidence.json has no entry for this route, so the app shows no share.
- southend-on-sea-1: 96% on traced roads by the checker; ROUTES.md says the same. But src/decision/routeEvidence.json has no entry for this route, so the app shows no share.
- boston-1: 91% on traced roads by the checker; ROUTES.md says the same. But src/decision/routeEvidence.json has no entry for this route, so the app shows no share.
- dorchester-1: 74% on traced roads by the checker; ROUTES.md says the same. But src/decision/routeEvidence.json has no entry for this route, so the app shows no share.
- dunfermline-vine-1: 96% on traced roads by the checker; ROUTES.md says the same. But src/decision/routeEvidence.json has no entry for this route, so the app shows no share.
- folkestone-1: 96% on traced roads by the checker; ROUTES.md says the same. But src/decision/routeEvidence.json has no entry for this route, so the app shows no share.
- high-wycombe-1: 87% on traced roads by the checker; ROUTES.md says the same. But src/decision/routeEvidence.json has no entry for this route, so the app shows no share.
- livingston-1: 83% on traced roads by the checker; ROUTES.md says the same. But src/decision/routeEvidence.json has no entry for this route, so the app shows no share.
- stirling-1: 88% on traced roads by the checker; ROUTES.md says the same. But src/decision/routeEvidence.json has no entry for this route, so the app shows no share.
- wrexham-1: 88% on traced roads by the checker; ROUTES.md says the same. But src/decision/routeEvidence.json has no entry for this route, so the app shows no share.
- cheltenham-1: 52% on traced roads; ROUTES.md and routeEvidence.json agree, but it is under 60% and ROUTES.md has no "evidence weak" at the top.
- newport-gwent-1: 57% on traced roads; ROUTES.md and routeEvidence.json agree, but it is under 60% and ROUTES.md has no "evidence weak" at the top.
- speke-liverpool-1: 59% on traced roads; ROUTES.md and routeEvidence.json agree, but it is under 60% and ROUTES.md has no "evidence weak" at the top.
- barnsley-1: 54% on traced roads; ROUTES.md and routeEvidence.json agree, but it is under 60% and ROUTES.md has no "evidence weak" at the top.
- gateshead-1: 59% on traced roads; ROUTES.md and routeEvidence.json agree, but it is under 60% and ROUTES.md has no "evidence weak" at the top.
- birmingham-kings-heath-1: 58% on traced roads; ROUTES.md and routeEvidence.json agree, but it is under 60% and ROUTES.md has no "evidence weak" at the top.
- birmingham-shirley-1: 91% by the checker and routeEvidence.json; ROUTES.md line 56 says 90%.

## Every other Minor item

- **redditch-1**, unicorn-crossing/approach (src/decision/routes/redditchRoute1.ts:2126): "Follow the road ahead" is said 1 m before the car turns right from Hewell Road into Unicorn Hill. Say it after the turn. Crossing, lights and answer are right.
- **southend-on-sea-1**, priory-pull-up/approach (src/decision/routes/southendOnSeaRoute1.ts:975): "On the straight" is not right: the road bends about 17 deg at the stop, 9 m past where the two one-way halves join, and the car is 0.6 m from the kerb.
- **southend-on-sea-1**, east-street-lights/approach (src/decision/routes/southendOnSeaRoute1.ts:1767): Direction right. The app asks "Which lane?" (left), but on this 4-lane road the car is driven in the right-hand of its two lanes and turns left across the other.
- **boston-1**, market-zebra/approach (src/decision/routes/bostonRoute1.ts:250): State says "the crossing just ahead", but the zebra is round a right-hand bend of about 75 deg, 40 m off to the right when the scene stops. Answer right.
- **dunfermline-vine-1**, garvock-pull-up/approach (src/decision/routes/dunfermlineVineRoute1.ts:191): Stops 0.8 m from the kerb while the state says "Stopped at the kerb"; EXAMINER-RULES section 7 allows 45 cm.
- **dunfermline-vine-1**, halbeath-lights/approach (src/decision/routes/dunfermlineVineRoute1.ts:420): Direction and answer are right, but the stop puts the car on the signal crossing (the crossing is 1 m behind the car's middle); HC 192: keep a crossing clear. The scene's stop line sits beyond or on the crossing.
- **high-wycombe-1**, crest-road-lights/approach (src/decision/routes/highWycombeRoute1.ts:61): The app asks "Which lane?" with left as the answer, but on this 4-lane road the car is driven in the right-hand of its two lanes.
- **wrexham-1**, croesnewydd-roundabout/approach (src/decision/routes/wrexhamRoute1.ts:62): "Turn right" is doubtful: the exit is opposite the way in (178 deg round), with the road bending about 45 deg over the junction. "Second exit" is right; check whether no signal suits better (HC 186).
- **wrexham-1**, croesnewydd-crossing/approach (src/decision/routes/wrexhamRoute1.ts:124): Answer right, but the scene has only the signal stop lines here and no crossing on the road, so the pedestrian walks where no crossing is drawn. The person also crosses 2 m on the car's side of the stop line.
- **chorley-1**, lyons-roundabout/approach (src/decision/routes/chorleyRoute1.ts:317): Exit right. The app asks "Which lane?" (left), but the car stands astride the line between the two lanes of Shepherds Way.
- **chorley-1**, rossall-right/approach (src/decision/routes/chorleyRoute1.ts:487): The waiting point is 19 m short of Rossall Road in the scene, so "Waiting to turn right" shows the car well before the turning point. Right answer unaffected.
- **hamilton-1**, graham-mini/approach (src/decision/routes/hamiltonRoute1.ts:60): "Second exit" and no signal are right, but "you were going ahead" and "ahead on to Graham Street" are not: the exit bears left about 65 deg.
- **hamilton-1**, wellhall-lights/approach (src/decision/routes/hamiltonRoute1.ts:236): Direction and answer are right, but the stop puts the car on the signal crossing (the car's middle is on it); HC 192: keep a crossing clear. The scene's stop line sits beyond or on the crossing.
- **maidstone-1**, loose-move-off/check (src/decision/routes/maidstoneRoute1.ts:237): Same spot as the pull-up: "Stopped at the kerb" while standing in the second lane. Fixing the pull-up fixes this.
- **maidstone-1**, tovil-pedestrian/approach (src/decision/routes/maidstoneRoute1.ts:337): "Follow the road ahead" is said at the very point the scene stops, and Old Tovil Road ends 79 m on, where the car turns right into Loose Road with nothing said.
- **nelson-1**, railway-right/approach (src/decision/routes/nelsonRoute1.ts:352): The waiting point is 19 m short of Railway Street in the scene, so "Waiting to turn right" shows the car well before the turning point. Right answer unaffected.
- **halifax-1**, pellon-new-pedestrian/approach (src/decision/routes/halifaxRoute1.ts:124): "Follow the road ahead" is said 80 m before the car turns left into Spring Hall Lane, with Pellon New Road going straight on. Answer about the pedestrian is right.
- **halifax-1**, stretchgate-pedestrian/approach (src/decision/routes/halifaxRoute1.ts:469): "Follow the road ahead" is said before the car turns left into Cross Street West, with Stretchgate Lane going straight on. Answer right.
- **letchworth-1**, hillshott-mini/approach (src/decision/routes/letchworthRoute1.ts:314): "At the mini-roundabout" is said 18 m before an earlier mini-roundabout (Gernon Road), so it names the wrong one first. The same words fit both.
- **grimsby-coldwater-1**, centre-right/approach (src/decision/routes/grimsbyColdwaterRoute1.ts:469): The waiting point is 15 m short of the test centre's way in in the scene, so "Waiting to turn right" shows the car well before the turning point. Right answer unaffected.
- **weston-super-mare-1**, hildesheim-crossing/approach (src/decision/routes/westonSuperMareRoute1.ts:216): "Follow the road ahead" is the last thing said before the roundabout 10 m past the crossing, where the car takes the third exit. The crossing decision is right.
- **weston-super-mare-1**, addicott-right/approach (src/decision/routes/westonSuperMareRoute1.ts:404): The waiting point is 15 m short of Addicott Road in the scene, so "Waiting to turn right" shows the car well before the turning point. Right answer unaffected.
- **widnes-1**, centre-right/approach (src/decision/routes/widnesRoute1.ts:463): The waiting point is 15 m short of the test centre's way in in the scene, so "Waiting to turn right" shows the car well before the turning point. Right answer unaffected.
- **rotherham-1**, hope-right/approach (src/decision/routes/rotherhamRoute1.ts:174): The waiting point is 15 m short of Hope Street in the scene, so "Waiting to turn right" shows the car well before the turning point. Right answer unaffected.
- **rotherham-1**, mangham-way-right/approach (src/decision/routes/rotherhamRoute1.ts:467): The waiting point is 15 m short of Mangham Way in the scene, so "Waiting to turn right" shows the car well before the turning point. Right answer unaffected.
- **yeovil-1**, abbots-meade-right/approach (src/decision/routes/yeovilRoute1.ts:482): The waiting point is 15 m short of Abbots Meade in the scene, so "Waiting to turn right" shows the car well before the turning point. Right answer unaffected.
- **dundee-1**, harefield-lights/approach (src/decision/routes/dundeeRoute1.ts:182): Direction and answer are right, but the stop puts the car on the signal crossing (the crossing is 2.5 m ahead of the car's middle, under its nose); HC 192: keep a crossing clear. The scene's stop line sits beyond or on the crossing.
- **airdrie-1**, deedes-right/approach (src/decision/routes/airdrieRoute1.ts:291): "At the end of the road, turn right" is heard before two right turns 15 m apart (at Glencraig Street, then Deedes Street); only the second is asked about. Say it after the first.
- **airdrie-1**, bank-street-lights/approach (src/decision/routes/airdrieRoute1.ts:403): Direction and answer are right, but the stop puts the car on the signal crossing (the crossing is 2.9 m ahead of the car's middle, under its nose); HC 192: keep a crossing clear. The scene's stop line sits beyond or on the crossing.
- **airdrie-1**, high-street-lights/approach (src/decision/routes/airdrieRoute1.ts:462): Direction and answer are right, but the stop puts the car on the signal crossing (the crossing is 2 m ahead of the car's middle, under its nose); HC 192: keep a crossing clear. The scene's stop line sits beyond or on the crossing.
- **darlington-1**, yarm-pull-up/approach (src/decision/routes/darlingtonRoute1.ts:125): "Pull up on the left" is said while the car is still on the Salters Lane roundabout. Say it after the exit.
- **glasgow-shieldhall-1**, shieldhall-lights/approach (src/decision/routes/glasgowShieldhallRoute1.ts:355): Direction and answer are right, but the stop puts the car on the signal crossing (the crossing is 2.9 m ahead of the car's middle, under its nose); HC 192: keep a crossing clear. The scene's stop line sits beyond or on the crossing.
- **greenford-horsenden-lane-1**, whitton-crossing/approach (src/decision/routes/greenfordHorsendenLaneRoute1.ts:253): Answer right, but the scene has only the signal stop lines here and no crossing on the road, so the pedestrian walks where no crossing is drawn.
- **greenford-horsenden-lane-1**, horsenden-pull-up/approach (src/decision/routes/greenfordHorsendenLaneRoute1.ts:382): Stops 0.7 m from the kerb while the state says "Stopped at the kerb"; EXAMINER-RULES section 7 allows 45 cm.
- **stoke-on-trent-newcastle-under-lyme-1**, clayton-lane-pull-up/approach (src/decision/routes/stokeOnTrentNewcastleUnderLymeRoute1.ts:440): "On the straight" is not right: the road starts to bend (17 deg) at the stop, and the car is 0.6 m from the kerb.
- **taunton-1**, nerrols-roundabout/approach (src/decision/routes/tauntonRoute1.ts:299): Exit and signal right. The app asks "Which lane?" (right), but the car stands astride the line between the two lanes.
- **york-1**, monks-cross-crossing/approach (src/decision/routes/yorkRoute1.ts:467): Answer right, but the scene has only the signal stop lines here and no crossing on the road, so the pedestrian walks where no crossing is drawn.
- **edinburgh-currie-1**, riccarton-mains-pull-up/approach (src/decision/routes/edinburghCurrieRoute1.ts:310): "Pull up on the left" is said as the car enters the roundabout, which it goes round by the third exit with nothing said. Say it after the exit.
- **leighton-buzzard-stanbridge-road-1**, leighton-road-pull-up/approach (src/decision/routes/leightonBuzzardStanbridgeRoadRoute1.ts:374): Stops 8.5 m past the Cherrycourt Way bus stop pole (left): clear of where a bus stands but near it (HC 243). Better 10 m or more further on.
- **rugby-1**, somers-right/approach (src/decision/routes/rugbyRoute1.ts:436): The waiting point is 15 m short of Somers Road in the scene, so "Waiting to turn right" shows the car well before the turning point. Right answer unaffected.
- **wakefield-1**, dewsbury-pull-up/approach (src/decision/routes/wakefieldRoute1.ts:214): "On the straight" is not right: Dewsbury Road is on a long gentle bend here (29 deg over 40 m). HC 243: avoid stopping on a bend.
- **wakefield-1**, wilfred-right/approach (src/decision/routes/wakefieldRoute1.ts:418): The waiting point is 14 m short of The Wilfred in the scene, so "Waiting to turn right" shows the car well before the turning point. Right answer unaffected.
- **edinburgh-musselburgh-1**, clayknowes-lights/approach (src/decision/routes/edinburghMusselburghRoute1.ts:126): Direction and answer are right, but the stop puts the car on the signal crossing (the crossing is 2.7 m behind the car's middle); HC 192: keep a crossing clear. The scene's stop line sits beyond or on the crossing.
- **gateshead-1**, knightside-mini/approach (src/decision/routes/gatesheadRoute1.ts:342): "Turn right" is doubtful: the exit is opposite the way in (182 deg round, 23 deg off straight at the junction, then the road curves right). Check whether "second exit" with no signal suits better (HC 186).
- **bury-st-edmunds-1**, parkway-pull-up/approach (src/decision/routes/buryStEdmundsRoute1.ts:252): Stops 0.7 m from the kerb while the state says "Stopped at the kerb"; EXAMINER-RULES section 7 allows 45 cm.
- **luton-1**, brantwood-pull-up/approach (src/decision/routes/lutonRoute1.ts:383): Stops about 1 m from the kerb while the state says "Stopped at the kerb"; EXAMINER-RULES section 7 allows 45 cm.
- **birmingham-kings-heath-1**, ars-crossing/approach (src/decision/routes/birminghamKingsHeathRoute1.ts:354): "Follow the road ahead" is said 5 m before the scene stops, itself 7 m short of the line. Crossing and answer right.
- **birmingham-kings-heath-1**, maypole-roundabout/approach (src/decision/routes/birminghamKingsHeathRoute1.ts:419): Exit right. The app asks "Which lane?" (left), but the car is nearer the middle of the three lanes.
- **middlesbrough-1**, telford-pedestrian/approach (src/decision/routes/middlesbroughRoute1.ts:119): "Follow the road ahead" is the last thing said before Telford Road ends, where the car turns left into South Bank Road. Answer right.
- **mill-hill-london-1**, broadway-crossing/approach (src/decision/routes/millHillLondonRoute1.ts:167): Answer right, but the car stops with its front 1.8 m over the stop line and its nose on the crossing.
- **mill-hill-london-1**, broadway-north-crossing/approach (src/decision/routes/millHillLondonRoute1.ts:233): Answer right, but the car stops with its front 0.9 m over the stop line, and the instruction comes only 7 m before the scene stops.
