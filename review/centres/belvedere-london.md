# Belvedere (London) (belvedere-london)
Routes: belvedere-london-1 belvedere-london-2 belvedere-london-3 belvedere-london-4
COUNTS: OK=19 Minor=12 Wrong=1

Method: every pause point, actor "when" point and turn was checked against the scene road data (public/scenes/belvedere-london-route-N.json.gz; x east, z south): road names, one-way, arm order at each roundabout, side of the road for each side road, and junctions near each pull-up. No em dashes in any of the four route files or their Paths files.

## belvedere-london-1
Route-level: Follows its evidence roads (92% likely, 4 of 8 at known junctions: the way out, Knee Hill lights, Knee Hill roundabout, Picardy Road mini). Speed limits are 30 mph wherever the scene maps them (Woolwich Road, Knee Hill, Abbey Road, Albert Road). Code comment only: RING_CAR in belvedereRoute1Paths.ts says "North up Harrow Manorway", but the path runs south into the roundabout. Learners never see this.
| # | Challenge id | Verdict | Why |
|---|---|---|---|
| 1 | leave-test-centre | OK | The service road (way 5180220, one-way west) meets Woolwich Road at a shallow angle; turns left, with the orange car from behind on the right; the line pause is 0.1 m off the service road. |
| 2 | woolwich-zebra | OK | Zebra 7552042240 is 8.5 m ahead of the stop point, with New Road 25 m away; the pedestrian steps on from the car's side; mirror, slow, wait, look both ways is right (HC 195). |
| 3 | knee-hill-lights | OK | Signals-0: westbound, right into Knee Hill (heads north); Bostall Hill is the road opposite, so the grey car going straight over has priority; the car waits in the junction on green. |
| 4 | knee-hill-roundabout | OK | Ring order clockwise from the Knee Hill south entry: McLeod Road (1st), Knee Hill north (2nd), Harrow Manorway. "Second exit" and "signal after McLeod Road" are right, and the black car comes from Harrow Manorway on the right. |
| 5 | abbey-road-pull-up | OK | 150 m past Carrill Way and 100 m short of Elstree Gardens (both on the far side); no junction within 40 m. |
| 6 | abbey-road-move-off | Minor | Sequence right. But the clear stage marks a missed blind-spot check as serious (belvedereRoute1.ts:452) after the cyclist has gone, with nobody near. EXAMINER-RULES §2 Moving off makes that a driving fault (the same template is in 188 routes). |
| 7 | abbey-crescent-emerge | OK | Abbey Crescent ends with a give way on to Picardy Road; turning right (south), the blue car comes up from the right in the near lane; look right and left is right. |
| 8 | picardy-mini | OK | Arms of mini-1686055444 from the Picardy Road entry: Erith Road (1st, left), Nuxley Road (2nd, ahead), A206 on the right. No signal on approach, and give way to the green car from the A206. |

## belvedere-london-2
Route-level: Follows its evidence roads (99%, 3 of 8 known). Speeds are 30 mph as mapped. The all-left-turn shape is forced by the one-way roads, as ROUTES.md says. The Erith Road zebra is 7 m behind challenge 7's give way line; the car crosses it with no decision there, which is allowed.
| # | Challenge id | Verdict | Why |
|---|---|---|---|
| 1 | leave-test-centre | OK | The same way out as route 1, with a cyclist from behind on the right; the rules are right. |
| 2 | westergate-emerge | OK | Westergate Road runs south to a T with Bedonwell Road; left is east, and the blue car comes from the west (right) in the near lane. |
| 3 | bedonwell-pull-up | OK | Osborne Road joins from the north (the left) at x -210; the stop is 38 m past it, with no other junction within 90 m; HC 243 is quoted right. |
| 4 | bedonwell-move-off | Minor | A missed blind-spot check graded serious with nobody near (belvedereRoute2.ts:306) against EXAMINER-RULES §2; otherwise right. |
| 5 | brook-emerge | OK | Parsonage Manorway ends on Brook Street (the scene shows a T); left is north, and the grey car comes up from the south (right). |
| 6 | erith-emerge | OK | Brook Street ends on Erith Road; left is west, and the white car comes from the east (right). |
| 7 | picardy-mini | OK | From the Erith Road (east) entry, Nuxley Road (south) is the first exit, so "turn left" is right. The green car comes down Picardy Road from the right; signal left, give way. |
| 8 | centre-left | OK | Albert Road is one-way north; left into the one-way-west service road. The pedestrian crossing its mouth has priority (HC H2/170). |

## belvedere-london-3
Route-level: Follows its evidence roads (65%, 2 of 8 known; meets the bar). Speeds: Lower Road and Woolwich Road are 30 mph as mapped; Halt Robin Road and Upper Park Road have no mapped limit, and the "30 mph" states fit a lit residential road. Several feedback lines are garbled (see below).
| # | Challenge id | Verdict | Why |
|---|---|---|---|
| 1 | leave-test-centre | Minor | Rules right. The explain is garbled: "the white van was coming ... from behind on the right was close" (belvedereRoute3.ts:122). |
| 2 | heron-hill-mini | Minor | Exit count right (from Albert Road: Woolwich Road west 1st, Heron Hill 2nd, A206 east), and the red car comes from the right. A left signal on the approach is serious here (:166), where routes 1 and 4 grade the same early signal at a mini or roundabout as minor (belvedereRoute1.ts:311, :557). |
| 3 | picardy-road-left | Minor | Geometry right (Kentish Road to Picardy Road, the silver car from the south). The explain is garbled: "was coming ... was close" (:252). |
| 4 | lower-road-right | Minor | Geometry right (Picardy Road ends at Lower Road; the blue car comes from the ESE, the right). Garbled text: "close, close." (:310), "was coming ... was close, close." (:316). |
| 5 | poplar-mount-turn | OK | Poplar Mount joins from the south (the right), with Mitchell Close opposite; no other right turn after instructAt, so "next road on the right" is right; the oncoming green car has priority. |
| 6 | halt-robin-pull-up | Wrong | The stop (240.5,-170.0, :411) is 6.7 m from the mouth of Gladeswood Road, which joins Halt Robin Road from the north at (246.3,-173.4), and the car is stopped opposite it. HC 243: do not stop opposite or within 10 m of a junction. The route still marks it "past the junction"/"clear of the side roads" (:422, :424). |
| 7 | halt-robin-move-off | Minor | Sequence right, but a missed blind-spot check is graded serious with nobody near (:493), against EXAMINER-RULES §2, and the move-off is from the position in #6. |
| 8 | erith-road-right | Minor | Geometry right (Upper Park Road comes south to Erith Road; right is west, and the black car comes from the west in the near lane). Garbled text: "close, close." (:545, :551). |

## belvedere-london-4
Route-level: Follows its evidence roads (87%, 2 of 8 known). Speeds: Woolwich Road, King Harolds Way and Bedonwell Road are 30 mph as mapped; the others have no mapped limit and are residential. Challenge 6 has no road user by design (the right answer is to go).
| # | Challenge id | Verdict | Why |
|---|---|---|---|
| 1 | leave-test-centre | Minor | Rules right (the grey car is 15 m behind on the right). The explain is garbled: "was coming ... was close" (belvedereRoute4.ts:122). |
| 2 | woolwich-mini-left | OK | From Albert Road, Woolwich Road west is the 1st exit (left). The yellow car comes from the A206 east on the right; signal left, give way. |
| 3 | bedonwell-road-left | OK | Westergate Road (x -369) is passed before instructAt (-404.6), so Bedonwell Road (x -474) is the next left; the pedestrian crosses its mouth on the car's side; give way (HC H2). |
| 4 | king-harolds-way-left | Minor | Geometry right (Leckwith Avenue heads SSE to King Harolds Way, left is ENE, and the blue car comes from the WSW). The explain is garbled (:313). |
| 5 | lenham-road-turn | OK | Lenham Road joins from the south (the right), with no other right turn after instructAt; the oncoming green car has priority. |
| 6 | little-heath-roundabout | Minor | Exit count right (ring clockwise from the Little Heath Road west entry: Bedonwell Road north 1st, Belmont Road, Bedonwell Road south). But "No look right" is serious (:433) when the scene says nothing close is coming; EXAMINER-RULES §2 makes a missing look with no one coming a driving fault. |
| 7 | bedonwell-pull-up | OK | 74 m south of Hythe Avenue, with no other junction within 90 m. |
| 8 | bedonwell-move-off | Minor | A missed blind-spot check graded serious with nobody near (:542) against EXAMINER-RULES §2; otherwise right. |

## WRONG (one line each: route-id / challenge-id: what is wrong, file:line)
- belvedere-london-3 / halt-robin-pull-up: the pull-up is 6.7 m from, and opposite, the Gladeswood Road junction (scene road gladeswood-road-5180714 starts at 246.3,-173.4), which breaks HC 243. The route marks it as the correct "past the junction" stop and tells the learner never to stop opposite a junction (src/decision/routes/belvedereRoute3.ts:411, :422, :424). Fix: move the stop more than 10 m west of Gladeswood Road, still clear of Gideon Close (x 197).

## MINOR (one line each)
- belvedere-london-1 / abbey-road-move-off: a missed blind-spot check is marked serious with nobody near (belvedereRoute1.ts:452). EXAMINER-RULES §2 Moving off says driving fault; this is a shared template, so it is the owner's call.
- belvedere-london-2 / bedonwell-move-off: the same (belvedereRoute2.ts:306).
- belvedere-london-3 / leave-test-centre: garbled explain "was coming ... was close" (belvedereRoute3.ts:122).
- belvedere-london-3 / heron-hill-mini: an early left signal is serious here (:166), but minor at routes 1 and 4's equivalent places (belvedereRoute1.ts:311, :557); the grading is inconsistent.
- belvedere-london-3 / picardy-road-left: garbled explain (belvedereRoute3.ts:252).
- belvedere-london-3 / lower-road-right: "close, close." in the message and explain (belvedereRoute3.ts:310, :316).
- belvedere-london-3 / halt-robin-move-off: a blind-spot miss is graded serious with nobody near (:493); the move-off is also from the stop that is wrong in #6.
- belvedere-london-3 / erith-road-right: "close, close." in the message and explain (belvedereRoute3.ts:545, :551).
- belvedere-london-4 / leave-test-centre: garbled explain (belvedereRoute4.ts:122).
- belvedere-london-4 / king-harolds-way-left: garbled explain (belvedereRoute4.ts:313).
- belvedere-london-4 / little-heath-roundabout: "No look right" is serious with nothing coming (belvedereRoute4.ts:433); EXAMINER-RULES §2 says driving fault.
- belvedere-london-4 / bedonwell-move-off: a blind-spot miss is graded serious with nobody near (belvedereRoute4.ts:542).
