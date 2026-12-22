# Scenario review: report

Generated 2026-12-22T10:18:18Z. Read-only review, nothing fixed. Verdicts per challenge in each centre section.

Engine-wide: src/decision/beforeAfter.ts:25 keeps the first merged stage's rule when ids clash, so a serious 'horn at pedestrian' becomes feedback where the approach stage also has 'horn'.

| Centre | OK | Minor | Wrong | Drive checks |
|---|---|---|---|---|
| belvedere-london | 19 | 12 | 1 | 1:checks:6passed,0notclean 2:6passed(6) 3:6passed(6) 4:6passed(6) |
| chadderton | 13 | 1 | 2 | 1:checks:5passed,1notclean 2:checks:2passed,4notclean |
| aylesbury | 24 | 7 | 1 | 1:checks:4passed,2notclean 2:checks:6passed,0notclean 3:checks:6passed,0notclean 4:checks:6passed,0notclean |
| derby-alvaston | 19 | 5 | 0 | 1:checks:6passed,0notclean 2:checks:6passed,0notclean 3:checks:6passed,0notclean |
| bodmin | 29 | 2 | 1 | 1:checks:3passed,3notclean 2:checks:6passed,0notclean 3:checks:6passed,0notclean 4:checks:6passed,0notclean |
| colchester | 14 | 2 | 0 | 1:checks:6passed,0notclean 2:checks:5passed,1notclean |
| farnborough | 13 | 2 | 1 | 1:checks:5passed,1notclean 2:checks:6passed,0notclean |
| burton-on-trent | 19 | 5 | 0 | 1:checks:6passed,0notclean 2:checks:6passed,0notclean 3:checks:6passed,0notclean |
| glasgow-baillieston | 12 | 4 | 0 | 1:checks:5passed,1notclean 2:checks:6passed,0notclean |
| brentwood | 28 | 6 | 2 | 1:checks:6passed,0notclean 2:checks:5passed,1notclean 3:checks:6passed,0notclean 4:checks:5passed,1notclean |
| chelmsford | 27 | 3 | 2 | 1:checks:6passed,0notclean 2:checks:2passed,4notclean 3:checks:5passed,1notclean 4:checks:5passed,1notclean |
| gillingham | 23 | 6 | 3 | 1:checks:2passed,4notclean 2:checks:6passed,0notclean 3:checks:5passed,1notclean 4:checks:6passed,0notclean |
| hendon-london | 11 | 3 | 2 | 1:checks:2passed,4notclean 2:checks:4passed,2notclean |
| isleworth-fleming-way | 12 | 3 | 1 | 1:checks:2passed,4notclean 2:checks:6passed,0notclean |
| grantham-somerby | 28 | 3 | 1 | 1:checks:5passed,1notclean 2:checks:6passed,0notclean 3:checks:6passed,0notclean 4:checks:5passed,1notclean |
| birmingham-garretts-green | 29 | 2 | 1 | 1:checks:6passed,0notclean 2:checks:6passed,0notclean 3:checks:3passed,3notclean 4:checks:4passed,2notclean |
| chesterfield | 13 | 2 | 1 | 1:checks:5passed,1notclean 2:checks:6passed,0notclean |
| enfield-innova | 26 | 5 | 1 | 1:checks:2passed,4notclean 2:checks:6passed,0notclean 3:checks:5passed,1notclean 4:checks:4passed,2notclean |
| birmingham-south-yardley | 14 | 1 | 1 | 1:checks:5passed,1notclean 2:checks:6passed,0notclean |
| cardiff-llanishen | 29 | 1 | 2 | 1:checks:2passed,4notclean 2:checks:6passed,0notclean 3:checks:4passed,2notclean 4:checks:5passed,1notclean |
| bletchley | 23 | 7 | 2 | 1:checks:6passed,0notclean 2:checks:5passed,1notclean 3:checks:6passed,0notclean 4:checks:6passed,0notclean |
| chertsey-london | 13 | 3 | 0 | 1:checks:2passed,4notclean 2:checks:2passed,4notclean |
| durham | 19 | 4 | 1 | 1:checks:6passed,0notclean 2:checks:4passed,2notclean 3:checks:5passed,1notclean |
| herne-bay | 11 | 5 | 0 | 1:checks:6passed,0notclean 2:checks:6passed,0notclean |
| hull | 14 | 2 | 0 | 1:checks:5passed,1notclean 2:checks:6passed,0notclean |
| bedford | 11 | 4 | 1 | 1:checks:6passed,0notclean 2:checks:6passed,0notclean |
| chichester | 11 | 5 | 0 | 1:checks:6passed,0notclean 2:checks:4passed,2notclean |
| tolworth-london | 19 | 1 | 12 | 1:6passed(6) 2:6passed(6) 3:pending 4:pending |
| worksop | 12 | 3 | 1 | 1:pending 2:pending |
| stafford | 11 | 5 | 0 | 1:pending 2:pending |

---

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

---

# Chadderton (chadderton)
Routes: chadderton-1, chadderton-2
COUNTS: OK=13 Minor=1 Wrong=2

Method: route files read in full; scenes `public/scenes/chadderton-route-{1,2}.json.gz` decoded; the car's planned line
recomputed with the app's own `decisionPath` (as `tools/centres/route_geo.mjs` does) and checked for U-turns; every pause
point measured against the scene's roads, rings, stop lines and crossings. No em dashes in any learner-facing text.

## chadderton-1
Route-level: follows the evidence roads (Broadgate, Grimshaw Lane, Greengate, Mainway East and its roundabout, the
Greengate Roundabout, Hollinwood Avenue; Semple Way unnamed by sources, as ROUTES.md says). Speed limits in the text
match the scene (Greengate 40 north of the M60 and 30 at the roundabout, Mainway East 20). The planned line has no
U-turns (one sharp, legal left from Hollinwood Avenue on to Semple Way at Hollinwood).

| # | Challenge id | Verdict | Why |
|---|---|---|---|
| 1 | leave-test-centre | OK | Way out meets Broadgate on its west side; left is north; white car comes north in the near lane from the right, then past. |
| 2 | broadgate-pull-up | OK | Broadgate at (1,-425.7) has no junction within 300 m either way in the scene; kerb-side, mirrors, signal, handbrake/neutral/cancel right. |
| 3 | broadgate-move-off | OK | Cyclist 17 m behind at the check, past at the clear; blind spot required, left signal a distractor. |
| 4 | mainway-right | OK | Only side road between the instruction and Mainway East is on the left (unclassified, (-387.7,-857.8)), so "next road on the right" is Mainway East; car waits just left of the centre line; silver car oncoming northbound. |
| 5 | mainway-roundabout | OK | Ring traced clockwise from the Mainway East entry: Andover Avenue 1st, Kingsway 2nd, Mainway East 3rd; right signal, green car from Kingsway on the right; stop about 4 m from the circulating edge. |
| 6 | mainway-emerge | OK | Right on to Greengate south; blue car northbound in the near lane from the right; look left required for the far lane. |
| 7 | greengate-crossing | OK | Clockwise from the Greengate entry: Greengate East 1st, Hollinwood Avenue 2nd; crossing (signal-8621384565) and stop line at (-466,668.7) are where the pause is; pedestrian from the car's left; clear stage turns green once the pedestrian is across (runner.ts redNow), matching the feedback. |
| 8 | broadgate-roundabout | OK | From the junction 21 entry, the M60 slip joins (entry only) before Broadgate north: first exit, signal left; black car comes round from Gateway Crescent on the right. |

## chadderton-2
Route-level: roads match ROUTES.md (Broadgate, Broadway, Whitegate Lane, Eaves Lane, Foxdenton Lane, Grimshaw Lane), but
the planned line does not cross Broadway into Foxdenton Lane: it takes Eaves Lane's left-turn arm on to Broadway
southbound and U-turns round the end of the central reservation at about (490,1) (heading 210° to 360° in about 15 m),
then turns left into Foxdenton Lane (see WRONG). Speed limits in text match (Whitegate/Eaves 30, Foxdenton 20).

| # | Challenge id | Verdict | Why |
|---|---|---|---|
| 1 | leave-test-centre | OK | Right out on to Broadgate (south); white car northbound in the near lane from the right; look left required for the far lane. |
| 2 | broadgate-roundabout | Wrong | Exit count and signals right (Gateway Crescent 1st, Broadgate to junction 21 2nd; M60 slip entry only), but the "At the give way line" stop is about 22 m short of the line (see WRONG). |
| 3 | eaves-mini | OK | Mini-roundabout (mini-1864954274), Eaves Lane is left; yellow car from Thompson Lane (arm from the south-east, ahead-right) turns right round the disc across the car's entry. |
| 4 | eaves-crossing | Wrong | "Follow the road ahead" but the car stops in the left-turn arm and then turns left and U-turns on Broadway (see WRONG). |
| 5 | foxdenton-pull-up | OK | 20 mph straight; nearest side road is a Foxdenton Lane spur on the right 23 m ahead (more than 10 m). |
| 6 | foxdenton-move-off | OK | Cyclist 18 m behind at the check, past at the clear. |
| 7 | bend-emerge | OK | Scene marks the arm's start as give-way (grimshaw-lane-30802418 ends.start); Grimshaw Lane west is on the right, Broadgate left (a 91° left); blue car comes from the right round the bend into the lane the car joins. |
| 8 | centre-right | Minor | Correct decision, but the car waits about 26 m short of the way in, with its front at the way out's mouth (documented engine limit). |

## WRONG (one line each: route-id / challenge-id: what is wrong, file:line)
- chadderton-2 / broadgate-roundabout: the line and clear stop (-267.3,577.4) is on two-way Broadgate, 7 m before it splits into its one-way entry (broadgate-63223369 from (-261.3,581.6) to the ring at (-241.4,583.3)). On the car's line it is about 27 m from where the entry meets the ring, so the front of the car is about 22 m short of the give way line (56 m from the ring's middle; ring radius 31 m). Yet the state says "At the give way line" and Go is marked dangerous, although the black car (at (-253,601.5)) would reach the entry about 2.6 s later, before the car could get there. For comparison, route 1's stops are about 10 m from the ring join. chaddertonRoute2.ts:37, :165-166.
- chadderton-2 / eaves-crossing: the instruction is "Follow the road ahead, please." (:288), but the stop (515.3,-14.3) and held lights (511.2,-14.1) are on eaves-lane-1186540240, Eaves Lane's left-turn arm on to Broadway southbound (:293, :299-301; endAt (493.9,-3.1) on Broadway southbound, :294). The planned line then turns left and U-turns round the nose of Broadway's central reservation at about (490,1), drives north, and turns left into Foxdenton Lane. This breaks ROUTE_TEMPLATE_RULES 6.2 ("no U-turns") and ROUTES.md's "across into Foxdenton Lane". The straight-over link is in the scene (unnamed b6189-1186540266, (501.12,-25.23) to (493.44,-39.47), about 16 m), but the planner refuses unnamed roads under 40 m (src/test/route.ts:69, :317). Through points chaddertonRoute2.ts:62.
## MINOR (one line each)
- chadderton-2 / centre-right: waits at (-508.7,346.7), about 26 m before the way in, across the mouth of the way out (chaddertonRoute2.ts:48, :543). ROUTES.md explains it (a stop on a stretch the route drives twice), but the picture is not at the point of turning.
- chadderton-2 route-level (docs only): ROUTES.md says the Foxdenton Lane pull-up stretch has "no side roads", but a Foxdenton Lane spur (way 1370373066) joins on the right 23 m ahead. ROUTES.md also says "2 of 8 known junctions ... Not met", although the 12 December bar (ROUTE_TEMPLATE_RULES 3.3, OWNER_REVIEW_STANDARD 7) is at least 2 of 8, so it is met.

---

# Aylesbury (aylesbury)
Routes: aylesbury-1, aylesbury-2, aylesbury-3, aylesbury-4
COUNTS: OK=24 Minor=7 Wrong=1

Method: each route's planned line was computed with `decisionPath` on its own scene (`public/scenes/aylesbury-route-N.json.gz`; the four scenes have different origins, so coordinates differ between routes). Junction arms and exit order were counted from the scene's roundabout rings and mini-roundabout entries (bearings from the centre, clockwise). No em dashes in any of the four route files.

## aylesbury-1
Route-level: Follows its evidence roads as ROUTES.md says (service way, Smeaton Close and arm, Brunel Road, Rabans Lane, Bicester Road, Griffin Lane, Coldharbour Way). Speed limits match the scene (Brunel Road 30, then 40 by the roundabout; Rabans Lane, Bicester Road and Griffin Lane by the pull-up 30; Coldharbour Way 40). Exit counts checked: Haydon Road ring entry from Bicester Road west at 335 deg, exits Haydon Road 350 (1), Bicester Road east 74 (2), Gatehouse Road 164 (3), Bicester Road west 258 (4); Brunel Road ring entry from Coldharbour Way at 126 deg, exits Pine Street 170 (1), Arncott Way 258 (2), Brunel Road 319 (3). Notes: the Brunel Road roundabout's Coldharbour Way entry is one lane in the scene (`coldharbour-way-4626223`, lanes 1) though the state says "in the right-hand lane"; route 3 calls the same roundabout "the Coldharbour Way roundabout". The pull-up comment "no side roads along this stretch" (aylesburyRoute1.ts:63) misses Corrib Industrial Park, which joins 44 m ahead (well over 10 m, so the stop is fine).
| # | Challenge id | Verdict | Why |
|---|---|---|---|
| 1 | leave-test-centre | Minor | Geometry right (service way heading NE; Smeaton Close goes SE, on the right; white car comes up it and turns into the service way past the car). But the look-left reason "the business park's other way joins here" (aylesburyRoute1.ts:135) is wrong as to where: `service-4626395` leaves the same node straight ahead (44 deg, car heading 47 deg); nothing joins on the left. |
| 2 | rabans-mini | OK | Mini `mini-10615431`: from Brunel Road (heading 317) Rabans Lane NE (39 deg) is right, Rabans Lane W (246) left; cyclist comes from the NE arm across the car's way into Rabans Lane W; pause 9 m from the centre. |
| 3 | bicester-mini | OK | Mini `mini-29921457`: from Rabans Lane (heading about 30) Bicester Road E (98) is right; red car comes west along Bicester Road from the right through the mini; look left needed for the far lane. |
| 4 | bicester-crossing | OK | Crossing `signals-2` on Bicester Road; pedestrian walks from the north kerb (the car's left, heading 109) across; stop pause about 2 m behind the stop line. The clear stage's `lights:'red'` turns green once the pedestrian is clear (runner.ts:880-885), so "on green" in the feedback matches the picture. |
| 5 | haydon-roundabout | OK | Fourth exit (full circle) counted correctly; slip road is not a ring exit; two-lane entry, right lane and right signal (HC 186); green car enters from Gatehouse Road (238) and passes the car's entry to Haydon Road (350); "Gatehouse Road, the exit before yours" correct. |
| 6 | griffin-pull-up | OK | (314.1,97.4) on Griffin Lane, 30 mph; nearest side road (Corrib Industrial Park) 44 m ahead; standard MSM, handbrake, neutral, cancel. |
| 7 | griffin-move-off | OK | Cyclist comes from behind (14 m back at the check) and passes on the right; mirror and blind spot, wait, then go. |
| 8 | brunel-roundabout | OK | Third exit Brunel Road correct; blue car from Arncott Way (297) passes the car's entry (126) to Pine Street (170); first exit is Pine Street and the exit before is Arncott Way, as the texts say. |

## aylesbury-2
Route-level: Follows its roads (arm, Brunel Road, Coldharbour Way end to end, Oxford Road to the Thame Road South roundabout and back). Speed limits match (Brunel Road 30/40, Coldharbour Way 40, Oxford Road 40). Exit counts checked: Griffin Lane ring, from Coldharbour Way W (entry 307): north estate arm 331 (1), Griffin Lane 60 (2), Coldharbour Way S 138 (3); from Coldharbour Way S (199): Coldharbour Way W 239 (1). Thame Road South ring, from Oxford Road SW (263): Oxford Road N 283 (1), Thame Road South 46 (2), Ellen Road 105 (3), Oxford Road SW 189 (4). Oxford Road ring, from Oxford Road NE (71): Oxford Road SW (towards Stone) 169 (1), Coldharbour Way 284 (2); the bus-only exit is not in the scene and would come after. Note: the Griffin Lane entry from Coldharbour Way W is one lane in the scene (`coldharbour-way-4626231`) though the state says "right-hand lane".
| # | Challenge id | Verdict | Why |
|---|---|---|---|
| 1 | leave-test-centre | OK | Said on the arm after the two turns out of the business park; arm ends at a T with Brunel Road; left is SE; white car comes down Brunel Road from the NW into the lane joined; pause 8.6 m from the node. |
| 2 | griffin-roundabout | OK | Third exit Coldharbour Way south correct; yellow car from Coldharbour Way S passes the car's entry to Griffin Lane; first exit is the estate road, exit before is Griffin Lane, as written. |
| 3 | coldharbour-pull-up | OK | (-246.6,29.6) on Coldharbour Way (40); no side road joins within 60 m. |
| 4 | coldharbour-move-off | OK | Van from behind pulls out to pass; wait, then mirror and blind spot again. |
| 5 | thame-roundabout | OK | Fourth exit counted correctly; green car from Ellen Road (174) passes the car's entry (263) to Oxford Road N (283); "Ellen Road, the exit before yours" correct; two-lane entry. |
| 6 | oxford-roundabout | OK | Second exit Coldharbour Way (213 deg round, past 12 o'clock): right lane, right signal; black car from Coldharbour Way entry passes the car's entry to Oxford Road SW; exit before is Oxford Road SW, as written. |
| 7 | griffin-return | OK | First exit Coldharbour Way W, left signal; blue car from Griffin Lane (109) passes the car's entry (199) to Coldharbour Way W. |
| 8 | smeaton-right | Minor | Direction, side and the oncoming red car are right, and no road comes on the right between the instruction and the arm. But the waiting point (-632.2,-677.9) (aylesburyRoute2.ts:49, :552) is 15.0 m short of the arm's junction node (-643.2,-688.1), so the car waits about 10 m before the mouth, not at the turning point ROUTES.md describes. |

## aylesbury-3
Route-level: Follows ROUTES.md (Smeaton Close main stretch, Trenchard Street roundabout, Coldharbour Way, Brunel Road, Rabans Lane W, Bessemer Crescent and Edison Road loop, Arncott Way, Chelsea Road and Hampstead Close). Brunel Road 30 matches the "30 mph" states; Arncott Way, Edison Road and Smeaton Close main have no mapped limit. Trenchard Street ring, from Smeaton Close (32): Coldharbour Way E 93 (1), Trenchard Street 174 (2), Coldharbour Way W 270 (3), as instructed. Brunel Road roundabout from Arncott Way (297): Brunel Road 319 is the first exit, as instructed.
| # | Challenge id | Verdict | Why |
|---|---|---|---|
| 1 | leave-test-centre | Minor | Geometry right (same junction as aylesbury-1 #1). But it repeats route 1's scenario: same place, same right turn, same white car turning into the service way (ROUTE_TEMPLATE_RULES section 5, "a shared place tests something new"), and ROUTES.md does not say what differs. Text: "close, close." (aylesburyRoute3.ts:115) and "turning in past you was close, close." (:121); the look-left reason "traffic comes from the left" (:128): no road joins on the left here (the other service way is straight ahead). |
| 2 | trenchard-roundabout | Minor | Third exit and right signal correct; clear way, go is right. But no look right with nothing coming is marked serious (aylesburyRoute3.ts:178); EXAMINER-RULES section 2 grades a missing junction look "with no one coming" as a driving fault. |
| 3 | rabans-mini-left | OK | From Brunel Road, Rabans Lane W (246) is left; red car from the NE arm (on the right) turns into Brunel Road, its path passing about 3 m from the car's nose at the mouth; giving way to traffic from the right at a mini-roundabout (HC 188) is the right answer. |
| 4 | rabans-lane-left | Minor | Correct: Edison Road meets Rabans Lane at a T, car heading SSE, left is NE; white van comes from the SW (right) into the lane joined; no side road between the instruction and the junction. Explain is ungrammatical: "the white van was coming along Rabans Lane from the right was close" (aylesburyRoute3.ts:302). |
| 5 | brunel-pull-up | OK | (41.7,-80.2) on Brunel Road (30), 115 m past the mini-roundabout; Telford Close joins 58 m ahead on the right. |
| 6 | brunel-move-off | OK | Cyclist from behind passes on the right; wait, then mirror and blind spot. |
| 7 | chelsea-road-turn | OK | Chelsea Road is the first road on the right after the instruction (right of the car's heading 246 deg); green car oncoming on Arncott Way; car waits 8.9 m from the junction node. |
| 8 | brunel-roundabout-left | Minor | First exit Brunel Road and left signal correct. Same grading issue as #2: no look right with nothing coming marked serious (aylesburyRoute3.ts:532), against EXAMINER-RULES section 2. |

## aylesbury-4
Route-level: Follows ROUTES.md (arm, Brunel Road, Rabans Lane, Bicester Road W, Jackson Road lights, Jackson Road, Belgrave Road, Grafton Road, Meadowcroft, Bicester Road roundabout (driven), Bicester Road, Rabans Lane, Brunel Road). Speed limits match (all 30 where mapped). Jackson Road lights `signals-2` is a crossroads: Bicester Road (SE, car), Dickens Way (SW, left), A41 (NW, ahead), Jackson Road (NE, right). Docs: ROUTES.md:346 says the pull-up has "no side road between" Intalbury Avenue and Faraday Road, but Meredith Drive joins Rabans Lane on the car's right 16.5 m ahead of the stop (node (-7.4,63.7)); outside 10 m, so the stop itself is acceptable.
| # | Challenge id | Verdict | Why |
|---|---|---|---|
| 1 | leave-test-centre | Wrong | "At the end of the road, turn right" is said at the route's start (instructAt (-117.0,340.9), aylesburyRoute4.ts:82, the start point), on the service way. The first end of the road is the service way's end at Smeaton Close, 25 m on, where the car turns right. It then turns right into the arm (80 m) with no direction, and the challenge is at the arm's end with Brunel Road, 180 m on. Route 2 says the same kind of instruction on the arm (aylesburyRoute2.ts:85). Also "close, close." (:115, :121). The junction itself is right: right is NW; white car comes down Brunel Road from the right; look left for the far lane. |
| 2 | bicester-mini-left | OK | From Rabans Lane, Bicester Road W (302) is left; red car from Bicester Road E (right) goes ahead through the mini into the lane the car joins. |
| 3 | jackson-lights | OK | Jackson Road is the right turn (49 deg, car heading 320); no side road before the lights; stop at red, then the lights turn green at the clear moment (runner.ts:885), matching "The lights have turned green." |
| 4 | grafton-road-turn | OK | Grafton Road leaves Belgrave Road to the south (right of heading 85); no road on the right between the instruction and it (Carlton Close is behind); blue car oncoming westbound. |
| 5 | meadowcroft-right | Minor | Correct: from Grafton Road (heading about 120), Meadowcroft south towards the Bicester Road roundabout is right; silver car comes north up Meadowcroft from the right. Text: "close, close." (aylesburyRoute4.ts:369) and "the silver car was coming up Meadowcroft from the right was close, close." (:375). |
| 6 | rabans-pull-up | OK | (6.5,54.8) on Rabans Lane (30); 79 m past Intalbury Avenue; Meredith Drive joins on the right 16.5 m ahead (beyond 10 m); see the route-level docs note. |
| 7 | rabans-move-off | OK | Cyclist from behind passes on the right; wait, then mirror and blind spot. |
| 8 | brunel-mini-left | OK | From Rabans Lane NE (heading 218), Brunel Road (138) is left; yellow car from Rabans Lane W, the arm on the right, goes clockwise past the car's entry into Brunel Road. |

## WRONG (one line each: route-id / challenge-id: what is wrong, file:line)
- aylesbury-4 / leave-test-centre: the instruction "At the end of the road, turn right" is said at the route's start (instructAt = start, aylesburyRoute4.ts:82). It fits the service way's end at Smeaton Close (25 m on), not the challenge at the arm's end (180 m on, after an unannounced right turn into the arm). Move instructAt on to the arm, as aylesburyRoute2.ts:85 does.
## MINOR (one line each)
- aylesbury-1 / leave-test-centre: the look-left reason says the other service way "joins here" as if on the left; it leaves straight ahead (aylesburyRoute1.ts:135).
- aylesbury-2 / smeaton-right: the waiting point is 15 m short of the arm's junction node (aylesburyRoute2.ts:49, :552); the car waits about 10 m before the mouth.
- aylesbury-3 / leave-test-centre: repeats aylesbury-1's opening scenario (same junction, turn and white car) with nothing new; garbled "close, close" text (aylesburyRoute3.ts:115, :121); look-left reason names traffic from the left where no road joins (:128).
- aylesbury-3 / trenchard-roundabout: no look right with nothing coming marked serious (aylesburyRoute3.ts:178); EXAMINER-RULES section 2 says driving fault.
- aylesbury-3 / rabans-lane-left: ungrammatical explain (aylesburyRoute3.ts:302).
- aylesbury-3 / brunel-roundabout-left: no look right with nothing coming marked serious (aylesburyRoute3.ts:532).
- aylesbury-4 / meadowcroft-right: garbled "close, close" text (aylesburyRoute4.ts:369, :375). (Same text in leave-test-centre, :115, :121.)
- Not counted (docs and state text): ROUTES.md:346 says route 4's pull-up has no side road between, but Meredith Drive joins 16.5 m ahead on the right. Routes 1 and 2 say "in the right-hand lane" at the Brunel Road and Griffin Lane roundabouts, whose entries are one lane in the scene. The same roundabout is "the Brunel Road roundabout" in route 1 and "the Coldharbour Way roundabout" in route 3.

---

# Derby (Alvaston) (derby-alvaston)
Routes: derby-alvaston-1, derby-alvaston-2, derby-alvaston-3
COUNTS: OK=19 Minor=5 Wrong=0

Checked against the scenes `derby-alvaston-route-1/2/3` (road centrelines, ring segments, stop lines, crossings) and the
owner rules applied to every route (`src/decision/ownerRules.ts`: red-light stops, all-round move-off checks, the
pull-up "past / at the junction" choice removed for these three, as none is in `PULL_UP_JUNCTIONS`). No em dashes in
any learner-facing text. Raynesway Park roundabout topology (scene ring, clockwise): Belmore Way enters at the west node,
Raynesway north leaves at that node, Raynesway south leaves at the east node (where the Alvaston Bypass enters), Belmore
Way out leaves at the south node. So from Belmore Way: Raynesway north 1st, Raynesway south 2nd; from the bypass:
Raynesway south 1st, Belmore Way 2nd. Raynesway Island (clockwise): from Raynesway, Shardlow Road 1st, London Road 2nd
(the Shardlow Road arm between them is an entry only).

## derby-alvaston-1
Route-level: Follows its evidence roads (Belmore Way, Raynesway, Shardlow Road, Boulton Lane, Crayford Road, Holbrook Road) via the `through` points. Stated speeds match the scene (Belmore Way, Raynesway Park ring, Shardlow Road and Nunsfield Drive 30; Boulton Lane and Holbrook Road unmapped, no speed stated).
| # | Challenge id | Verdict | Why |
|---|---|---|---|
| 1 | leave-test-centre | OK | Car heads ENE out of the service road onto Belmore Way (NW-SE); right is SE; orange car comes NW in the near lane from the right, 27 m (about 3 s) from the mouth; signal right, look right, give way is correct. |
| 2 | raynesway-roundabout | OK | Second exit is Raynesway south (Raynesway north is exit 1 at the same node as the entry), positionally before 12 o'clock, so no signal on approach (HC 186) is right; black car comes S to N on the west side of the ring across the entry; stop 9.4 m from the ring node. |
| 3 | nunsfield-turn | OK | Heading SE on Shardlow Road; Nunsfield Drive is the first road on the right after instructAt (Elvaston Lane opposite, a crossroads, correctly named in the look-left fault); grey car oncoming. The wait is 11.5 m short of the node (moved back 3.7 m for clearance, HOW_WE_BUILT_IT section 5); worth a look on the picture. |
| 4 | nunsfield-emerge | OK | T-junction at (18.2,159.2); car heading WNW, left is SSW down Boulton Lane; blue car comes SSW from the right in the near lane; stop 9 m from the node. |
| 5 | brackens-mini | OK | From the NE arm, Crayford Road (SE) is the first exit / left, Brackens Lane (NW) on the right; green car Brackens Lane to Crayford Road passes north of the disc across the entry. |
| 6 | holbrook-pull-up | OK | (-152,763.6) on Holbrook Road: Tonbridge Drive (left) 55 m behind, Rainham Gardens (right) 33 m ahead; no parked cars. |
| 7 | holbrook-move-off | OK | Cyclist comes NE from behind on the car's right and passes; wait, then go after the all-round checks. |
| 8 | shardlow-crossing | OK | Stop line (168.4,-27.1) on the NW-bound carriageway, crossing 2.8 m on; pedestrian from the central island (car's right) to the left footway (4 m off the centreline at the clear moment); clear stage lights turn green once they reach it (runner.ts `redNow`). |

## derby-alvaston-2
Route-level: Follows its evidence roads (Raynesway, London Road, Coleman Street, Harvey Road, Shardlow Road). Harvey Road 40 and Raynesway 30 match the scene. Radford Street and Coleman Street have no mapped limit, yet the text states 30 mph on Radford Street at the pull-up (derbyAlvastonRoute2.ts:215) and 20 mph on the same way at the mini-roundabout (:323) and on Coleman Street (:389).
| # | Challenge id | Verdict | Why |
|---|---|---|---|
| 1 | leave-test-centre | OK | Same mouth as route 1; white van comes SE from the dead end (left) into the far lane the car joins; look both ways, signal right, give way is right. |
| 2 | raynesway-island | OK | From Raynesway (entering at the east node, heading S), London Road is the 2nd exit at about 3 o'clock: right signal, right-hand lane, red then green; stop 5.5 m short of the stop line. |
| 3 | radford-pull-up | Minor | Stop (-224.3,16.6) is clear of Kiwi Drive (40 m ahead, right) as worded, but Thorndike Avenue joins on the LEFT 17.6 m ahead of the car's middle (node -233.2,31.8), so the front is about 12 m from its kerb line; the text never names it (derbyAlvastonRoute2.ts:206). Check the picture shows a clear 10 m (HC 243). |
| 4 | radford-move-off | OK | Grey car comes from behind on the right and passes; wait, then go. |
| 5 | radford-mini | Minor | Geometry right: from Radford Street (NNE arm) Benson Street (WNW) is the right turn; blue car Benson Street to Booth Street crosses north of the disc. But the state says 20 mph (derbyAlvastonRoute2.ts:323) on the same way the pull-up calls 30 mph (:215), scene unmapped; and the stop is 14.6 m from the mini's centre, about 5 m back from the give way line the state names. |
| 6 | coleman-lights | OK | Coleman Street meets only the eastbound Harvey Road carriageway; left on to it, stop 5.2 m before the stop line at (-593.5,532.2); "40 mph road" matches the scene. (20 mph stated for Coleman Street is unmapped, see route-level.) |
| 7 | harvey-crossing | Minor | Crossing and pedestrian direction right (from the left kerb, car heading ENE). But the clear moment (`when` (34.6,365.1), derbyAlvastonRoute2.ts:457) has the pedestrian still in the far lane, 2.3 m from the centreline of a 7.2 m road, walking on, while waiting is marked as undue hesitation (:499-500). HC 196 / 199: pedestrians still on a signal crossing are given way to; put the clear point on the footway as blue-peter-crossing does. |
| 8 | blue-peter-crossing | OK | Eastbound 3-lane Harvey Road (40); pedestrian from the central island (car's right) to the left footway (5.9 m off, past the 5.4 m half-width); "first exit" wording fits the real junction (the map's separate left slip to Shardlow Road). |

## derby-alvaston-3
Route-level: Follows its evidence roads (Belmore Way, Raynesway, Shardlow Road, the Alvaston Bypass) with only the Snelsmoor-Thulston link unnamed, as ROUTES.md says. Stated speeds match the scene (Raynesway and Shardlow Road 30 where stated, the bypass's last stretch into the roundabout 30). Docs only: ROUTES.md puts the pull-up "45 m past Petersham Drive" (ROUTES.md:273); the stop is 129 m past it (the instruction point is 47 m past). HOW_WE_BUILT_IT.md:179 still says the pull-up is on Elvaston Lane.
| # | Challenge id | Verdict | Why |
|---|---|---|---|
| 1 | leave-test-centre | OK | Cyclist close to the kerb comes NW from the right in the near lane; at the pause about 30 m (5 s at 6 m/s) from the mouth, at the edge of EXAMINER-RULES section 4's "too small" figure, so waiting is right. |
| 2 | raynesway-island | OK | From Raynesway, Shardlow Road is the 1st exit: signal left, left-hand lane, red then green; lane-right distractor message right. |
| 3 | shardlow-crossing | OK | Crossing node (-550,62.5) with stop lines 10 m either side (map data; Field Lane joins on the right at the stop line); pedestrian from the left kerb to the far kerb (path ends 2.8 m off a 3.2 m half-width). |
| 4 | shardlow-pull-up | Minor | Stop is legal (Petersham Drive, left, 129 m behind; Newborough Road joins on the RIGHT 16.8 m ahead of the car's middle, about 11 m from the front to its kerb line). But the approach state "just past Petersham Drive" (derbyAlvastonRoute3.ts:281) is said 95 m past it; Newborough Road is the nearer junction and goes unmentioned. |
| 5 | shardlow-move-off | OK | Silver car from behind (31 m back at the pause) passes on the right; wait, then go. |
| 6 | snelsmoor-roundabout | OK | Ring clockwise; from the Shardlow Road (NW) entry the link to Thulston Island is the 1st exit; black car from Snelsmoor Lane's entry passes in front of the entry and leaves by the same link; stop 6.2 m from the ring centreline. |
| 7 | thulston-roundabout | Minor | 1st exit from the link is the Alvaston Bypass north (correct); green car comes round from the B5010 across the entry. But the stop (789.5,972) (derbyAlvastonRoute3.ts:44, :459) is 15.6 m from the ring centreline (ring half-width 3.6 m), so the car's front is about 10 m short of the give way line the state names. (The green car's path also ends where it began, a U-turn round the island; harmless, out of view.) |
| 8 | raynesway-park-lights | OK | From the bypass (east node), Raynesway south is the 1st exit and Belmore Way the 2nd, positionally before 12 o'clock, so "no signal on the way in, then left" is right; stop 4.9 m before the stop line; pedestrian from the left kerb to past the far edge. |

## WRONG (one line each: route-id / challenge-id: what is wrong, file:line)
- None.
## MINOR (one line each)
- derby-alvaston-2 / radford-pull-up: Thorndike Avenue joins on the left about 12 m beyond the car's front; text names only Kiwi Drive (40 m, right). Check the 10 m clearance on the picture (derbyAlvastonRoute2.ts:206, :216).
- derby-alvaston-2 / radford-mini: "20 mph" (derbyAlvastonRoute2.ts:323) contradicts "30 mph" on the same Radford Street way (:215); scene has no limit. Stop about 5 m back from the give way line.
- derby-alvaston-2 / harvey-crossing: clear moment shows the pedestrian still in the far lane (derbyAlvastonRoute2.ts:457) while waiting is marked undue hesitation (:499-500); move the clear point onto the footway.
- derby-alvaston-3 / shardlow-pull-up: "just past Petersham Drive" (derbyAlvastonRoute3.ts:281) is 95 m past it; Newborough Road on the right, 17 m ahead, is the nearer junction.
- derby-alvaston-3 / thulston-roundabout: stop about 10 m short of the give way line (derbyAlvastonRoute3.ts:44, :459) while the state says "At the give way line".
- Route-level (docs only): ROUTES.md:273 "45 m past Petersham Drive" (stop is 129 m past); HOW_WE_BUILT_IT.md:179 still has the pull-up on Elvaston Lane; route 2's Coleman Street "20 mph" (derbyAlvastonRoute2.ts:389) is unmapped.

---

# Bodmin (bodmin)
Routes: bodmin-1 bodmin-2 bodmin-3 bodmin-4
COUNTS: OK=29 Minor=2 Wrong=1

Method: every pause point, actor "when" point, instruction point, exit count and turn side was checked against the scene road data (public/scenes/bodmin-route-N.json.gz; x east, z south; headingDeg is a compass bearing). The four scenes have different origins (route 2 = route 1 + (15.0, 17.0), route 3 = route 1 + (463.5, -124.3), route 4 = route 1 + (1062.2, 220.8)). The texts were read as merged by beforeAfter.ts and ownerRules.ts. Gaps at each pause were worked out from the actor paths and compared with docs/EXAMINER-RULES.md section 4. Every "go" marked dangerous has a gap of about 1 to 4 s, under the "too small" figure. No em or en dashes in any route or Paths file. No Bodmin pull-up is in PULL_UP_JUNCTIONS, so ownerRules removes the stop-at/past-junction choice from all four pull-ups.

## bodmin-1
Route-level: follows its evidence roads (Beatrice Road, Normandy Way, Omaha Road, Castle Canyke Road, St Nicholas Street, Turf Street, Priory Road, the A38, Carminow Cross, Carminow Road; 96%, 6 of 8 known, as in routeEvidence.json). Speed limits in the scene are 30 mph, except Carminow Road, which is 60. The normandy-turn approach state says "On Carminow Road at 30 mph." (bodminRoute1.ts:525), but BEFORE replaces that place, so learners never see it.
| # | Challenge id | Verdict | Why |
|---|---|---|---|
| 1 | leave-test-centre | OK | The service road (791283981) meets Beatrice Road (30) at (24.8,465.0). Turning right goes SW. The orange car comes down from the NE (on the left) into the far lane the car joins, about 2.6 s away. Waiting, with a look left required, is right. Paardeburg Road's staggered mouth, 12 m NE on the far side, does not change the decision. |
| 2 | omaha-emerge | OK | Omaha Road (148071030) ends on Castle Canyke Road at (-234.7,94.2). The car arrives heading NE, and the left turn is to the north. Celia Heights, 8 m past instructAt, is on the right, so "end of the road" is unambiguous. The red car comes NW from the right in the near lane, about 2.5 s away. |
| 3 | castle-canyke-emerge | OK | Castle Canyke Road meets the line of Lostwithiel Road and St Nicholas Street at (-687.6,-198.7) as a shallow Y: St Nicholas Street (319°) is about 30° right of the car's heading (289°), and Lostwithiel Road goes back to the left. "Turn right" fits. The black car comes down St Nicholas Street into Lostwithiel Road across the near lane, about 2.8 s away. |
| 4 | st-nicholas-pull-up | OK | The stop at (-866,-554.5) is on the left kerb of St Nicholas Street (30) on a straight. It is 95 m past St. Petroc's Close (on the right) and 126 m before Crinnick's Hill. Handbrake, neutral and cancel the signal (Park in an automatic) is right. |
| 5 | st-nicholas-move-off | OK | The cyclist is 14 m behind at "check", passes 3.5 m out (centre to centre), and is 20 m ahead at "clear". Wait, then check and go, is right. |
| 6 | priory-crossing | OK | The only signal crossing (2831788762) on Priory Road (30), 105 m past the Turf Street mini-roundabout. The car is in the north (left) lane. The pedestrian walks from the south (far) kerb towards the car's lane and is on the near pavement at "clear". Red, then green, is handled by runner.redNow. "Follow the road ahead" fits. |
| 7 | carminow-roundabout | OK | Ring clockwise from the A38 entry at (829.5,434.5): 1st the A38 east (833.7,438.7), then the A38 and A30 entries (entry only), then 2nd Carminow Road (797.0,497.5), which leaves 92° to the right of the approach. "Second exit", a right signal and the right-hand lane of the two-lane entry (where the car is) are right. The blue car comes round the north side across the car's entry, about 3.3 s away. |
| 8 | normandy-turn | OK | Normandy Way (1378983513) leaves Carminow Road to the north (on the right) at (126.8,808.5). No road joins on the right between instructAt and Normandy Way. The white car is oncoming about 2.8 s from the mouth, so waiting is right. The wait point is 12.5 m short of the mouth, a little early but fair. |

## bodmin-2
Route-level: follows its evidence roads (the same loop, anticlockwise; 96%, 5 of 8 known). All the roads driven at challenges are 30 mph except Carminow Road (60). Learners only see the 30 mph state on the pull-up, which is correct for Castle Canyke Road. No lights or crossing are on this route, as ROUTES.md says.
| # | Challenge id | Verdict | Why |
|---|---|---|---|
| 1 | leave-test-centre | OK | Same junction as route 1. The orange car comes up Beatrice Road from the right (SW) in the near lane being crossed, about 2.3 s away. A look right before waiting, and both ways before going, is right. |
| 2 | carminow-emerge | OK | Normandy Way meets Carminow Road at (141.8,825.5). The left turn is to the east. The red car comes east from the right ("from Respryn Road" is right: Carminow Road west ends at Respryn Road) into the near lane, about 2.2 s away. No side road between instructAt and the end. |
| 3 | carminow-cross | OK | From the Carminow Road entry (route 1 frame (770.3,454.2)), the next node clockwise is the A38 north exit (773.3,445.9), so "first exit", a left signal and "the A38 north" are right. The blue car from the A30 entry comes round the south-west side across the entry, about 2.2 s away. |
| 4 | gilbert-roundabout | OK | The ring (8591401) is clockwise. From the Priory Road east entry (-219.9,-481.5): 1st Gilbert Road (south, -233.7,-475.9), 2nd Priory Road west (-240.6,-487.6). "Ahead, the second exit" with no signal is right, and the left-signal distractor names Gilbert Road correctly. The black car from Priory Road west comes round the north side across the entry, about 1 s away. |
| 5 | turf-mini | Minor | Geometry right: from Priory Road (ESE arm), Turf Street SW is the first exit (a 69° left), and the green car from Turf Street north (the arm on the right) goes over the disc across the entry, about 2.3 s away. The wording is wrong, though: at the pause the green car is still 16 m from the disc centre, about 9 m short of it. Yet the explain says it "was there first" (bodminRoute2.ts:378) and the fault says it "was at the mini-roundabout" (line 372). The reason it has priority is that it comes from the right, not that it arrived first. |
| 6 | castle-canyke-pull-up | Minor | The stop at (-545.6,-110.9) is on the left kerb on a straight (30 mph), but Athelstan Park (60070251) joins on the same side 16.4 m ahead (centre to centre). That puts the car's front about 11 m from that side road's carriageway edge: close to HC 243's 10 m. The texts only name St Nicholas Street, about 140 m behind (bodminRoute2.ts:423, 429). A stop about 15 m further back would be clearly clear of it. |
| 7 | castle-canyke-move-off | OK | The cyclist is 15 m behind at "check", passes 3.1 m out, and is 27 m ahead at "clear". Wait, then check and go, is right. |
| 8 | beatrice-turn | OK | Beatrice Road leaves Castle Canyke Road to the SW (on the right, +115°) at (167.0,387.7). Nothing joins on the right between instructAt and Beatrice Road. The white car is oncoming about 3.2 s away. Waiting, then a look into Beatrice Road, is right. |

## bodmin-3
Route-level: follows its evidence roads (Lostwithiel Road, Normandy Way, Carminow Road, Respryn Road, Beacon Road, Crinnick's Hill, St Nicholas Street; 91%, 2 of 8 known: the bar the owner set). Every road at a challenge is 30 mph in the scene. The learner-visible 30 mph state (Beacon Road pull-up) is right.
| # | Challenge id | Verdict | Why |
|---|---|---|---|
| 1 | leave-test-centre | OK | Same junction and timing as route 2 (orange car from the right, about 2.3 s). |
| 2 | carminow-emerge | OK | Normandy Way ends at Carminow Road (590.3,684.2). The right turn is to the west. The red car comes east from Respryn Road (on the right) in the near lane being crossed, about 1.9 s away. "Look left ... from Carminow Cross" is right. |
| 3 | lostwithiel-emerge | OK | The car takes Respryn Road's left-hand link (232716669) of a triangular junction to Lostwithiel Road at (164.8,366.0), then turns left (SSE). The blue car comes down Lostwithiel Road from the right in the near lane, about 2.1 s away. "End of the road, turn left" is how an examiner words a split junction. |
| 4 | halgavor-roundabout | OK | The ring (232716663) is clockwise. From the Lostwithiel north entry (296.1,787.1): 1st Lostwithiel south exit (300.0,806.8), then the south entry (entry only), 2nd Halgavor Park (281.9,799.5), 3rd Lostwithiel north (286.1,789.1). "Third exit", signal right, and "left once you pass Halgavor Park" are right. The black car from Halgavor Park crosses the entry, about 1.7 s away. |
| 5 | college-mini | OK | Arms: Lostwithiel south (138°, the car's), College Lane (248°, on the left), Lostwithiel north (339°, ahead, 21° right). Nothing comes from the right, and the green car waiting at College Lane gives way to the car. Going on without stopping, with a mirror check and a look right, is right, and hesitating is a fault. |
| 6 | beacon-pull-up | OK | The stop at (-556.8,-433) is on the left kerb of Beacon Road (30) on a straight. The Bosvenna View junctions are on the right, 92 m behind and 61 m ahead. |
| 7 | beacon-move-off | OK | The cyclist is 15 m behind at "check", passes 3.1 m out, and is 27 m ahead at "clear". |
| 8 | st-nicholas-emerge | OK | Crinnick's Hill ends on St Nicholas Street at (-422.7,-803.2). The car arrives heading NE, and the right turn goes S (+118°). The white car comes up from the south (from the right) in the near lane being crossed, about 2.6 s away, and goes on to Turf Street (on the left). |

## bodmin-4
Route-level: follows its evidence roads (Fore Street, Lower and Higher Bore Street, St Leonards, Westheath Avenue, St Mary's Road, Lostwithiel Road, St Nicholas Street; 90%, 2 of 8 known). Fore Street and Lower Bore Street are one-way westward, the way driven. Speeds are 30 mph where tagged (St Mary's Road is untagged, and its "30 mph" state is merged away).
| # | Challenge id | Verdict | Why |
|---|---|---|---|
| 1 | leave-test-centre | OK | Same junction and timing as routes 2 and 3. |
| 2 | lostwithiel-emerge | OK | Normandy Way's last stub (1418284302) meets Lostwithiel Road at (594.9,409.8). The right turn is to the NNW (+85°). The blue car comes down from the right in the near lane being crossed, about 1.8 s away. Omaha Road joins on the right 17 m before the end, but "end of the road" keeps the instruction clear. |
| 3 | fore-left | Wrong | "Take the next road on the left, please." is said at instructAt (181.4,-415) on St Nicholas Street (bodminRoute4.ts:204-205). Crinnick's Hill (43843969), a two-way 30 mph road that route 3 drives, leaves on the left 43 m later at (176.1,-458.1), about 64 m before Fore Street at (202.1,-516.1). The next road on the left is Crinnick's Hill, not Fore Street. The pedestrian crossing the mouth of Fore Street, and giving way to them (HC 170), are right. |
| 4 | higher-bore-pull-up | OK | The stop at (-561.2,-602) is on the left (south) kerb of Higher Bore Street (30) on a straight. No side road joins between Lower Bore Street (123 m behind) and St Leonards (102 m ahead). |
| 5 | higher-bore-move-off | OK | The cyclist is 15 m behind at "check", passes the car, and is 27 m ahead at "clear". |
| 6 | westheath-crossing | OK | Signal crossing 12478710075 on Westheath Avenue (30), 80 m past the Dunmere Road minis. The car is in the SE (left) lane heading SW. The pedestrian goes from the NW (far) kerb, is in the far lane at the decision and on the near kerb at "clear". |
| 7 | rock-lane-turn | OK | Rock Lane leaves St Mary's Road to the east (on the right, +85°) at (-968.1,-141.6). Trelawney Road (on the right) is passed before instructAt. The white car is oncoming about 3.9 s away (under section 4's 5 s), so waiting is right. |
| 8 | st-nicholas-emerge | OK | Harleigh Road ends on St Nicholas Street at (302.9,-61.1). The right turn is to the SE. The red car comes up from Lostwithiel Road (on the right) in the near lane being crossed, about 2.3 s away. |

## WRONG (one line each: route-id / challenge-id: what is wrong, file:line)
- bodmin-4 / fore-left: "Take the next road on the left" is said at (181.4,-415), 43 m before Crinnick's Hill, a two-way road on the left at (176.1,-458.1). Fore Street is the second road on the left (bodminRoute4.ts:204-205). Move instructAt past Crinnick's Hill (on to Turf Street), or say "the second road on the left".
## MINOR (one line each)
- bodmin-2 / turf-mini: the green car is 16 m from the disc centre at the pause, yet the explain says it "was there first" and the fault says it "was at the mini-roundabout" (bodminRoute2.ts:372, 378). Its priority is because it comes from the right.
- bodmin-2 / castle-canyke-pull-up: the stop is 16.4 m (centre to centre) short of Athelstan Park, on the same side, so the car's front is about 11 m from its mouth, close to HC 243's 10 m. The texts name only St Nicholas Street, 140 m behind (bodminRoute2.ts:423, 429).

---

# Colchester (colchester)
Routes: colchester-1, colchester-2
COUNTS: OK=14 Minor=2 Wrong=0

## colchester-1
Route-level: Follows its evidence roads (Grange Way, Whitehall Road, Old Heath Road, Wimpole Road, Harsnett Road, Port Lane, Hythe Hill, Maudlyn Road, Hythe Quay, Haven Road) via the `through` points. All named roads used at challenges are 30 mph in the scene, and Grange Way and the way out have no limit mapped; nothing stated contradicts that. No em dashes in learner-facing text. ROUTES.md:22 (not learner-facing) says "right into Whitehall Road". From Grange Way the car comes north-west (heading 307 deg) and Whitehall Road towards the mini-roundabout leaves at 224 deg, so it is a LEFT turn, as route 2's text and HOW_WE_BUILT_IT.md:89 say. It is not a challenge.
| # | Challenge id | Verdict | Why |
|---|---|---|---|
| 1 | leave-test-centre | OK | Way out heads ENE to Grange Way (N-S); left is north. The orange car comes north from the right (the Grange Way dead end, z 745) in the near lane the car joins, then turns into Commerce Way 36 m to the left, so the look-left message is right. MSM, give way, then right and left is correct. |
| 2 | old-heath-zebra | OK | After the Whitehall Road mini (right on to Old Heath Road north), the zebra is at (72.0,478.6) on old-heath-road-729983952. Car stops 6.1 m short. Pedestrian goes from the west kerb (the car's left) to 3.5 m east of the centreline (the far kerb, half width 3.2). Interior mirror, slow, wait, look both ways, then go is correct. |
| 3 | old-heath-pull-up | Minor | The place (-299.5,71.2) is 97 m past the Scarletts Road mouth (-232.7,141.9), with no other road within 60 m, and the answer is correct. But the stop-at-junction message "drivers coming out of Scarletts Road could not see past you" (colchesterRoute1.ts:240) does not fit the scene: Scarletts Road is one-way away from Old Heath Road (scarletts-road-33356464, first node at Old Heath Road), so no driver comes out of it. The 10 m rule (HC 243) still holds. |
| 4 | old-heath-move-off | OK | Cyclist is 15 m behind at check and 15 m ahead at clear, passing on the right. Mirrors and blind spot, wait, then go is correct. |
| 5 | old-heath-lights | OK | signals-0 arms: the car arrives heading 312; Military Road 305 (ahead, opposite), Wimpole Road 3 (right), Bourne Road 196 (left). The grey car comes down Military Road straight over and has priority over a right-turner (HC 180). MSM plus position, wait, check into Wimpole Road, go is correct. All arms are 30 mph. |
| 6 | port-lane-emerge | OK | The car goes north up Port Lane to the T at (-295.4,-705.8): Hythe Hill east (right), Barrack Street west (left). The pause is 7.5 m short. The blue car goes west from the right in the near lane, and "far lane traffic along Barrack Street from the left" is correct. |
| 7 | haven-roundabout | OK | Ring (one-way a134 links, clockwise) from the Hythe Quay entry (bearing 20 deg): Colne Causeway exit (43) is exit 1, Haven Road exit (141) is exit 2, roughly opposite, Hythe Quay north exit (304) is exit 3. So "second exit", no signal on approach, and signal left after Colne Causeway are correct (HC 186). The black car comes from the Haven Road entry (203) round past the car's entry to Colne Causeway (from the right). The pause is 6.4 m from the ring centreline. |
| 8 | haven-mini | OK | mini-27231124 arms: Haven Road (the car's entry, from the north), Haven Road ESE (104, first exit, left), Whitehall Road SW (227, right). Turn right with a right signal is correct. The white car goes clockwise from Whitehall Road (the car's right) across its entry to Haven Road. Pause 10.7 m from the centre (3.7 m from the edge). |

## colchester-2
Route-level: Follows its roads (Grange Way, Whitehall Road, Old Heath Road, Fingringhoe Road, Weir Lane, Blackheath, Mersea Road, Abbot's Road). Turn directions in ROUTES.md and the header all check out against the scene: left on to Whitehall Road, left at the Whitehall Road mini, right at the Abbot's Road mini, left at the Old Heath Road / Abbot's Road mini, right at the Whitehall Road mini, right into Grange Way. Limits: Whitehall Road, Mersea Road and Abbot's Road are 30, Fingringhoe Road at the pull-up is 40 (as stated), and Blackheath is 40. Fingringhoe Road at Weir Lane is 60 in the scene (see weir-right). No em dashes.
| # | Challenge id | Verdict | Why |
|---|---|---|---|
| 1 | leave-test-centre | OK | The car faces east at the mouth. The pedestrian walks south along the west footway of Grange Way (x 555, kerb at 556.4) from z -862 (north, the car's left) across the mouth. withTurnButtons (turnButtons.ts signalFirst) adds the interior and left mirrors before the signal. Signal, wait for the pedestrian (HC 206), then look both ways is correct. |
| 2 | whitehall-mini | OK | mini-27231770: the car comes west along Whitehall Road. Old Heath Road south is the left; the north arm is on the right. The green car goes N to S clockwise past the car's east entry. Give way, then left with a left signal is correct. Pause 11.9 m from the centre. |
| 3 | fingringhoe-pull-up | OK | (718.6,236.5) is on fingringhoe-road-61687720 (40 mph, as stated). Speedwell Road joins 212 m back and no other road is within 80 m. Mirrors (car behind), place, then signal; then secure is correct. |
| 4 | fingringhoe-move-off | OK | The grey car is 18 m behind at check and 24 m ahead at clear, travelling east along Fingringhoe Road. Wait, then mirror and blind spot, then go is correct. |
| 5 | weir-right | Minor | The geometry is right. The link to Weir Lane (weir-lane-32622778) leaves the bend at (840.3,1004.4) on the right (the car is heading 205, the link 222, and the main road bends left to 175). No road on the right before it after instructAt. The red car comes north from the Rectory Road crossroads in the oncoming lane, and give way to oncoming traffic (HC 180) is correct. But the approach state "On Fingringhoe Road at 40 mph" (colchesterRoute2.ts:323) is on fingringhoe-road-1120784600, which is 60 mph in the scene (OSM maxspeed) from (902,873). Also the approach explain "Interior and right mirrors, then signal right." (:346) leaves out the required position-right (:338, :344). |
| 6 | blackheath-emerge | OK | Junction (-560.7,1033.5): Weir Lane comes from the east, Blackheath goes NW (right, 316) and Roman Hill SE (left). The car joins NW-bound, crossing the near SE-bound lane. The black car comes down Blackheath from the right in that near lane and on to Roman Hill. The far lane's traffic comes "up Roman Hill from the left", which is correct. |
| 7 | mersea-zebra | OK | zebra-3424614964 (-872.2,158.4) on Mersea Road (30), 35.7 m before the Stansted Road mini. The car stops 6.4 m short, heading north. The pedestrian goes from the west footway (left) to 4.8 m east of the centreline (the far footway). |
| 8 | abbots-mini | OK | mini-278529761: the car comes from the south. Exits clockwise: Mersea Road north (333, exit 1), Abbot's Road (about 110, exit 2), so right with a right signal is correct. The white car comes from Abbot's Road (the car's right) round the south side past its entry and out north ("towards the town"). Pause 12 m from the centre. |

## WRONG (one line each: route-id / challenge-id: what is wrong, file:line)
- None.

## MINOR (one line each)
- colchester-1 / old-heath-pull-up: the stop-at-junction message says drivers come out of Scarletts Road (colchesterRoute1.ts:240), but the scene has Scarletts Road one-way away from Old Heath Road (scarletts-road-33356464), so nobody comes out of it. Reword to the 10 m rule and the view of traffic turning in.
- colchester-2 / weir-right: the approach state says "at 40 mph" (colchesterRoute2.ts:323), but Fingringhoe Road at Weir Lane is 60 mph in the scene (fingringhoe-road-1120784600); the explain at :346 leaves out the required position-right.
- colchester-1 route-level (docs only, not counted): ROUTES.md:22 says "right into Whitehall Road" from Grange Way. It is a left (Grange Way arrives heading 307 deg, Whitehall Road towards the mini leaves at 224 deg), as HOW_WE_BUILT_IT.md:89 and route 2's text say.

---

# Farnborough (farnborough)
Routes: farnborough-1, farnborough-2
COUNTS: OK=13 Minor=2 Wrong=1

## farnborough-1
Route-level: Follows its evidence roads (Hercules Way, Aerospace Boulevard, Government House Road, Queen's Roundabout, Farnborough Road, Church Road West, Alexandra Road, St Albans Roundabout, Lynchford Road), checked against the planned path (decisionPath on scene farnborough-route-1). Speed limits match the scene: Hercules Way and Aerospace Boulevard 20, Government House Road 40 (the "40 mph" state at farnboroughRoute1.ts:239 is right), Alexandra Road and Lynchford Road 30. No em dashes in the route file. Docs only: ROUTES.md:127-128 says route 1 drives Farnborough Road's Boundary Road lights on the way north, but the path turns off at Church Road West and never gets north of z -395 (Boundary Road is at z about -656); ROUTES.md:125 says the Hercules Way instruction is 290 m before the turn, the code has it 173 m before (path s 4712 to 4885).
| # | Challenge id | Verdict | Why |
|---|---|---|---|
| 1 | leave-test-centre | OK | Car heads west out of the service road (bearing 263) on to Hercules Way (N-S); left is south. White car comes south down Hercules Way from the right (north), 22 m off at 7 m/s; clear when 25 m past. Pause centre 7 m from the Hercules Way centreline (road 6 m), front about 2 m short of the edge. |
| 2 | aerospace-zebra | OK | Eastbound one-way carriageway (aerospace-boulevard-4440288, 20 mph), zebra-335598567 at (-387.1,576.3). Pedestrian starts on the north pavement (car's left), is in the near lane at the moment, on the central reservation at clear. Stop point 6.5 m before the crossing centre. Slow, wait, look both ways, go is right. |
| 3 | queens-gate-lights | OK | Stop line at along 312.5 on government-house-road-419555892 (about x 62); car stops at 56.8. Queens Gate Road is the left arm (north). Merged approach shown red on the move; clear stage held red until stopped 2.5 s, then green (runner.ts redNow), so "The lights have turned green" is shown truthfully. No signal ahead is right. |
| 4 | alexandra-emerge | Wrong | Decision itself is right (end of Church Road West heading east, right turn south, red car north up Alexandra Road in the near lane, crossroads with Church Road West opposite). But the instruction "Take the next road on the right, then at the end of the road, turn right" (farnboroughRoute1.ts:296) is said at (509.5,-313.5) (:297), path s 2081, 6 m before Aircraft Esplanade (scene road aircraft-esplanade-28049023) joins Farnborough Road on the right at (512.4,-318.9), s about 2087. Church Road West is 66 m further on (s 2153). Counted on the real layout, "the next road on the right" is Aircraft Esplanade. Move instructAt past it (about s 2095, e.g. near (513,-328)). |
| 5 | alexandra-pull-up | OK | Stop at (723,142.1): 50 m past Cross Street (joins from the right at (717.4,93.1)), 85 m past Wetherby Gardens (left, (714.5,57.7)); nothing within 10 m or opposite. Car about 0.2 m off the kerb. MSM, handbrake, neutral, cancel signal right. |
| 6 | alexandra-move-off | OK | Car heading south; cyclist 16 m behind at the check (6.5 m/s), 23 m ahead at clear, passing on the car's right. Mirror and blind spot, wait, again, go is right (signal from turnButtons' moving-off rule). |
| 7 | st-albans-roundabout | Minor | Exits counted from the Alexandra Road entry at (764.7,524.2) on the clockwise ring: Lynchford Road east (772,537) 1, Napier Gardens/Queen's Avenue (763,556) 2, Lynchford Road west (737,549) 3; the NE arm (775,522) is one-way in. Third exit, signal right, green car round from Lynchford Road west on the right: all right. But the pause (761.4,518.1) is only 3.8 m from the ring centreline (ring 2x3.5 m wide); at heading 163 the car's front is about 1.4 m inside the circulatory carriageway, not at the give way line. Check the paused picture. |
| 8 | hercules-right | OK | Westbound on two-way aerospace-boulevard-50512459; Hercules Way is the only road on the right between the instruction (s 4712) and the turn (s 4885). Silver car oncoming eastbound, 30 m off at 7 m/s at the decision. Wait, then look into Hercules Way and go is right. Front about 4 m short of Hercules Way's near edge (acceptable). |

## farnborough-2
Route-level: Follows its evidence roads (Hercules Way, Aerospace Boulevard, Government House Road, Queen's Roundabout, Farnborough Road, Pinehurst, Meudon Avenue, Sulzers, Elles Road, Meadowgate) plus the declared unsourced Arrow Road, Cody Road and Beverley Crescent. Speed limits match the scene (Aerospace Boulevard 20, Meudon Avenue 40, Arrow Road 30, so the unused "30 mph" state at farnboroughRoute2.ts:382 is right). No em dashes. The silver car runs near the centre of Aerospace Boulevard at the first challenge, but that is it passing cars parked at the north kerb (keepClear at (-652.9,924.9), (-662.5,925.7)), so sensible. Not counted: no instruction is given for the turn out of the test centre on to Hercules Way (the first instruction, :97-98, is given after it, already on Hercules Way).
| # | Challenge id | Verdict | Why |
|---|---|---|---|
| 1 | hercules-emerge | OK | End of Hercules Way heading south, left on to Aerospace Boulevard (east). Silver car comes east from the right, 21 m off at the moment, 26 m past at clear. Pause centre 7.5 m from the Aerospace Boulevard centreline, front about 2 m short of the edge. |
| 2 | pinehurst-roundabout | Minor | Entry farnborough-road-650711914 joins the clockwise ring at (611,-802); next exit is Meudon Avenue at (577,-808), so first exit, left, signal left is right. Red car from Farnborough Road north comes down the east side and round the south-east arc from the right; pause front about 3 m short of the ring. But PINEHURST_CAR (farnboroughRoute2Paths.ts:7, points 94 to 98) turns back at (578.1,-809.0), runs 11 m east, the wrong way round the one-way ring, to (588.9,-803.8), then turns west again, just ahead of the learner's car as it moves off after the clear stage. Not marked, but an actor doing something impossible in view. |
| 3 | sulzers-roundabout | OK | From the Meudon Avenue entry at (243,-787): Pinehurst Road (229,-770) exit 1, Elles Road (172,-764) exit 2. Ahead, no signal on approach, signal left after Pinehurst Road (HC 186), as coded. Blue car from Westmead enters at (229,-843) and comes down the east side from the right. |
| 4 | meadowgate-roundabout | OK | From the Elles Road entry at (-593,-260), clockwise: Templer Avenue 1, service road 348869841 2 (kept in the scene, matching the evidence's "fourth exit"), Elles Road west 3, Arrow Road (-637,-281) 4, past 12 o'clock, so signal right. Green car from Arrow Road comes round the north side from the right and leaves by Templer Avenue. Pause front about 1 m short of the ring. |
| 5 | arrow-mini | OK | Four-arm mini at (-659.1,-424.4) radius 7: Arrow Road south (car) and north (ahead), Eelmoor Road east (right), Kempton Court west. White car from Eelmoor Road, 16 m off at 6 m/s, crosses the car's way to Kempton Court; give way to the right (HC 188). No signal ahead is right. Pause about 2.6 m short of the mini's edge. |
| 6 | beverley-pull-up | OK | Stop at (-757.8,-714), on the left (north) side heading east, 25 to 30 m past the end of the bend, about 80 m from Cody Road at both ends of the crescent; no junction within 10 m. MSM, handbrake, neutral, cancel. |
| 7 | beverley-move-off | OK | Cyclist 15 m behind at the check, 17 m ahead at clear, passing on the right. Mirror and blind spot, wait, again, go is right. |
| 8 | aerospace-zebra | OK | Westbound carriageway aerospace-boulevard-30409002, zebra-2281956589 at (-256.9,862.0). Pedestrian starts on the south pavement (car's left), in the near lane at the moment, on the central reservation at clear. Stop 9.5 m before the crossing centre (front about 4.5 m behind the line). |

## WRONG (one line each: route-id / challenge-id: what is wrong, file:line)
- farnborough-1 / alexandra-emerge: "Take the next road on the right, then at the end of the road, turn right" is said at path s 2081 (src/decision/routes/farnboroughRoute1.ts:296-297), 6 m before Aircraft Esplanade joins Farnborough Road on the right (scene aircraft-esplanade-28049023 at (512.4,-318.9)); the intended Church Road West is 66 m further. On the real layout "the next road on the right" is Aircraft Esplanade. Move instructAt past it.
## MINOR (one line each)
- farnborough-1 / st-albans-roundabout: the give way pause (761.4,518.1) (farnboroughRoute1.ts:47, :490) is 3.8 m from the ring centreline of a 7 m ring; the car's front is about 1.4 m into the circulatory carriageway. Move it back about 1.5 m.
- farnborough-2 / pinehurst-roundabout: PINEHURST_CAR doubles back 11 m against the ring's direction at the Meudon Avenue exit (src/decision/routes/farnboroughRoute2Paths.ts:7, points [578.1,-809.0] to [588.9,-803.8] to [588.4,-803.7]), in view as the car moves off.
- farnborough-1 route-level (docs only): ROUTES.md:127-128 claims route 1 drives the Boundary Road lights (it does not); ROUTES.md:125 says 290 m for the Hercules Way instruction (code: 173 m).

---

# Burton on Trent (burton-on-trent)
Routes: burton-on-trent-1 burton-on-trent-2 burton-on-trent-3
COUNTS: OK=19 Minor=5 Wrong=0

Method: every pause point, actor "when" point, exit count and turn side was checked against the scene road data (public/scenes/burton-on-trent-route-N.json.gz; x east, z south; ring direction read from the ring ways' node order, all clockwise), the evidence (ROUTES.md, HOW_WE_BUILT_IT.md, routeEvidence.json) and the merged stages (beforeAfter.ts, turnButtons.ts, ownerRules.ts). Gaps at each pause come from the actor paths (distance along the path from the "when" point to its closest point to the car, at the actor's speed). No em or en dashes in any of the six route files.

Shared template, all three routes (same as other centres, the owner's call): the move-off "clear" stage grades a missed blind-spot check as serious with nobody near (burtonOnTrentRoute1.ts:386, burtonOnTrentRoute2.ts:352, burtonOnTrentRoute3.ts:455). EXAMINER-RULES section 2 (Moving off) makes that a driving fault. It is not counted against the move-offs below.

## burton-on-trent-1
Route-level: Follows its evidence roads (Wellington Park, Wellington Road, Shobnall Road, Parkway; 95%, 6 of 8 at known junctions, as routeEvidence.json). Speed limits: Wellington Road 40 and Shobnall Road and Parkway 30 in the scene. The only learner-visible "mph" text is "On Parkway at 30 mph" (pull-up, not merged), which matches. The other mph states are in approach places that the BEFORE merges replace. Gaps at the pauses: 1.2 to 1.9 s at the roundabouts, 2.3 s for the cyclist, 3.4 s for the oncoming car: all clearly "too small".
| # | Challenge id | Verdict | Why |
|---|---|---|---|
| 1 | leave-test-centre | OK | Ring 24486809 clockwise from the centre's way (NE): garden centre way (SE) 1st, Maple Way (SW) 2nd, Wellington Park (NW) 3rd, to the right. The white car enters from Wellington Park, passes the car's entry about 1.4 s away and leaves into the garden centre. Signal right in, left after Maple Way is right. |
| 2 | park-lights | OK | Car heading NW on Wellington Park; Wellington Road's NE-bound carriageway is to the right. The pedestrian crosses the signal crossing (along 179 m) from the car's left kerb to the far one; red held until they reach the end. Mirrors, signal right, slow, stop; then check and go on green. |
| 3 | shobnall-roundabout | OK | Ring clockwise from Shobnall Road (SE entry): Bass Cottages 1st, Parkway 2nd (ahead, west), Shobnall Road NW 3rd, Shobnall Road east 4th. The blue car enters from the NW Shobnall Road arm and crosses the car's entry (1.9 s) to Bass Cottages. No signal in, left past Bass Cottages is right. |
| 4 | parkway-pull-up | OK | Parkway 40594312 is a 30 mph two-way road; no side road within 60 m of the stop. Not in PULL_UP_JUNCTIONS, so the junction choice is dropped. Handbrake, neutral, cancel is right. |
| 5 | parkway-move-off | OK | The cyclist comes along the car's lane 15 m behind (2.3 s) and passes; wait, then the checks, then go. |
| 6 | fourth-avenue-roundabout | OK | Ring 4796205 clockwise from Parkway (N entry): Sixth Avenue (ESE) 1st, Parkway (SSW, ahead) 2nd, Fourth Avenue (WNW) 3rd. The red car enters from Fourth Avenue and crosses the car's entry (1.2 s) to Sixth Avenue. |
| 7 | wellington-roundabout | OK | Ring 4796220 clockwise from Parkway (NE entry): the A5121 east (Wellington Road) is the 1st exit, to the left of the southbound car. The silver car enters from Wellington Road (SW) and crosses the entry (1.4 s) to the same exit. Left signal in is right. |
| 8 | park-right | OK | Car on the NE-bound carriageway (40 mph) waits in the junction 13 m past its stop line; Wellington Park is to the right (SE). The black car comes SW on the other carriageway, about 3.4 s from the crossing point. Waiting, then looking into Wellington Park and going, is right. |

## burton-on-trent-2
Route-level: Follows its evidence roads (Wellington Park, Wellington Road, Main Street; 66%, 4 of 8 known). Wellington Road 40, Main Street and Eighth Avenue 30 in the scene. Clays Lane has no mapped limit in the scene; the pull-up state "On Clays Lane at 30 mph" (burtonOnTrentRoute2.ts:267, shown, not merged) is plausible for a residential road but unconfirmed. Gaps: 1.8 s (cyclist, roundabout), 2.0 s (blue car, move-off), 2.1 s (red car, emerging).
| # | Challenge id | Verdict | Why |
|---|---|---|---|
| 1 | leave-test-centre | OK | Same roundabout and exit count as route 1 (third exit, Wellington Park). The cyclist comes round from Wellington Park about 1.8 s from the car's entry and leaves into the garden centre. |
| 2 | park-left | OK | Left from Wellington Park on to the SW-bound carriageway on green. The grey car crosses straight over from the yard opposite into Wellington Park in its own (SE-bound) lane, passing the car, not crossing its turn. Going, with a look into Wellington Road for the crossing, is right; waiting is a minor hesitation. |
| 3 | eighth-mini | Minor | Exit count and answer right: the southbound link joins the clockwise ring at its north point and Eighth Avenue (east, left) is the 1st exit. But the junction is not a mini-roundabout: in the scene it is a ring road (24385095) about 23 m across at the centreline, a small roundabout with a central island. The scene's only mini-roundabout is elsewhere on Eighth Avenue (mini-693051034), and ROUTES.md:92 says there is none in the area. "At the mini-roundabout" (line 195) and the title do not match the layout (owner's standard 4). Also, "go" is graded dangerous (line 230) with the cyclist about 13 m ahead, already at the exit into Eighth Avenue and going the same way: harsh for following behind. |
| 4 | clays-pull-up | OK | Cotswold Road is on the left at (-2,62); the stop is 35 m past it on Clays Lane. Listed in PULL_UP_JUNCTIONS, so "stop past the junction" is asked, which is right. |
| 5 | clays-move-off | OK | The blue car comes up 18 m behind (2.0 s) and pulls out round the car. Wait, then the checks, then go. |
| 6 | main-street-right | OK | Clays Lane runs south into a T with Main Street (E-W); right is west. The red car comes from the left (east), westbound, in the lane being joined, 2.1 s from the car's way. Looking both ways and giving way is right. |
| 7 | first-avenue-lights | OK | Northbound carriageway 628639497 (40 mph); First Avenue is to the left and Ninth Avenue to the right at the lights, as the signal distractors say. The pedestrian crosses the car's lane from the central reservation to the west kerb; merged by redLightStop to "interior mirror, stop" then "interior mirror, go". |
| 8 | park-right | OK | Coming back NE, right into Wellington Park on green. The car waits at the mouth of Wellington Park, 12 m short of the signal crossing; the pedestrian goes from the far side into the lane the car is turning into, then clear past it. Giving way to someone crossing the road you turn into (HC 170) is right. No oncoming car is scripted. |

## burton-on-trent-3
Route-level: Follows its evidence roads (Wellington Park, Wellington Road, Shobnall Road, plus Branston Road from s1; 54%, 3 of 8 known, as routeEvidence.json). Wellington Road 40, Shobnall Road, Branston Road and Burton Road 30 in the scene. Anglesey Road and All Saints Road have no mapped limit; the pull-up state "On Anglesey Road at 30 mph" (line 401, shown) is plausible but unconfirmed. Gaps: 3.0 s (blue car, emerging), 4.3 s (green car, oncoming), 3.2 s (cyclist): all under section 4's "too small" figures. Code comments name "Bedonwell Road" (a Belvedere road) for the pull-up shift and the cyclist path (burtonOnTrentRoute3.ts:59, burtonOnTrentRoute3Paths.ts:8): not shown to learners, but wrong for anyone maintaining the route.
| # | Challenge id | Verdict | Why |
|---|---|---|---|
| 1 | leave-test-centre | Minor | Exit count right (the same roundabout as routes 1 and 2, third exit). Nothing comes round, so going is right. But "No look right" is graded serious with nothing coming (burtonOnTrentRoute3.ts:108). EXAMINER-RULES section 2 makes a missing look "with no one coming" a driving fault. |
| 2 | shobnall-roundabout | Minor | Ring 8142161 clockwise from the Wellington Road entry (WSW): Shobnall Road west 1st, Wellington Street 2nd, Shobnall Road east 3rd (to the right), Wellington Road back 4th. Third exit and the right signal are right. The same serious "No look right" with nothing coming (line 159). |
| 3 | all-saints-left | OK | Heading south on Anglesey Road, All Saints Road is the next road on the left after instructAt (no other junction between). The pedestrian walks along the car's side across the mouth of All Saints Road and is on the far footway at "clear". Giving way to them (HC 170) is right. |
| 4 | branston-road-right | Minor | Geometry right: All Saints Road meets Branston Road at a T at (472,294); right is SW. The blue car comes NE from the right in the near lane, 3.0 s away; giving way is right. But the learner text is garbled: "from the right, close, close" (line 272) and "the blue car was coming along Branston Road from the right was close, close" (line 278). |
| 5 | anglesey-road-turn | OK | Heading SSW on Branston Road, Anglesey Road is the next road on the right (Leicester Street is behind instructAt); Burton Road carries on ahead. The green car comes up Burton Road, 4.3 s away. Wait, then look into Anglesey Road and turn, is right. |
| 6 | anglesey-pull-up | OK | Anglesey Road 506390089, heading NW; the only side roads (South Uxbridge Street, South Broadway Street) are on the right, the nearer 26 m back. Not in PULL_UP_JUNCTIONS, correctly. Handbrake, neutral, cancel is right. |
| 7 | anglesey-move-off | Minor | Waiting for the cyclist (21 m back, 3.2 s), then the checks, is right. But the "go" fault says the cyclist was "beside you, in your blind spot" (line 442) when they were about 20 m behind, coming up. |
| 8 | crossroads-left | OK | SW-bound carriageway (40 mph) into the crossroads; Wellington Park is to the left (SE). Red: stop at the line (labelled Stop by lightsWording); it turns green after a moment, then a look into Wellington Park and go. |

## WRONG (one line each: route-id / challenge-id: what is wrong, file:line)
- None.
## MINOR (one line each)
- burton-on-trent-2 / eighth-mini: called a mini-roundabout ("At the mini-roundabout, turn left", burtonOnTrentRoute2.ts:195), but the scene has a ring road about 23 m across with a central island (way 24385095), a small roundabout. ROUTES.md:92 says the area has no mini-roundabout. "Go" is also graded dangerous (line 230) with the cyclist about 13 m ahead and at the exit, going the same way.
- burton-on-trent-3 / leave-test-centre: "No look right" is serious with nothing coming (burtonOnTrentRoute3.ts:108); EXAMINER-RULES section 2 says driving fault.
- burton-on-trent-3 / shobnall-roundabout: "No look right" is serious with nothing coming (burtonOnTrentRoute3.ts:159).
- burton-on-trent-3 / branston-road-right: garbled learner text "close, close" (burtonOnTrentRoute3.ts:272) and "was coming ... was close, close" (line 278).
- burton-on-trent-3 / anglesey-move-off: "beside you, in your blind spot" (burtonOnTrentRoute3.ts:442) when the cyclist was about 20 m behind.
- Not counted: route 3 code comments name "Bedonwell Road" (burtonOnTrentRoute3.ts:59, burtonOnTrentRoute3Paths.ts:8); the 30 mph states on Clays Lane (route 2:267) and Anglesey Road (route 3:401) are unconfirmed, as neither road has a mapped limit; the shared move-off template grades a missed blind spot as serious with nobody near (all three routes).

---

# Glasgow (Baillieston) (glasgow-baillieston)
Routes: glasgow-baillieston-1 glasgow-baillieston-2
COUNTS: OK=12 Minor=4 Wrong=0

Checked against the final routes as played (DECISION_ROUTES, after withTurnButtons, withBeforeAfter and withOwnerRules; every accepted order assessed clean), and against the scenes' road geometry (public/scenes/glasgow-baillieston-route-1/-2.json.gz). No em dashes in either route file.

## glasgow-baillieston-1
Route-level: Follows the evidence roads (Springhill Parkway, Edinburgh Road A8 eastbound, Easterhouse Road), plus Springcroft Road (map only, said in ROUTES.md). The speed limits stated match the scene: Edinburgh Road 40 (a one-way 3-lane carriageway), Easterhouse Road 30, Springhill Parkway 30. The Springhill Parkway roundabout has 4 arms and runs clockwise (W→N→E→S), so from the east entry the second exit is ahead.
| # | Challenge id | Verdict | Why |
|---|---|---|---|
| 1 | leave-test-centre | OK | Parkway Court meets Springhill Parkway from the north, so the turn is right. The white car is eastbound in the near lane, from the right, 26 m off (about 3 s) at the pause: Give way is right. Look left is required on going. |
| 2 | parkway-roundabout | OK | Second exit, ahead, is counted on the real 4-arm layout. The green car comes round from Springhill Drive North, past the entry, to Springhill Drive South. No signal on the approach; a left signal after Springhill Drive South (HC 186). |
| 3 | edinburgh-emerge | Minor | The left turn, the give way to the blue car from the right on the eastbound carriageway (about 3 s at the pause) and the pause at the acute junction's line are right. But the fault text says the blue car was "at 40 mph" (route1.ts:257) while it is scripted at 11 m/s, about 25 mph (route1.ts:76). |
| 4 | easterhouse-lights | OK | The car is in the left lane of the 3-lane eastbound A8, left into Easterhouse Road. The light is red while moving and at the line, then green (runner redNow). Mirrors before the signal and before slowing; left check on green. |
| 5 | easterhouse-crossing | Minor | The pedestrian crosses from the east kerb over both lanes and the decision is right (Stop, then interior mirror and go). But the merge keeps the approach's `horn` rule (feedback, route1.ts:378) and drops the line's `horn` PED_HORN (serious, :391), so a horn at someone on the crossing is only feedback (beforeAfter.ts keeps the first stage's rule when the ids match). |
| 6 | springcroft-pull-up | OK | The stop is about 50 m past Springcroft Avenue, the only side road on the left, which is at the instruction point, so dropping the junction choice is consistent (not in PULL_UP_JUNCTIONS). Mirrors, signal left, Park, cancel. |
| 7 | springcroft-move-off | OK | The cyclist is about 18 m behind (about 2.8 s) at the pause, so wait. It is about 30 m ahead at the clear stage. Full all-round routine; a left signal is serious. |
| 8 | test-centre-right | OK | Westbound, right into Parkway Court. The silver car is oncoming eastbound, about 3 s from the turn: wait, then look into Parkway Court and go. |

## glasgow-baillieston-2
Route-level: Follows Springhill Parkway, Easterhouse Road over the Jimmy Young Bridge and Westerhouse Road (evidence), then Bogbain, Wardie, Baldinnie and Aberdalgie Roads (map only, said in ROUTES.md). All are 30 in the scene; "Westerhouse Road at 30 mph" is right. The Springhill Parkway lights are a T with one-way single-lane carriageways on the Parkway arm, so the turns left (eastbound to north) and right (southbound to west) are correct.
| # | Challenge id | Verdict | Why |
|---|---|---|---|
| 1 | leave-test-centre | OK | Left on to Springhill Parkway. The silver car from the east is in the westbound lane, the far lane (z 479.1, south of the centreline about 477.7), and does not cross the lane being joined. Going is right; waiting is hesitation, as the owner's variety rule allows. |
| 2 | springhill-lights | OK | Single-lane eastbound approach, left on to Easterhouse Road north. Red with a cyclist ahead at the line: stop behind it. On green, the cyclist is 23 m up the road at the pause: left check, go. |
| 3 | westerhouse-pull-up | OK | Cairnbrook Road, the only side road on the left, is at the instruction point. The stop is 70 m on, so dropping the junction choice is consistent. The authored "Errogie Street" text (route2.ts:216) is removed by the owner rules and never shown (Errogie Street is on the right, further west). |
| 4 | westerhouse-move-off | OK | The blue car is about 18 m behind (2 s) at the pause, so wait. It is past at the clear stage. Full all-round routine. |
| 5 | bogbain-left | OK | Bogbain Road runs south from the node (on the left going west). The red car at the end of the eastbound carriageway is turning right across the car's way and gives way to it (HC 180). Going is right; flashing headlights is a minor fault. |
| 6 | baldinnie-right | OK | Baldinnie (NE) meets Aberdalgie (NW to SE): a right turn of about 90°. The white car, SE-bound on the NE side, comes from the left in the lane being joined, 16 m off: give way, then go. |
| 7 | easterhouse-right | Minor | Southbound off the bridge, right into the westbound Parkway carriageway. The oncoming northbound car is about 3.6 s away: wait in the junction, then go, which is right. Wording only: the merged state calls the junction "the Easterhouse Road lights" (route2.ts:42), but its `where` calls it "the Springhill Parkway lights" (:408) while the car is on Easterhouse Road. |
| 8 | parkway-court-right | Minor | Westbound, the person crossing the mouth of Parkway Court (at about z 469, inside the mouth), give way (HC 170): right. But the merge keeps the approach's `horn` (HORN, feedback, route2.ts:499) and drops the centre stage's `horn` PED_HORN (serious, :514), so a horn at the pedestrian is feedback only. |

## WRONG (one line each: route-id / challenge-id: what is wrong, file:line)
- None.

## MINOR (one line each)
- glasgow-baillieston-1 / edinburgh-emerge: the fault message says the blue car was "at 40 mph" (src/decision/routes/glasgowBailliestonRoute1.ts:257), but it is scripted at 11 m/s, about 25 mph (:76). Drop "at 40 mph" or match the speed.
- glasgow-baillieston-1 / easterhouse-crossing: the rule id `horn` is used in both the approach (HORN, feedback, :378) and the line (PED_HORN, serious, :391). withBeforeAfter keeps the first, so a horn at the pedestrian on the crossing is only feedback. Rename one id.
- glasgow-baillieston-2 / parkway-court-right: the same `horn` id clash (HORN :499 against PED_HORN :514): a horn at the person crossing Parkway Court is only feedback.
- glasgow-baillieston-2 / easterhouse-right: the merged state's "at the Easterhouse Road lights" (:42) differs from the `where`, "the Springhill Parkway lights" (:408). Use one name.

---

# Brentwood (brentwood)
Routes: brentwood-1, brentwood-2, brentwood-3, brentwood-4
COUNTS: OK=28 Minor=6 Wrong=2

## brentwood-1
Route-level: Follows the owner's roads (Warley Hill, Kings Road past the station, the Queen's Road roundabout, the Chatham Way mini, the High Street lights, High Street, Wilson's Corner, Ingrave Road, Queen's Road, Rose Valley, King Edward Road, Kings Road) via `through` on scene brentwood-routes. Every road used at a challenge is 30 mph in the scene except High Street east of Kings Road (20), and nothing stated contradicts that (the stated speeds are the car's speed, all at or under the limit). No em dashes. Not counted: the start and finish (the service road off Warley Hill) are still unconfirmed, and no GPS trace uses them (ROUTES.md:147-154). tc-pedestrian walks the line x=514.6 from z 2 to 40, and south of about z 26 that is up to 1.4 m into the carriageway of Warley Hill (west kerb at x 513.2 at z 40). This happens after its challenge moment.
| # | Challenge id | Verdict | Why |
|---|---|---|---|
| 1 | leave-test-centre | OK | The way out faces east onto Warley Hill (N-S), so left is north. The pedestrian comes from the north (the car's left) along the footway. The brown car comes up from the south in the northbound lane, which is the lane the car joins, 25 m off (2.3 s) at the line. Wait for the pedestrian, then signal and give way, then look both ways and go: all correct. |
| 2 | station-crossing | OK | signals-10 crossing at (578.2,-520.5) on Kings Road (30). The car stops 7.5 m short. The pedestrian goes from the east kerb (right) to the west kerb. The clear stage's red turns green once the pedestrian is across (runner.redNow), so "lights were green" is right. ownerRules.redLightStop sets the mirror, then stop / mirror, then go. |
| 3 | queens-road-roundabout | OK | The ring is one-way clockwise. From the Kings Road south entry (587.8,-602.9), the next node carries the Kings Road north exit (156867406), so first exit is right. Queen's Road is second and Kings Road south third, which matches the right-signal message. The white car enters from Queen's Road and goes across the entry and up Kings Road north. A 2-lane entry, left lane, signal left (HC 186). |
| 4 | chatham-mini | Minor | mini-12078566938: entry from the south (353). The service road is on the left (261), Kings Road north is ahead (332) and Chatham Way is on the right (69). The yellow car goes E to W passing south of the disc, across the entry. No signal and give way are correct. But the clear-stage message "Straight ahead at a mini-roundabout needs no signal on the way out either" (brentwoodRoute1.ts:356) conflicts with HC 186/188 (signal left after passing the exit before yours). The fault itself is fair: at the line the service road exit is not yet passed. |
| 5 | high-street-lights | Minor | signals-0: the car arrives heading 329. High Street east leaves at 66 (right), Weald Road at 334 (ahead) and High Street west at 248 (left). The blue car comes down Weald Road and goes ahead, and it has priority (HC 180). But the check-turn message says the High Street is "on your left as you wait" (brentwoodRoute1.ts:423). It is on the right, at +97 deg. Marking is unaffected because the UI only offers "Look both ways" (steps.ts). |
| 6 | wilsons-corner | OK | mini-7419454984: entry from High Street west (heading 78). Wilson's Corner to the second mini leaves at 28 (first exit) and Ingrave Road (one-way out) at 151 (right). The red car from Ingrave Road (from the right) goes clockwise past the west side, across the entry, then to the second mini. The crossings are held green. Pause 9 m short. |
| 7 | ingrave-mini | OK | mini-252952161: entry from the NNW (heading 150). Ingrave Road SE is ahead (130) and Queen's Road is right (232). The silver car from Queen's Road passes north of the disc (across the entry) and goes down Ingrave Road SE. |
| 8 | queens-road-meeting | OK | The van (862.8,-849.2) is 2.2 m SE of the Queen's Road centreline, so it is on the car's left heading 239. The black car is oncoming. Holding back is correct (obstruction on your side). Then the right mirror, then go. Queen's Road is 30 and the state says 25 mph. |
| 9 | crown-street-mini | OK | mini-12078566928: entry from Queen's Road east. Rose Valley (one-way away) leaves 6 m from the centre at 171 (left). Queen's Road west is ahead-left (219) and Crown Street is right (330). The green car from Crown Street (right) goes round the east side across the entry to Queen's Road west. Turn left with a left signal is correct. |
| 10 | rose-valley-pull-up | OK | The Close joins from the east (the car's left heading 163) at about (761,-678). The stop (777.9,-616.7) is about 63 m past it, with no other side road. Stopping past it and signalling once past are correct (HC 243). Rose Valley is 30. |
| 11 | rose-valley-move-off | OK | The cyclist comes out of The Close and along Rose Valley. It is 22 m behind at check and 16 m ahead at clear, passing on the right. Wait, then go, with ownerRules' all-round routine. |
| 12 | king-edward-emerge | OK | Crossroads (569.4,-464.0) with St James's Road opposite. The car comes west on King Edward Road and turns left, south. The grey car comes south down Kings Road from the right (north) in the near lane. Give way, then look both ways and go is correct. |

## brentwood-2
Route-level: Follows the owner's roads (Warley Hill, Crescent Road, Kavanaghs Road, London Road, Brook Street lights, Mascalls Lane, the Eagle Way crossroads, Warley Hill, The Drive mini). All challenge roads are 30 mph except Mascalls Lane (no limit mapped), and nothing stated contradicts that. No em dashes. The same start and finish caveat as route 1 applies.
| # | Challenge id | Verdict | Why |
|---|---|---|---|
| 1 | crescent-road-zebra | Minor | Crescent Road is the first road on the left after the instruction (a sharp left; Great Eastern Road joins on the right). zebra-12966702463 is 22 m in. The pedestrian crosses from the far side to the near side, and waiting is correct. But the merged "before" decision is paused at (532,-275.7), already on Crescent Road (1.5 m from its centreline; state "Turned into Crescent Road", brentwoodRoute2.ts:28-29). So the mirrors and signal left for the turn are asked after the turn is made. |
| 2 | kavanaghs-emerge | OK | The car comes NW on Kavanaghs Road to a T on London Road (WSW-ENE). Left is WSW. The red car comes from the ENE (right) heading WSW, in the lane being joined. The van is about 120 m behind it (about 8 s at the clear pause), so taking that gap is fair. |
| 3 | london-road-pull-up | OK | Westwood Avenue joins on the left (-91 deg) at (-719,-384.7). The stop (-804.3,-338.6) is 94 m past it, with no side road within 45 m (Brook Road is on the right). Mirrors before the signal is marked serious with the van close behind, which matches EXAMINER-RULES. |
| 4 | london-road-move-off | OK | The van is 11 m behind at check and 16 m ahead at clear, passing. |
| 5 | brook-street-lights | Minor | signals-3 crossroads: Mascalls Lane is left (156), Brook Street ahead and Spital Lane right. The direction and wording are right. But the "no space to complete the turn" premise is doubtful. The brown car stands at its path start (-1070.6,-170.6), about 22 m along Mascalls Lane from the junction node, so its rear is about 20 m in, with room for a car clear of London Road. Going is still marked serious "unsafe" (brentwoodRoute2.ts:360-361). Check the paused picture, or move the brown car to about 8 to 10 m in. |
| 6 | eagle-way-crossroads | OK | Crossroads (79.6,1029): Mascalls Lane is the entry (114), Warley Hill is left (33), Warley Road right (212) and Eagle Way ahead. The blue car comes up Warley Road from the right and goes ahead onto Warley Hill, into the lane being joined. Give way, then look both ways and go is correct. |
| 7 | the-drive-mini | Minor | mini-21618466: going north, The Drive is on the RIGHT (114, +87 deg) and there is no left arm. The black car oncoming goes straight on, so look right and go (hesitation fault) is correct. But the left-signal message says "a left signal says you are turning left into The Drive" (brentwoodRoute2.ts:473). The Drive is on the right. |
| 8 | test-centre-entry | OK | Left off Warley Hill into the service road. The pedestrian walks north along the west footway across the way in. Waiting for them (HC 206) and then the left mirror is correct. |

## brentwood-3
Route-level: Follows the routepov roads (Junction Road, Crescent Road, Warley Hill, Kings Road, Weald Road, Western Road, North Road, Ongar Road, William Hunter Way) on scene brentwood-route-3. North Road is 20 mph and the others are 30. No text states a speed except Weald Road "30 mph", which is merged away and correct anyway. No em dashes.
| # | Challenge id | Verdict | Why |
|---|---|---|---|
| 1 | crescent-emerge | Minor | The node (-254.5,470.6) is a crossroads: Milton Road (milton-road-147241524) leaves dead ahead (338, -2 deg). Crescent Road goes left (257) and right (69). The right turn and the white car (from the right, westbound, near lane) are correct. But "At the end of the road, turn right, please." (brentwoodRoute3.ts:79) should be "At the crossroads, turn right" for this layout (OWNER_REVIEW_STANDARD 4). |
| 2 | western-mini | OK | mini-21614388: entry from the SSE (327). Weald Road NW is ahead (311) and Western Road is right (39). The yellow car from Western Road passes south of the disc (across the entry) to Weald Road NW. |
| 3 | north-road-pull-up | Wrong | Spot A, the marked answer (99.7,-752.3; stop 99.7,-749.6), is just past and across from North Road Avenue. That is OSM way 23353841, highway=residential, which joins North Road at (90.54,-747.63) on the opposite (right) side. The car's rear (about 97.5) is about 4 m from the Avenue's east edge and 7 m from its centreline. That is "opposite or within 10 m of a junction" (HC 243). Yet A is taught as correct, "clear of the mini-roundabout behind" (brentwoodRoute3.ts:218-219, 231, 239), and the alternative B is marked serious. |
| 4 | north-road-move-off | OK | The cyclist comes from the care-home road through the mini and along North Road. It is 17 m behind at check and 19 m ahead at clear. |
| 5 | hunter-zebra | OK | zebra-1691065645 (160.9,-540.9). The car is heading WNW and stops 5.7 m short. The pedestrian goes from the south footway (left) to the north footway. Mirror, slow, wait, look both ways, go is correct. |
| 6 | weald-crossing | OK | The Weald Road crossing (-124.8,-362.6) at signals-1. The car is heading SSE, ahead into Kings Road (149). The pedestrian goes from the left (ENE side) across. The car stops 9.7 m short. redLightStop applies. |
| 7 | queens-roundabout | OK | Entry from the north at the NE node (20.5,10.5). Going clockwise, Queen's Road is the first exit (the E node) and Kings Road south (156867399, SE node) the second, so "second exit" is correct. No signal on the approach and left after Queen's Road (HC 186) is correct. The black car from the Kings Road south entry goes round the north side across the entry into Queen's Road. |
| 8 | junction-road-right | OK | The car goes south on Warley Hill and Junction Road leaves at 281 (right). Only Warley Mount (left) is between the instruction and the turn, so "next road on the right" is correct. The silver car is oncoming northbound, 3.9 s off, so waiting is correct (HC 180). Then look into Junction Road and go. |

## brentwood-4
Route-level: Follows the routepov roads (Junction Road, Warley Hill, The Drive mini, Eagle Way, Clive Road, Warley Gap, Warley Road) on scene brentwood-route-4. Limits: Warley Hill, Eagle Way and Clive Road (north) are 30, Warley Gap at the pull-up is 60, and Warley Road / Warley Gap end are 40. No learner text states a speed other than Warley Hill "30 mph" (correct). No em dashes.
| # | Challenge id | Verdict | Why |
|---|---|---|---|
| 1 | warley-hill-emerge | OK | A T on Warley Hill (no opposite arm). The car comes ESE; right is south. The white car comes north from the right in the near (northbound) lane being crossed. |
| 2 | drive-mini | OK | mini-21618466 southbound: Warley Hill is ahead (-3 deg) and The Drive is left (114). The yellow car comes up from the south and turns right into The Drive, passing west then north of the disc, across the entry from the car's right. Give way, then go with no signal, is correct. |
| 3 | eagle-way-left | OK | Crossroads (-202.3,448.2): Eagle Way is left (113), Mascalls Lane right, Warley Road ahead. The pedestrian crosses Eagle Way about 10 m in, from the north footway to the south. Giving way to them (HC 170) is correct. |
| 4 | clive-road-right | OK | Clive Road leaves Eagle Way at (214.1,575.6) heading 184 (right). Only Becket Close (left) is between the instruction and the turn. The silver car is oncoming, 4.6 s off, so wait is correct. |
| 5 | warley-gap-pull-up | OK | (58.2,726) on Warley Gap (60 mph, nothing stated). No side road within 70 m. The junction-place choice is removed by ownerRules (not in PULL_UP_JUNCTIONS). |
| 6 | warley-gap-move-off | OK | The cyclist is 18 m behind at check and 18 m ahead at clear, on along Warley Gap. |
| 7 | warley-road-emerge | OK | Warley Gap meets Warley Road at (-343.8,633.8). Right is NE (+129 deg, sharp). The blue car comes SW down Warley Road from the right, in the near lane being crossed. Warley Road is 40. |
| 8 | junction-road-left | Wrong | "Take the next road on the left, please." is said at (206.5,-391.3) (brentwoodRoute4.ts:513-514). Lorne Road (lorne-road-61596919, OSM way 61596919, highway=residential) then joins Warley Hill on the left at (212.43,-418.92), 72 m before Junction Road (226.69,-491.19). So the next road on the left is Lorne Road, not Junction Road. Use "Take the second road on the left", or move instructAt past Lorne Road. The rest (the pedestrian crossing the mouth, wait, then turn in) is correct. |

## WRONG (one line each: route-id / challenge-id: what is wrong, file:line)
- brentwood-3 / north-road-pull-up: the taught answer, spot A (99.7,-752.3; stop 99.7,-749.6), is within 10 m of and nearly opposite North Road Avenue (OSM way 23353841, residential), which joins North Road at (90.54,-747.63). That breaks HC 243, yet A is marked correct and B serious (brentwoodRoute3.ts:218-219, 231, 239).
- brentwood-4 / junction-road-left: "Take the next road on the left" is said at (206.5,-391.3), but Lorne Road (OSM way 61596919, residential) joins on the left at (212.43,-418.92), before Junction Road. The instruction names the wrong road (brentwoodRoute4.ts:513-514).

## MINOR (one line each)
- brentwood-1 / chatham-mini: the clear-stage message "Straight ahead at a mini-roundabout needs no signal on the way out either" contradicts HC 186/188. The fault itself (a left signal before passing the service road exit) is fair (brentwoodRoute1.ts:356).
- brentwood-1 / high-street-lights: the check-turn message says the High Street is "on your left as you wait". It is on the right (brentwoodRoute1.ts:423).
- brentwood-2 / crescent-road-zebra: the merged "before" pause (532,-275.7) is already in Crescent Road ("Turned into Crescent Road"), so the turn's mirrors and signal are asked after the turn (brentwoodRoute2.ts:28-29).
- brentwood-2 / brook-street-lights: the brown car stands about 22 m into Mascalls Lane (BROOK_CAR start), which leaves room to clear the junction. The "no space" serious fault (brentwoodRoute2.ts:360-361) needs the picture checked, or the car moved to about 8 to 10 m in.
- brentwood-2 / the-drive-mini: the left-signal message says "turning left into The Drive", but going north The Drive is on the right (brentwoodRoute2.ts:473).
- brentwood-3 / crescent-emerge: the junction is a crossroads (Milton Road opposite), so the wording should be "At the crossroads, turn right, please." (brentwoodRoute3.ts:79).
- Route-level, not counted: routes 1 and 2 start and finish at the Warley Hill service road, which no trace uses (ROUTES.md:147-154). The tc-pedestrian line x=514.6 runs up to 1.4 m into Warley Hill's carriageway south of z 26 (brentwoodRoute1.ts:67, brentwoodRoute2.ts:66).

---

# Chelmsford (chelmsford)
Routes: chelmsford-1, chelmsford-2, chelmsford-3, chelmsford-4
COUNTS: OK=27 Minor=3 Wrong=2

Checked against the routes as learners get them (DECISION_ROUTES, after withBeforeAfter, withTurnButtons and withOwnerRules), the planned car path, and the scene roads (x east, z south, heading 0 = north). No em dashes in any learner-facing text in the four route files or their Paths files. Known engine issue (beforeAfter.ts:25): at every route 3 and 4 signal crossing, the line stage's serious "Horn at a pedestrian" is dropped because the approach stage already has a feedback 'horn' rule, so the horn there is only feedback. Noted per challenge below, not counted.

## chelmsford-1
Route-level: Follows its roads (Cromar Way, Waterhouse Lane, Westway, Britvic Roundabout, London Road, Miami Roundabout, Moulsham Street, St John's Road, Mildmay Road, Hamlet Road, Moulsham Street, Southborough Road, New London Road, Writtle Road). Limits: Cromar Way, Waterhouse Lane and Moulsham Street 30, Westway at the Britvic Roundabout 40, Hamlet Road 20 (stated "20 mph", right). Evidence: 3 of 8 at known junctions (routeEvidence share 0.85).
| # | Challenge id | Verdict | Why |
|---|---|---|---|
| 1 | leave-test-centre | OK | Car on Cromar Way heading 308 to the signals-18 T with Waterhouse Lane; leaves heading 209, a left. Pedestrian crosses signal-9451267077 right to left (4.6 m right of the centre to 7.4 m left, kerb at 4.5), still 2.5 m left of centre at the green pause and on the far footway at clear. Red then green with someone still crossing (HC 176) is right. |
| 2 | westway-lights | OK | signals-3 crossroads: Writtle Road east on the left (105), Writtle Road west on the right (285), Westway ahead (200). "Follow the road ahead" and the left-signal distractor ("turning into Writtle Road") are right. Stop 6 m behind the stop line. |
| 3 | britvic-roundabout | OK | Ring clockwise. Westway joins at position 349; London Road (town) leaves at 356, the first exit. Orange car from the Widford entry (237) comes up the west side across the entry and out to London Road. Signal left, give way right is correct (HC 185/186). |
| 4 | st-johns-right | OK | Crossroads at (192,182): Moulsham Street north-east of it is one-way towards the car, St John's Road on the right (126), Queen Street on the left. The blue car comes down the one-way part straight over, so it is oncoming with priority (HC 180). The zebra is on the arm the car does not enter. |
| 5 | hamlet-pull-up | Minor | Stop 69 m past the Mildmay Road / Lady Lane / Hamlet Road crossroads, 21 m short of Upper Roman Road (on the right): fine (HC 243). The place choice was removed by noJunctionToStopBy (not in PULL_UP_JUNCTIONS), but the explain still says "Choose a place well past Lady Lane" (chelmsfordRoute1.ts:383), with no button for it. |
| 6 | hamlet-move-off | OK | Cyclist 22 m behind at check and 21 m ahead at clear, passing on the right, then into Upper Roman Road (right, 21 m ahead). Wait then all-round checks and go is correct. |
| 7 | hamlet-emerge | OK | Hamlet Road (heading 315) meets the one-way Moulsham Street (flowing 225) at (292,78): a left turn, all traffic from the right. The grey car comes down it in the lane being joined and turns off into Anchor Street. Look left on a one-way street is a reasonable required check. |
| 8 | moulsham-zebra | OK | zebra-3554473428 (201.3,175.0) on the one-way Moulsham Street, 8 m before the St John's Road crossroads. Car stops 8.1 m short heading 222. Pedestrian goes from 5.5 m left (footway) to 5.5 m right. Both horn rules are PED_HORN, so the merge loses nothing. |

## chelmsford-2
Route-level: Follows its roads (Cromar Way, Waterhouse Lane, Rainsford Lane, Parkway lights, Primrose Hill, Rainsford Road, Roxwell Road, Chignal Road, Melbourne Avenue, North Avenue, Kings Road, Swiss Avenue, Park Avenue, Rainsford Road, Rainsford Lane). All challenge roads are 30 mph; "25 mph" on Melbourne Avenue is fine. Evidence: only 1 of 8 at a known junction (routeEvidence known=1), below the owner's 2-of-8 bar (built before it). ROUTES.md calls Primrose Hill one-way; the scene has it two-way (not learner-facing).
| # | Challenge id | Verdict | Why |
|---|---|---|---|
| 1 | leave-test-centre | OK | Same lights as route 1. Leaves heading 37 from 311: a right on to Waterhouse Lane north. Red then green, look both ways, go is correct. |
| 2 | primrose-emerge | OK | Primrose Hill arrives heading 341 at Rainsford Road (W 257, E 77). Left goes west into the near lane, whose traffic comes from the east, on the right. The pedestrian crosses the mouth left to right, 6 m ahead of the car. The green car comes west along Rainsford Road. The three stages and their answers are right. |
| 3 | chignal-lights | OK | signals-3 T: Chignal Road leaves north (right) from westbound Roxwell Road. The blue car comes east, straight on: oncoming with priority on green (HC 180). The check into Chignal Road covers the signal crossing 14 m into it. |
| 4 | melbourne-pull-up | Minor | The answer (past the junction, mirrors before the signal with the grey car behind) is right, and the stop is 52 m past Pines Road. But the car is eastbound and Pines Road (pines-road-40429619, from (-784,-1020) south) joins on the RIGHT. The side road just ahead on the left is Pennine Road (-813,-1017). The state "Pines Road ahead on the left" (chelmsfordRoute2.ts:293) and the signal-junction feedback (:312) name the wrong road. |
| 5 | melbourne-move-off | OK | Grey car 28 m behind at check and 43 m ahead at clear. The all-round routine, wait, then go is right. |
| 6 | melbourne-zebra | OK | zebra-1074095458 (-216.5,-1126.9). Car stops about 11 m short heading 82. Pedestrian goes from the north kerb (left) to the south. "By Salerno Way" is loose (96 m), but nothing named is nearer. |
| 7 | north-avenue-roundabout | Wrong | Ring (clockwise, centre (38.6,-1140.4)): Melbourne Avenue in at 287. Exits: Partridge Avenue 47 (1st), North Avenue 105 (2nd, 178 deg round = 12 o'clock), West Avenue 241 (3rd, about 4:30, the real right). "At the roundabout, turn right, please." (chelmsfordRoute2.ts:460) gives no exit number and would send a learner into West Avenue. The answer requires a right signal on approach (:478-479) for a 12 o'clock exit, where HC 186 gives no signal on approach. It should say "take the second exit". The orange car's path (North Avenue in, across the entry, out to Partridge Avenue) is right. |
| 8 | kings-road-emerge | OK | One-way North Avenue (heading 151) meets Kings Road (WSW 241 / ENE). Right turn. The black car comes east from the right in the near lane. Look right, left, right is correct. |

## chelmsford-3
Route-level: Follows its evidence roads (Waterhouse Lane, Rainsford Lane, Rainsford Road, Coval Lane, Parkway, Market Roundabout, Victoria Road South, Duke Street, Victoria Road, Springfield Road, Kings Meadow Roundabout, High Bridge Road, Odeon Roundabout, Parkway, New London Road, Writtle Road). routeEvidence share 0.98, 8 of 8 known. Limits: Waterhouse Lane, Rainsford Lane, New London Road 30, Duke Street 20, Victoria Road 20 then 30. No speed is stated in learner text after the merges.
| # | Challenge id | Verdict | Why |
|---|---|---|---|
| 1 | waterhouse-crossing | OK | signals-3 crossing (-769.9,-13.5) on Waterhouse Lane, 62 m south of Beeches Road. Northbound (30). Pedestrian goes left to right from footway to footway. Red then green, interior mirror then go (owner's rule) is right. Known horn issue applies. |
| 2 | rainsford-pull-up | OK | Stop (-484.3,-410.1) on Rainsford Lane (30). Andrews Place is 42 m away and no side road is on the left before the stop. Mirrors, signal, Park, cancel is right. |
| 3 | rainsford-move-off | OK | Cyclist 16 m behind at check and 17 m ahead at clear. The wait then go is right. |
| 4 | victoria-mini | OK | mini-28529149: the car comes up Duke Street heading 315. Duke Street west is ahead-left (286), Victoria Road right (22). The yellow car comes down Victoria Road (from the right), clockwise past the car's arm, and out to Duke Street west. Signal right, give way, go (HC 188) is correct. |
| 5 | victoria-crossing | OK | signals-37 crossing (785.4,-439.2). Eastbound heading 132. Pedestrian goes left to right. Answer right. "By Regina Road" is loose (Regina Road is 154 m back). Known horn issue applies. |
| 6 | odeon-roundabout | OK | Odeon ring clockwise. High Bridge Road in at 56. Exits: Parkway east 73 (1st), Manor Road 163 (2nd), Parkway west 250 (3rd, past 12 o'clock). The instruction "third exit", right signal and "signal left after Manor Road" all match. The black car comes from Parkway west (332) across the entry to Parkway east. |
| 7 | london-road-crossing | OK | signal-1745170018 on New London Road (30), southbound heading 230. Pedestrian goes left to right, car stops 8.5 m short. Queen Street is 69 m away. Known horn issue applies. |
| 8 | forest-crossing | OK | signals-2 crossing on Waterhouse Lane, 36 m south of Forest Drive. Northbound heading 22. Pedestrian goes from 5.3 m left to 5.4 m right. Known horn issue applies. |

## chelmsford-4
Route-level: Follows its evidence roads (Waterhouse Lane, Writtle Road, New London Road, Parkway, Market Roundabout, Odeon Roundabout, Army & Navy, Van Dieman's Road, Princes Road, Princes Road roundabout, Miami Roundabout, London Road, Widford Viaduct, Britvic Roundabout, Westway). routeEvidence share 0.99, 6 of 8 known. Limits: Writtle Road and New London Road 30; Parkway, Van Dieman's Road, Princes Road and London Road 40. Nothing stated contradicts them.
| # | Challenge id | Verdict | Why |
|---|---|---|---|
| 1 | writtle-pull-up | OK | Stop (-588.1,-77.3) on Writtle Road (30), 24 m past the end of the Parkinson Drive island split. No left side road before it. Answer right. |
| 2 | writtle-move-off | OK | Cyclist 16 m behind at check and 17 m ahead at clear. Answer right. |
| 3 | southborough-crossing | OK | signal-2486312475 on New London Road, northbound heading 48. Southborough Road joins 10 m away. Pedestrian goes left to right. Known horn issue applies. |
| 4 | odeon-roundabout | Wrong | Ring (clockwise, centre (682.2,-457.7)): Parkway west in at 332. Exits: High Bridge Road (high-bridge-road-40126736, one-way out) at 347 (1st), then Parkway east at 73 (2nd). The route's own grey car leaves by that High Bridge Road exit just after the car's entry (chelmsfordRoute4Paths.ts:6). "At the roundabout, turn left, the first exit, please." (chelmsfordRoute4.ts:253, also :252, :273, :281) names the wrong exit. A learner following it would take High Bridge Road. Route 1 counts the same kind of tight first exit at the Britvic Roundabout. |
| 5 | van-diemans-crossing | OK | signals-26 crossing on Van Dieman's Road (40), southbound heading 202, south of the Army & Navy. Pedestrian goes left to right. Known horn issue applies. |
| 6 | princes-roundabout | OK | Ring clockwise. Princes Road in at 79. Exits: Waterson Vale 101 (1st), Princes Road west 196 (2nd), Fortinbras Way 285, Princes Road east 2. Second exit, no signal on approach, then left after Waterson Vale (HC 186). The white car comes from Fortinbras Way (352) across the entry to Waterson Vale. |
| 7 | princes-crossing | Minor | signals-19 crossing on one-way Princes Road (40), westbound heading 243. Pedestrian goes left to right. Answer right. But "by Moulsham Drive" (chelmsfordRoute4.ts:451) is 127 m from Moulsham Drive in the scene, and Fortinbras Way is 22 m away. Known horn issue applies. |
| 8 | britvic-roundabout | OK | London Road (town) in at 70. Exits: London Road to Widford 161 (1st), Westway 263 (2nd, 193 deg round, past 12 o'clock), London Road to town 356. "Second exit", right signal, then left after the Widford exit all match. The orange car comes from Westway (349) across the entry to Widford. |

## WRONG (one line each: route-id / challenge-id: what is wrong, file:line)
- chelmsford-2 / north-avenue-roundabout: "At the roundabout, turn right, please." (chelmsfordRoute2.ts:460) has no exit number. North Avenue is the 2nd exit, at 12 o'clock (ring position 105 against entry 287). The real right is West Avenue, the 3rd exit (241). The answer also requires a right signal on approach (:478-479) for a 12 o'clock exit (HC 186: no signal on approach). Should be "take the second exit".
- chelmsford-4 / odeon-roundabout: "turn left, the first exit" (chelmsfordRoute4.ts:253; also :252, :273, :281). From Parkway west the first exit is High Bridge Road (high-bridge-road-40126736 leaves the ring at (674.5,-490.4), just after the entry at (666.2,-487.5)), as the route's own grey car shows (chelmsfordRoute4Paths.ts:6). Parkway east is the second exit.

## MINOR (one line each)
- chelmsford-1 / hamlet-pull-up: the explain still says "Choose a place well past Lady Lane" (chelmsfordRoute1.ts:383), but the owner rules removed the place choice here (not in PULL_UP_JUNCTIONS).
- chelmsford-2 / melbourne-pull-up: Pines Road joins Melbourne Avenue on the right for this eastbound car. The left side road just ahead is Pennine Road. Wrong road named in the state (chelmsfordRoute2.ts:293) and the signal-junction feedback (:312). The marking is unaffected.
- chelmsford-4 / princes-crossing: "by Moulsham Drive" (chelmsfordRoute4.ts:451); Moulsham Drive is 127 m away in the scene, and Fortinbras Way is the road next to it.
- Not counted: chelmsford-2 is below the 2-of-8 known-junction bar (routeEvidence known=1). ROUTES.md says Primrose Hill is one-way; the scene has it two-way.

---

# Gillingham (gillingham)
Routes: gillingham-1, gillingham-2, gillingham-3, gillingham-4
COUNTS: OK=23 Minor=6 Wrong=3

Method: each route checked against its own scene (public/scenes/gillingham-route-N.json.gz, each with its own origin), the planned car path (decisionPath), the actor paths in the ...Paths.ts files, and the roundabout and mini-roundabout arms in the scene. Bearings: 0 = north (-z), 90 = east (+x). A heading increase is a right turn. The pause `at` is the car's centre (runner.ts HALF_LENGTH 2.15). No em dashes in any learner-facing text in the four files.

## gillingham-1
Route-level: Follows its evidence roads (Sovereign Boulevard, Ito Way, Beechings Way, Featherby Road) via the `through` points. Limits match the scene: Sovereign Boulevard 40, Ito Way 50, Courteney Road 30. Bowaters ring (`bowater-roundabout-*`, clockwise) from the Courteney Road entry (160 deg from the ring centre): Hoath Way out 172 (1st), Sovereign Boulevard 259 (2nd), Twydall Lane 358 (3rd), London Road 51 (4th). Will Adams ring from the Sovereign Boulevard westbound entry (132): Will Adams Way 146 (1st), Sovereign Boulevard west 228 (2nd), Ito Way 333 (3rd, right). Known horn merge issue (beforeAfter.ts:25) applies to sovereign-lights, but both horn rules are PED_HORN, so no effect.
| # | Challenge id | Verdict | Why |
|---|---|---|---|
| 1 | leave-test-centre | OK | Car faces west (279) at the way out. The van comes south from the right (north) in the near (east) lane. The car comes north from the left (south) in the far lane the right turn joins. Courteney Road runs on south to Hoath Lane (off the scene edge). Signal right, give way, then right and left is correct. |
| 2 | bowater-roundabout | Minor | Second exit and no signal on the approach are right: an intermediate exit (HC 186), and the 1st exit (Hoath Way) leaves only 10 m after the entry. But Sovereign Boulevard is about 99 deg round from the entry (9 o'clock, a left-ish exit), not "ahead" as stated at gillinghamRoute1.ts:171 ("going ahead on to Sovereign Boulevard") and :179 ("the second exit is ahead"). The stop is at the stop line (signals-9, courteney-road-695798616 along 23.85; the car is at along 22). |
| 3 | sovereign-lights | OK | The westbound carriageway is one-way, 2 lanes, 40 mph. The crossing is at (172.2,342.7) and the stop line 5.8 m ahead of the car's centre. The pedestrian goes from the left kerb (4.7 m left of centre) to the island. Eastcourt Lane joins 90 m east. |
| 4 | will-adams-roundabout | OK | Ito Way is the 3rd exit, to the right; signal right and the right-hand lane. The black car comes in from Ito Way (32), passes the car's entry and leaves at Will Adams Way (146). It is 13 m away (about 1.3 s) at the line. The 3-lane entry makes "left-hand lane is for ... the A2 ahead" (:301) slightly loose, but this is not marked. |
| 5 | featherby-right | Minor | Correct turn and answer. Eastbound is the north carriageway. Featherby Road is the first road on the right after instructAt. The brown car comes west on the south carriageway, which the car crosses, so in the gap "look left along the carriageway" is right; 2.5 s away. But the waiting point (100.1,-826.4) (:42, :353) is 1.1 m from the eastbound lane centre (lane 3.2 m, 7.8 m reservation). The car waits at the mouth with its rear in the eastbound lane, while the state says "Waiting in the gap". |
| 6 | featherby-pull-up | OK | (-91.8,-268.4) is 53 m past Chilham Road (left, (-85.7,-321.7)) and 34 m short of Elmfield. The van is behind, so serious for signalling without the mirrors (EXAMINER-RULES s2) is consistent. |
| 7 | featherby-move-off | OK | The van comes from 6 m behind on the car's right and turns left (east) into Elmfield. Mirrors and blind spot, then wait, then go. |
| 8 | featherby-emerge | OK | The car heads south at the end of Featherby Road. A left turn joins the eastbound A2 (40). The red car comes from the right (west) through the Hotel Road crossing (signal-639133766, 16 m right), 1.6 s away. Hotel Road joins 10 m before the line on the right. No conflict with that. |

## gillingham-2
Route-level: Follows its roads (Courteney Road, Twydall Lane, Goudhurst Road, Beechings Way, Pump Lane, London Road). Limits: London Road 40 and Pump Lane 30 match the scene, and the other roads are unmapped. The "at 25 mph" lines are speeds, not limits. Known horn merge issue applies to twydall-zebra and london-road-lights; both use PED_HORN, so no effect.
| # | Challenge id | Verdict | Why |
|---|---|---|---|
| 1 | leave-test-centre | OK | Tesco ring (unclassified-4373753, clockwise): from the Courteney Road south arm (252), Courteney Road north (311) is the 1st exit, so signal left. The green car comes out of the Tesco way in (77), passes the car's entry and takes the same exit. It is 1.3 s away at the line. |
| 2 | twydall-zebra | OK | Northbound (21) on Twydall Lane. The zebra is at (-327,-275.5), 33 m past Lewis Avenue. The pedestrian comes from the right kerb into the car's (west) half, then reaches the kerb. |
| 3 | goudhurst-mini | OK | mini-347265409 is a T. The car comes from the SW stem (heading 35). Beechings Way east (105) is to the right and west (326) to the left. The brown car comes west through the mini from the right, going ahead towards Eastcourt Lane, 2.3 s away. Minster Road (right) is before it, so the instruction names the mini. |
| 4 | pump-lane-mini | OK | mini-192148591: the car heads 128, Pump Lane leaves at 193 (right, +65) and Beechings Way east at 103. The red car comes up Pump Lane and turns right (+90) to Beechings Way east, clockwise past the car's entry, with a right signal. 2.0 s away. |
| 5 | pump-pull-up | OK | (505.6,-101) is 170 m past Aylward Way (left) and 60 m short of Begonia Avenue (right). No junction within 10 m. |
| 6 | pump-move-off | OK | The grey car comes from behind on the right (bearing rel +160). It turns right (+85) into Begonia Avenue with a right signal. |
| 7 | london-road-emerge | OK | London Road is single carriageway, 40. The car faces south: eastbound traffic in the near (north) lane comes from the right (the van, 1.8 s), and the far lane's from the left (Rainham). Right, left, right is correct. |
| 8 | london-road-lights | Minor | The pedestrian goes from the left kerb (4.1 m south of centre) to the far kerb, and the clear stage has them at the far kerb. No road to the right (checked). But the stop point (-208.8,207.9) (:516-517) is 7.9 m before the westbound stop line (signals-8, london-road-214474417 along 35.12; the car is at along 43). The car's front stops about 5.7 m (a car length) short of the line. |

## gillingham-3
Route-level: Follows Courteney Road, Hoath Way (50), Hempstead Road, Pine Grove and Hempstead Valley Drive (30 where mapped), as in ROUTES.md. Bowaters ring as route 1; from Hoath Way (226): Sovereign Boulevard 259 (1), Twydall Lane 358 (2), London Road 51 (3), Courteney Road 117 (4, right). Hoath Way ring (primary-4373749, clockwise) from Hoath Way north (36): Hoath Lane 62 (1), Hoath Way south 143 (2), the link to Hempstead Road 256 (3). From the link (307), Hoath Way north 332 is the 1st exit. No horn merge clash in this route.
| # | Challenge id | Verdict | Why |
|---|---|---|---|
| 1 | bowaters-out | OK | Hoath Way is the 1st exit, so mirrors, signal left and slow down. The pedestrian crosses the entry from the left kerb, in the car's path at the line and 4.8 m to its right at clear. The stop is 2.85 m before the stop line. |
| 2 | hoath-roundabout-out | OK | Third exit, signal right, all correct. The black car comes in from the link (307), passes the car's entry and leaves into Hoath Lane. It is 36 m round at 9 m/s, so 4.0 s: right at the "too small" edge of EXAMINER-RULES s4 for joining a roundabout. Worth moving the `when` point a few metres nearer. |
| 3 | hempstead-mini | Wrong | mini-401531430 is a T. Its arms are Hempstead Road (37, the car's entry, heading 219), Hempstead Valley Drive SE (133) and Hempstead Valley Drive NW (316), which is collinear with SE and leads on to the second mini and Hempstead Road. The second exit is a turn to the right: the planned path enters at 219 and leaves at 316, +97 deg. Yet it is called "ahead" and the right signal is marked serious (details in the WRONG list). |
| 4 | pine-grove-emerge | OK | The car faces east at the end of Pine Grove. Turning left joins the northbound (west, near) lane of Hempstead Valley Drive. The orange car comes up from the right (south), 3.7 s away. The car's front stops at the edge. |
| 5 | hvd-pull-up | OK | (-202.9,696.6) heading NNW: Hickory Dell is 126 m behind and Lombardy Close (left) 22 m ahead. Clear of both by more than 10 m. |
| 6 | hvd-move-off | OK | The cyclist comes from behind on the right and passes. Mirror and blind spot, wait, then go. |
| 7 | hoath-roundabout-back | OK | First exit, signal left. The red car comes in from Hoath Way south (215), passes the link exit (256) and the car's entry (307), and leaves on Hoath Way north. 27 m away, 3.0 s. |
| 8 | bowaters-back | Minor | 4th exit, "that's to the right", signal right: correct. But at the clear pause (:546) the pedestrian is at (122,-1102.5). That is the middle of the car's lane: the right lane at the crossing is x 120.3 to 123.8, and the planned path is at x about 121.9, 1.2 m from the pedestrian. The state says the lights "have turned green", the hesitation says "the crossing was clear" (:591) and the explain says "the pedestrian was across" (:595). The pedestrian is about 1 s from the island. Pick a later `when` point, or say they are nearly across. (The pause `at` (116.4,-1092.3) is in the left lane while the path runs in the right lane. It works by projection.) |

## gillingham-4
Route-level: Follows Courteney Road, London Road (40, then 30 into Rainham), Maidstone Road (30 where mapped), Woodside, Hoath Lane (30, then 40) and Hoath Way (50). Bowaters from Courteney Road: London Road is the 4th exit (51), so "that's to the right" is correct. Woodside mini (mini-26737092) arms: Maidstone Road north 23, Maidstone Road south 190, Woodside 277. Hoath Way ring from Hoath Lane (116): Hoath Way south 143 (1), the link 256 (2), Hoath Way north 332 (3). The known horn merge issue has an effect at london-road-crossing (below).
| # | Challenge id | Verdict | Why |
|---|---|---|---|
| 1 | bowaters-out | OK | Right lane, signal right, slow for red. The pedestrian crosses the entry from the left kerb to the right kerb. At clear they are at the right kerb edge, 2.1 m from the path line. |
| 2 | london-road-crossing | Minor | Geometry is right. The crossing is at (-442.9,-832.6), and the car's front is about 2 m short of the eastbound stop line. The pedestrian comes from the left (north) pavement and ends 4.2 m south of centre. But the approach's horn rule is the feedback-level HORN (:180), while the line stage's is PED_HORN (:193). With the known merge issue (beforeAfter.ts:25), the line rule is dropped. So a horn at someone stepping on to the crossing on red is only feedback (serious on every other crossing in the centre). |
| 3 | rainham-lights | Minor | Correct: High Street ahead, Maidstone Road to the right (+100). The grey car comes along High Street and goes ahead into London Road, 3.0 s away. But the waiting point (753.6,-511.6) (:41, :231) is only 8 m past the stop line (along 322 vs 314.16) and 16 m short of where the planned path turns (about (769,-507)). So "Waiting in the junction" shows the car barely into it. |
| 4 | woodside-mini | Wrong | The green car's path (gillinghamRoute4Paths.ts:9) comes east out of Woodside (arm 277). It goes clockwise only past the north side of the disc and leaves on Maidstone Road north (arm 23), heading 95 to 21. That is a left turn, the 1st exit, and back past the car on the other side of the arm. Details in the WRONG list. |
| 5 | woodside-zebra | OK | Westbound. The zebra is at (-401.7,860.6). The pedestrian steps off the left (south) kerb and at clear reaches the far kerb. |
| 6 | hoath-lane-pull-up | OK | (-861.3,580.4) heading north: Swain Road is 82 m behind, and the next junction (Hoath Lane's 40 mph section) 70 m ahead. Limit 30 matches "at 30 mph". |
| 7 | hoath-lane-move-off | OK | The cyclist comes 16.6 m behind on the right, then passes. |
| 8 | hoath-roundabout | Wrong | Third exit, signal right, and the black car from Hoath Way north to Hoath Way south are all correct. But at the line, the black car is 45 m from the car's entry at 8 m/s, so 5.6 s away, and "go" is marked dangerous. Details in the WRONG list. |

## WRONG (one line each: route-id / challenge-id: what is wrong, file:line)
- gillingham-3 / hempstead-mini: at mini-401531430, the second exit from Hempstead Road (Hempstead Valley Drive NW, towards Hempstead Road west) is a right turn. The arms are at 37, 133 and 316, and the planned path goes in at 219 and out at 316 (+97 deg). Yet it is taught as "ahead" with no signal, and a right signal is marked serious "Signal for the wrong way". HC 186/188 says signal right for an exit to the right. This marks a correct learner. src/decision/routes/gillinghamRoute3.ts:222 (where), :247-248 (serious signal-right), :254 (explain). ROUTES.md route 3 row 3 says the same.
- gillingham-4 / woodside-mini: the green car signals right (gillinghamRoute4.ts:69, from (-160,889) to (-75,840)) but its path (gillinghamRoute4Paths.ts:9) turns left: out of Woodside (arm 277), round the north side of the disc and up Maidstone Road north (arm 23), heading 95 to 21, the 1st exit. It never crosses the car's entry; it passes it on the other side of the arm. So the scene shows a wrong signal, and the feedback teaches that this left turn is signalled right and goes "across your way": :324, :329 ("signalling right ... across your way"), :339 ("gone on up Maidstone Road"). Either send it to Maidstone Road south (a real right turn, past the car's entry) or make it a left signal and change the hazard.
- gillingham-4 / hoath-roundabout: at the line pause, the black car is at (-894.7,124.4) (:47, :537), 44.9 m along RING_CAR (gillinghamRoute4Paths.ts:13) from where it passes the car's entry, at 8 m/s, so 5.6 s. EXAMINER-RULES s4 puts 4 to 6 s for joining a roundabout as "the learner's choice, never marked". Yet "go" is dangerous "Pulled out in front of the black car ... was close" (:564-565, :571). Move the `when` point to about 20 m from the entry (under 4 s), as the route 3 rings do.
## MINOR (one line each)
- gillingham-1 / bowater-roundabout: Sovereign Boulevard is about 99 deg round from the Courteney Road entry (9 o'clock), not "ahead" (gillinghamRoute1.ts:171, :179). The no-signal answer stands (HC 186, intermediate exit); only the wording is off.
- gillingham-1 / featherby-right: the waiting point (100.1,-826.4) (:42, :353) is 1.1 m from the eastbound lane centre, at the mouth of a 7.8 m reservation. The car's rear is in the eastbound lane, while the state says "Waiting in the gap".
- gillingham-2 / london-road-lights: the stop (-208.8,207.9) (:516-517) is 7.9 m (centre) before the westbound stop line (signals-8, along 35.12 vs 43). The front is about 5.7 m short of the line.
- gillingham-3 / bowaters-back: at the clear pause (:546) the pedestrian (122,-1102.5) is in the middle of the car's lane, 1.2 m from the planned path. Yet "the crossing was clear" (:591) and "the pedestrian was across" (:595), and waiting is marked hesitation.
- gillingham-4 / london-road-crossing: the approach horn is feedback-level HORN (:180) while the line's is PED_HORN (:193). With the known merge issue (beforeAfter.ts:25), a horn at the pedestrian is feedback only. Use PED_HORN at :180.
- gillingham-4 / rainham-lights: the waiting point (753.6,-511.6) (:41, :231) is 8 m past the stop line and 16 m short of the turn, not in the middle of the junction as the state says.
- (Note, not counted) gillingham-3 / hoath-roundabout-out: the black car is 4.0 s from the entry at the line, on the edge of "too small" in EXAMINER-RULES s4.

---

# Hendon (London) (hendon-london)
Routes: hendon-london-1 hendon-london-2
COUNTS: OK=11 Minor=3 Wrong=2

Method: both route files and path files read in full; every pause, instruction point and actor path checked against
the scene road geometry (public/scenes/hendon-london-route-N.json.gz: centrelines, one-way flags, OSM maxspeed,
signals, crossings, junctions), with withTurnButtons, withBeforeAfter and ownerRules applied in mind. Scene
coordinates: x east, z south. Route 2's scene is route 1's shifted by about (+1100, +700). No em dashes in any Hendon
route file or ROUTES.md.

## hendon-london-1
Route-level: follows its evidence roads (Aerodrome Road, Watford Way, Greyhound Hill, Church End, The Burroughs, Grahame Park Way; routeEvidence share 0.8, 3 known). Speeds stated match the scene (Aerodrome Road 30, Watford Way 50, The Burroughs 20, Grahame Park Way 30; Caversham Road has no mapped limit and only a 15 mph approach is stated).
| # | Challenge id | Verdict | Why |
|---|---|---|---|
| 1 | leave-test-centre | Minor | Geometry right: Caversham Road meets Aerodrome Road; the blue car comes from the west in the near (eastbound) lane, 12 m away at the line. But "At the end of the road, turn left" (hendonRoute1.ts:80-81) is said on Aviation Drive 16 m before the Boulevard Drive / Beaufort Square crossroads, where Aviation Drive ends; left there is Beaufort Square. Better: go ahead at the crossroads first. |
| 2 | aerodrome-lights | OK | Stop (-166,-123.5) 4 m before signals-4's stop line on Aerodrome Road (along 23.2); ahead over both Watford Way carriageways (50 mph) into Greyhound Hill; red, then green; no signal. |
| 3 | church-end-emerge | OK | Church End meets The Burroughs (west) / Church Road (east); turning right joins the far lane; the van from Church Road, 30 m away (3 s), goes on down The Burroughs in that lane. Prince of Wales Close (on the left before the end) does not confuse "end of the road". |
| 4 | burroughs-pull-up | Minor | Stop (194.2,491.4) on The Burroughs (20) is 66 m past Egerton Gardens and 32 m short of Brampton Grove: fine. But the decision pause (223.7,451) is already 16 m past Egerton Gardens, so tools/centres/pull_up_junctions.mjs left this pull-up out of PULL_UP_JUNCTIONS and ownerRules removes the place choice; the explain still says "Choose a place well past Egerton Gardens" (:302) and the state "Egerton Gardens just on the left" (:282) has it behind. |
| 5 | burroughs-move-off | OK | Cyclist 13.5 m behind at the check, 30 m ahead at the clear, then right into Burroughs Gardens (on the right). Owner rule supplies the full all-round routine. |
| 6 | aerodrome-left | OK | Watford Way northbound (50 mph), no side road on the left between the instruction (-185,62) and the lights (stop line at -148,-87.6); pedestrian on signal crossing 9644277295 across the mouth of Aerodrome Road, from the south kerb, in the car's (westbound) lane; give way (HC 170/H2). |
| 7 | gpw-roundabout | OK | Ring traced clockwise from the Aerodrome Road entry: Colindale Avenue (1), Raven Close (2), Grahame Park Way (3), Aerodrome Road (4). Black car from the Grahame Park Way entry passes the car's entry (about 30 m, 3.3 s) and leaves by Colindale Avenue, as the text says. |
| 8 | heritage-right | OK | No road on the right between the instruction (-840,-537) and Heritage Avenue (Valentina Avenue at -832 leaves on the left, north); Grahame Park Way single carriageway here (30); brown car westbound in the oncoming lane. |

## hendon-london-2
Route-level: follows its evidence roads (Aerodrome Road, Colindale Avenue, The Hyde, Montrose Avenue, Lanacre Avenue, Grahame Park Way; share 0.73, 2 known, within the owner's bar). Speeds stated (30 on Colindale Avenue, Burnt Oak Broadway, Montrose Avenue; 20 mph roundabout approach) match the scene.
| # | Challenge id | Verdict | Why |
|---|---|---|---|
| 1 | leave-test-centre | Minor | Geometry and hazards right: orange car from the west in the near lane (26 m, 2.9 s), then the blue car from the east in the far lane being joined (22 m); withTurnButtons puts the mirrors before the signal. Same wording issue as route 1: "turn right at the end of the road" (hendonRoute2.ts:82) with the Aviation Drive crossroads (right = Boulevard Drive) first. |
| 2 | colindale-crossing | OK | signals-4 crossing (-111.4,328.8) on Colindale Avenue, 140 m past Booth Road; car stops at its line (along 5.9); pedestrian from the left kerb, in the car's lane at the stop, at the far kerb at the green. Known beforeAfter issue applies: the approach's 'horn' (feedback) hides the line's PED_HORN (serious). |
| 3 | hyde-lights | OK | Stop 5.8 m before signals-0's Colindale Avenue stop line; pedestrian crossing 13116808619 across the mouth of Colindale Avenue from the left; right on to The Hyde runs north-west (endAt -711.7,595.9) as the text says. |
| 4 | montrose-right | Wrong | "Take the next road on the right" (:295) is said at (-990.1,206.2) on The Hyde, 81 m before node (-1039,142) where Southbourne Avenue (southbourne-avenue-4425830, two-way, leaving east-north-east) joins on the right; Montrose Avenue (-1096,75) is the second road on the right. Also the merged first decision (mirrors, signal) is paused already stopped at the turning point (:39-40). |
| 5 | montrose-pull-up | Wrong | The stop (-820,-107.5) (:366, :372) is 8.7 m past the mouth of The Greenway (one-way out of it, joining Montrose Avenue on the right at -826,-101): within 10 m of, and opposite, a junction (HC 243), while the answer says "well past Playfield Road, clear of the junction" (:383, :391). Playfield Road is 100 m back, also on the right, so the at-junction feedback (:385) names the wrong road. No road joins on the left: the pull_up_junctions.mjs entry (pullUpJunctions.ts:13) is a false positive (Montrose Avenue's own continuation counted as a side road because The Greenway ends at that node). |
| 6 | montrose-move-off | OK | Cyclist 18 m behind at the check, 35 m ahead at the clear, passing on the right; owner rule supplies the all-round routine. |
| 7 | heywood-mini | OK | Lanacre Avenue east into mini-25425218; Heywood Avenue leaves north (left); the green car from the east turns right into Heywood Avenue, round in front of the car's entry; ahead, no signal. |
| 8 | gpw-roundabout | OK | From the Grahame Park Way entry the next exit clockwise is Aerodrome Road (first exit); black car from Colindale Avenue round past the Grahame Park Way exit to Aerodrome Road (about 25 m, 2.8 s at the line); zebra 1678369416 is behind the stop. |

## WRONG (one line each: route-id / challenge-id: what is wrong, file:line)
- hendon-london-2 / montrose-right: "Take the next road on the right" is said 81 m before Southbourne Avenue, which joins on the right at (-1039,142); Montrose Avenue is the second road on the right (hendonRoute2.ts:295-296).
- hendon-london-2 / montrose-pull-up: the stop (-820,-107.5) is 8.7 m past The Greenway's junction (opposite side, HC 243: not within 10 m of or opposite a junction) while the answer says "clear of the junction" and names Playfield Road, 100 m back on the right (hendonRoute2.ts:366, 372, 383-385, 391; pullUpJunctions.ts:13 false positive).

## MINOR (one line each)
- hendon-london-1 / leave-test-centre: "At the end of the road, turn left" said 16 m before the Aviation Drive crossroads, where Aviation Drive ends (hendonRoute1.ts:80-81).
- hendon-london-1 / burroughs-pull-up: place choice removed at run time (no side road after the decision pause) but the explain still says to choose a place past Egerton Gardens, and the state puts Egerton Gardens "just on the left" when it is 16 m behind (hendonRoute1.ts:282, 302).
- hendon-london-2 / leave-test-centre: same crossroads wording, "turn right at the end of the road" (hendonRoute2.ts:82).
- Not counted: hendon-london-2 / montrose-right's merged first decision is asked stopped at the turning point (hendonRoute2.ts:39-40); hendon-london-1 / aerodrome-left asks for the signal "in good time on a 50 mph road" at a pause 15 m short of the stop line (hendonRoute1.ts:42, 411); known beforeAfter horn issue on hendon-london-2 / colindale-crossing; the shared move-off template grades a missed blind spot as serious with nobody near (both routes).

---

# Isleworth (Fleming Way) (isleworth-fleming-way)
Routes: isleworth-fleming-way-1 isleworth-fleming-way-2
COUNTS: OK=12 Minor=3 Wrong=1

Method: every pause point, actor "when" point, instruction point, exit count and turn side was checked against the scene road data (public/scenes/isleworth-fleming-way-route-N.json.gz; x east, z south; bearings are compass). Route 2's scene is route 1's moved by (-53.4, +895.0). The texts were read as merged by beforeAfter.ts (BEFORE replaces the approach place and drops the line place, so the "approach" states with speeds in merged challenges are never shown) and by ownerRules.ts. Neither pull-up is in PULL_UP_JUNCTIONS, so the stop-at/stop-past-junction choice and its texts are removed from both. Gaps at each pause were worked out from the actor paths at the scripted speed and compared with docs/EXAMINER-RULES.md section 4. No em or en dashes in any route or Paths file.

## isleworth-fleming-way-1
Route-level: follows its evidence roads (Worton Road, Twickenham Road, Mogden Lane, Whitton Dene, Hall Road, Heath Road; 86%, 3 of 8 known, as routeEvidence.json). Scene limits: Worton Road 20, Twickenham Road 30 (south of Worton Road), Mogden Lane 30, Whitton Dene 20 (all of it except a 15 m piece at the roundabout), Hall Road, Eaton/Ellerdine/Tudor and Heath Road 20. One shown state is wrong (whitton-pull-up). The hidden approach state of hall-road-mini also says "30 mph" on Whitton Dene (isleworthRoute1.ts:487), never shown because BEFORE replaces it.
| # | Challenge id | Verdict | Why |
|---|---|---|---|
| 1 | leave-test-centre | OK | Fleming Way (south) meets Worton Road at (238.3,-471.4). Right is east. The orange car comes west in the near (south) lane, about 2.3 s away. Then the blue car comes east out of the Ruskin Road mini in the far lane the car joins, about 2.7 s away. Wait, wait, then go is right. |
| 2 | twickenham-lights | OK | Worton Road / Twickenham Road / Van Gogh Close crossroads at (721.6,-527.2). Twickenham Road south is the right turn. The grey car comes out of Van Gogh Close (opposite) going ahead along Worton Road, about 3.6 s from the turning point: under 5 s, so waiting is right. The pause is 3.4 m past the stop line, about 13 m short of the mouth: "in the junction" is loose but fair. |
| 3 | mogden-crossing | OK | The first right after instructAt that can be entered (the Mogden Lane arm at z 241 is one way out). The pedestrian walks from the south kerb to the island over the signal crossing on the westbound carriageway (18.6 m in), in the car's single lane at the pause and on the island at "clear". HC 170, wait, is right. |
| 4 | mogden-roundabout | Minor | Three arms, clockwise: from the Mogden Lane entry, 1st Rugby Road, 2nd Whitton Dene, so "second exit on to Whitton Dene" is right. The black car comes round from Whitton Dene across the entry, about 2.2 s away. But Whitton Dene leaves about 30 degrees right of the approach and sits at about half past one by its place on the ring; the signal-right distractor marked serious (isleworthRoute1.ts:318) penalises a signal the HC 186 / EXAMINER-RULES 3 "past 12 o'clock" rule can justify. |
| 5 | whitton-pull-up | Wrong | The stop (-369.5,500.1) is on a straight, 26 m short of Arnold Crescent, fine. But the shown approach state says "On Whitton Dene at 30 mph, round the bend." (isleworthRoute1.ts:372); Whitton Dene there is 20 mph in the scene (OSM ways 1072022196 and 104374234 maxspeed). Not merged by BEFORE, so learners see it. |
| 6 | whitton-move-off | OK | The cyclist is 15 m behind at "check", passes about 2.8 m out (centre to centre), and is 32 m ahead turning into Queensbridge Park (on the left) at "clear". Wait, then go. |
| 7 | hall-road-mini | Minor | Mini at (-732.6,525.9): from Whitton Dene east, 1st Whitton Dene west, 2nd Hall Road (north), so "turn right" is right. The green car comes down Hall Road and round across the entry, about 2.5 s away. But at the pause it is still 20 m from the mini's centre, yet the fault says it "was at the mini-roundabout" (line 516) and the explain "was there first" (line 522); it has priority because it comes from the right. |
| 8 | heath-emerge | OK | Heath Road ends at (-513.5,-273.8) where Hall Road (south) runs on into Worton Road (NE). Left is on to Worton Road. The orange car comes north up Hall Road, the right, into the lane joined, about 3.8 s away (under 4 s). Heldman Close (left, before the end) does not make "at the end of the road" unclear. |

## isleworth-fleming-way-2
Route-level: follows its evidence roads (Worton Road, Bridge Road, London Road, Twickenham Road; 71%, 3 of 8 known, as routeEvidence.json). Scene limits: Worton Road, Bridge Road, St. John's Road, Linkfield Road, Twickenham Road north of Worton Road 20; London Road 30. The one shown speed ("On St. John's Road at 20 mph.") is right; the others are in merged approach places and are right anyway. Known engine issue: london-road-zebra merges two rules with id 'horn' (beforeAfter.ts:25), but both carry PED_HORN, so no effect.
| # | Challenge id | Verdict | Why |
|---|---|---|---|
| 1 | leave-test-centre | OK | Same way out as route 1. Left is west into the near lane. The orange car comes west from the right in that lane, about 2.3 s away. Look right, signal, wait, then both ways and go is right. |
| 2 | bridge-road-mini | OK | Mini at (-362.9,431.5), clockwise from the Worton Road east arm: 1st Worton Road SW, 2nd Bridge Road NW (about 28 degrees right of the approach, near enough ahead). The blue car comes down Bridge Road and round across the entry, about 2 s away, at the mini's edge, so "was there first" fits. |
| 3 | london-road-lights | OK | Bridge Road meets London Road at a T at (-749.0,-83.7). London Road east is a 93 degree right. The stop line is at (-739.2,-67.1) on Bridge Road (19.2 m in). Red, slow, stop, then on green look and go is right. No road users. |
| 4 | london-road-zebra | OK | The zebra on London Road is at (-402.9,-306.3), just before Thornbury Road. The car is heading NE. The pedestrian steps on from the NW (left) kerb, is in the car's lane at the pause and on the far pavement at "clear". The 30 mph state (hidden) matches London Road. |
| 5 | st-johns-pull-up | OK | The stop at (187.7,-168.7) on St. John's Road (20) is on a straight, 37 m past St. John's Court (on the right) and about 21 m short of Nottingham Road (on the left). |
| 6 | st-johns-move-off | OK | The grey car is 24 m behind at "check", passes about 2.5 m out, and is turning into Nottingham Road at "clear". Wait, then go. |
| 7 | linkfield-emerge | OK | Linkfield Road ends on Twickenham Road from the west at (751.4,-96.4). Right is south. The black car comes north (from the right) in the near lane being crossed, about 2.1 s away. The look left for southbound traffic in the far lane is right. Lismore Close (left) does not make "the end of the road" unclear. |
| 8 | worton-right | Minor | Twickenham Road north arm, right into Worton Road (west) at (668.2,367.8). The green car comes north out of the south arm going ahead, about 4.2 s from the turning point: under 5 s, so waiting is right. But the instruction is "At the traffic lights, turn right, please." (isleworthRoute2.ts:498) and the scene has no lights on the Twickenham Road arms (ROUTES.md "Found on the map"): the car sees no light for itself. The wording fits the real junction; the scene builder fix is already listed. |

## WRONG (one line each: route-id / challenge-id: what is wrong, file:line)
- isleworth-fleming-way-1 / whitton-pull-up: the shown state says "On Whitton Dene at 30 mph" but Whitton Dene is 20 mph in the scene (OSM maxspeed), src/decision/routes/isleworthRoute1.ts:372. (The same wrong "30 mph" sits in hall-road-mini's approach state at line 487, which learners never see.)

## MINOR (one line each)
- isleworth-fleming-way-1 / mogden-roundabout: Whitton Dene is about 30 degrees right of the approach, at about 1:30 on the ring. A right signal is defensible there under HC 186 and EXAMINER-RULES section 3, yet it is marked serious (isleworthRoute1.ts:318-319). Accept it, or make it feedback.
- isleworth-fleming-way-1 / hall-road-mini: the green car is 20 m from the mini at the pause, but the texts say it "was at the mini-roundabout" and "was there first" (isleworthRoute1.ts:516, 522). It has priority because it comes from the right.
- isleworth-fleming-way-2 / worton-right: "At the traffic lights" (isleworthRoute2.ts:498) while the scene builds no lights on the Twickenham Road arms. This is a known scene builder gap.

---

# Grantham (Somerby) (grantham-somerby)
Routes: grantham-somerby-1, grantham-somerby-2, grantham-somerby-3, grantham-somerby-4
COUNTS: OK=28 Minor=3 Wrong=1

Method: each route's planned line was computed with `decisionPath` on its own scene (`public/scenes/grantham-somerby-route-N.json.gz`; the four scenes have different origins). Pause points were matched to the line and the scene roads; junction arms were read from the scene's roundabout rings and mini-roundabout entries (bearings from the centre, 0 = north, clockwise, measured 10, 25 and 50 m along each arm); actor paths were checked against the car's pause points. No em or en dashes in any of the four route files. Known engine issue (beforeAfter.ts:25, duplicate rule ids): it applies to the `horn` rule at the three zebras (no effect: both stages use PED_HORN) and at route 3's Barrowby Road crossing (it matters there, noted below).

## grantham-somerby-1
Route-level: Follows ROUTES.md (the airfield gate, Somerby Hill, Bridge End Road, Harrowby Road, Sandon Road to the lights, Beacon Lane, New Beacon Road, the mini-roundabout, Uplands Drive, Tennyson and Shelley Avenues, Harrowby Lane, back, Somerby Hill, round the Somerby roundabout). Speed limits match the scene (Somerby Hill 50 by the gate, 30 from the hill down; town roads 30; 60 at the roundabout). Exits counted on the Somerby ring from the Somerby Hill entry (322 deg): High Dike N 2 (1), B1176 71 (2), High Dike S 147 (3), GSRR 221 (4), Somerby Hill 278 (5). Notes: the `where` of sandon-lights says "Harrowby Road at the ... lights", but Harrowby Road ends at the St Catherine's Road junction 95 m before; the car is on Sandon Road at the lights (the state texts do not say Harrowby Road). Route 1 calls the roundabout "the Somerby Hill roundabout", route 4 "the Somerby Roundabout" (the scene's name). ROUTES.md still says "Two ... routes" at the top and "1 of 8 ... NOT MET" for route 1 (corrected only in its last section); the route's title is "route 1", not named by where it goes (ROUTE_TEMPLATE_RULES section 5) as routes 3 and 4 are.
| # | Challenge id | Verdict | Why |
|---|---|---|---|
| 1 | leave-test-centre | OK | Way out (a52-183635688) heads S to Somerby Hill (A52, 50 in scene); right is W; red car comes from the W in the near (N) lane and goes E past the gate; look left for the far lane correct. |
| 2 | somerby-pull-up | OK | (-828.2,632.7) on Somerby Hill (30), 62 m past Somerby Grove and 69 m short of Bridge End Grove, both on the left; no side road within 10 m. |
| 3 | somerby-move-off | OK | Cyclist comes down behind, passes about 2.6 m off the car's line and turns left into Bridge End Grove (on the left, as said); mirror and blind spot, wait, then go. |
| 4 | sandon-lights | OK | Signals-1 crossroads (Stonebridge Road W, Beacon Lane E, Sandon Road N and S); car heading N, right into Beacon Lane E; waiting 6 m short of the node past its stop line; brown car comes down Sandon Road 3 m to the car's right, ahead; Beacon Lane's signal crossing makes the look right sensible. |
| 5 | harrowby-mini | OK | Mini-1687392136 from New Beacon Road (231): Harrowby Lane W first, Harrowby Lane E second, Uplands Drive (132) third, to the right; orange car from Harrowby Lane E passes the car's entry; signal crossing 25 m before the line, as the comment says. |
| 6 | shelley-emerge | OK | Shelley Avenue meets Harrowby Lane heading N; left is W; black car from the E in the near lane; the zebra is 38 m W, the way the car turns, so the look-left reason fits. |
| 7 | harrowby-zebra | OK | Zebra-3915104107 at (-1244.9,193.3) on Harrowby Road (30), Stuart Street 27 m beyond; pedestrian steps on from the car's left (E) heading SW; stop 8 m short. Engine issue: duplicate `horn`, same fault both stages, no effect. |
| 8 | somerby-roundabout | OK | Fifth exit is Somerby Hill (count above); two-lane entry, planned line in the right-hand lane (1.8 m right of the carriageway's centre), right signal, HC 186; blue car from the GSRR (263) passes the entry and leaves on High Dike N, as the texts say. |

## grantham-somerby-2
Route-level: Follows ROUTES.md (Somerby Hill, Bridge End Road, London Road, Wharf Road, Station Road, Station Road East, London Road, Bridge End Road, Somerby Hill). Speed limits match (Somerby Hill 50 then 30; Bridge End Road and London Road 30; "at 30 mph" on Bridge End Road and Somerby Hill fits). London Road lights (signals-10): Bridge End Road E, London Road N, Springfield Road W, South Parade S, plus a one-way A52 slip; right from Bridge End Road is London Road N and Springfield Road is opposite. The Station Road East mini-roundabout has two arms in the scene (Station Road 320 deg, Station Road East 65 deg), as ROUTES.md says; not checked against the real road.
| # | Challenge id | Verdict | Why |
|---|---|---|---|
| 1 | leave-test-centre | OK | White car comes from the E (left) down Somerby Hill in the far (S) lane, 2 m S of the centreline, and passes W; the car turning right joins that lane; look both ways, signal, wait is right. |
| 2 | bridge-end-lights | OK | Right on to London Road N; green car out of Springfield Road opposite goes ahead into Bridge End Road, passing 3.8 m from the car; wait in the junction, then look into London Road. |
| 3 | wharf-road-lights | OK | Left from London Road (heading 325) into Wharf Road (225); the crossing on Wharf Road is 10 m from the node; pedestrian crosses from the far (NW) kerb towards the car's lane, and is 5.1 m from the crossing's centre (on the footway) at the clear pause; HC 170. |
| 4 | station-road-mini | Minor | Left turn and exit right. But at the pause the blue car is 12.1 m from the centre (5 m short of the 7 m junction circle), on Station Road East, which is on the car's left (arm 65 deg, car heading 142), while the line and unsafe texts say it "was already on the mini-roundabout" (granthamRoute2.ts:309, :315). Waiting is still the safe answer (it is 0.6 s from entering at 8 m/s and does not slow), but the stated reason overstates where it is; HC 188 would give the car priority over a vehicle from its left not yet on it. |
| 5 | station-road-emerge | OK | Station Road East (heading 75) to London Road; right is S; black car comes N up London Road in the near lane, passes 5.9 m away; look left for the far lane correct. |
| 6 | bridge-end-zebra | OK | Zebra-3915100648 at (-331.5,-2.7) on Bridge End Road (30), Witham Place 8 m beyond; pedestrian steps on from the left (N); stop 10 m short. Engine issue: duplicate `horn`, same fault both stages, no effect. |
| 7 | somerby-pull-up | OK | (151.9,173.8) on Somerby Hill (30), 35 m past Hillside Drive (left); Bridge End Grove joins on the right 15 m behind (not opposite, over 10 m). |
| 8 | somerby-move-off | OK | Grey car comes up behind and passes 5.4 m off; mirror and blind spot, wait, then go. |

## grantham-somerby-3
Route-level: Follows ROUTES.md (Springfield Road, Trent Road, Dysart Road 46 m, Barrowby Gate, the Barrowby Road and Asda roundabouts, the one-way streets, Brook Street, Manthorpe Road, Belton Lane, Hill Avenue, Sandon Road, St Catherine's Road, London Road home). Limits: Springfield Road, Trent Road (part), Barrowby Road and Manthorpe Road 30, matching "at 30 mph"; Barrowby Gate has no mapped limit ("at 30 mph" there is a speed). Barrowby Road roundabout from Barrowby Gate (entry 214, one lane): Barrowby Road W 237 (1), Pennine Way 329 (2), Barrowby Road E 53 (3). Asda roundabout from Barrowby Road W (entry 313, three lanes): Mount Street 342 (1), Barrowby Road E 27 (2), Sankt Augustin Way 156 (3); no lane is asked there (ahead; line in the left or middle lane). Belton Lane lights: the car waits at (26.9,-1404.4), past its stop line (27.4,-1395.1) at Lodge Way's mouth, but 25 m short of Belton Lane's mouth with Manthorpe Road's signal crossing between; the decision is unaffected.
| # | Challenge id | Verdict | Why |
|---|---|---|---|
| 1 | kfc-lights | OK | Signals-2 crossroads: Springfield Road (one-way, from SE) ahead to Trent Road (308), Harlaxton Road NE and SW; red, wait, on green look both ways; no signal correct. |
| 2 | dysart-emerge | OK | Trent Road meets Dysart Road at a T heading N; right is E; blue car from the E in the near lane passes 6.2 m off; to the left Dysart Road runs 73 m to Heathfield Road, so "from Heathfield Road" is loose but fair. |
| 3 | barrowby-gate-pull-up | OK | (-1804.6,-828.3) on Barrowby Gate; nearest side road (Gloucester Road) 54 m ahead. |
| 4 | barrowby-gate-move-off | OK | Cyclist comes up behind and passes about 2.2 m off the car's centre; wait, then mirror and blind spot again. |
| 5 | barrowby-roundabout | OK | Third exit is Barrowby Road E (count above), right signal, single-lane entry; black car from Barrowby Road E (132) passes the entry and leaves on Barrowby Road W, as said. |
| 6 | barrowby-crossing | OK | Signal crossing (-1167.2,-1200.9) on Barrowby Road (30), Winchester Road 44 m before; pedestrian from the left (N kerb) on the red; across (6 m S of centre) at the clear pause. Engine issue applies: the line stage's `horn` (PED_HORN, serious) is dropped for the approach's `horn` (HORN, feedback), so a horn at the pedestrian is only feedback (granthamRoute3.ts:419, :432). |
| 7 | asda-roundabout | OK | Second exit is Barrowby Road E (count above); no signal on approach, left signal distractor names Mount Street correctly; red car drawn on the ring from the SAW side passes the entry and leaves into Mount Street. |
| 8 | belton-lane-lights | OK | Right from Manthorpe Road (heading N) into Belton Lane (E); grey car comes down Manthorpe Road ahead, 3.3 m to the car's right; wait, then look into Belton Lane. Position note above. |

## grantham-somerby-4
Route-level: Follows ROUTES.md (Harrowby Road, Sandon Road, Hill Avenue, Gorse Rise, Signal Road, Harrowby Lane east to High Dike, the A52 at Cold Harbour, the Somerby roundabout, Somerby Hill). Limits: Harrowby Road, Sandon Road and Harrowby Lane 30 (60 from 75 m past the pull-up), High Dike and the A52 60; no limit is stated wrongly. Somerby ring from the A52/High Dike N entry (48 deg): B1176 71 (1), High Dike S 147 (2), GSRR 221 (3), Somerby Hill 278 (4). New Beacon Road mini-roundabout arms (at 25 m): Harrowby Lane W 279, Harrowby Lane E 79, Uplands Drive 136, New Beacon Road 224; from Harrowby Lane W, Harrowby Lane E is the first exit.
| # | Challenge id | Verdict | Why |
|---|---|---|---|
| 1 | sandon-lights | Minor | Ahead on red, then green, is right; Beacon Lane is on the right. But the merged state "On Harrowby Road at 30 mph, the Sandon Road lights ahead" (granthamRoute4.ts:38) is given at (-1761.2,-419.8), on Sandon Road: Harrowby Road ends at the St Catherine's Road junction about 35 m before. |
| 2 | signal-road-emerge | OK | Signal Road ends on Harrowby Lane heading NNE; right is ESE; blue car from the E in the near lane, passing W; look left for the far lane right. |
| 3 | new-beacon-mini | Wrong | Harrowby Lane E is the first exit from Harrowby Lane W (arms above; nothing between them clockwise), so HC 186 (applied by HC 188) has a left signal for it; the challenge marks signal-left as a serious "Signal for the wrong way", saying "There is no road to the left here" (granthamRoute4.ts:229-230). A learner signalling left for the first exit fails. The give way to the green car from New Beacon Road (on the right) is right; its "turning right on to Harrowby Lane" (:248) is really its second exit, bearing about 40 deg right. |
| 4 | harrowby-lane-zebra | OK | Zebra about (-873,-1332) on Harrowby Lane (30), 38 m before Shelley Avenue; pedestrian waits on the left (N) and crosses; stop 10 m short. Engine issue: duplicate `horn`, same fault both stages, no effect. |
| 5 | harrowby-lane-pull-up | OK | (76.8,-956.4) on Harrowby Lane (30); nearest side road (Kenilworth Road) 51 m behind. |
| 6 | harrowby-lane-move-off | OK | Cyclist comes past from behind, 2.8 m off the car's centre; wait, then mirror and blind spot again. |
| 7 | cold-harbour-emerge | OK | High Dike's one-way approach (heading 134) meets the A52 at Cold Harbour; right is SW (the A52, scene name High Dike) towards the Somerby roundabout; white car from the SW in the near lane, going on to Bridge End Road (A52 NE); look left reason right. |
| 8 | somerby-roundabout | Minor | Fourth exit Somerby Hill, "that's to the right", right signal; black car from Somerby Hill passes the entry and leaves on Grantham Road (B1176), as said. But the entry (high-dike-9183142) has two lanes and no lane is asked (route 1 asks the right-hand lane at the same roundabout; HC 186), and the planned line stands 0.3 m right of the carriageway's centre, on the lane line. |

## WRONG (one line each: route-id / challenge-id: what is wrong, file:line)
- grantham-somerby-4 / new-beacon-mini: Harrowby Lane E is the first exit from Harrowby Lane W at the New Beacon Road mini-roundabout (scene arms 279, 79, 136, 224 deg), yet a left signal is marked serious ("There is no road to the left here"), failing a learner who signals left for the first exit per HC 186/188; src/decision/routes/granthamRoute4.ts:229-230.
## MINOR (one line each)
- grantham-somerby-2 / station-road-mini: the blue car is 12 m out on Station Road East (from the car's left), not yet on the mini-roundabout, while the texts say it "was already on the mini-roundabout" (granthamRoute2.ts:309, :315).
- grantham-somerby-4 / sandon-lights: state says "On Harrowby Road" at a point on Sandon Road, about 35 m past Harrowby Road's end (granthamRoute4.ts:38).
- grantham-somerby-4 / somerby-roundabout: two-lane entry, fourth exit (right), no lane asked and the line sits on the lane line; route 1 asks the right-hand lane at the same roundabout (granthamRoute4.ts:531).

---

# Birmingham Garretts Green (birmingham-garretts-green)
Routes: birmingham-garretts-green-1, birmingham-garretts-green-2, birmingham-garretts-green-3, birmingham-garretts-green-4
COUNTS: OK=29 Minor=2 Wrong=1

Method: each route's planned line was computed with `decisionPath` on its own scene (`public/scenes/birmingham-garretts-green-route-N.json.gz`; the four scenes have different origins). Stages were read from `DECISION_ROUTES` (after `withBeforeAfter`, `withTurnButtons` and the owner's rules). Roundabout arms were taken from `roundaboutRings` and the arm directions 30 to 80 m out; each road user's position at each `when` point was checked against the car's pause point and heading. No em dashes or en dashes in any of the four route files.

## birmingham-garretts-green-1
Route-level: Follows ROUTES.md (way out, Granby Avenue, Garretts Green Lane, Meadway roundabout, Meadway, Mackadown Lane under the bridge, The Radleys, Church Road roundabout, Sheldon Heath Road, Kenmure Road, Admington Road, Mickleton Avenue, Garretts Green Lane, Granby Avenue). The "30 mph" states match the scene on Garretts Green Lane and The Radleys. The scene has no limit for Mackadown Lane south of the bridge (`mackadown-lane-15122087`), where the pull-up says "at 30 mph". Meadway roundabout (ring at -448.9,-681.3), entry from Garretts Green Lane at 130 deg: Meadway west 210 (1), Lea Hall Road 333 (2), Meadway NE 20 (3).
| # | Challenge id | Verdict | Why |
|---|---|---|---|
| 1 | leave-test-centre | OK | The way out meets Granby Avenue (car heading 222). The orange car comes from the right (rel +72 deg, heading SE) in the near lane, then the blue car from the left (rel -70 deg, heading NW) in the far lane the car joins. The clear pause comes once the blue car has passed. |
| 2 | meadway-roundabout | OK | Third exit counted right (above). The black car enters from Meadway NE (57 deg) for Lea Hall Road and is on the ring at bearing 98 deg when the pause comes, before the car's entry. Pause 7.5 m outside the ring. |
| 3 | mackadown-lights | OK | Meadway W arm (car heading 72). Mackadown Lane goes out at 124 deg (right), East Meadway at 60 deg (ahead), Kitts Green Road at 297 deg. The grey car comes from East Meadway heading 250 and goes ahead. The car waits 9 m short of the junction centre. Lights held green. |
| 4 | mackadown-pull-up | OK | (517.1,19) is on the straight. No road ends within 70 m; the Tile Cross Road junction is 130 m back. The speed limit is not mapped (route-level note). |
| 5 | mackadown-move-off | OK | The cyclist is 17.8 m behind (rel 174 deg) at the check and 36 m ahead at the clear. |
| 6 | radleys-crossing | OK | Signal crossing `signal-1099342215` at (228.3,642.2), 29 m past Lychgate Avenue. Stop line (230.5,640.4) matches `lights`. The pedestrian crosses from the car's left (SE kerb) to the right. Known engine issue: the merge (beforeAfter.ts:25) drops the line stage's PED_HORN 'horn' rule (serious) in favour of the approach's HORN (feedback). |
| 7 | kenmure-emerge | OK | T at node (-20,486). From Kenmure Road (arm 240 deg), Admington Road N (336 deg) is left. The red car comes up Admington Road's SE arm (149 deg, from the right) round the bend and into the lane joined. Pause 9 m from the node. |
| 8 | mickleton-mini | OK | Mini `mini-149433645`. From Mickleton Avenue (146 deg), Garretts Green Lane SW (245 deg) is the first exit and Garretts Green Lane NE (43 deg) is to the right. The green car comes from the NE (rel +50 deg) and goes on SW past the car's entry, as the explain says ("towards Meon Grove"). |

## birmingham-garretts-green-2
Route-level: Follows ROUTES.md (Meadway roundabout first exit, Holbeach Road roundabout, the Meadway crossing, the Meadway / The Lea / Sheldon Heath Road lights, Queens Road, Sedgemere Road, Cockshut Hill, Garretts Green Lane, Sheldon Heath Road roundabout, Garretts Green Lane, Granby Avenue). The "30 mph" states on Meadway and Garretts Green Lane match the scene. Cockshut Hill has no mapped limit. Sheldon Heath Road ring (190.5,290.6): Garretts Green Lane SW 253, Hengham Road 291, Sheldon Heath Road NW 323, Hollyfaste Road 359, Garretts Green Lane NE 70, Sheldon Heath Road SE 132, Brinsley Road 191. The arms run out at: Garretts Green Lane SW 248, Hengham Road 283, Garretts Green Lane NE 78.
| # | Challenge id | Verdict | Why |
|---|---|---|---|
| 1 | granby-emerge | OK | From Granby Avenue (heading 285), right is north. The orange car comes south from the Meadway roundabout direction in the near lane (rel +63 deg), then passes to the left. Pause 7.6 m from the node. |
| 2 | meadway-crossing | OK | Signal crossing at (-159.5,-478.6), 170 m before the Meadway / The Lea lights, which Sheldon Heath Road joins from the south. Car's stop line (-156.7,-479.0) matches `lights`. The pedestrian goes from the south kerb (left) to the north. Known engine issue: the merge drops PED_HORN (beforeAfter.ts:25). |
| 3 | queens-lights | OK | Signals at (-691.6,-563.7). From Meadway (heading 294), Queens Road (200 deg) is left. The pedestrian crosses Meadway from the left kerb just past the stop line (-669.5,-548.5) on the red. On green: left mirror and a look left. |
| 4 | queens-mini | OK | Mini `mini-25523065`. From Queens Road N (19 deg), Sedgemere Road (108 deg) is the first exit (left). The green car comes up from Queens Road S (206 deg) and turns right round the disc into Sedgemere Road, so it passes the car's entry: give way (HC 188). |
| 5 | cockshut-pull-up | OK | (-401.8,339.7): no road ends within 70 m. |
| 6 | cockshut-move-off | OK | The cyclist is 18 m behind at the check and 36 m ahead at the clear. |
| 7 | sheldon-roundabout | Minor | Fourth exit counted right (Hengham, Sheldon Heath Road NW, Hollyfaste, Garretts Green Lane NE). The black car comes from Sheldon Heath Road SE and passes the car's entry to Sheldon Heath Road NW. But the exit is straight across: ring 253 to 70 deg is 177 deg round, and the arms' directions 248 to 78 deg are 190 deg round. So "that's to the right" (garrettsGreenRoute2.ts:476) and "Turning right at a roundabout" (:497) misdescribe a road that goes straight on. A signal right on approach is defensible only by the 12 o'clock rule. |
| 8 | granby-right | OK | Granby Avenue is the only road on the right between the instruction and the turn. The grey car comes south on Garretts Green Lane and goes ahead. The car waits 9 m short of the side road's centreline (acceptable). |

## birmingham-garretts-green-3
Route-level: Follows ROUTES.md (Meadway, Mirfield Road, the Lea Village roundabout, Lea Village, Kitts Green Road, the East Meadway lights, East Meadway, the Cooks Lane lights, Tile Cross Road, Shirestone Road, St Giles Road, Mackadown Lane, the lights again, Meadway, the Meadway roundabout first exit). The "30 mph" states match the scene on Mirfield Road, Kitts Green Road, East Meadway, Mackadown Lane (`431181881`) and Meadway. Lea Village ring (-818.3,-270.2), entry from Mirfield Road at 120 deg: Lea Village S 237 (1), Folliott Road 292 (2), Lea Village NE 48 (3).
| # | Challenge id | Verdict | Why |
|---|---|---|---|
| 1 | lea-village-roundabout | OK | Third exit counted right; the right signal is correct (288 deg round). The black car comes from Lea Village NE, about 5 m from entering, at 9 m/s, about 2.7 s from the car's entry: waiting is right. It then goes past to Lea Village S, as the explain says. |
| 2 | kitts-green-lights | OK | Same junction as route 1's challenge 3. From Kitts Green Road (heading 120), East Meadway (65 deg) is left. The pedestrian crosses Kitts Green Road from the left kerb just past the stop line (-169.5,-276.4) on the red. |
| 3 | east-meadway-crossing | Minor | Signal crossing at (80,-340). Car's stop line (77.3,-339.5) matches `lights`, and the pedestrian comes from the north kerb (left). But "by Kyngsford Road" (garrettsGreenRoute3.ts:228) is wrong as to place: Kyngsford Road joins 130 m back, and Birchtrees Drive joins 21 m before the crossing. Known engine issue: the merge drops PED_HORN (beforeAfter.ts:25). |
| 4 | cooks-lights | OK | Signals at (711.3,-499.4). From East Meadway (heading 77): Tile Cross Road is to the south (right), Cooks Lane ahead, Gressel Lane left. The grey car comes down Cooks Lane and goes ahead. The car waits 12.6 m past its stop line, in the junction. |
| 5 | shirestone-emerge | OK | From Shirestone Road (heading 217), right is NW along St Giles Road towards Mackadown Lane. The blue car comes from there in the near lane (rel +71 deg), then passes to the left. Pause 10 m from the node. |
| 6 | mackadown-pull-up | OK | (4,-165.4) on Mackadown Lane (30), 54 m past the St Giles Road / Mackadown Lane junction and about 150 m short of the lights. |
| 7 | mackadown-move-off | OK | The cyclist is 18 m behind at the check and 36 m ahead at the clear. |
| 8 | meadway-roundabout | OK | From Meadway NE (entry 57 deg), Garretts Green Lane (130 deg) is the first exit and the left signal is correct. The red car comes round from Lea Hall Road; when the pause comes it is on the ring at 350 deg, before the car's entry. It leaves at Garretts Green Lane. Pause about 10 m outside the ring (a little far back, not marked). |

## birmingham-garretts-green-4
Route-level: Follows ROUTES.md (Granby Avenue, Garretts Green Lane south over the Mickleton Avenue and Meon Grove minis, the Sheldon Heath Road roundabout, Hengham Road, Billingsley Road, Averill Road, Hengham Road, back). The "30 mph" states on Garretts Green Lane and Hengham Road match the scene. The ring and arms are as in route 2 (ring at -184.3,-334.4). Mini `mini-149433645`: Garretts Green Lane NE 43, Mickleton Avenue 146, Garretts Green Lane SW 245.
| # | Challenge id | Verdict | Why |
|---|---|---|---|
| 1 | granby-emerge | OK | From Granby Avenue (heading 278), left is south. The orange car comes south (rel +67 deg) into the lane the car joins. Pause 9 m from the node. |
| 2 | mickleton-mini-south | OK | From the NE arm, Mickleton Avenue is the first exit (103 deg round) and Garretts Green Lane SW the second (202 deg, ahead): no signal and an interior mirror are correct. The green car comes up from the SW arm (8 m/s, 16 m from the disc) and turns right round the disc into Mickleton Avenue, past the car's entry. |
| 3 | sheldon-roundabout-out | OK | From Garretts Green Lane NE (70 deg), the exits are Sheldon Heath Road SE (1), Brinsley (2), Garretts Green Lane SW (3), Hengham (4). The turn is 205 to 221 deg round, past 12 o'clock: the right signal and "to the right" are acceptable. The black car comes from Sheldon Heath Road NW and is on the ring at 8 deg, before the car's entry. It leaves at Sheldon Heath Road SE. |
| 4 | billingsley-pull-up | OK | (-588.6,-312.5). Newells Road joins 31 m behind and Westcott Road 43 m ahead, both on the far (right) side. |
| 5 | billingsley-move-off | OK | The cyclist is 18 m behind at the check and 33 m ahead at the clear. |
| 6 | averill-emerge | OK | From Averill Road (heading 38), right is SE towards the roundabout. The blue car comes NW along Hengham Road in the near lane (rel +76 deg), then passes to the left. Pause 9 m from the node. |
| 7 | sheldon-roundabout-back | Wrong | From Hengham Road (291 deg; arm runs out at 283), Garretts Green Lane NE (70 deg; arm at 78) is 139 to 155 deg round, before 12 o'clock. The car's own line goes from heading 94 in to 86 out: straight on. Yet the challenge is "right (third exit)" (garrettsGreenRoute4.ts:461-462). It requires a right signal (:485-486, "Turning right at a roundabout"; accepted :491). HC 186 says an intermediate or ahead exit needs no signal on approach, then a left signal after the exit before. So a correct learner gets a fault, and a misleading right signal is taught. Also, when the pause comes the red car is still on the Garretts Green Lane SW approach, 12 m outside the ring (point (-216.1,-323.6), r 33.6 m, :48). It is behind the learner's right shoulder (rel 112 deg), at 5 m/s, about 4.8 s from the car's entry. EXAMINER-RULES s.4 says a 4 to 6 s gap is "the learner's choice, never marked", yet going is marked dangerous ("coming round the roundabout", :503). The clear text "gone on round towards Sheldon Heath Road" (:519, :523) is also wrong: the car has passed Sheldon Heath Road and is heading for Garretts Green Lane. |
| 8 | mickleton-mini-north | OK | From the SW arm (245 deg), Garretts Green Lane NE is the first exit (158 deg round, slightly left): "first exit" and a left signal follow the first-exit convention, as ROUTES.md explains. The grey car comes out of Mickleton Avenue (on the right, 20 m from the disc at 8 m/s) and turns right round the disc past the car's entry. |

## WRONG (one line each: route-id / challenge-id: what is wrong, file:line)
- birmingham-garretts-green-4 / sheldon-roundabout-back: the exit from Hengham Road to Garretts Green Lane NE is straight on (139 to 155 deg round, car heading 94 in to 86 out). It is still marked as a right turn that needs a right signal on approach ("Turning right at a roundabout"), so a learner who follows HC 186 (no approach signal for an ahead exit) is faulted (garrettsGreenRoute4.ts:461-462, :485-486, :491, :493). Also, the red car the learner must give way to is still 12 m out on the previous arm's approach, about 4.8 s from the car's entry, behind the learner's right shoulder (BEFORE place :48), yet going is marked dangerous (:503).

## MINOR (one line each)
- birmingham-garretts-green-2 / sheldon-roundabout: Garretts Green Lane SW to NE is straight across (177 to 190 deg round), but the instruction says "that's to the right" and the fault text says "Turning right at a roundabout" (garrettsGreenRoute2.ts:476, :497). The right signal is borderline (12 o'clock).
- birmingham-garretts-green-3 / east-meadway-crossing: "by Kyngsford Road" (garrettsGreenRoute3.ts:228). Kyngsford Road is 130 m back, and Birchtrees Drive joins 21 m before the crossing.
- Engine-level note (known, not counted): the beforeAfter merge drops PED_HORN on radleys-crossing (route 1), meadway-crossing (route 2) and east-meadway-crossing (route 3) (beforeAfter.ts:25).
- Note, not counted: route 1's pull-up on Mackadown Lane south of the bridge and route 2's on Cockshut Hill say "at 30 mph", but the scene has no limit for either road.

---

# Chesterfield (chesterfield)
Routes: chesterfield-1, chesterfield-2
COUNTS: OK=13 Minor=2 Wrong=1

Checked against the scenes `chesterfield-route-1` and `chesterfield-route-2` (x east, z south: road centrelines, ring
segments, mini-roundabout arms, signal stop lines and crossings), the merged "before" stages (`withBeforeAfter`: the
`BEFORE` place replaces the approach place, so the "at 30 mph" approach states on Highfield Lane, Tapton View Road,
Saltergate and the Holywell approach are never shown) and the owner rules (`ownerRules.ts`: red-light stop, move-off
all round, Park for an automatic, no right positioning, and the pull-up "past / at the junction" choice removed for
both pull-ups, as neither is in `PULL_UP_JUNCTIONS` and neither passes a side road on the left after its instruction).
No em or en dashes in any learner-facing text of either route.

## chesterfield-1
Route-level: Follows its evidence roads (Sheffield Road, Peveril Road, Highfield Lane, Newbold Road, Tapton View Road) through the `through` points; Approach Road is the unnamed service way 98830428. Stated speeds: "30 mph" on Tapton View Road at the pull-up matches the scene (way 44660219); the "20 mph" on the Tapton View Road approach matches way 26456143 but is replaced by the merged state anyway. Highfield Lane and Newbold Road have no mapped limit; their "30 mph" states are only in the replaced approach places, so not shown. The Hazlehurst Lane and Peveril Road mini-roundabouts are driven through with no direction given (no challenge there).
| # | Challenge id | Verdict | Why |
|---|---|---|---|
| 1 | leave-test-centre | OK | Car heads E out of the service road; right is S; the orange car comes N in the near (west) lane, 1.6 m west of the centreline, 28 m away (about 3 s) at the pause; signal left, look right, give way is right. Old Sycamore Place joins 30 m N on the far side, as the look-left message says. |
| 2 | sheffield-roundabout | OK | Ring order from the Sheffield Road entry node (332.8,-215.3), clockwise: Peveril Road exit (330.1,-218.1), Peveril Road entry, Sheffield Road N exit, Lockoford Lane: Peveril Road is the 1st exit. Signal left (HC 186). The black car enters from Lockoford Lane and is on the ring about 20 m before the entry at the pause, then leaves N; stop about 3 m back from the ring's edge. |
| 3 | highfield-crossing | OK | Car westbound on the south side; stop 4.7 m before the stop line (along 379.1, crossing 375.3). Pedestrian from the north footway (4.2 m off) is 2.6 m north of the centreline at the red pause and 4.1 m south (on the footway) at the clear one, when the lights go green (`redNow`). Known beforeAfter.ts:25 issue: the line's `horn` (PED_HORN, serious) is dropped for the approach's feedback HORN. |
| 4 | newbold-mini | OK | Arms: Highfield Lane E (car's), Newbold Road NW, Newbold Road S; S is the 1st exit/left. Green car comes NW to S clockwise across the car's entry (north of the disc), 14.5 m from the centre (1.6 s) at the pause. Stop 14.4 m from the centre, about 5 m back from the 7 m circle; worth a look on the picture. |
| 5 | tapton-pull-up | OK | (-69,131.3) on the 30 mph Tapton View Road; Gloucester Avenue (left) 95 m behind, Highfield View Road (left) 127 m ahead; no side road within 80 m. The place choice is removed by the owner rules (instruction given 16 m past Gloucester Avenue). |
| 6 | tapton-move-off | OK | Cyclist comes E from behind, 2.9 m to the car's right, 15 m back at the check pause and 29 m ahead at the clear one; wait, then go after the all-round checks. |
| 7 | tapton-emerge | OK | Right turn from Tapton View Road (heading E) on to Sheffield Road S; blue car comes N in the near lane, 22 m (2.4 s) from the mouth at the pause, gone 36 m N at the clear one; look left message right (far lane from the left). Stop 9.4 m from the Sheffield Road centreline node. |
| 8 | approach-turn | OK | Car southbound 1.6 m east of the centreline, waiting 9 m short of the Approach Road node (front about 3 m before the mouth); grey car northbound 1.8 m west of the centreline, 41 m (4.5 s) away at the pause, past at the clear one; position-right removed by the owner rules. |

## chesterfield-2
Route-level: Follows its evidence roads (Sheffield Road, Holywell Street, Saltergate, Queen Street, Newbold Road) via the `through` points; St Margaret's Drive (one-way N from Saltergate) and Cross Street (one-way E) are driven in their permitted directions. Stated speeds shown (Sheffield Road "30 mph" at the pull-up and on the way to Approach Road) match the scene; Saltergate west of Clarence Road (way 44088306) and Newbold Road are unmapped but no speed is shown there (the "30 mph" approach states are replaced by the merged ones). ROUTES.md says the pull-up is 90 m north of the mini-roundabout; in the scene it is 160 m (not learner-facing).
| # | Challenge id | Verdict | Why |
|---|---|---|---|
| 1 | leave-test-centre | OK | Car heads E; turning right it joins the southbound (east) lane; green car comes S in that lane, about 15 m (1.7 s) from the mouth at the pause, gone 30 m S at the clear one; look both ways, signal right, give way is right. |
| 2 | holywell-mini | Wrong | Scene arms (mini 480.85,385.11): Sheffield Road at bearing 20 (car's entry), Holywell Street 139, Newbold Road 288; clockwise from the entry Holywell Street is the 1st exit, about 10 o'clock (a 61 degree left). HC 186: first exit, signal left. A left signal is marked serious with a false reason ("turning off before it": there is no exit before it), chesterfieldRoute2.ts:156-157. Geometry of the blue car (Newbold Road to Holywell Street across the entry, 2.5 s away) is right; the clear-stage stop is 17.5 m from the centre (about 8 m back from the circle). |
| 3 | saltergate-crossing | Minor | Car westbound on one-lane Saltergate, stop 2.5 m short of the stop line (along 8.51), crossing at along 13.5; pedestrian from the north (right) footway to the south footway (3.3 m off a 1.6 m half-width at the clear moment). But `where` names "the Station Road lights" (chesterfieldRoute2.ts:202): the crossing road is the unnamed B6543 in the scene and the evidence's Station Road is about 2 km NE at Whittington Moor. Known beforeAfter.ts:25 issue: the line's PED_HORN is dropped. |
| 4 | st-margarets-turn | Minor | Instruction right ("next road on the right": Clarence Road, passed first, is on the left and one-way away); car 1.1 m left of the centre, grey car eastbound at the mouth of St Margaret's Drive (2.6 m from its node) at the pause, so waiting is right. But the car waits 18.9 m east of St Margaret's Drive's node (-49.7,486.6) (chesterfieldRoute2.ts:38, :284), about 15 m short of the turn, not opposite it (HC 180). |
| 5 | queen-street-emerge | OK | Queen Street meets Newbold Road on its SW side; red car comes NW in the near lane, 15.7 m (1.7 s) away at the pause, gone at the clear one; look left message right. A crossroads in the scene (New Queen Street opposite), not mentioned but not marked. |
| 6 | sheffield-road-pull-up | OK | (467,225.1) on 30 mph Sheffield Road northbound, no side road within 50 m (Abercrombie Street 54 m ahead); place choice removed by the owner rules. |
| 7 | sheffield-road-move-off | OK | Cyclist comes N from 13 m behind, about 2.6 m to the right, and is 35 m ahead at the clear one; wait, then go. |
| 8 | approach-road-turn | OK | "Next road on the left": no road on the left between the instruction (z -138) and Approach Road. Pedestrian walks N up the west footway across the mouth: 2.1 m into the car's (south) lane of the 2.8 m half-width service road at the wait, at the far kerb line (2.9 m) at the clear one; give way to them (HC 170) is right. |

## WRONG (one line each: route-id / challenge-id: what is wrong, file:line)
- chesterfield-2 / holywell-mini: Holywell Street is the first exit of the 3-arm Holywell Cross mini-roundabout (about 10 o'clock), so a left signal is correct under HC 186, yet `signal-left` is a serious fault with the false reason "turning off before it", src/decision/routes/chesterfieldRoute2.ts:156-157 (explain :165 "no signal: you were going ahead").

## MINOR (one line each)
- chesterfield-2 / saltergate-crossing: `where` says "the Station Road lights"; no Station Road there (unnamed B6543 in the scene; the evidence's Station Road is at Whittington Moor), chesterfieldRoute2.ts:202.
- chesterfield-2 / st-margarets-turn: the wait in the road is 18.9 m short of St Margaret's Drive (node -49.7,486.6), not opposite the turn, chesterfieldRoute2.ts:38 and :284.
- (Notes, not counted) chesterfield-1 / newbold-mini and chesterfield-2 / holywell-mini clear stops are 14.4 m and 17.5 m from the mini-roundabout centres (5 to 8 m back from the give way line); highfield-crossing and saltergate-crossing lose PED_HORN to the known beforeAfter.ts:25 merge issue.

---

# Enfield (Innova Business Park) (enfield-innova)
Routes: enfield-innova-1, enfield-innova-2, enfield-innova-3, enfield-innova-4
COUNTS: OK=26 Minor=5 Wrong=1

Method: each route's planned line was computed with `decisionPath` on its own scene (`public/scenes/enfield-innova-route-N.json.gz`; each scene has its own origin, so coordinates differ between routes). Exits were counted from the scene's roundabout rings (arm bearings from the ring centre, clockwise, entries and exits of split arms paired by their far ends); mini-roundabout arms from the scene's `junctions`; lights and crossings from `signals` and `crossings`. Actor positions at each pause were taken from the `when` points against the actor paths. No em dashes (or en dashes) in any of the eight route files.

## enfield-innova-1
Route-level: Follows ROUTES.md (service road, Solar Way, Innova Way roundabout, Innova Way, Mollison Avenue south, Ordnance Road, Hertford Road, Totteridge Road, Mandeville Road, Hertford Road north, Mollison Avenue east, the Solar Way roundabout, Solar Way). Speed limits match the scene: Solar Way 20, Mollison Avenue 40 (30 by the Bullsmoor Lane lights); Ordnance, Totteridge and Mandeville Roads have no mapped limit, and the states give the car's speed (30, 30, 20), not a limit. Solar Way roundabout from the west arm (entry 283 deg): Mollison Avenue SE 93 (1, about 12 o'clock), Solar Way 164 (2, to the right): second exit, right lane, right signal correct. Innova Way roundabout from Solar Way (entry 360): Innova Way E 82 (1), Electric Avenue 176, Innova Way W 279. Note (not learner-facing): the black car's path (enfieldRoute1Paths.ts RING_CAR) ends on the ring at about 15 deg, just past the clear pause, rather than leaving by Mollison Avenue; ROUTES.md route 3's "as route 1's car goes ... from the west arm" is wrong (route 1's car enters from Solar Way).
| # | Challenge id | Verdict | Why |
|---|---|---|---|
| 1 | leave-test-centre | OK | Service road meets Solar Way from the east; left is south; brown car comes south from the roundabout (right) into the lane joined, 31 m off at the line; look left reason fair. |
| 2 | innova-roundabout | OK | First exit Innova Way east counted right; orange car enters from Innova Way west (on the right) and goes round past the car's entry to Innova Way east, 23 m off at the line; "20 mph" matches Solar Way's limit. |
| 3 | ordnance-lights | OK | Southbound Mollison Avenue (one lane each way on the approach), right into Ordnance Road across the northbound carriageway; car waits at (673.8,515.4), past the stop line and crossing, in the junction on green; blue car on the northbound carriageway going ahead (clear point north of the junction); HC give way to oncoming right. |
| 4 | ordnance-zebra | OK | Zebra `zebra-8490511035` on Ordnance Road 17 m east of Tysoe Avenue; pedestrian steps on from the south kerb (car's left), in the car's lane at the stop, 0.9 m past the far kerb at the clear pause. Merged 'horn' rules are both PED_HORN (beforeAfter.ts:25 issue harmless here). |
| 5 | totteridge-pull-up | OK | (-459.8,275) on Totteridge Road; no side road joins between Hertford Road (about 220 m back) and Mandeville Road; MSM, handbrake, neutral, cancel. |
| 6 | totteridge-move-off | OK | Cyclist 15 m behind at the check and passes on the right; mirror and blind spot, wait, then go. |
| 7 | mandeville-emerge | OK | Mandeville Road ends at a crossroads with Hertford Road (Holly Road opposite); right is NNE; red car comes SSW from the right in the near lane, 38 m off. |
| 8 | mollison-roundabout | OK | Second exit Solar Way, past 12 o'clock: right lane, right signal, left after the first exit (as the fault text says); black car enters from Solar Way and is at 255 deg, 15 m off, crossing the car's entry (283) at the line; "40 mph" matches. |

## enfield-innova-2
Route-level: Follows ROUTES.md (Solar Way, the Solar Way roundabout, Mollison Avenue west, the Bullsmoor Lane lights, Hertford Road / High Street north, the Monarchs Way roundabout, Monarchs Way, Eleanor Cross Road, Longcroft Drive, Berwick Close, Queen's Drive, and back). Limits match: Mollison Avenue 40/30, Hertford Road and High Street 30, Monarchs Way and Eleanor Cross Road 40; Longcroft Drive and Queen's Drive unmapped. "Approaching the lights at 30 mph" on Eleanor Cross Road (limit 40) is the car's speed, not a stated limit. Monarchs Way roundabout from High Street south (entry 249, exit pair 165/249): High Street north 285 (1, ahead), Monarchs Way 57 (2, about 2 o'clock from the arm's line): "turn right", right signal correct.
| # | Challenge id | Verdict | Why |
|---|---|---|---|
| 1 | leave-test-centre | OK | Right is north on Solar Way; green car comes up from the south (left) in the far lane the car joins, 15 m off; look both ways, signal, wait. |
| 2 | bullsmoor-lights | OK | Mollison Avenue westbound, right on to Hertford Road north at `signals-0`; red, then green; stop line (-532.8,401.5) just ahead of the stop. The four-lane approach's lane is not asked (no lane fault either). |
| 3 | monarchs-roundabout | OK | Exit order as above; black car enters from Monarchs Way (133), passes the car's entry at 161 deg, 16 m off, and leaves up High Street north, as the texts say; "30 mph" matches High Street. |
| 4 | britannia-crossing | Minor | Geometry right: eastbound carriageway (north half), stop line (119.7,-237.0), signal crossing 7 m past it; pedestrian crosses from the south (right) through the car's lane. But the known beforeAfter.ts:25 issue applies: approach 'horn' (HORN, feedback, enfieldRoute2.ts:296) keeps its id, so the line stage's PED_HORN (serious, :309) is dropped; horn at the crossing pedestrian is only feedback. |
| 5 | longcroft-pull-up | Minor | Stop (367.7,11.8) is fine (Fowley Close 56 m ahead, nothing nearer). But `where` "Longcroft Drive, past the bend by Alexandra Way" (enfieldRoute2.ts:335): Alexandra Way joins about 150 m back, before the bend, not by it. |
| 6 | longcroft-move-off | OK | Cyclist 13 m behind at the check, passes and goes on along Longcroft Drive. |
| 7 | queens-drive-emerge | OK | Queen's Drive meets Eleanor Cross Road at a T; left is west into the one-lane westbound carriageway; red car from the east (right), 17 m off, in that lane. It is on Eleanor Cross Road at the pause (Station Road begins 60 m east), so "coming along Station Road" is loose but not wrong. |
| 8 | hertford-zebra | Minor | Zebra `zebra-13279653031` on the southbound half, about 100 m south of Arlington Crescent; pedestrian from the east kerb (left). But the clear pause fires with the pedestrian at x=-519.6 (enfieldRoute2.ts:511), still in the offside lane of the car's half, 1 m short of the island (west edge -520.6), while the text says "across your lanes and on to the island" (:553) and waiting is marked undue hesitation. Retime to the island. |

## enfield-innova-3
Route-level: Follows ROUTES.md and the routepov counts (Mollison Avenue, Bullsmoor Lane, the A10, Hoe Lane, Hertford Road, Green Street). Limits: Mollison Avenue 30 by the Hertford Road lights ("30 mph" state matches), 40 at the Solar Way roundabout; Hoe Lane, Hertford Road here and Green Street unmapped. Solar Way roundabout from the Mollison Avenue SE arm (entry 149): Solar Way 164 is the first exit. ROUTES.md (not learner-facing) gives 95% overlap in its table and 99% from the checker (routeEvidence.json 0.99).
| # | Challenge id | Verdict | Why |
|---|---|---|---|
| 1 | leave-test-centre | OK | Right on to Solar Way; white van comes south from the roundabout (right) in the near lane the car crosses, 40 m off; different from routes 2 and 4 (car from the left). |
| 2 | bullsmoor-lights | OK | Mollison Avenue westbound, ahead into Bullsmoor Lane at the same lights as route 2 #2 (route 2 turns right); red then green; no signal; distractor texts name the right roads. |
| 3 | hoe-lane-pull-up | OK | (-574.9,158) on Hoe Lane; Mapleton Crescent and Crest Drive 61 m ahead, nothing behind within 70 m. |
| 4 | hoe-lane-move-off | OK | Silver car 36 m behind at 9 m/s at the check, passes; wait, then mirror and blind spot. |
| 5 | hoe-lane-emerge | OK | Hoe Lane meets Hertford Road from the west; right is SSW; blue car comes NNE from the right in the near lane, 38 m off. |
| 6 | hertford-mini | OK | `mini-12427532`: from Hertford Road north (16), ahead to Hertford Road south (189), Carterhatch Lane west (278) on the right; red car 15 m out on Carterhatch Lane, turning right round the north side across the car's entry. "Was there first" (enfieldRoute3.ts:428) is loose: the car was already at the line, but the red car is from the right and close, so giving way is right. |
| 7 | green-street-zebra | Minor | Zebra `zebra-18162212` 21 m before Mayfield Road; pedestrian from the north kerb (left), in the car's lane at the stop. But the clear pause (enfieldRoute3.ts:461) fires with the pedestrian 2.4 m south of the centreline, in the far lane 0.8 m from the kerb, still on this island-less crossing, while waiting is marked undue hesitation ("was across", :503). Retime to the kerb. |
| 8 | solar-roundabout | OK | First exit Solar Way, left signal; black car enters from the west arm, at 103 deg at the line (upstream of the car's entry at 149), passes it and leaves down Solar Way, as written. |

## enfield-innova-4
Route-level: Follows ROUTES.md (Solar Way, Mollison Avenue south, Green Street, the Goldsdown Road and Carterhatch Lane minis, Carterhatch Road, Brimsdown Avenue, Bell Lane, Eastfield Road, Hertford Road, Ordnance Road, Mollison Avenue north, Innova Way). Limits: Mollison Avenue 40 (the "40 mph dual carriageway" in the ordnance-lights speed-up text matches the limit; the map has it dual at the junction and single a short way north); Green Street, Hertford Road and Carterhatch Road unmapped; Bell Lane 20 (no challenge). Goldsdown mini (`mini-7446945`) arms: Green Street W 291 / E 112, Goldsdown Road N 18, Alma Road S 194. ROUTES.md (not learner-facing) says 75% overlap, the checker 81%.
| # | Challenge id | Verdict | Why |
|---|---|---|---|
| 1 | leave-test-centre | Minor | Geometry right (van comes up Solar Way from the south, left, into the far lane joined). But it repeats route 2 #1 (same way out, right turn, a vehicle from the left in the lane joined, same stages and texts): ROUTE_TEMPLATE_RULES section 5 ("a shared place tests something new"), and ROUTES.md's "Different from routes 1 to 3" does not mention it. |
| 2 | green-street-lights | OK | Southbound Mollison Avenue on the right-turn slip lane, right into Green Street at `signals-20`; red then green; looks across the northbound carriageway. The stop point (656.6,653.6) is about 3.9 m right of the shifted line (the car stops level with it). |
| 3 | goldsdown-mini | OK | Ahead west on Green Street; red car 15 m out on Goldsdown Road (right), turning right round the east side across the car's entry; "a left signal says Alma Road" correct. Same loose "was there first" (enfieldRoute4.ts:255) as route 3 #6. |
| 4 | carterhatch-mini | Wrong | From Hertford Road south, ahead. The grey car comes from the opposite (north) arm, not from the right, and at the line pause is at (-524.9,241.6) (enfieldRoute4.ts:41, :287), 29 m from the mini's centre (about 3.6 s at 8 m/s), not yet at the roundabout. Going is marked dangerous ("was at the mini-roundabout", :317; "there first", :323), though the learner is first at the line and HC 185/188 give priority to traffic from the right. |
| 5 | carterhatch-pull-up | OK | (19.8,264.3) on Carterhatch Road; The Hatch 96 m behind, The Sunny Road 114 m ahead, no other road joins. |
| 6 | carterhatch-move-off | OK | Silver car 35 m behind at the check, passes; wait, then mirror and blind spot. |
| 7 | brimsdown-emerge | OK | Carterhatch Road ends at a T with Brimsdown Avenue; left is north into the near lane; blue car from the south (right), 41 m off. |
| 8 | ordnance-lights | OK | Ordnance Road eastbound, left on to Mollison Avenue northbound at `signals-22`; stop line (1327.6,-946.9); red, then green; MSM with the signal before slowing. |

## WRONG (one line each: route-id / challenge-id: what is wrong, file:line)
- enfield-innova-4 / carterhatch-mini: at the line pause the grey car is 29 m up the opposite arm (about 3.6 s off), not on the mini and not from the right, yet going is marked dangerous and the text says it "was at the mini-roundabout" and "there first". Retime the pause to when it is circulating, or grade going as a judgement, not dangerous (src/decision/routes/enfieldRoute4.ts:41, :287, :317, :323).

## MINOR (one line each)
- enfield-innova-2 / britannia-crossing: beforeAfter.ts:25 drops the line stage's PED_HORN (serious) for the approach's HORN (feedback) with the same id, so horn at the crossing pedestrian is only feedback (enfieldRoute2.ts:296, :309).
- enfield-innova-2 / longcroft-pull-up: `where` "past the bend by Alexandra Way" (enfieldRoute2.ts:335); Alexandra Way is about 150 m back, before the bend.
- enfield-innova-2 / hertford-zebra: the clear pause fires with the pedestrian still in the car's half, 1 m short of the island, but the text says they are on the island and waiting is marked hesitation (enfieldRoute2.ts:511, :553).
- enfield-innova-3 / green-street-zebra: the clear pause fires with the pedestrian in the far lane 0.8 m from the kerb, still on the crossing, but waiting is marked hesitation (enfieldRoute3.ts:461, :503).
- enfield-innova-4 / leave-test-centre: repeats route 2's way-out scenario (right turn, vehicle from the left in the lane joined); ROUTES.md does not say what differs (ROUTE_TEMPLATE_RULES section 5).

---

# Birmingham (South Yardley) (birmingham-south-yardley)
Routes: birmingham-south-yardley-1, birmingham-south-yardley-2
COUNTS: OK=14 Minor=1 Wrong=1

Method: each route's planned line was computed with `decisionPath` on its own scene (`public/scenes/birmingham-south-yardley-route-N.json.gz`; the two scenes have different origins). Stages were read from `DECISION_ROUTES` (after `withBeforeAfter`, `withTurnButtons` and the owner's rules). Mini-roundabout and roundabout arms were taken from the scene's junctions and `roundaboutRings`, with the arm directions 15 to 80 m out. Each road user's position at each `when` point was checked against the car's pause point and heading. Side roads between each `instructAt` and its junction were listed from the road ends along the line. No em dashes or en dashes in either route file. Known engine issue (beforeAfter.ts:25) does not apply here: no merged stage pair has a clashing 'horn' rule with different faults (station-zebra has PED_HORN in both).

## birmingham-south-yardley-1
Route-level: Follows ROUTES.md (way out, Clay Lane north, Gilbertstone Avenue mini-roundabout, Gilbertstone Avenue, the Coventry Road lights, Coventry Road westbound, Clay Lane south past the test centre, Woodcock Lane North mini-roundabout, Clay Lane, Bosworth Road crossroads, Barn Lane, Richmond Road, Pierce Avenue, Lincoln Road North, Clay Lane, The Vineries, Woodcock Lane North, back in). Clay Lane by the test centre is 20 mph in the scene; no state claims a speed there. The "30 mph" states on Clay Lane south of Coventry Road, Barn Lane, Richmond Road, Pierce Avenue and The Vineries match the scene. The last 90 m of Gilbertstone Avenue before the lights (`gilbertstone-avenue-153203737`) has no mapped limit; the rest of it is 30, so "On Gilbertstone Avenue at 30 mph" (:37) is fair.
| # | Challenge id | Verdict | Why |
|---|---|---|---|
| 1 | leave-test-centre | OK | Way out meets Clay Lane heading 95 (east); left is north. The orange car comes north (heading 2) from the right (rel +76 deg, 36 m) in the northbound lane the car joins, and has passed (rel -83 deg) at the clear pause. |
| 2 | gilbertstone-lights | OK | Signal `signals-3`; Gilbertstone Avenue stop line (294.1,-620.5) matches `lights` (293,-621.5); car waits 6 m back. Left on to Coventry Road westbound (arm 328 deg). The pedestrian crosses the mouth from the car's left kerb on the red; at the clear pause they are 2.9 m right of the centreline, at the far kerb, so the left turn is clear. Red-light, horn (PED_HORN kept) and speed-up faults right. |
| 3 | clay-pull-up | OK | (-296.6,-558.8) on `clay-lane-4856827` (30 mph); no road ends within 80 m; Coventry Road junction 360 m behind. |
| 4 | clay-move-off | OK | Cyclist 20 m behind (rel 174 deg) at the check, 37 m ahead at the clear. |
| 5 | richmond-right | Wrong | "Take the next road on the right, please." (southYardleyRoute1.ts:321) is said at (282.3,488.8) (:322) on Barn Lane heading 110. Wentworth Road (`wentworth-road-11103476`, two-way, shares Barn Lane's node (293.0,494.2), leaves at 196 deg, on the right) joins 12 m later; Richmond Road (423.8,498.4) is 131 m further. The next road on the right is Wentworth Road. The decision itself is right: car 1.6 m left of the centreline, 11.6 m short of Richmond Road, grey car westbound in its own lane 29.5 m ahead, going on past Richmond Road and Wagon Lane. |
| 6 | pierce-right | Minor | Pierce Avenue leaves at 290 deg from node (287.1,934) (right of heading 204); no other road on the right after `instructAt`. The pedestrian walks along Richmond Road's far footway across the mouth (1.4 m into the lane the car enters at the pause, at the far kerb at the clear). Give way to them is right (HC 170). But the clear stage marks a minor for no `look-left` titled "No check ahead" (:444-445): for a right turn the oncoming traffic is ahead, not to the left, so the button graded does not match the check described. |
| 7 | pierce-emerge | OK | T with Lincoln Road North N (17 deg) and S (203 deg) from Pierce Avenue (110 deg). The red car comes south down Lincoln Road North in the near (east) lane, 1.65 m east of the centreline, 29 m away (rel +70 deg); passed (rel -74 deg) at the clear. Lincoln Road exists to the south, as the left-look message says. |
| 8 | vineries-mini | OK | Mini `mini-25549140`. From The Vineries (arm 110 deg, car heading 291), Woodcock Lane North N (2 deg) is right; Woodcock Lane North SW (219 deg) goes towards Oxford Drive. The green car comes down from the north arm, goes round clockwise (east side of the island) past the car's entry and out SW: give way (HC 188). Pause 11.9 m from the centre. |

## birmingham-south-yardley-2
Route-level: Follows ROUTES.md (way out right, Clay Lane south, Woodcock Lane North mini-roundabout, Bosworth Road crossroads, Barn Lane past Richmond Road and Wagon Lane, Lyndon Road, Ulleries Road mini-roundabout, Ulleries Road, Moordown Avenue, Castle Lane roundabout ahead, Highwood Avenue, Summerfield Road, Castle Lane, Ulverley Green Road mini-roundabout, Ulverley Green Road, Burlish Avenue roundabout, Station Drive, Station Drive mini-roundabout, Richmond Road, Lyndon Road mini-roundabout, Richmond Road, Barn Lane, Clay Lane, The Vineries, Woodcock Lane North, back in). Learner-facing "30 mph" states (Castle Lane) match the scene; Highwood Avenue, Summerfield Road and most of Lyndon Road are 20 mph and no state claims otherwise. Note (not shown to the learner): the ulleries-mini `approach` place says "at 20 mph" (:162) at a point on the 30 mph piece of Lyndon Road (the limit changes at (223.3,162.4)); `withBeforeAfter` replaces that place, so it is dead text. Likewise the castle-roundabout, moordown-right, station-zebra and barn-emerge `approach` states are replaced by the BEFORE places.
| # | Challenge id | Verdict | Why |
|---|---|---|---|
| 1 | leave-test-centre | OK | Way out heading 99; right is south. The blue car comes south from the Gilbertstone Avenue mini-roundabout (rel -84 deg, 44 m) in the southbound (far) lane the car joins; passed (rel +60 deg) at the clear. Look-left before waiting, look both ways before going: right. |
| 2 | ulleries-mini | OK | Mini `mini-25549171`. From Lyndon Road N (1 deg, car heading 183), Ulleries Road (93 deg) is the first exit, left. The green car comes from Lyndon Road SW (223 deg), goes clockwise round the north of the island (bearings 234 to 79) past the car's entry into Ulleries Road: give way (HC 188). 30 m away at the pause; on Ulleries Road at the clear. Pause 11.5 m from the centre. |
| 3 | moordown-right | OK | No road between `instructAt` (598.3,228.1) and Moordown Avenue (697.9,212.1), which leaves at 166 deg (right of heading 82). Car 1.2 m left of the centreline, 9 m short. White van westbound in its own lane 30 m ahead, going on along Ulleries Road; behind at the clear. |
| 4 | castle-roundabout | OK | Ring (711,620.2) r 26.1. From Moordown Avenue (349 deg), clockwise: Castle Lane E (111) first, Highwood Avenue (163) second, Castle Lane W (277) third. Second exit is straight ahead; no signal on approach (HC 186). The black car enters from Castle Lane W and is on the ring at bearing 311, 21.5 m away, coming past the car's entry; at the clear it is at bearing 59, going on to Castle Lane E. |
| 5 | castle-pull-up | OK | (276.2,852.8) on `castle-lane-37046772` (30 mph). Arundel Crescent (left, 114 deg) and Greyfort Crescent cross at (315.6,726), 132 m behind; Dene Court Road / Knightsbridge Road 80 m ahead. No road ends within 80 m. |
| 6 | castle-move-off | OK | Silver car 18 m behind (rel 170 deg) at the check, 27 m ahead at the clear. |
| 7 | station-zebra | OK | Zebra `zebra-409459750` at (-298.3,882.8) on Station Drive; car stops 7.4 m before its centre. The pedestrian goes from the left kerb across the zebra's centre to 5 m right of the centreline (far kerb) at the clear. Slow, give way, look both ways: right (HC 195). |
| 8 | barn-emerge | OK | Richmond Road meets Barn Lane at (128.9,-291), car 6 m short, heading 355; left is west. No road between `instructAt` and the end. The orange car comes west along Barn Lane from the right, 1.4 m south of the centreline (the near lane the car joins), 25.5 m away; passed (rel -77 deg) at the clear. |

## WRONG (one line each: route-id / challenge-id: what is wrong, file:line)
- birmingham-south-yardley-1 / richmond-right: "Take the next road on the right" is said at (282.3,488.8) on Barn Lane, 12 m before Wentworth Road (`wentworth-road-11103476`, two-way, joins on the right at (293.0,494.2)); Richmond Road is the second road on the right, 131 m further (southYardleyRoute1.ts:321-322). Say "second road on the right" or move `instructAt` past Wentworth Road.
## MINOR (one line each)
- birmingham-south-yardley-1 / pierce-right: the clear stage grades `look-left` as "No check ahead" along Richmond Road (southYardleyRoute1.ts:444-445); for a right turn the oncoming traffic is ahead, so the button does not match the check it describes.

---

# Cardiff (Llanishen) (cardiff-llanishen)
Routes: cardiff-llanishen-1 cardiff-llanishen-2 cardiff-llanishen-3 cardiff-llanishen-4
COUNTS: OK=29 Minor=1 Wrong=2

Method: I checked every pause point, actor "when" point, instruction point, exit count and turn side against the scene road data (public/scenes/cardiff-llanishen-route-N.json.gz; x is east, z is south, and headings are compass bearings) and against the car's planned line (decisionPath). I read the texts as beforeAfter.ts, turnButtons.ts and ownerRules.ts merge them. I worked out gaps from the actor paths at their set speeds and compared them with docs/EXAMINER-RULES.md section 4. No route or Paths file has an em dash or en dash. The scenes give 20 mph on every road a challenge uses (Wales default). No Llanishen pull-up is in PULL_UP_JUNCTIONS, so ownerRules removes the stop-at/past-junction choice from all four pull-ups.

## cardiff-llanishen-1
Route-level: Follows its roads (Parc Tŷ Glas, Tŷ Glas Avenue, Tŷ Glas Road, the Morrisons roundabout, Caerphilly Road, Heathwood Road, Cefn Carnau Road, St Isan Road, Heathway, Maes-y-coed Road, and home by Ashbourn Way and Malvern Drive). Every learner-visible speed is 20 mph, and that matches the scene. routeEvidence.json gives 0.99 share with 6 known; ROUTES.md still says 59% (stale doc, not counted).
| # | Challenge id | Verdict | Why |
|---|---|---|---|
| 1 | leave-test-centre | OK | Parc Tŷ Glas (one-way pair, northbound) meets Tŷ Glas Avenue at the signals at (96.5,-848.5), and the stop line is at (90.5,-834.9). Tŷ Glas Avenue goes west (311°), so the left turn is right. Red on approach, then the left mirror on green, is right. |
| 2 | morrisons-roundabout | OK | Going clockwise from the Tŷ Glas Road entry (85°), the first exit is Caerphilly Road (103°), so "first exit" with a left signal is right. The black car comes in from Thornhill Road (46°) and goes round across the entry to Beulah Road (250°). It is about 15 m (1.7 s) from the conflict at the pause and on Beulah Road at "clear". |
| 3 | birchgrove-lights | OK | The car is southbound on Caerphilly Road. The signal crossing (-262.9,838.6) is 3 m past the stop line and on the car's line before Heathwood Road (64°, on the left). The pedestrian walks east to west from the left kerb and is in the car's lane at the pause, then past the centreline at "clear". Giving way on green is right (HC 170). Heathwood Road does have its own signal crossing, as the text says. |
| 4 | heathwood-pull-up | OK | The stop at (72.1,649.1) is on the straight, about 90 m past Ton-yr-ywen Avenue and 67 m before St Anthony Road (on the right). Heathwood Road is 20 mph, as the visible state says. |
| 5 | heathwood-move-off | OK | The cyclist is 15.6 m behind (2.4 s) at "check" and 29 m ahead at "clear". Waiting, then the all-round checks, is right. |
| 6 | cefn-carnau-emerge | OK | Cefn Carnau Road meets St Isan Road (a through road, NE-SW) at (515.8,149.7), and the left turn takes SW. The orange car comes SW from the right in the lane the car joins, about 1.7 s away. No side road between instructAt and the end. |
| 7 | st-isan-emerge | OK | St Isan Road ends on Heathway (N-S) at (141.3,353). The right turn goes north. The blue car comes south from the right in the near lane, about 2 s away, and is past on the left at "clear". |
| 8 | caerphilly-right | OK | A signalled crossroads at (-370.8,-20.1): Caerphilly Road north (351°) is the right turn. The brown car comes out of Tŷ Wern Road opposite, eastbound, about 2.6 s from the car's turning path. Waiting in the junction is right. There is a signal crossing on Caerphilly Road north, as the check text says. |

## cardiff-llanishen-2
Route-level: Follows its roads (Parc Tŷ Glas, Tŷ Glas Avenue, the Fidlas Road mini-roundabout, Fidlas Road, the Rhydypenau roundabout, Heathwood Road, Heathway, St Isan Road, Maes-y-coed Road and back). Every learner-visible speed is 20 mph (Fidlas Road, Tŷ Glas Avenue), and that matches the scene. The known beforeAfter.ts:25 issue applies to tyglas-crossing (below). ROUTES.md's "33%, 2 of 8, NOT MET" is out of date against routeEvidence.json (0.99, 5 known), a doc issue not counted.
| # | Challenge id | Verdict | Why |
|---|---|---|---|
| 1 | leave-test-centre | OK | The same signals as route 1 (scene offset). Tŷ Glas Avenue east is the right turn, and nothing comes the other way (a T-junction). The state calls them "the Parc Tŷ Glas lights" and `where` calls them "the Tŷ Glas Avenue lights": both names fit the place. |
| 2 | tyglas-crossing | OK | The signal crossing at (-91.7,-696.5) has its stop line at (-96.1,-695.9). The pedestrian goes north to south (from the car's left), is in the car's lane at "line" and at the far kerb at "clear". Red, then green, as in redLightStop. Known issue: approach 'horn' (feedback) and line 'horn' (PED_HORN, serious) share an id, so the horn at the pedestrian is only feedback (beforeAfter.ts:25). |
| 3 | fidlas-mini | Minor | The geometry is right. The approach arm comes in from about 250° (heading about 70°), Fidlas Road east leaves at about 101 to 104°, about 30° right (the road ahead), and Fidlas Road NW is about 115° left. So "follow the road ahead" with no signal is fair. The red car comes from the right over the junction, about 1 s from the car's way. The wording teaches the wrong reason, though: the red car is still about 9 m from the disc (radius 7) at the pause, yet the explain says it "was there first" (cardiffLlanishenRoute2.ts:260). Its priority comes from being on the right. |
| 4 | rhydypenau-roundabout | OK | Going clockwise from the Fidlas Road entry (14°): Rhyd-Y-Penau Road (22°), Llandennis Road (116°), then Heathwood Road (203°), so "turn right, the third exit" with a right signal is right. The black car comes from Heathwood Road (278°) round across the entry, about 1 s away, and is on Llandennis Road at "clear". |
| 5 | heathway-turn | OK | Heathway is the first road on the right after instructAt (St Anthony Road, 40 m on, is on the left). The grey car is oncoming about 25 m (2.8 s) from the mouth of Heathway, under 5 s, and is past at "clear". |
| 6 | st-isan-emerge | OK | St Isan Road ends on Maes-y-coed Road at (-38.4,284), with St Cenydd Road staggered 6 m opposite. The right turn takes SE. The blue car comes NW from the right in the near lane, about 2 s away. "From the lights" (the Heathwood Road signals at (45.9,446.1)) is right. |
| 7 | fidlas-pull-up | OK | The stop at (441,-320.1) is 150 m past Three Arches Avenue (on the left) and 104 m before Fidlas Avenue (on the right), on the straight. The visible state says 20 mph, which is right. |
| 8 | fidlas-move-off | OK | The cyclist is 14 m behind (2.1 s) at "check" and 28 m ahead at "clear". |

## cardiff-llanishen-3
Route-level: Follows its roads (Lambourne Crescent, Parc Tŷ Glas east side, Tŷ Glas Avenue, Tŷ Glas Road, the Heol Hir roundabout, Station Road, Fidlas Road, the mini-roundabout (not scored), Tŷ Glas Avenue, Parc Tŷ Glas). The scene gives every road as 20 mph. Two approach states say "30 mph" (cardiffLlanishenRoute3.ts:397 and 463), but BEFORE replaces both places, so learners never see them (not counted). The known beforeAfter.ts:25 issue applies to avenue-crossing.
| # | Challenge id | Verdict | Why |
|---|---|---|---|
| 1 | lambourne-emerge | OK | Lambourne Crescent ends on Parc Tŷ Glas (W-E) at (-128.7,346.7), and the right turn goes east. The white car comes west from the right in the near lane, about 3.3 s from the crossing point (under 5 s), and is past on the left at "clear". |
| 2 | avenue-emerge | OK | Parc Tŷ Glas (east side) ends on Tŷ Glas Avenue at (-60.8,-87.3). Earlswood Road is behind instructAt. The blue car comes west from the right into the lane the car joins, about 3 s away (under 4 s). |
| 3 | heol-hir-roundabout | OK | Three arms. Going clockwise from the Tŷ Glas Road entry (295°), Heol Hir out (333°) is first and Station Road out (86°) second. Station Road runs out at about 90 to 110° from the centre against an approach heading of about 65°, so it is the road ahead; "second exit", no signal, left after Heol Hir is right. The black car comes from Station Road round across the entry, about 2.8 s away. |
| 4 | fidlas-pull-up | OK | The stop at (346,-372.4) is 52 to 60 m past the Station Road junction. The Close (left) node is 20.6 m ahead, which puts the car's front about 15 m from its mouth: clear of HC 243's 10 m. |
| 5 | fidlas-move-off | OK | The cyclist is 15.9 m behind (2.4 s) at "check" and 17 m ahead at "clear". |
| 6 | avenue-crossing | OK | The signal crossing at (423.3,-146.1) has its westbound stop line at (427.3,-146.6). The pedestrian goes from the south (left) kerb, is in the car's lane at "line" and past the far lane at "clear". Known issue: the 'horn' ids collide, so the horn at the pedestrian is only feedback (beforeAfter.ts:25). |
| 7 | parc-left | OK | Parc Tŷ Glas is the only road on the left between instructAt (23.7,-91.5) and the junction. The pedestrian crosses its mouth (z -78) in the lane the car turns into at "line" and is past the west kerb at "clear". Giving way to them is right (HC 170). |
| 8 | lambourne-left | Wrong | The instruction is wrong for the layout. instructAt (-56.2,322.1) is on Parc Tŷ Glas southbound. Cleeve Drive (cleeve-drive-25099877, two-way) leaves on the left at the bend at (-61.8,332.9), 11 m on (bearing 104° against the car's 190°). Lambourne Crescent is the road after that, about 67 m further on (-128.7,346.7). "Take the next road on the left, please." (cardiffLlanishenRoute3.ts:520-521) sends the learner into Cleeve Drive. The rest is right: the pedestrian across the mouth, giving way, looking in. |

## cardiff-llanishen-4
Route-level: Follows its roads (Lambourne Crescent, Parc Tŷ Glas west side, Tŷ Glas Avenue, Tŷ Glas Road, the Morrisons roundabout, Thornhill Road, Heol Llanishen Fach, Heol y Deri, Beulah Road, back by Ashbourn Way and Malvern Drive). Every road at a challenge is 20 mph in the scene (Thornhill Road and Heol y Deri are 30 mph only well away from the challenges), and no learner text states a limit. ROUTES.md says "right at the lights on to Tŷ Glas Avenue", but the line turns left there, as route 1 does (doc only, not counted).
| # | Challenge id | Verdict | Why |
|---|---|---|---|
| 1 | lambourne-emerge | OK | The left turn on to Parc Tŷ Glas goes west. The white car comes west from the right into the lane the car joins, 3.7 s from the merge point (under 4 s). |
| 2 | morrisons-roundabout | OK | Going clockwise from the Tŷ Glas Road entry: Caerphilly Road, Beulah Road, then Thornhill Road, so "turn right, the third exit" with a right signal is right. Thornhill Road leaves about 105° right of the approach. The black car from Thornhill Road crosses the entry about 1.5 s away. |
| 3 | thornhill-zebra | OK | The zebra is at (163.1,-218.7) on the 20 mph part of Thornhill Road. The pedestrian comes from the left (west) and is in the car's lane at "zebra", then past the far lane at "clear". |
| 4 | deri-emerge | Wrong | The geometry and wording are right: a T at (-873.8,-68.4), left on to Heol y Deri SE, with the blue car from the right in the lane joined. But at the pause the blue car is 45 m away at 9 m/s. Along its path it is about 45.6 m (5.1 s) from where the car's line joins its lane. In docs/EXAMINER-RULES.md section 4, 4 to 6 s for a left turn is "the learner's choice, never marked". Yet "go" is marked dangerous, "was close" (cardiffLlanishenRoute4.ts:309-310, when point at lines 41 and 284). This marks a learner who takes a gap the rules allow. |
| 5 | deri-pull-up | OK | The stop at (-644.9,237.3) is on the straight, about 70 m past the zebra and Lôn Ucha (on the right) and 42 m before Maes y Deri (on the left). |
| 6 | deri-move-off | OK | The cyclist is 16 m behind (2.5 s) at "check" and 17 m ahead at "clear". |
| 7 | beulah-roundabout | OK | Going clockwise from the Beulah Road entry: Thornhill Road, then Tŷ Glas Road (heading about 64°, straight on), so "second exit", no signal, left after Thornhill Road is right. The grey car comes from Caerphilly Road across the entry, about 1 s away. |
| 8 | lambourne-right | OK | Lambourne Crescent is the first road on the right after instructAt (Cleeve Drive comes after it). The silver car is oncoming 4.0 s from the mouth (under 5 s), and is past at "clear". |

## WRONG (one line each: route-id / challenge-id: what is wrong, file:line)
- cardiff-llanishen-3 / lambourne-left: "Take the next road on the left, please." is given 11 m before Cleeve Drive, which leaves Parc Tŷ Glas on the left at (-61.8,332.9). Lambourne Crescent is the road after it, so the instruction sends the learner into Cleeve Drive (cardiffLlanishenRoute3.ts:520-521; scene road cleeve-drive-25099877).
- cardiff-llanishen-4 / deri-emerge: "go" is marked dangerous with the blue car about 5.1 s (45 m at 9 m/s) from the joining point. That is inside the 4 to 6 s band EXAMINER-RULES section 4 says is never marked for a left turn (cardiffLlanishenRoute4.ts:309-310, when point at lines 41 and 284).
## MINOR (one line each)
- cardiff-llanishen-2 / fidlas-mini: the explain says the red car "was there first" (cardiffLlanishenRoute2.ts:260; the fault at line 254 says "was at the mini-roundabout"), but it is about 2 m short of the junction circle at the pause. Its priority comes from being on the right.
- Not counted: the hidden "30 mph" approach states on route 3 (lines 397 and 463; the scene is 20 mph). The stale ROUTES.md notes: route 2 overlap, route 4 "right at the lights". The shared move-off template grades a missed blind spot as serious when nobody is near, where EXAMINER-RULES says driving fault (all four move-offs). The known 'horn' id collision on route 2 tyglas-crossing and route 3 avenue-crossing.

---

# Bletchley (bletchley)
Routes: bletchley-1, bletchley-2, bletchley-3, bletchley-4
COUNTS: OK=23 Minor=7 Wrong=2

Method: each route's planned line was computed with `decisionPath` on its own scene (`public/scenes/bletchley-route-N.json.gz`; the four scenes have different origins, so coordinates differ between routes). Stages were read from `DECISION_ROUTES` (after `withBeforeAfter` and `withTurnButtons`). Roundabout exits were counted from the scene's ring segments (bearings from the ring centre, clockwise, 0 = north); side roads between each instruction and its junction were listed from road ends near the line; each pause was checked against where the scripted road user actually is on its path at that moment. No em dashes in any of the eight route files. Template note, not counted below (shared with other centres, the owner's call): every move-off "clear" stage grades a missed blind-spot check as serious with nobody near (bletchleyRoute1.ts:295, bletchleyRoute2.ts:438, bletchleyRoute3.ts:494, bletchleyRoute4.ts:239); EXAMINER-RULES section 2 (Moving off) makes that a driving fault. Code comments in routes 3 and 4 still say "Bedonwell Road" (bletchleyRoute3.ts:64, bletchleyRoute4.ts:65 and both Paths files, copied from Belvedere); not learner-facing.

## bletchley-1
Route-level: Follows ROUTES.md (way out, Wilton Avenue, Church Green Road, mini-roundabout ahead into Rickley Lane, Whalley Drive, Sherwood Drive, roundabout, Buckingham Road, Cottingham Grove round, Buckingham Road, Church Green Road, Wilton Avenue). Speed limits match: Whalley Drive, Sherwood Drive, Buckingham Road and Cottingham Grove are 30 in the scene; Church Green Road and Rickley Lane have none mapped. Sherwood Drive roundabout (ring r 9.7 m, separate entry and exit ends): from Sherwood Drive (entry 7 deg) the exits are Buckingham Road east 31 (1), Water Eaton Road 113 (2), Buckingham Road west 194 (3); arm axes put Buckingham Road west 266 deg round from the entry, so right and third exit are both correct.
| # | Challenge id | Verdict | Why |
|---|---|---|---|
| 1 | leave-test-centre | OK | Car at the way out heading 281; left is south towards Church Green Road; brown car comes south down Wilton Avenue (from the right) in the near lane, 12 m off (1.2 s) at the decision. |
| 2 | rickley-mini | OK | Mini `mini-21585897`: entry Church Green Road east (104), Rickley Lane 303 is ahead (+199 round), Church Green Road west 215 is left; red car comes from Rickley Lane (the arm on the right) round past the car's entry to Church Green Road west. No signal, interior mirror: right. |
| 3 | whalley-pull-up | OK | (-150.4,-365.9) on Whalley Drive (30), 46 m past the Whalley Drive spur on the right; nothing joins within 15 m ahead. |
| 4 | whalley-move-off | OK | Cyclist 12.7 m behind at the check and 30 m ahead at the clear; mirror, blind spot, wait, then go. |
| 5 | sherwood-turn | OK | Sherwood Drive is the first road on the right after the direction (none between); grey car oncoming down Whalley Drive, 20 m (2.2 s) off. The car waits 10 m short of the junction node, acceptable. |
| 6 | jemima-crossing | OK | `signals-3` at (299,20) on Sherwood Drive (30); car stops 4.5 m before it; pedestrian crosses from the west (far) kerb across the car's lane and is at the east kerb at the clear. Engine issue applies: the merge drops the line's PED_HORN (serious) because the approach also has a rule 'horn' (beforeAfter.ts:25). |
| 7 | sherwood-roundabout | OK | Third exit right (see route-level); black car enters from Buckingham Road west (284) and passes the car's entry to Buckingham Road east; texts name the roads right. |
| 8 | cottingham-emerge | OK | End of Cottingham Grove 6 m ahead of the stop; right is east; blue car comes west along Buckingham Road from the right in the near lane (the one crossed), 2.5 s off; look left for the far lane. |

## bletchley-2
Route-level: Follows ROUTES.md (Church Green Road, Buckingham Road, Brunel roundabout, V7 Saxon Street, Princes Way roundabout, Princes Way, Queensway mini, Findlay Way, Oliver Road, Osborne Street, Duncombe Street, Locke Road, Buckingham Road, Church Green Road). Speed limits match (Buckingham Road, Saxon Street, Princes Way, Findlay Way 30; Duncombe Street 20, not stated anywhere). Princes Way roundabout (ring r 26 m, all six ring ways of OSM 1880425 and 1164011020-1164140569 in the scene): only three arms, V7 Saxon Street south (exit 151, entry 222), V7 Saxon Street north (exit 322, entry 41) and Princes Way (exit 61, entry 115). From the Saxon Street south entry the exits are Saxon Street north 322 (1) and Princes Way 61 (2); the planned line passes one exit and takes the second.
| # | Challenge id | Verdict | Why |
|---|---|---|---|
| 1 | church-green-emerge | OK | End of Church Green Road at Buckingham Road (stop 9 m from the node); left is east; blue car comes east along Buckingham Road from the right into the near lane, 36 m (3.1 s) off. Downing Close (left, just after the direction) is a side road, not the end of the road. |
| 2 | princes-way-roundabout | Wrong | "turn right, the third exit" (bletchleyRoute2.ts:147, also :146 and ROUTES.md:119): Princes Way is the second exit on the scene's layout (see route-level), so a learner counting exits is told the wrong one. Right signal is correct (Princes Way is 261 deg round from the entry axis). Black car from Princes Way past the car's entry to Saxon Street north is right. |
| 3 | princes-crossing | OK | `signals-5` at (406.2,-347.1) on Princes Way (30); car stops 7.6 m before; pedestrian from the north (near) kerb across the car's lane, at the far kerb at the clear. Engine issue applies: PED_HORN dropped by the merge (beforeAfter.ts:25). |
| 4 | queensway-mini | OK | Mini `mini-1218040136`: entry Princes Way (356), Findlay Way 163 is ahead, Queensway 76 left, Elizabeth Square 231 (one-way into the mini) on the right; red car from Elizabeth Square goes round past the car's entry to Queensway. |
| 5 | findlay-pull-up | OK | (419.4,12) on Findlay Way (30), 73 m past Westfield Road and 47 m before Brooklands Road; no cars parked there. |
| 6 | findlay-move-off | OK | Cyclist 17.7 m behind at the check, 29.5 m ahead at the clear. |
| 7 | duncombe-emerge | Minor | Direction, side and the grey car (from the right, southbound in the near lane) are right. But the stop (117.2,236) (bletchleyRoute2.ts:45, :465) is 16.0 m from the Osborne Street / Duncombe Street node (101.8,240.5), about 10 m behind where the give way line would be; the grey car passes 14 m from the car. Other emerges on these routes stop 5 to 9 m from the node. |
| 8 | church-green-turn | OK | Church Green Road is the first road on the right (none between); orange car oncoming east along Buckingham Road, 30 m (2.7 s) off; car waits 6.8 m from the node. |

## bletchley-3
Route-level: Follows ROUTES.md (way out, Wilton Avenue, Church Green Road, mini left, Church Green Road west, Shenley Road, the two minis, Newton Road, Shelley Drive, Milton Grove, Buckingham Road, Church Green Road, Wilton Avenue). Speed limits match (Shenley Road and Buckingham Road 30; Church Green Road, Newton Road, Milton Grove none mapped). Docs: ROUTES.md says the pull-up is "on the stretch west of Cottingham Grove's end"; it is 34 m east of Cottingham Grove's west end. "Take the next road on the left" (church-green-left) is right: Cottingham Grove's east end, 6 m after the direction, joins on the right.
| # | Challenge id | Verdict | Why |
|---|---|---|---|
| 1 | leave-test-centre | Minor | Geometry right (left is south; white van from the north in the near lane, 3.4 s off). But it repeats route 1's scenario at the same junction (vehicle from the right, give way), and ROUTES.md does not say what differs (ROUTE_TEMPLATE_RULES section 5). Explain ungrammatical: "the white van was coming down Wilton Avenue from the right was close" (bletchleyRoute3.ts:124). |
| 2 | rickley-mini-left | OK | Same mini; from Church Green Road east (104), Church Green Road west (215) is the first exit, left; red car from Rickley Lane (on the right) goes round past the car's entry to the same exit. |
| 3 | shenley-road-left | Minor | Correct: end of Church Green Road 5 m ahead, left is south, blue car comes south down Shenley Road into the near lane. Explain ungrammatical: "the blue car was coming down Shenley Road from the right was close" (bletchleyRoute3.ts:254). |
| 4 | shelley-drive-left | Minor | Shelley Drive is the next road on the left (none between). But at the decision (when (-366.9,159.8), bletchleyRoute3.ts:45) the walker is 2.8 m from Shelley Drive's centreline with a 3.0 m half-width, about to step off the far edge, so "dangerous" for going (:310) is marked as they finish crossing; and the path (:71) runs 11.8 m from Newton Road's centreline, 6 m behind the footway line, against a house front. Routes 3 #8 and 4 #5 pause with the walker mid-mouth. |
| 5 | buckingham-road-right | Minor | Correct: end of Milton Grove 5 m ahead, right is east, grey car comes west along Buckingham Road (near lane), 3.3 s off; look left for the far lane. Text: "close, close." (bletchleyRoute3.ts:373) and "was coming along ... from the right was close, close." (:379). |
| 6 | buckingham-pull-up | OK | (172.8,-54) on Buckingham Road (30), 34 m past Cottingham Grove's west end (on the right); nothing ahead within 15 m. |
| 7 | buckingham-move-off | OK | Cyclist 20 m behind at the check, 34 m ahead at the clear. |
| 8 | church-green-left | OK | Church Green Road leaves north (left of heading 74); walker crosses its mouth from the east and is on its centreline at the decision; car waits 13 m short of the node. |

## bletchley-4
Route-level: Follows ROUTES.md (way out, Church Green Road, mini ahead, Rickley Lane, Whaddon Way mini, Whaddon Way, Warwick Road, Lancaster Gate, Tattenhoe Lane, Buckingham Road, Shenley Road, Church Green Road, mini right, Wilton Avenue). Speed limits match (Whaddon Way, Buckingham Road, Shenley Road 30; Rickley Lane, Church Green Road none mapped). Note: the white car (rickley-mini-right) drives over the mini's disc centre (passes 1.6 m from it), not round it.
| # | Challenge id | Verdict | Why |
|---|---|---|---|
| 1 | leave-test-centre | Minor | Geometry right, but the same scenario as route 1 #1 and an exact copy of route 3 #1 (same timings, silver van for white), with nothing in ROUTES.md on what differs (ROUTE_TEMPLATE_RULES section 5). Explain ungrammatical: "the silver van was coming down Wilton Avenue from the right was close" (bletchleyRoute4.ts:124). |
| 2 | rickley-pull-up | OK | (295.6,9.4) on Rickley Lane, 73 m past the mini and 39 m before Corrigan Close. |
| 3 | rickley-move-off | OK | Cyclist 19 m behind at the check, 35 m ahead at the clear. |
| 4 | whaddon-mini-left | OK | Mini `mini-254111524`: from Rickley Lane (125), Whaddon Way south-west (224) is the first exit, left; red car from Whaddon Way north (24, on the right) goes ahead past the car's entry; no other junction after the direction. |
| 5 | warwick-road-left | OK | Warwick Road is the first road on the left after the direction (Cam Court is on the right); walker crosses its mouth and is 1.1 m from its centreline at the decision. |
| 6 | buckingham-road-left | Minor | Correct: left is east, blue car comes east along Buckingham Road from the right into the near lane, 3.3 s off. Explain ungrammatical: "the blue car was coming along Buckingham Road from the right was close" (bletchleyRoute4.ts:424). (Tattenhoe Lane's end node is 5.9 m short of Buckingham Road's centreline, so the car waits 11.7 m from it, a little back from the line.) |
| 7 | church-green-right | Wrong | The grey car never comes near the junction. SHEN_CAR (bletchleyRoute4Paths.ts:11) runs west along Church Green Road and ends at (-31.8,202.8), 149 m east of the end of Shenley Road. At the decision (when (-2.0,199.2), bletchleyRoute4.ts:456) it is 179 m away, about 20 s at its 9 m/s. So going is a safe gap (EXAMINER-RULES section 4: 8 s or more is expected), but it is marked dangerous ("close, close.", :482). At the clear (:457) the car is at its path end, still 149 m away, and the text says it "had gone by" (:488). Direction and side are right (right is east, traffic from the east). |
| 8 | rickley-mini-right | OK | From Church Green Road west (215), Church Green Road east (104) is the second exit, right; white car comes from Church Green Road east (the arm on the right) across in front of the car (2.8 m off) into Church Green Road west; giving way is right (HC 188). |

## WRONG (one line each: route-id / challenge-id: what is wrong, file:line)
- bletchley-2 / princes-way-roundabout: "turn right, the third exit" (bletchleyRoute2.ts:147, :146; ROUTES.md:119), but the Princes Way roundabout has three arms in the scene (all six OSM ring ways present). From V7 Saxon Street south, Princes Way is the second exit (Saxon Street north 322 deg, then Princes Way 61 deg). It should say "the second exit".
- bletchley-4 / church-green-right: the grey car's path (bletchleyRoute4Paths.ts:11) ends 149 m short of the junction. At the decision it is 179 m (about 20 s) away (bletchleyRoute4.ts:456), yet going is marked dangerous (:482) and the clear text says it "had gone by" (:457, :488). The path needs to run on past the end of Shenley Road, with the pause set about 30 m out.

## MINOR (one line each)
- bletchley-2 / duncombe-emerge: stop 16 m from the junction node, about 10 m behind the give way line; the grey car passes 14 m away (bletchleyRoute2.ts:45, :465).
- bletchley-3 / leave-test-centre: repeats route 1's way-out scenario, with nothing in ROUTES.md on what differs; explain ungrammatical (bletchleyRoute3.ts:124).
- bletchley-3 / shenley-road-left: explain ungrammatical (bletchleyRoute3.ts:254).
- bletchley-3 / shelley-drive-left: walker almost across (2.8 m of a 3.0 m half-width) when "go" is marked dangerous; walker's path 6 m behind the footway line (bletchleyRoute3.ts:45, :71, :310).
- bletchley-3 / buckingham-road-right: "close, close." and ungrammatical explain (bletchleyRoute3.ts:373, :379).
- bletchley-4 / leave-test-centre: copy of route 3 #1 and the same scenario as route 1 #1; explain ungrammatical (bletchleyRoute4.ts:124).
- bletchley-4 / buckingham-road-left: explain ungrammatical (bletchleyRoute4.ts:424).

---

# Chertsey (London) (chertsey-london)
Routes: chertsey-london-1 chertsey-london-2
COUNTS: OK=13 Minor=3 Wrong=0

Method: both route files and their Paths files read in full; every pause, instruction point and actor path checked
against the scene road geometry (public/scenes/chertsey-london-route-N.json.gz: centrelines, one-way flags, OSM
maxspeed, signals, crossings, mini-roundabouts; x east, z south; scene 2 is scene 1 shifted +350,+250). Roundabout
exits counted clockwise on the ring ways. Merged stages (beforeAfter.ts), turnButtons.ts and ownerRules.ts taken into
account. No em dashes in either route file or its paths.

## chertsey-london-1
Route-level: follows its evidence roads (routeEvidence 0.88, 6 known; ROUTES.md itself notes Station Road is matched by name only, about 77% on the evidence's own roads). Every speed stated (30 mph Bell Bridge Road, Heriot Road, London Street, Free Prae Road; 20 mph Guildford Street) matches the scene's OSM maxspeed. Ends on the way in where it started.
| # | Challenge id | Verdict | Why |
|---|---|---|---|
| 1 | leave-test-centre | OK | Way out (driving-test-centre-162180659) meets Hanworth Lane heading SSW; right is west towards The Knoll; orange car comes east from The Knoll in the near lane, 38 m off at the pause, and is past at "clear". |
| 2 | pyrcroft-roundabout | OK | Entry bell-bridge-road-332477832 joins the ring at (-368.1,-118.8); clockwise exits: Pyrcroft Road W (1st), Cowley Lane N (2nd), Pyrcroft Road E (3rd): "third exit, right" is right. Black car enters from Pyrcroft Road E and crosses the entry to the west exit. The A320 slip leaves at z -58, before the instruction point, and is not a ring exit. |
| 3 | curfew-mini | OK | Mini-1687315827: car on one-way Guildford Street (bearing ~40), exit Guildford Street NE at ~57 (ahead, no signal), Curfew Bell Road on the left; red car from the NE arm turns right into Curfew Bell Road, passing the south side of the disc across the car's entry: give way is right. 20 mph matches. |
| 4 | heriot-crossing | OK | signals-7 signal crossing on Heriot Road (30 mph) 30 m past Beomonds Row; pedestrian starts on the car's left; stop 5 m short of the crossing. Known beforeAfter.ts:25 issue applies: line-stage 'horn' (PED_HORN, serious) is dropped behind the approach 'horn' (feedback). |
| 5 | pound-turn | OK | Pound Road (one-way 681700654 out of the junction) is south, on the right of eastbound London Street; grey car on westbound Bridge Road 681700652 crosses the turn path; no road on the right between the instruction point (381.5,-329.2) and the junction (Drill Hall Road is at x 339, before it). |
| 6 | free-prae-pull-up | OK | Stop (374.8,-21.5) on Free Prae Road (30 mph), 62 m past the Free Prae Road spur, 29 m short of Fairway (left), nothing opposite; not in PULL_UP_JUNCTIONS so the place buttons are removed by the owner rule. |
| 7 | free-prae-move-off | OK | Cyclist 20 m behind at "check", 18 m ahead at "clear"; wait then go with the owner's all-round routine. |
| 8 | slip-emerge | OK | Guildford Road slip (one-way 162180615/332217993) meets southbound Bell Bridge Road at (-390.1,175.2) heading west: left turn, traffic from the right (north); blue car comes down Bell Bridge Road through the held-green crossing lights. |

## chertsey-london-2
Route-level: follows its evidence roads (routeEvidence 0.89, 4 known). Speeds stated (30 mph Bell Bridge Road and Chilsey Green Road, 20 mph Abbots Way) match the scene. Shares the way out and Guildford Road / The Knoll roundabout with route 1, taken from different arms.
| # | Challenge id | Verdict | Why |
|---|---|---|---|
| 1 | bell-bridge-crossing | Minor | Decision right (red at signals-0, pedestrian from the car's left). But "Follow the road ahead, please." is said at the test centre (chertseyRoute2.ts:82,85), before a right turn out of the way out and The Knoll roundabout, which is its second exit (entry S at (-81.6,475.2); exits Guildford Road W, then Guildford Road N). And the scene draws no crossing at signals-0 (its crossings list is empty) where the pedestrian walks. Known beforeAfter.ts:25 'horn' issue applies (PED_HORN dropped). |
| 2 | pyrcroft-slip | Minor | Merge geometry right (green car out of the roundabout's west exit on the right, the slip joining from the left). But the instruction "Keep to the left lane and follow the road round to the left" (chertseyRoute2.ts:155-156) is given at (-24.8,141.7), 50 m after the single-lane slip has left Bell Bridge Road at (-17.9,191.6). The pause (-44.5,103.9) is 22 m short of the merge node (-62.3,89.0). A left signal at a shallow merge is debatable but marked only minor. |
| 3 | chilsey-pull-up | OK | Stop (-224.2,-102) 67 m past the Pyrcroft Road side road, 47 m short of Frithwald Road (on the right); place buttons removed by the owner rule. |
| 4 | chilsey-move-off | OK | Cyclist 20 m behind at "check", past at "clear"; correct wait then go. |
| 5 | staines-roundabout | OK | Entry chilsey-green-road-152994692 joins the ring at (-407.8,-428.0); clockwise exits: St Ann's Road (1st), Thorpe Road (2nd), Staines Road (3rd): third exit, to the right, is right. Black car enters from Staines Road E and crosses the entry to St Ann's Road. |
| 6 | guildford-street-right | OK | Guildford Street (one-way 162236235) leaves Windsor Street on the right at (454.2,-235.0); no road on the right after the instruction point (Foundry Court does not join Windsor Street); grey car on London Street going ahead into Windsor Street. The car waits about 18 m short of the junction node. |
| 7 | abbots-lights | OK | Abbots Way (20 mph) meets eastbound Pyrcroft Road at (97.0,192.2); left is east; stop line at (104.6,175.9) as in signals-1; pedestrian crosses Abbots Way from the car's left, past the line. The left turn goes over crossing signal-3396193049, which fits "along the crossing". |
| 8 | knoll-roundabout | Minor | First exit from the east entry (-66.0,459.2) is The Knoll (SE): correct, and the black car comes round from Guildford Road W across the entry. But "At the roundabout, take the first exit" (chertseyRoute2.ts:540-541) is said at (-15.2,418.1), before the Guildford Road slip's give way on to the A320 at (-40.1,425.2), a left emerge with no instruction of its own. |

## WRONG (one line each: route-id / challenge-id: what is wrong, file:line)
- None.

## MINOR (one line each)
- chertsey-london-2 / bell-bridge-crossing: "Follow the road ahead" is said at the test centre (chertseyRoute2.ts:82-85), before a right turn and The Knoll roundabout's second exit. The scene draws no crossing at signals-0 where the pedestrian walks. The PED_HORN rule is dropped by the beforeAfter.ts:25 issue.
- chertsey-london-2 / pyrcroft-slip: the instruction comes 50 m after the car is already on the single-lane slip, and "Keep to the left lane" has only one lane to keep to (chertseyRoute2.ts:155-156). The pause is 22 m short of the merge node.
- chertsey-london-2 / knoll-roundabout: the roundabout instruction (chertseyRoute2.ts:540-541) comes before the left emerge from the Guildford Road slip, which has no instruction of its own.
- (Engine, known) chertsey-london-1 / heriot-crossing: the PED_HORN rule is dropped (beforeAfter.ts:25).

---

# Durham (durham)
Routes: durham-1 durham-2 durham-3
COUNTS: OK=19 Minor=4 Wrong=1

Method: every pause point, actor "when" point, instruction point, exit count and turn side was checked against the scene road data (public/scenes/durham-route-N.json.gz; x east, z south), with the stages as beforeAfter.ts, turnButtons.ts and ownerRules.ts merge them. Gaps were worked out along each actor's path in durhamRouteNPaths.ts, from the "when" point to where the car's line crosses or joins it, at the actor's speed, and compared with docs/EXAMINER-RULES.md section 4. No em or en dashes in any of the six route files. Known engine issue (beforeAfter.ts:25, same rule id 'horn'): it applies to durham-1 langley-crossing and durham-3 nevilles-cross-crossing. In both, the approach's HORN (feedback) is kept and the line's PED_HORN (serious) is dropped.

## durham-1
Route-level: Follows its evidence roads (A690/High Street, Brandon Lane, Sawmill Lane, Browney Lane; routeEvidence share 0.94, 5 known). Speed limits: High Street, the A690, Brandon Lane and Sawmill Lane are 30 in the scene, as every "at 30 mph" state says. Only the Brandon Lane pull-up state is shown; the others are merged away. All gaps at the pauses are 1.9 to 3.6 s (all "too small").
| # | Challenge id | Verdict | Why |
|---|---|---|---|
| 1 | leave-test-centre | OK | Whitfield Court (heading W) meets St. John's Road at a T (816,616). Right is north, joining the far (northbound, west) lane. The orange car comes north from the left in that lane, about 1.9 s away. "Look left" before waiting is right. |
| 2 | a690-emerge | OK | St. John's Road (heading NW) ends on the A690 at (474.9,-108.2), with no other junction after instructAt. Right is NE. The black car comes SW in the near lane, 3.3 s away (under 5). |
| 3 | langley-crossing | OK | Signal crossing on High Street (907,-700), car at the dir -1 stop line, 30 mph. The pedestrian goes from the right pavement into the car's lane (1.8 m left of the centre) at "line" and is on the left pavement at "clear". Red, then green, is right. Horn engine issue applies. |
| 4 | brandon-pull-up | OK | Brandon Lane, 30 mph, straight. The stop is 110 m past Church Square (on the right) and 100 m short of Carr Avenue (on the left). No side road joins within reach. No left side road is passed after instructAt, so the junction buttons are rightly removed. |
| 5 | brandon-move-off | OK | The cyclist is 15 m behind (2.3 s) at "check" and 20 m ahead at "clear". It passes about 2.9 m from the car's middle. |
| 6 | brandon-emerge | OK | Brandon Lane ends at a T (-1033.8,-169.4) on the Pit Lane / tertiary road, which runs straight through it. Left is SSE. The grey car comes down Pit Lane from the right into the lane joined, 2.2 to 2.5 s away. No junction after instructAt. |
| 7 | sawmill-emerge | OK | Sawmill Lane (heading SE) ends on the A690 at (-296.6,455.5). Left is ENE. The blue car comes NE from the right in the near lane, 3.0 s away. Leesfield Gardens, after instructAt, does not affect "the end of the road". |
| 8 | browney-turn | Minor | Browney Lane is on the right at (0.6,336.5), and the white car is 3.6 s away (wait is right). But instructAt (-96.7,375.6) is level with the mouth of Central Avenue (-96.0,377.3), a road on the right. So "Take the next road on the right" is given as the car passes another right turn (durhamRoute1.ts:510-511). |

## durham-2
Route-level: Follows its evidence roads (Browney Lane, the A167, Lowes Barn Bank, the A690, High Street; share 0.99, 6 known). Speeds: Elvet Moor 40, the A167 south of Cock o' the North 70, Lowes Barn Bank 30, and the A690 pull-up stretch 40, as the texts say. "Coming off a 60 mph road" (line 158) fits Browney Lane's 60 west end. Its middle is untagged, and its last 30 m before the roundabout is 40. The title "Durham route 2" (line 48) names no place, unlike routes 1 and 3.
| # | Challenge id | Verdict | Why |
|---|---|---|---|
| 1 | leave-test-centre | OK | Left out of Whitfield Court (-588.3,564.5), south down St. John's Road. The orange car comes south from the right in the lane joined, 2.3 s away. |
| 2 | browney-roundabout | OK | The ring (a167-921736787) is clockwise, with 3 arms. The Browney Lane entry joins at (866,1762.2), where the A167 north exit leaves, so north is the 1st exit (the A167 south is 2nd, Browney Lane 3rd). The black car comes up the west side from the A167 south and crosses the entry, 1.7 to 2.7 s away. |
| 3 | cock-roundabout | OK | From the A167 northbound entry (701.8,-112.7), clockwise: the A167 north exit at (699.1,-121.7) is 1st, then South Road, then the A167 south. The red car comes from South Road (731,-120.5) along the south side across the entry, 2.5 s away. The A167 is 70 in the scene, as "Off a 70 mph dual carriageway" says. |
| 4 | lowes-barn-lights | OK | Crossroads (612.3,-1680.8), left into Lowes Barn Bank. The signal crossing is 16 m in (596.6,-1680.6). The pedestrian walks from the south (car's left) kerb, is in the car's lane at "line" and in the far lane, about 1 s from the kerb, at "clear". Waiting is right (HC 170). The junction is held green. |
| 5 | stone-roundabout | Minor | The exit count is right: from the NE arm (112.9,-1713.8), the A690 south (102.2,-1694.6) is the 1st exit and Broom Lane the 2nd. The blue car from Broom Lane crosses the entry at about 1.5 s and signals right for the 2nd exit. But Lowes Barn Bank does not reach the roundabout. It ends at a T on the A690 at (159.4,-1756.2), 63 m out, where the car must turn left at a give way. "At the roundabout, take the first exit" is given 140 m before that T (instructAt :334) and leaves the left turn out. "Lowes Barn Bank at the Stone Bridge roundabout" (:332) names the wrong road for the entry arm. |
| 6 | a690-pull-up | OK | The A690 (441315490), 40 mph as the shown state says, straight, with no junction between instructAt and the stop. The junction buttons are rightly removed. |
| 7 | a690-move-off | OK | The cyclist is 15 m behind (2.3 s) at "check" and 24 m ahead at "clear". It passes about 2.1 m from the car's middle. |
| 8 | whitfield-left | OK | Left from St. John's Road (heading S) into Whitfield Court. The pedestrian walks south along the east footway across the mouth (z 558.5 to 568.5; the mouth is 561.7 to 567.3). They are in the car's half at "line" and in the far half, walking away, at "clear". |

## durham-3
Route-level: Follows s4's and s3's roads (St. John's Road, the A690, Neville's Cross Bank, South Road, the A167, Browney Lane; share 0.94, 4 known). Unshown text: the merged-away approach state "Approaching the Neville's Cross lights at 30 mph" (line 214) disagrees with the scene, which has Neville's Cross Bank at 40 there (1102620394, 1302089036). Learner text spells the road both "Quarry Heads Lane" (4, 5) and "Quarryheads Lane" (6), as the OSM segments do.
| # | Challenge id | Verdict | Why |
|---|---|---|---|
| 1 | leave-test-centre | OK | Right out of Whitfield Court on to St. John's Road (heading N). The van comes south in the near lane. It reaches where the car's line crosses that lane (z 972 to 975) in 4.3 to 4.7 s, under section 4's 5 s. |
| 2 | stone-bridge-roundabout | OK | Clockwise ring (stone-bridge-4018160). From the A690 south entry (-431.7,-1282.7): Broom Lane (-437.6,-1300) is 1st, the Neville's Cross Bank arm (-420.9,-1301.9) is 2nd. No signal on approach and "signal left only after Broom Lane" are right (HC 186). The black car from Neville's Cross Bank reaches the car's entry in 3.9 s and leaves on Broom Lane. |
| 3 | nevilles-cross-crossing | OK | Signal crossing at the stop line on Neville's Cross Bank (-77.3,-1826). The pedestrian goes from the left pavement (4.9 m left), is in front of the car at "line" and on the right pavement at "clear". Ahead into Crossgate Peth is right. Horn engine issue applies. |
| 4 | quarry-heads-pull-up | OK | Quarry Heads Lane, 30 mph, straight. The stop is 109 m past Pimlico and about 110 m before the split for the Quarryheads Lane roundabout, with no junction near. Pimlico is passed before instructAt, so the junction buttons are removed. |
| 5 | quarry-heads-move-off | OK | The silver car is 33 m behind (3.7 s) at "check" and 39 m ahead at "clear". |
| 6 | quarryheads-emerge | Minor | The right turn, the hazard and its side are right. The blue car comes NNE up South Road in the near lane, 3.8 to 4.0 s away (under 5). But the scene has a crossroads at (1244,-1474.5): Stockton Road carries straight on ahead (bearing 72, the car's heading 70), with South Road and Church Street Head crossing. So "At the end of the road, turn right" (:384) does not fit "at the crossroads". Junction signals are unconfirmed (ROUTES.md). |
| 7 | cock-roundabout | Wrong | The exit count is right: from the South Road entry (197.1,291.4), the A167 south (194.1,297.5) is the 1st exit. But at the line pause the red car is at (170,242.9), still on the A167 approach, 60 m along COCK_CAR from where the car joins the ring, at 11 m/s: 5.5 s (5.0 s even to the give way line's level). Section 4 puts 4 to 6 s at a roundabout as "the learner's choice, never marked", yet "go" is dangerous: "was close" (:43, :460, :487-488). |
| 8 | st-johns-turn | Minor | St. John's Road is the next road on the right (-1363.3,1306.2); none comes between. The grey car reaches the turn in about 2.3 s, so waiting is right. But the "centre" pause (-1359.1,1327.9) is 22 m short of the turn, in the car's normal lane, not at the turning point. The state "Waiting on Browney Lane to turn right" shows a waiting position no instructor would teach (:46, :526). |

## WRONG (one line each: route-id / challenge-id: what is wrong, file:line)
- durham-3 / cock-roundabout: "go" is marked dangerous with the red car 5.5 s (60 m at 11 m/s) from where the car joins the ring, still on the A167 approach. That is inside the 4 to 6 s band that EXAMINER-RULES section 4 says is never marked at a roundabout (durhamRoute3.ts:43 and :460 when point, :487-488 unsafe rule, :73 speed). Move the "when" point about 17 m further along COCK_CAR (under 44 m, 4 s, from the join).

## MINOR (one line each)
- durham-1 / browney-turn: "Take the next road on the right" is given level with the mouth of Central Avenue, a road on the right (instructAt -96.7,375.6 vs the junction at -96.0,377.3; durhamRoute1.ts:511). Move it about 15 m on.
- durham-2 / stone-roundabout: Lowes Barn Bank ends at a give way T on the A690 63 m before the roundabout (scene 159.4,-1756.2). The instruction, given 140 m before that T, says only "At the roundabout, take the first exit" and leaves out the left turn. "where" calls the entry Lowes Barn Bank (durhamRoute2.ts:332-334).
- durham-3 / quarryheads-emerge: "At the end of the road, turn right" at a crossroads where Stockton Road carries straight on ahead (durhamRoute3.ts:384). Lights at this junction are not confirmed.
- durham-3 / st-johns-turn: the car waits 22 m short of the turn into St. John's Road, not at the turning point (durhamRoute3.ts:46, :526).
- Not counted: route 3's unshown approach state says 30 mph at Neville's Cross, where the scene has 40 (durhamRoute3.ts:214). The horn merge issue (beforeAfter.ts:25) applies at durham-1 langley-crossing and durham-3 nevilles-cross-crossing.

---

# Herne Bay (herne-bay)
Routes: herne-bay-1, herne-bay-2
COUNTS: OK=11 Minor=5 Wrong=0

Method: each route checked against its own scene (public/scenes/herne-bay-route-N.json.gz; route 2's frame is route 1's moved by about (+19.8, +490.1)). I also used the planned car path (decisionPath), the actor paths in the ...Paths.ts files, the roundabout rings in the scene, the give way lines the scene draws (junctionControls.ts junctionMouths) and the parked cars it places (townscape.ts kerbFootprints). Bearings: 0 = north (-z), 90 = east (+x). There are no em dashes in either route file.

Roundabout arms, clockwise, as bearings from each ring's centre:
- The Boulevard roundabout, north of the flyover (route 1 centre about (110,-151)): The Boulevard link in 21, flyover out 31, flyover in 109, A299 slip out 158, A299 slip in 223, Margate Road west out 236, Margate Road west in 304, The Boulevard link out 319.
- The Willow Farm Way roundabout, south of the flyover (centre about (213,93)): flyover in 84, Willow Farm Way out 114, Willow Farm Way in 144, Margate Road south out 160, Margate Road south in 208, "Margate Road" NW out 262, NW in 346, flyover out 22.

The NW arm (margate-road-176864799) is a two-way piece named Margate Road. It leads only to the A299 eastbound slip roads (trunk-link-85402703 and 85402705). So it is the slip-road arm, and the scene leaves no arm out. No exit count in the text differs from the scene, and the evidence (herne-bay-evidence.json: "its fly-over roundabouts, the A299 slip roads") names no extra arm.

The known horn merge issue (beforeAfter.ts:25) does not apply: no merged pair in either route shares a rule id.

## herne-bay-1
Route-level: Follows its evidence roads (The Boulevard, the flyover named Margate Road per osm-patches, Margate Road, Hunters Forstal Road, Kingsfield Road, Mill Lane), as ROUTES.md says. Every "30 mph" state (flyover, Hunters Forstal Road, the mini-roundabout approach) matches the scene's 30 limits. "20 mph" on Kingsfield Road (:297) is a speed; the limit there is 30. The planner's line was checked for Kingsfield Road being the next road on the right from Gorse Lane: Arden Road, in between, is on the left.

| # | Challenge id | Verdict | Why |
|---|---|---|---|
| 1 | leave-test-centre | OK | Car faces south (178) on service-88199914. The front is 0.7 m short of The Boulevard's edge, at the drawn give way line (2.2 m from the car's middle). The orange car comes east in the north (near) lane, 1.1 m north of the centreline, from the right; it is 18 m (2 s) off at the line and past at clear. The look left for the far lane is right. |
| 2 | flyover-roundabout | OK | From the flyover entry (84), Willow Farm Way (114) is the 1st exit and Margate Road south (160) the 2nd; the exit heads 216 against the 226 entry, so it is ahead. No signal on approach and left after Willow Farm Way (:164) are correct (HC 186). The black car comes from the NW arm (346) past the entry and out at Willow Farm Way; it is about 16 m round (1.8 s) at the line. |
| 3 | kingsfield-turn | OK | Kingsfield Road leaves on the right at Hunters Forstal Road along 305. The wait (:226) is at along 313, so the front is about 6 m short of the side road's centreline. The grey car comes east in the far lane: about 15 m (1.7 s) from the mouth at the pause and 16 m past at clear. Signal right, position, wait, then look into the road: correct. |
| 4 | mill-emerge | OK | Kingsfield Road meets Mill Lane from its east side. The blue car comes down Mill Lane from the north (the car's right) in the near southbound lane, the one the car joins, about 10 m (1 s) off. The front is about 2.9 m short of the drawn give way line. |
| 5 | hunters-pull-up | Minor | The stop (-216.8,255.9) is 151 m past Mill Lane and 41 m short of Hawe Farm Way, with no parked cars there, so "stop-past-junction" is right. But Hawe Farm Way joins on the right, across the road from the left kerb. The distractor text (:376) says "within 10 metres ... drivers coming out of Hawe Farm Way could not see past you"; it should say "opposite or within 10 metres", as route 2:176 does. |
| 6 | hunters-move-off | OK | The cyclist is 14 m behind (2.2 s at 6.5 m/s) at check and past at clear. Mirror and blind spot, wait, then go. A missed blind spot is graded serious with nobody near (:445); that is the shared template, not counted (EXAMINER-RULES s2 says a driving fault). |
| 7 | hunters-mini | OK | mini-5406843613 is a T. The car comes from the SW (heading 23), and the left exit is Margate Road NW (exit heading about 303, -80 deg). The green car comes from the east arm (on the right), 10.4 m from the centre (about 1.3 s), across the car's way into the same exit. "was there first" (:507) is loose but giving way is right (HC 188). |
| 8 | boulevard-roundabout | OK | From the flyover entry (109): A299 slip (158) is the 1st exit, Margate Road west (236) the 2nd and The Boulevard link (319) the 3rd. That is a right turn: entry heading 242, exit heading 17. The mirrors, right signal and :554's "not leaving at the slip road or Margate Road" are correct. The white car comes in from the link (21), past the flyover exit, about 18.6 m round (2.1 s) from the car's entry, and leaves west. |

## herne-bay-2
Route-level: Follows its roads (The Boulevard, the link, Margate Road, Mickleburgh Hill, King Edward Avenue, Grange Road, Reculver Road), as ROUTES.md says. All the roads used are 30 in the scene, and the "30 mph" state on Mickleburgh Hill (:271) matches. The Reculver Road / Mickleburgh Hill node (-15.9,106.4) is a plain three-way node: the scene draws no give way line there (junctionMouths finds no mouth within 40 m). Not counted: the doc comment is duplicated at :31-34, and PED_HORN (:28) is declared but never used.

| # | Challenge id | Verdict | Why |
|---|---|---|---|
| 1 | leave-test-centre | OK | Same mouth as route 1. The front is at the give way line. The cyclist rides east in the near lane, 2 m north of the centreline, from the right. It is 19.5 m (3.9 s at 5 m/s) off at the line, under the 5 s "too small" figure for a right turn (EXAMINER-RULES s4), so waiting is right. It is past at clear. |
| 2 | margate-pull-up | Minor | The stop (-33.3,296.8) is 52 m past Talmead Road with no parked cars, so the answer is right. But the approach state (:162) says "Talmead Road just ahead on the right", and Talmead Road is on the left. talmead-road-905881907 leaves Margate Road (westbound) on the south side and heads 194 first; joins on margate-road-1102791426 put it at L. |
| 3 | margate-move-off | OK | The cyclist is set going about 108 m behind. It is 16 m behind (2.5 s) at check and past at clear. The blind-spot grading is the shared template, as in route 1. |
| 4 | kea-turn | OK | Going up Mickleburgh Hill (NW), King Edward Avenue is the first road on the right after instructAt (along 302 to 224; none between). The red car comes down the hill and is about 37 m (4.1 s) from the mouth at the pause, under the 5 s figure, so waiting is right. It is past at clear. The car's front waits about 4 m before its turn begins. |
| 5 | kea-meeting | Minor | The parked cars are on the car's (north) side, 2.1 m left of the centreline. The white car comes west 1.6 m right of it, so holding back is right, and it has gone by at the held pause. Two small points. First, flash-lights is serious here (:355) but minor at kea-turn (:299), and its reason ("come on while you pull out") does not fit a learner who is holding back. Second, the explain asks for "plenty of room" (:374), while the car's own line passes the parked cars with 0.6 to 0.9 m to spare (under the 1 m of EXAMINER-RULES s2). |
| 6 | grange-emerge | Minor | The right turn on to Reculver Road (heading 130 to 222) and the blue car coming up from the SW in the near lane are right. It is 32.6 m (3.6 s) off at the line and past at clear. But the stop (334,-288.9) is 7.2 m behind the scene's give way line (mouth-grange-road-4800302-end, along 265.8), so the front is about 5 m short of it, while "creep" is a serious fault (:419-420). |
| 7 | reculver-emerge | Minor | The left turn on to Mickleburgh Hill southbound is right. The green car comes down from the north (right) in the lane joined and is past at clear. But the stop (-3.6,106.2) puts the front about 7.4 m short of Mickleburgh Hill's edge, and no give way line is drawn there. Creeping forward from there would not reach the green car's lane, so the "creep" reason (:485-486: it "only puts the front of the car into the green car's way") is untrue at this place. The green car is 38 m (4.2 s) from the node, so waiting is still right with the 7 m still to cover. |
| 8 | flyover-roundabout | OK | From Margate Road west (304), The Boulevard link (319) is the 1st exit; signal left (HC 186). The black car comes off the A299 slip (223) past the car's entry and up the same link. It is about 17.5 m round (2.5 s at 7 m/s) at the line and up the link at clear. |

## WRONG (one line each: route-id / challenge-id: what is wrong, file:line)
- None.

## MINOR (one line each)
- herne-bay-1 / hunters-pull-up: Hawe Farm Way is across the road; the at-junction text should say "opposite or within 10 metres" (herneBayRoute1.ts:376).
- herne-bay-2 / margate-pull-up: the approach state says Talmead Road is "just ahead on the right"; in the scene it joins on the left (herneBayRoute2.ts:162).
- herne-bay-2 / kea-meeting: flash-lights is serious here but minor at kea-turn, with a reason that does not fit a learner holding back (herneBayRoute2.ts:355 vs :299). The car's own line passes the parked cars at 0.6 to 0.9 m while the explain asks for "plenty of room" (:374).
- herne-bay-2 / grange-emerge: the stop is 7.2 m behind the drawn give way line (front about 5 m short), with "creep" graded serious (herneBayRoute2.ts:43, :392, :419).
- herne-bay-2 / reculver-emerge: the stop is about 7.4 m (front) short of Mickleburgh Hill's edge, with no give way line drawn; the "creep" reason is untrue from there (herneBayRoute2.ts:45, :458, :485-486).

---

# Hull (hull)
Routes: hull-1 hull-2
COUNTS: OK=14 Minor=2 Wrong=0

Method: each pause point, actor "when" point, exit count and turn side was checked against the scene road data (public/scenes/hull-route-N.json.gz; x east, z south), the car's planned line (src/decision/plan.ts decisionPath, computed read-only), the actor paths (hullRouteNPaths.ts), the evidence (content/packs/hull/ROUTES.md, routeEvidence.json) and the merged stages (beforeAfter.ts, turnButtons.ts). Gaps are the distance along the actor's path from its "when" point to where it meets the car's way, at the actor's speed. No em or en dashes in either route file or either Paths file. No drive tests were run.

## hull-1
Route-level: Follows its evidence roads (Reservoir Road, Clough Road, Ferry Lane, Stoneferry Road, Leads Road, Sutton Road, Holwell Road; 87%, 4 of 8 known, as routeEvidence.json). Speed limits in the scene: Clough Road and Ferry Lane 30, Leads Road 30, Sutton Road and Holwell Road 40 (Reservoir Road unmapped, no text states it). The texts that state a speed ("at 30 mph" on Leads Road, "at 40 mph" and "a 40 mph road" on Sutton Road) match. Gaps at the line pauses are short (1.5 to 3.0 s), so waiting is clearly right; at every "clear" pause the actor is past the car's way (5 to 6 s along).
| # | Challenge id | Verdict | Why |
|---|---|---|---|
| 1 | leave-test-centre | OK | The access road (750468933) meets Reservoir Road at its bend (-523,463); Reservoir Road south is a right turn (about 60 degrees), the NE arm a left, so "turn right" is right. The white van comes north up Reservoir Road from Clough Road (the car's right) in the near lane, 15 m (1.7 s) from the mouth at the pause; at "clear" it is 57 m on, round the bend. |
| 2 | ferry-lane-roundabout | OK | Clockwise ring (trunk 8054734, 1267445480/79/81): from the Ferry Lane entry (-125,543) the next arm is Stoneferry Road north (8056637 at (-121,540)), so "first exit", left signal, are right. The red car enters from Stoneferry Road south (-126,565) and passes the west side across the car's entry (12 m, 1.5 s); at "clear" it is up Stoneferry Road north. |
| 3 | leads-pull-up | OK | Leads Road (27609042, 30 mph) is straight here with no side road within 30 m of the stop (11.4,99.6). Handbrake, neutral, cancel the signal is right. |
| 4 | leads-move-off | OK | Cyclist 18 m behind (2.8 s) at "check", 18 m ahead at "clear". Mirror and blind spot, wait, then again and go is right (turnButtons adds the right signal, the owner's rule). |
| 5 | sutton-lights | OK | Signals-0: Leads Road comes in from the SW, Sutton Road leaves WNW (left, about 120 degrees), Leads Road NE and Sutton Road ESE are the other arms. Stop at the line 5 m behind the stop line (565.5,-354.8). Red then green, look both ways on green, right. The approach place's "at 30 mph" is replaced by the merged place (line 41) but is right anyway (Leads Road 30). |
| 6 | sutton-crossing | OK | Signal crossing (signals-2, 176.2,-482.2) on Sutton Road; the pedestrian starts on the car's left (+z of the car's WNW heading), is in the car's lane at the merged pause and on the far kerb at "clear". Known engine issue applies: the line stage's PED_HORN (serious, id 'horn', line 436) is dropped for the approach's HORN (feedback, line 423). |
| 7 | sutton-roundabout | OK | Large clockwise ring (trunk 8054733 etc.): from the Sutton Road east entry (-203,-590) the next arm is Holwell Road south (8056323 at (-244,-563)); Holwell Road (43481268), the A1033 and others come later. "First exit", left signal, right. Black car from Holwell Road north round the east side across the entry, 15 m (1.7 s) away. |
| 8 | reservoir-right | OK | Westbound one-way carriageway of Clough Road (8056824) ends at the Reservoir Road node (-535,593); Reservoir Road is the only road on the right after instructAt. The silver car comes east on Clough Road, 30 m (3.0 s) from the turn at the pause, and is past at "clear". Waiting, then looking into Reservoir Road, is right (HC 180). |

## hull-2
Route-level: Follows its evidence roads (Reservoir Road, Clough Road, Bank Side, Air Street, Sculcoates Lane, Beverley Road; 95%, 5 of 8 known, as routeEvidence.json). Speed limits in the scene: Bank Side, Air Street, Wincolmlee 20; Sculcoates Lane, Beverley Road, Clough Road 30. The texts that state a speed ("at 20 mph" approaching the mini-roundabout, "at 30 mph" on Sculcoates Lane, Beverley Road and Clough Road) match (all in approach places the merges replace). Gaps at the line pauses 1.6 to 3.0 s; every "clear" actor is past.
| # | Challenge id | Verdict | Why |
|---|---|---|---|
| 1 | leave-test-centre | Minor | The decision is right: at the end of Reservoir Road (589,-282) the blue car comes east along Clough Road from the right (west), into the lane the car joins, 30 m (3.0 s) away; at "clear" it is 30 m past. But the instruction (hullRoute2.ts:87) "drive out of the test centre, and at the end of the road turn left" skips the turn out of the access road: it meets Reservoir Road at the bend (601,-412) as a T, Reservoir Road south being a right turn and the NE arm a left, so the first "end of the road" a learner meets calls for a right, and "turn left" there goes away from Clough Road. Route 1 says "turn right" at the same place (hullRoute1.ts:86). (ROUTES.md chose instructions with existing voice clips.) |
| 2 | air-street-mini | OK | 3-arm mini 75408218: Bank Side in from the NNE, Wincolmlee nearly straight on (SSW), Air Street to the right (W, about 63 degrees), so "turn right" and the right signal are right. The yellow car from Air Street goes round the disc clockwise, across the Bank Side entry, into Wincolmlee: 11 m (1.6 s) at the pause, so giving way is right (HC 188). |
| 3 | sculcoates-pull-up | OK | Sculcoates Lane (83912500, 30 mph) straight, no side road within 40 m of the stop (108.6,336.3) (Air Street joins at (194,347), 86 m back). |
| 4 | sculcoates-move-off | OK | Cyclist 18 m behind (2.8 s) at "check", 18 m ahead at "clear". |
| 5 | sculcoates-lights | OK | Signals-0: Sculcoates Lane in from the ENE, Beverley Road north to the right (about 90 degrees), Queens Road opposite (W), Beverley Road south left. Stop 5.5 m behind the stop line. Red then green, then look both ways and to Queens Road, right. |
| 6 | beverley-crossing | OK | Signal crossing (signals-4, -617,-6.4) on Beverley Road, 29 m from Suffolk Street and 42 m from Grafton Street ("by Grafton Street" is loose but fine). Pedestrian from the car's left (west), in the car's lane at the merged pause, at the far kerb at "clear". Known engine issue applies: line PED_HORN (line 434) dropped for approach HORN (line 421). |
| 7 | clough-lights | OK | Signals-3: Clough Road is the east arm, a right turn from Beverley Road north; Cottingham Road opposite. The car waits 3.6 m past its stop line in the junction; the grey car going straight over from the north is 30 m (3.0 s) from the car's turn at the pause, past at "clear". Waiting is right (HC 179/180); lights held green. |
| 8 | reservoir-left | Minor | Reservoir Road is the next road on the left after instructAt (no other road joins Clough Road between). The pedestrian walks along the north pavement across the mouth, 1.7 m from the car's turn line at the pause, 13 m past at "clear"; giving way is right (HC rule H2, 170). But the approach explain (hullRoute2.ts:553) says "a cyclist could be in the cycle lane on your left": the scene's Clough Road (24995376) has no cycle lane (markings edges false, no cycleway mapped), so the text asserts a feature the learner does not see. |

## WRONG (one line each: route-id / challenge-id: what is wrong, file:line)
- None.

## MINOR (one line each)
- hull-2 / leave-test-centre: instruction "drive out of the test centre, and at the end of the road turn left" skips the right turn from the access road on to Reservoir Road at its bend (a T where left goes NE, away from Clough Road); route 1 says "turn right" there. hullRoute2.ts:87.
- hull-2 / reservoir-left: explain mentions "the cycle lane on your left"; no cycle lane on Clough Road in the scene. hullRoute2.ts:553.

Notes (not marked): the known beforeAfter.ts:25 issue drops the serious "horn at a pedestrian" fault at both signal crossings (hull-1 sutton-crossing, hull-2 beverley-crossing). Code comment "60 m behind" (hullRoute2.ts:279) is off: the cyclist starts about 80 m back. Not learner-facing.

---

# Bedford (bedford)
Routes: bedford-1, bedford-2
COUNTS: OK=11 Minor=4 Wrong=1

Method: each route's planned line was computed with `decisionPath` on its own scene (`public/scenes/bedford-route-N.json.gz`; the two scenes have different origins). Stages were read from `DECISION_ROUTES` (after `withBeforeAfter` and `withTurnButtons`). Junction arms were read from the scene's road ends and vertices at each node (bearings clockwise, 0 = north); side roads between each instruction and its junction were listed from road ends near the line; stop lines and crossings from the scene's `signals` and `crossings`; each pause was checked against where the scripted road user is on its path at that moment. No em dashes in the four route files. Not learner-facing: bedfordRoute1.ts:259 says the car "comes along Whitegate Lane"; there is no Whitegate Lane in the scene, the car is on Brickhill Drive there.

## bedford-1
Route-level: Follows ROUTES.md (car park, western arm, Manton Lane lights, Brickhill Drive lights, Brickhill Drive, Kestrel Road mini, Kestrel Road, Curlew Crescent, Brickhill Drive, Gainsborough Rise, Turner Way, Manton Lane, back). Speed limits match: Brickhill Drive and Manton Lane (south-west of the Brickhill Drive lights) 30; Kestrel Road, Curlew Crescent, Gainsborough Rise, Turner Way 20; the western arm and the 64 m of Manton Lane between the two sets of lights have none mapped. Turns the car makes with no instruction (no challenge there, not counted): left at the Brickhill Drive lights after challenge 1 (see #1), left at the end of Kestrel Road into Curlew Crescent (T at (389.1,-466.4): Curlew Crescent 303 and 44, car arriving heading about 20), and the return left into the western arm after #8.
| # | Challenge id | Verdict | Why |
|---|---|---|---|
| 1 | leave-test-centre | Minor | Right at the lights is right (western arm ends in a T on Manton Lane at (-277.4,282.6): north 346, south 168; car heading 83 turns to 167); car stops about 3 m behind the arm's stop line (signals-1, 10 m along way 3122738). But the instruction "drive out of the test centre and turn right" (bedfordRoute1.ts:84) has one right turn, and the car makes two before the next instruction (right out of the car park on to the western arm, right at the lights) plus a left at the Brickhill Drive lights 45 m on; route 2 names them all for the same start (bedfordRoute2.ts:84). |
| 2 | brickhill-pull-up | OK | (-111,192) on Brickhill Drive (30), 53 m south-west of the Gainsborough Rise mouth (on the right); no road ends within 12 m of the line from the instruction to the move-off. |
| 3 | brickhill-move-off | OK | Cyclist 15.8 m behind (2.3 s) at the check and 17.2 m past at the clear; mirror, blind spot, wait, then go. |
| 4 | kestrel-mini | OK | Mini `mini-356727` (394,-218.4), three arms: Brickhill Drive west 262 (entry), Brickhill Drive east 101, Kestrel Road 359; Kestrel Road is 85 deg left of the car's heading. Yellow car from Brickhill Drive east goes round past the car's entry to Kestrel Road (right turn for it), 3.8 s off at the line; give way is right. Only Rooksmead (right) between the instruction and the mini. |
| 5 | curlew-emerge | OK | End of Curlew Crescent at (173.5,-147.9), a T on Brickhill Drive (234 and 57); car heading 147, right is south-west. Blue car comes north-east from the right in the near lane, 40 m (3.9 s) off at the line. No other road end between the instruction and the junction. |
| 6 | gainsborough-left | OK | No side road between the instruction (14.9,80.8) and Gainsborough Rise (node (-70.6,158.2), 88 deg left). Pedestrian crosses the side road about 12.5 m in from Brickhill Drive's centre line, in the road at the mouth pause and past the far kerb at the clear. The car waits 17.5 m short of the node, acceptable. Engine issue not affected (no 'horn' rule in the approach). |
| 7 | turner-emerge | Minor | Gainsborough Rise ends in a T on Turner Way at (-132.2,509.9) (276 and 102); car heading 189, right is west; red car comes east from the right in the near lane. But at the line pause it is 48.8 m away at 9 m/s on a 20 road (5.3 s before passing), and going is marked dangerous "was close" (bedfordRoute1.ts:499-500): generous for a 20 mph street; other emerges here are 3.9 s. |
| 8 | brickhill-lights | Wrong | The car turns left, not ahead: at the Brickhill Drive lights (-264,324.6) from Manton Lane south-west (heading 44), Brickhill Drive leaves at 52 (straight on, +8 deg) and Manton Lane north at 326 (78 deg left), which the car takes (heading 343 at endAt). The instruction "follow the road ahead" (bedfordRoute1.ts:530), the answer with no signal (:558-560) and a serious fault for signalling left ("You are going ahead on Manton Lane", :553-554) all mark a correct learner; route 2 marks the identical turn as a left with a left signal required (bedfordRoute2.ts:525-554). Also ROUTES.md route 1 table row 8. The first leg ("at the end of the road, turn right" out of Turner Way, T at (-314.8,377.2)) is right. |

## bedford-2
Route-level: Follows ROUTES.md (car park, western arm, both sets of lights, Manton Lane, roundabout, Clapham Road, Linden Road, Warwick Avenue, Shakespeare Road, roundabout, Manton Lane, back). Speed limits match: Manton Lane, Clapham Road and Shakespeare Road 30; Linden Road and Warwick Avenue 20; Cowper Road none mapped. Manton Lane roundabout (ring r 19 m, all a600 ring pieces): four arms, ways out at Manton Lane 7, Clapham Road south 100, Shakespeare Road 193, Clapham Road north 264, ways in at 84, 176, 234, 332; the slip road from Clapham Road north to Manton Lane (primary-link-1334000707) does not touch the ring. From Manton Lane (in at 84) Clapham Road south is the first exit; from Shakespeare Road (in at 234) Clapham Road north is the first and Manton Lane the second, as the instruction says. Turns with no instruction (not counted): right from Linden Road into Warwick Avenue at (94.9,466.8) (Linden Road carries on at 192, Warwick Avenue 304, car arriving heading 217), and the return left into the western arm.
| # | Challenge id | Verdict | Why |
|---|---|---|---|
| 1 | leave-test-centre | OK | Same junction as route 1 #1 (arm meets Manton Lane in a T; right is south); the instruction names the right out of the car park, the right at these lights and the right at the Brickhill Drive lights (Manton Lane south-west, 59 deg right of the car's heading; Brickhill Drive is 124 deg left). Car stops about 4 m behind the arm's stop line. |
| 2 | manton-pull-up | OK | (295.9,-83.5) on Manton Lane (30), 41 m south-west of Turner Way's mouth (on the left); no other road end within 14 m. |
| 3 | manton-move-off | OK | Cyclist 7.1 m behind (0.9 s) at the check and 29.9 m past at the clear. |
| 4 | a600-roundabout | OK | First exit Clapham Road towards the town (see route-level), left signal right; car stops 5.9 m behind the entry's stop line (signals-5 on manton-lane-697842215 at (-13.3,181.6)), before the entry's signal crossing. |
| 5 | linden-right | Minor | Linden Road is the first road on the right after the instruction (none between); right turn at (153.2,391) (Clapham Road 129, Linden Road 220); grey car oncoming 37.5 m (3.8 s) at the wait, past at the clear. But the answer and explain (bedfordRoute2.ts:353-355) leave out the position (mirrors, signal, then position): position-right is only checked for order, so the taught routine omits it; other centres' right turns include it. The car waits 14 m short of the node. |
| 6 | shakespeare-emerge | Minor | Right is north and the blue car (coming south down Shakespeare Road, turning right into Cowper Road across the car's near lane) has priority at the real junction, a crossroads with Shakespeare Road running through north-south (ROUTES.md: OSM's way south of there not taken in). The scene leaves that south arm out: at (-45.9,418.1) Warwick Avenue (82) runs straight into Cowper Road (256), Shakespeare Road (350) joins from the right, and all three ways end at the node, so no give way line is drawn (junctionControls.ts finds no main road). Text then reads wrongly on screen: "At the give way line, Shakespeare Road ahead" (bedfordRoute2.ts:402) and "you cross Cowper Road's way in, and its traffic comes from the left" (:444; Cowper Road is straight ahead in the scene and opposite in reality). |
| 7 | manton-crossing | OK | Signal crossing signals-7 on Manton Lane (30) north-east-bound at (99.9,88.4), stop line (96,92); car stops about 4 m behind; pedestrian crosses from the left kerb across the car's lane to the island, in front of the car at the line and past its lane at the clear. Engine issue applies: the line's PED_HORN (serious) is dropped because the approach also has a rule 'horn' (beforeAfter.ts:25). |
| 8 | test-centre-lights | OK | Left at the Brickhill Drive lights from Manton Lane south-west on to Manton Lane north (78 deg left; Brickhill Drive is straight on), left signal required; car stops about 4 m behind the stop line (signals-8, 311.96 m along manton-lane-1534562866). |

## WRONG (one line each: route-id / challenge-id: what is wrong, file:line)
- bedford-1 / brickhill-lights: the car turns left at the Brickhill Drive lights (Brickhill Drive is straight on, Manton Lane north 78 deg left) but is told "follow the road ahead", answered with no signal and given a serious fault for signalling left; route 2 marks the same turn as a left (bedfordRoute1.ts:530, :553-560; bedfordRoute2.ts:525-554).
## MINOR (one line each)
- bedford-1 / leave-test-centre: instruction names one right turn; the car makes two (car park exit, the lights) and a left at the Brickhill Drive lights before the next instruction; route 2 names them (bedfordRoute1.ts:84).
- bedford-1 / turner-emerge: red car 48.8 m (5.3 s) off on a 20 road when going is marked dangerous "was close" (bedfordRoute1.ts:474, :499-500).
- bedford-2 / linden-right: taught routine leaves out positioning for the right turn (bedfordRoute2.ts:353-355).
- bedford-2 / shakespeare-emerge: the scene leaves out Shakespeare Road south of the junction, so Warwick Avenue runs straight on into Cowper Road with no give way line; state "At the give way line, Shakespeare Road ahead" and "Cowper Road ... comes from the left" do not match (bedfordRoute2.ts:402, :444). Answer right for the real crossroads.
- Not counted: turns with no instruction, route 1 left at the Brickhill Drive lights and left out of Kestrel Road into Curlew Crescent; route 2 right from Linden Road into Warwick Avenue; both routes' return left into the western arm.

---

# Chichester (chichester)
Routes: chichester-1 chichester-2
COUNTS: OK=11 Minor=5 Wrong=0

Method: I checked every pause point, actor "when" point, exit count and turn side against the scene road data (public/scenes/chichester-route-N.json.gz; x east, z south; ring arm order from bearings round each ring centre, rings clockwise). I also checked them against the evidence (content/packs/chichester/ROUTES.md, HOW_WE_BUILT_IT.md, routeEvidence.json) and the merged stages (beforeAfter.ts, turnButtons.ts, ownerRules.ts). Gaps at each pause come from the actor paths in the Paths files: the distance along the path from the "when" point to the car's way, at the actor's speed, compared with docs/EXAMINER-RULES.md section 4. Neither route file nor either Paths file has an em or en dash.

Exit counts: every exit count in the text matches the scene. Portfield from the A27 east: 1st the A27 south (bearing 121), 2nd Portfield Way (230), 3rd north (317). Portfield from Portfield Way (306): 1st north (317), 2nd the A27 east (46), 3rd the A27 south (121). Resort Hotel from the old bypass road (184): 1st Westhampnett Road (221). Westhampnett Road roundabout from the north (23): 1st Portfield Way (105). Meadow Way roundabout from the A27 west (290): 1st The Street (312), 2nd the A27 east (52), 3rd Meadow Way (151). ROUTES.md says no arm is left out of either scene. One scene detail: at Portfield the old bypass road southbound joins the ring at bearing 30, 10 m before the A27 east exit; HOW_WE_BUILT_IT.md calls it a free left. It is an entry, not an exit, so no count changes.

## chichester-1
Route-level: Follows its evidence roads (the A27, Portfield, Westhampnett Road, Longacres Way, Shopwhyke Road, Tangmere Road, Meadow Way; 80%, 4 of 8 at known junctions, as routeEvidence.json). No learner-facing text states a speed. Scene limits: Meadow Way, Western Road, Longacres Way, Shopwhyke Road and Westhampnett Road are 30; the A27 and old bypass road are 70; Shopwhyke Road goes 40 at x=-809, 4 m past the pull-up point. Gaps at every pause are 1.8 to 2.8 s, under section 4's "too small" figures, so waiting is right everywhere.
| # | Challenge id | Verdict | Why |
|---|---|---|---|
| 1 | leave-test-centre | Minor | Meadow Way (30, two-way) is the end of City Fields Way at (1511,-769). Right is north, and the white car comes south in the near (east) lane at about 2.3 s, so giving way, then looking right and left, is right. But the car first leaves the east service way at a T on City Fields Way (1611,-759), where City Fields Way and Osborn Drive (10 m east) go on to the right, and turns left there unasked. "at the end of the road turn right" can be read as that T (chichesterRoute1.ts:74). |
| 2 | portfield-roundabout | OK | From the A27 east (right-hand entry, bearing 101), the 3rd exit is north (317). The right signal and the explain (left signal after passing Portfield Way) are right. The grey car enters from Portfield Way, comes round past the north and east exits, crosses the car's way in (about 1.8 s) and leaves on the A27 south. |
| 3 | resort-roundabout | OK | From the old bypass road (entry 184), the 1st exit is Westhampnett Road (221). The red car comes from Stane Street (46), round past the bypass exit (117), across the car's entry (about 2.2 s), and off along Westhampnett Road, as the text says. The instruction is given on the bypass with no roundabout between. |
| 4 | westhampnett-roundabout | OK | From Westhampnett Road north (entry 23), the 1st exit is Portfield Way (105). The instruction comes after the Barnfield Drive roundabout (ring at z=132), so it names the right roundabout. The blue car enters from the city side (286), crosses the car's entry (about 2.5 s) and leaves by Portfield Way. |
| 5 | portfield-third-exit | OK | From Portfield Way (306), the A27 south (121) is the 3rd exit. The right signal, the left-signal distractor ("first exit, north") and the explain ("after the A27 east") are right. The green car enters from the A27 south (203), crosses the car's entry (about 2.1 s) and leaves north. The instruction comes after the Portfield Way signal crossing. |
| 6 | western-emerge | OK | Western Road (from the A27 southbound off-slip, as ROUTES.md's real layout says) ends in a T on Longacres Way at (-1211,718). Right is south-east, towards Shopwhyke Road. The silver car comes up Longacres Way north-westbound in the near lane at about 2.0 s. The instruction comes after the unnamed road at (-1454,706). Limestone Road is a side road, not an end. |
| 7 | shopwhyke-pull-up | OK | Shopwhyke Road is straight here (heading about 106 degrees). The stop (-813,852) is 89 m past Eider Drive (left) and 140 m short of Coach Road (left), with nothing opposite. Handbrake, neutral and cancel the signal is right (ownerRules turns these into Park for the automatic). The route is not in PULL_UP_JUNCTIONS, so ownerRules drops the stop-at/past choice and its "Eider Drive and Coach Road" message (chichesterRoute1.ts:481-484). Harmless. |
| 8 | shopwhyke-move-off | OK | The cyclist rides the car's own line, about 18 m (2.8 s) behind at "check" and 17 m ahead at "clear". Waiting, then mirrors and blind spot, then go is right. ownerRules adds the all-round routine. |

## chichester-2
Route-level: Follows its evidence roads (Tangmere Road, Shopwhyke Road, Longacres Way, the A27, Portfield, Westhampnett Road, St James' Road, Oving Road, Meadow Way; 86%, 4 of 8 known, as routeEvidence.json). Four approach states give a speed (lines 151, 279, 341, 404: 30, 30, 20, 30). Each matches the scene (Longacres Way 30, Westhampnett Road 30, St James' Road 20, Oving Road 30), and the BEFORE merges replace those places, so learners never see them. Gaps at the pauses are 2.1 to 3.4 s, all under the "too small" figures.
| # | Challenge id | Verdict | Why |
|---|---|---|---|
| 1 | leave-test-centre | Minor | Left is south down Meadow Way. The white car comes off the Meadow Way roundabout south in the near lane, the lane joined, at about 2.3 s, so giving way is right. Same unasked left turn at the service way's T on City Fields Way as route 1, so "at the end of the road turn left" can be read as that T (chichesterRoute2.ts:79). |
| 2 | longacres-crossing | OK | Signal crossing 7862197057 on Longacres Way (842781822), 45 m past Western Road's mouth; "Follow the road ahead" is right. The pedestrian starts on the car's left kerb and walks the crossing. redLightStop gives "interior mirror, Stop", then on green "interior mirror, go". Known engine issue: the approach's 'horn' (HORN, feedback) hides the line stage's 'horn' (PED_HORN, serious) when merged (beforeAfter.ts:25). |
| 3 | portfield-roundabout | OK | Same give way line as route 1 (A27 east entry). Portfield Way (230) is the 2nd exit, before 12 o'clock. No signal on the way in; a left signal on approach is a minor "too early" (HC 186), a right signal serious. "Signal left after the A27 south" is right. The grey car crosses the entry at about 2.1 s and leaves on the A27 south. |
| 4 | st-james-mini | Minor | Three-arm mini 26746305. From Westhampnett Road NE (bearing 53), St James' Road (162) is the first exit, to the left. But the orange car comes from the Spitalfield Lane side (238) over the north of the disc and leaves along Westhampnett Road NE, the car's own arm. That is bearings 277 to 23, then out at 38 to 45, 3.5 m to the car's right in the opposite lane. Its path never meets the car's left turn, yet the fault text says "straight over the mini-roundabout, across your way" and marks "go" dangerous (chichesterRoute2.ts:305-306). Waiting for traffic approaching from the right is still right (HC 185, 188: it could be going round to St James' Road), so the wording and level are what is off. |
| 5 | oving-mini | OK | Four-arm mini 300339623. From St James' Road (342), Oving Road east (68) is the first exit, to the left (Florence Road 169, Oving Road west 262). The black car comes from Oving Road west, the arm to the right, crosses the car's entry and goes on into Oving Road east (about 2.5 s), as the text says. |
| 6 | oving-lights | Minor | Turn and lights right: the Oving Road slip (1049301404) has its own stop line at (-1201,857) and joins the A27 northbound, to the left. But the scene's (and OSM's) signal crossing 9735788947 crosses the A27 northbound carriageway at (-1194.5,862.3), which the slip does not cross. The route's pedestrian walks across the slip about 10 m north of it, where there is no crossing, and stops at (-1194.7,853.7) in the A27 carriageway (chichesterRoute2.ts:69). The decisions taught (stop at red, check before going on green) are still right. Known engine issue: 'horn' shadowed as in #2. |
| 7 | meadow-way-roundabout | Minor | From the A27 west (290), Meadow Way (151) is the 3rd exit, and the right signal, the left distractor ("The Street") and the explain are right. The blue car from Meadow Way (202) crosses the car's entry at about 2.6 s. But it then passes The Street (312) and leaves on the A27 east (path end (1872.5,-1105.4)), while the hesitation text says it "had gone off towards The Street" (chichesterRoute2.ts:516). |
| 8 | centre-right | OK | From Meadow Way into City Fields Way, the first road on the right is the west service way (848762639, south side). The silver car comes the other way at about 3.0 s, under 5 s, so waiting is right. Looking into the way in before turning is right. Flashing the lights is a minor. |

## WRONG (one line each: route-id / challenge-id: what is wrong, file:line)
- None.
## MINOR (one line each)
- chichester-1 / leave-test-centre: the car turns left out of the east service way at a T on City Fields Way (1611,-759), unasked. City Fields Way and Osborn Drive go on to the right there, so "at the end of the road turn right" can be read as that T (chichesterRoute1.ts:74).
- chichester-2 / leave-test-centre: the same unasked left turn at that T; "at the end of the road turn left" can be read as it (chichesterRoute2.ts:79).
- chichester-2 / st-james-mini: the orange car comes over from the Spitalfield Lane side and leaves along Westhampnett Road NE, the car's own arm, passing 3.5 m to its right in the opposite lane. It never crosses the left turn, yet the text says "across your way" and "go" is dangerous (chichesterRoute2.ts:305-306). Giving way is still right (HC 185, 188). Retext, or send the car round into St James' Road.
- chichester-2 / oving-lights: the pedestrian crosses the Oving Road slip where the scene has no crossing. The scene's signal crossing 9735788947 is across the A27 northbound carriageway at (-1194.5,862.3), about 10 m south, and the slip does not cross it. The pedestrian's path also ends in the A27 carriageway (chichesterRoute2.ts:69).
- chichester-2 / meadow-way-roundabout: "The blue car had gone off towards The Street" (chichesterRoute2.ts:516), but it passes The Street and leaves on the A27 east, ahead of the learner.

---

# Tolworth (London) (tolworth-london)
Routes: tolworth-london-1 tolworth-london-2 tolworth-london-3 tolworth-london-4
COUNTS: OK=19 Minor=1 Wrong=12

Method: route files read in full; every pause, instruction point and hazard path checked against the scene's road
geometry (public/scenes/tolworth-route-N.json.gz: centrelines, one-way flags, OSM maxspeed, signals, crossings), with
the runtime owner rules (src/decision/ownerRules.ts) in mind. Scene coordinates: x east, z south (more negative z is
further north). No em dashes found in any tolworth route file.

## tolworth-london-1
Route-level: follows its evidence roads (Ewell Road, Raeburn Avenue, Alexandra Drive, Hollyfield Road, Douglas Road; routeEvidence 0.97, 5 known). Speed states (20 mph Ewell Road, Raeburn Avenue near Alexandra Drive, Douglas Road) match the scene. Ends in Sage Yard.
| # | Challenge id | Verdict | Why |
|---|---|---|---|
| 1 | leave-test-centre | OK | Right out of Douglas Road on to Ewell Road; orange car from the east in the near (westbound) lane; Broomfield Road really opposite (scene broomfield-road-5405597 at -238,206). |
| 2 | ewell-toucan | OK | Signal crossing signals-1 (-3,316) on Ewell Road between King Charles' Road and Red Lion Road; pedestrian from the left; 20 mph matches the scene. |
| 3 | raeburn-mini | OK | Mini-roundabout arms: Ewell Road W (car), Raeburn Avenue N (first left), Warren Drive North E, Ewell Road S (one-way in); black car from S going ahead into Raeburn Avenue has priority. |
| 4 | raeburn-pull-up | OK | Stop (584.9,157) 68 m short of the Elgar Avenue crossroads, no side road near. |
| 5 | raeburn-move-off | OK | Cyclist from behind, wait then go; owner rule supplies the full all-round check. |
| 6 | alexandra-turn | Wrong | "Take the next road on the left" is said at (525.3,-349.6), 7 m before Edith Gardens (scene edith-gardens-52380979 joins Raeburn Avenue at 525.05,-356.89, going west, on the left); Alexandra Drive is the second road on the left (tolworthRoute1.ts:395-396). |
| 7 | hollyfield-emerge | OK | Left on to Ewell Road, blue car down Ewell Road from Surbiton (from the right) into the lane joined; lights beyond held green. |
| 8 | centre-right | OK | No road on the right between the instruction point and Douglas Road; Sage Yard is on the right (west) of southbound Douglas Road; grey car oncoming up Douglas Road has priority. |

## tolworth-london-2
Route-level: follows its evidence roads (routeEvidence 0.97, 5 known); speed states (20 mph) match the scene; roundabout exits counted correctly (Kingsdowne entry at the east point, first exit clockwise is Upper Brighton Road south). Ends in Sage Yard.
| # | Challenge id | Verdict | Why |
|---|---|---|---|
| 1 | leave-test-centre | OK | Left on to Ewell Road; orange car from the east in the lane joined; Broomfield Road opposite. |
| 2 | kingsdowne-roundabout | OK | Ring (691092058/059) clockwise; from Kingsdowne Road the first exit is Upper Brighton Road south (then Langley Avenue, Upper Brighton Road north, Langley Road); black car comes round from the right. |
| 3 | brighton-crossing | OK | Signal crossing signals-1 (-251,-111) on Upper Brighton Road; pedestrian from the left (east) of the southbound car; 20 mph matches. |
| 4 | thornhill-pull-up | OK | Stop 40 m past Malvern Road (on the left), clear of it; no side road at the stop. |
| 5 | thornhill-move-off | OK | Cyclist from behind; sound wait-then-go. |
| 6 | red-lion-mini | OK | Three-arm mini: from Thornhill Road the left is Red Lion Road NE; green car from Red Lion Road SW (the right) going ahead has priority. |
| 7 | red-lion-zebra | OK | Zebra-1517525640 at School Lane's end; pedestrian steps on from the car's (west) side. |
| 8 | ewell-zebra | Minor | Zebra correct (pedestrian from the car's side), but the instruction "Follow the road ahead, please." (tolworthRoute2.ts:534) is the last direction before the car turns left into Douglas Road 16 m past the zebra (Douglas Road mouth at 290,-223; zebra at 306,-215): an examiner would give the left turn here. |

## tolworth-london-3
Route-level: evidence roads followed (routeEvidence 0.97, 4 known). Every "at 30 mph" state line is on a road the scene maps as 20 mph (OSM maxspeed), unlike routes 1 and 2. The drive ends at (30,60) on Douglas Road, about 45 m south of the Sage Yard mouth (38,15), not in the test centre (through, tolworthRoute3.ts:60). ROUTES.md still opens "Two ... practice routes".
| # | Challenge id | Verdict | Why |
|---|---|---|---|
| 1 | leave-test-centre | OK | As route 2's (shared way out, allowed). |
| 2 | king-charles-emerge | Wrong | State "Approaching the end of Hollyfield Road at 30 mph" (tolworthRoute3.ts:157) on a 20 mph road (hollyfield-road-5405596, OSM maxspeed 20). Also Minor: the actor is "red car" #b91c1c (line 65, the learner's colour, ROUTE_FORMAT rule 10) while every message calls it "the blue car" (lines 183-205). Junction geometry and priority otherwise right. |
| 3 | king-charles-pull-up | Wrong | Stop (33.4,-625) is 5 m short of Britannia Road's mouth on the left (britannia-road-20922638 joins King Charles' Road at 33.3,-629.8): stopping within 10 m of a junction (Highway Code rule 243), while the explain says "clear of the junction" (tolworthRoute3.ts:223). Also "at 30 mph" on a 20 mph road (line 222). |
| 4 | king-charles-move-off | OK | Cyclist from behind; sound wait-then-go. |
| 5 | berrylands-emerge | OK | Left on to Ewell Road; blue car down Ewell Road from the north (the right) into the lane joined. |
| 6 | ewell-crossing | Wrong | State "Approaching the crossing at 30 mph" (line 396) on 20 mph Ewell Road (ewell-road-833813160). Also Minor: `where` "south of Browns Road" (line 386) is wrong: Browns Road meets Ewell Road at z -460, 210 m SOUTH of the crossing (signals-9 at -319,-670); the crossing is at Oak Hill Crescent. Pedestrian from the far kerb into the car's lane is right. |
| 7 | ditton-lights | Wrong | "At the traffic lights, turn left, please." with a required left signal (lines 454-455, minor fault for no signal) for what is the main road ahead: approach on ewell-road-1253799915 bears 128 deg, the exit to Tolworth (ewell-road-833451042) bears 119 deg; the only other exits are Ditton Road and Kingsdowne Road, both to the right. Routes 1 to 3 themselves treat Ewell Road through these lights as ahead. Should be "follow the road ahead", no signal. Also "at 30 mph" on a 20 mph road (line 463). |
| 8 | douglas-turn | Wrong | State "On Ewell Road at 30 mph." (line 528) on 20 mph Ewell Road (ewell-road-833813149; route 1 says 20 on the same stretch). Otherwise right: no road on the right before Douglas Road, white car oncoming has priority. |

## tolworth-london-4
Route-level: evidence share 0.54 and 3 known junctions (meets the 50% / 2-of-8 bar). "At 30 mph" state lines on 20 mph roads as in route 3. Ends at (30,60) on Douglas Road, 45 m south of the Sage Yard mouth, not in the test centre (tolworthRoute4.ts:55). Princes Avenue (way 20922617) is one-way in the scene; the hazard car is driven against it (HOW_WE_BUILT_IT.md says the planner "looped" it, consistent with that).
| # | Challenge id | Verdict | Why |
|---|---|---|---|
| 1 | leave-test-centre | OK | Right out of Sage Yard on to Douglas Road; orange car up Douglas Road from the south in the near lane. |
| 2 | thornhill-emerge | Wrong | State "Approaching the end of Douglas Road at 30 mph" (tolworthRoute4.ts:137) on 20 mph Douglas Road. Also Minor: hazard "red car" #b91c1c (line 60) is the learner's colour (ROUTE_FORMAT rule 10). Lanes and priority right. |
| 3 | red-lion-emerge | Wrong | State "Approaching the end of Fullers Avenue at 30 mph" (line 202) on 20 mph Fullers Avenue (fullers-avenue-19821714). Left on to Red Lion Road NE, blue car from the SW is right. |
| 4 | ravenswood-pull-up | Wrong | Stop (287.5,937.3) is 4 m short of Selbourne Avenue's junction (selbourne-avenue-20922622 joins Ravenswood Avenue at 289.3,941.1, on the right): stopping opposite / within 10 m of a junction (Highway Code rule 243), while the explain says "clear of the junction" (line 268). |
| 5 | ravenswood-move-off | OK | Cyclist from behind; sound wait-then-go. |
| 6 | princes-emerge | Wrong | Princes Avenue here is one-way, 1 lane (princes-avenue-20922617, flow 556,648 to 700,805, i.e. south-east); PRINCES_CAR (tolworthRoute4Paths.ts:13) runs 672.7,788.4 to 616,746, against the one-way, and the messages teach "you cross the near lane ... join the far lane, its traffic comes ... from the left" (lines 400-424), which does not exist on a one-way road. Also Minor: actor is "white car" (line 64) but every message says "the red car". |
| 7 | broadway-crossing | Wrong | State "Approaching the crossing at 30 mph" (line 441) on 20 mph Tolworth Broadway. Crossing, lights and pedestrian otherwise right. |
| 8 | ewell-lights | Wrong | State "Approaching the Ewell Road lights at 30 mph" (line 508) on 20 mph Ewell Road. Otherwise right: ahead, no signal; Princes Avenue on the left, Elgar Avenue on the right, as the signal faults say. |

## WRONG (one line each: route-id / challenge-id: what is wrong, file:line)
- tolworth-london-1 / alexandra-turn: "Take the next road on the left" said 7 m before Edith Gardens (on the left), so Alexandra Drive is the second road on the left, src/decision/routes/tolworthRoute1.ts:395-396
- tolworth-london-3 / king-charles-emerge: "at 30 mph" on 20 mph Hollyfield Road, tolworthRoute3.ts:157 (plus red actor called "blue car", lines 65, 183-205)
- tolworth-london-3 / king-charles-pull-up: pull-up 5 m short of Britannia Road's mouth on the left (HC 243), tolworthRoute3.ts:223; "30 mph" on a 20 road, line 222
- tolworth-london-3 / ewell-crossing: "at 30 mph" on 20 mph Ewell Road, tolworthRoute3.ts:396 (plus "south of Browns Road" is wrong, line 386)
- tolworth-london-3 / ditton-lights: "turn left" with a required left signal where Ewell Road to Tolworth is straight ahead (9 deg) and the only other exits are to the right, tolworthRoute3.ts:454-455; "30 mph" on a 20 road, line 463
- tolworth-london-3 / douglas-turn: "at 30 mph" on 20 mph Ewell Road, tolworthRoute3.ts:528
- tolworth-london-4 / thornhill-emerge: "at 30 mph" on 20 mph Douglas Road, tolworthRoute4.ts:137
- tolworth-london-4 / red-lion-emerge: "at 30 mph" on 20 mph Fullers Avenue, tolworthRoute4.ts:202
- tolworth-london-4 / ravenswood-pull-up: pull-up 4 m short of the Selbourne Avenue junction (HC 243), tolworthRoute4.ts:268
- tolworth-london-4 / princes-emerge: hazard car drives against one-way Princes Avenue (way 20922617), and the near/far-lane teaching does not fit a one-way road, tolworthRoute4Paths.ts:13, tolworthRoute4.ts:400-424
- tolworth-london-4 / broadway-crossing: "at 30 mph" on 20 mph Tolworth Broadway, tolworthRoute4.ts:441
- tolworth-london-4 / ewell-lights: "at 30 mph" on 20 mph Ewell Road, tolworthRoute4.ts:508
## MINOR (one line each)
- tolworth-london-2 / ewell-zebra: last instruction "Follow the road ahead" though the car turns left into Douglas Road 16 m past the zebra, tolworthRoute2.ts:534
- tolworth-london-3 / king-charles-emerge: kc-car is red #b91c1c (learner's colour, rule 10) but the messages say "blue car", tolworthRoute3.ts:65, 183-205
- tolworth-london-3 / ewell-crossing: `where` "south of Browns Road" is wrong (Browns Road is 210 m south; the crossing is at Oak Hill Crescent), tolworthRoute3.ts:386
- tolworth-london-4 / thornhill-emerge: thorn-car is red #b91c1c, the learner's colour (rule 10), tolworthRoute4.ts:60
- tolworth-london-4 / princes-emerge: actor named "white car" but every message says "the red car", tolworthRoute4.ts:64, 403-424
- tolworth-london-3 and -4 (route-level): the drive ends on Douglas Road 45 m south of Sage Yard, not in the test centre (through ends at 30,60), tolworthRoute3.ts:60, tolworthRoute4.ts:55
- content/packs/tolworth-london/ROUTES.md:3 still says "Two ... practice routes" though there are four

---

# Worksop (worksop)
Routes: worksop-1, worksop-2
COUNTS: OK=12 Minor=3 Wrong=1

## worksop-1
Route-level: Follows its evidence roads (Shireoaks Common, Claylands Avenue, Gateford Road, Sandy Lane, Shireoaks Road/Row) via the `through` points. Speed limits match the scene (Gateford Road 30, Sandy Lane west 40, Babbage Way 30; Coach Road, Claylands Avenue, Shireoaks Common unmapped). No em dashes in learner-facing text. A57 roundabout arms checked against the scene ring `trunk-4448000`: arm axes Shireoaks Common 284 deg, A57 north 357, Claylands Avenue 94, A57 south 167, so from Shireoaks Common the A57 north is exit 1 and Claylands Avenue (opposite) exit 2, ahead, as coded.
| # | Challenge id | Verdict | Why |
|---|---|---|---|
| 1 | leave-test-centre | OK | Car heads WNW down the way out to Coach Road (NE-SW); a right turn to the NE; white car comes SW down Coach Road from the right; look right, give way, then right and left is correct. |
| 2 | claylands-roundabout | OK | Second exit, ahead (A57 north is exit 1); no signal on approach (HC 186); black car from A57 south entry passes the Shireoaks Common entry from the right; pause 11 m from the ring centreline. |
| 3 | claylands-pull-up | OK | (-16.4,-505.3) on Claylands Avenue; no other road within 60 m; MSM, handbrake, neutral, cancel signal right. |
| 4 | claylands-move-off | OK | Cyclist comes from behind on the car's right (x -20 vs car -16.4, car facing south) and passes; mirror plus blind spot, wait, then go is correct. |
| 5 | babbage-crossing | Minor | Geometry correct: stop line (scene along 16.69 m on gateford-road-28761264) at (1327.9,555.2), crossing at (1329.7,558.2), pedestrian starts on the car's left. But the `clear` stage is shown `lights:'red'` (worksopRoute1.ts:348) with the state "Still at the crossing." while the go answer and hesitation say "the lights were green" (:391,:396); other routes word this "At the stop line. The lights have turned green." |
| 6 | gateford-mini | OK | Scene mini `mini-313061226` has three arms (Gateford Road N and S, Sandy Lane W); from N, Sandy Lane is the right turn; red car from Sandy Lane (the right) going to Gateford Road south crosses the car's entry; signal right, give way to the right is correct. |
| 7 | sandy-lane-emerge | OK | Car heading NNW on the Sandy Lane arm; Babbage Way to the right (NE), Sandy Lane west (40 mph) to the left; blue car down Babbage Way from the right into the near lane; pause 7.3 m from the junction node. |
| 8 | coach-road-right | Minor | Directions correct (heading SE on Shireoaks Common, Coach Road to the SW, silver car oncoming from the roundabout; no road on the right between instructAt and Coach Road). But the waiting point (-633,-881.5) (worksopRoute1.ts:49,:547) is 13.2 m short of the Coach Road junction node (-624.5,-871.4), so the car's front sits about 8 m short of the mouth, not at the turning point. Check the paused picture. |

## worksop-2
Route-level: Follows its roads (A57, Gateford Road, Lady Walk, Fulmar Way, Kingfisher Walk, Claylands Avenue); Gateford Road limits 40/unmapped match the scene. No em dashes. ROUTES.md (not learner-facing) has two wrong statements: route 2 does not drive through the Ashes Park Avenue lights (scene signals-3 at (679,-1028) is west of the Kingfisher Walk exit and the car turns east; ROUTES.md:109), and coming back NW on Shireoaks Common from the roundabout, Coach Road is a LEFT turn, not "right into Coach Road" (ROUTES.md:110). The code's own header comment is correct.
| # | Challenge id | Verdict | Why |
|---|---|---|---|
| 1 | a57-roundabout | Minor | Correct: A57 north is exit 1 from Shireoaks Common, so turn left with signal left. But it is the same pause point, same black car on the same ring path and same give-way decision as worksop-1 #2 (worksopRoute2.ts:34 vs worksopRoute1.ts:38). Only the signal differs, so it is close to a repeated scenario (ROUTE_TEMPLATE_RULES "no scenario is repeated" / "a shared place tests something new"). |
| 2 | lady-walk-turn | OK | Heading east on Gateford Road (40 mph); Lady Walk is the first road on the right (south) after instructAt; silver car oncoming westbound; MSM plus position, wait, look into Lady Walk, go is correct. |
| 3 | lady-walk-pull-up | OK | (318.6,-815.7) is about 75 m past Mosgrove Close (joins at (295,-886)) and 42 m before The Mallards (324.4,-773.5); clear of both by well over 10 m. |
| 4 | lady-walk-move-off | OK | Cyclist comes down Lady Walk from behind on the right and passes; mirror plus blind spot, wait, then go is correct. |
| 5 | fulmar-emerge | OK | Heading east, end of Fulmar Way at Kingfisher Walk; left turn is north; blue car comes north from the right (south) into the lane the car joins. |
| 6 | kingfisher-emerge | OK | Heading NE to Gateford Road (40 mph); right turn to the ESE; red car from the right (east); the "look left ... out of the Ashes Park Avenue lights" text is right (lights are NW, to the left). |
| 7 | claylands-turn | OK | Heading south on Gateford Road; Claylands Avenue on the right (Hamilton Street opposite, a crossroads); orange car oncoming northbound; no earlier road on the right. |
| 8 | claylands-roundabout | Wrong | Claylands Avenue (arm axis 94 deg) and Shireoaks Common (284 deg) are opposite arms of the four-arm A57 roundabout. From Claylands Avenue the exits are A57 south (1), Shireoaks Common (2, ahead), A57 north (3, right), the mirror of worksop-1 #2, which correctly calls the same pair "second exit, ahead". Yet the instruction is "turn right" (worksopRoute2.ts:517), a right signal is required with a minor fault for not giving it (:536-537), and the explain says signal right. HC 186: going ahead, no signal on approach, then signal left after passing the exit before. A right signal here would mislead drivers waiting at the A57 south entry. Also the pause (-436.9,-668.9) is 15 m from the ring join, further back than the give way line. |

## WRONG (one line each: route-id / challenge-id: what is wrong, file:line)
- worksop-2 / claylands-roundabout: Shireoaks Common is the 2nd exit, straight ahead, from Claylands Avenue (opposite arms; worksop-1 treats the reverse as "second exit, ahead"). It is instructed as "turn right" and marks the right signal as required (no-signal minor). HC 186 needs no signal on the approach for ahead. src/decision/routes/worksopRoute2.ts:517, :536-537, explain line after :541.
## MINOR (one line each)
- worksop-1 / babbage-crossing: clear stage is shown red (worksopRoute1.ts:348) with the state "Still at the crossing." while the feedback says the lights were green (:391, :396). State should say the lights have turned green.
- worksop-1 / coach-road-right: the waiting point is 13.2 m short of the Coach Road junction node (worksopRoute1.ts:49, :547), so the car's front is about 8 m short of the turning point.
- worksop-2 / a57-roundabout: same pause, same black car and same give-way decision as worksop-1 claylands-roundabout; only the exit and signal differ (worksopRoute2.ts:34, :85).
- worksop-2 route-level (docs only): ROUTES.md:109 says route 2 drives through the Ashes Park Avenue lights (it does not). ROUTES.md:110 says "right into Coach Road" (from Shireoaks Common northbound it is a left).

---

# Stafford (stafford)
Routes: stafford-1 stafford-2
COUNTS: OK=11 Minor=5 Wrong=0

Method: every pause point, actor "when" point, exit count and turn side was checked against the scene road data (public/scenes/stafford-route-N.json.gz; x east, z south), the evidence (content/sources/pass2/stafford-evidence.json, routeEvidence.json) and the merged stages (beforeAfter.ts, ownerRules.ts). Gaps at each pause were worked out from the actor paths (distance along the path from the "when" point to where it meets the car's way, at the actor's speed) and compared with docs/EXAMINER-RULES.md section 4. No em or en dashes in either route file or either Paths file.

## stafford-1
Route-level: Follows its evidence roads (Greyfriars, Stone Road, Beaconside, Sandon Road, Browning Street; 82%, 4 of 8 at known junctions, as routeEvidence.json). Speed limits: Stone Road 30 at the lights and the pull-up, Beaconside 30, Greyfriars 30, as the scene maps them; the only "mph" texts are in approach places that the BEFORE merges replace, so learners never see them. Gaps at the pauses are about 4.0 to 4.5 s (leave 4.2, Beaconside 4.2, mini 4.3, Parkside emerge 4.0, oncoming 4.5): at or just over section 4's "too small" figures, within estimate error.
| # | Challenge id | Verdict | Why |
|---|---|---|---|
| 1 | leave-test-centre | Minor | Junction right: the arm of Greyfriars Place (way 4785303) ends on the northbound one-way carriageway (852640147/4785304), so left is north and the white car comes from the right (south). But the scene has a T where the service road meets Greyfriars Way (with an 8.6 m stub of Greyfriars Way to the left), where the car turns right, so "drive along to the end of the road and turn left" first reads as that T (staffordRoute1.ts:89). |
| 2 | north-avenue-crossing | OK | Signal crossing 12656081257 on Stone Road (560106660) on the car's side of the junction, with Holmcroft Road and North Avenue beyond it. The pedestrian starts on the left kerb and is in the car's lane at the stop. Merged to two stages, redLightStop gives "interior mirror, stop" then "interior mirror, go". The clear pause turns green once the pedestrian reaches the far lane (runner.redNow). |
| 3 | stone-road-pull-up | OK | Stone Road (289108855) here has 2 lanes each way at 30 mph and is straight. The stop is 77 m past Gordon Avenue (on the left, at z=-307) and clear of side roads. Handbrake, neutral and cancel the signal is right. |
| 4 | stone-road-move-off | OK | The cyclist comes up the kerb lane 16 m behind, then passes in the second lane, and is 20 m ahead at "clear". Waiting, then mirror and blind spot, then go is right (ownerRules adds the all-round checks). |
| 5 | beaconside-roundabout | OK | Ring (clockwise) from the Stone Road entry: 1st the A34 west (4755928), 2nd Stone Road north (4067594), 3rd Beaconside east (152971953). "Third exit" and the right signal are right. The black car comes round from the Beaconside entry, past the Stone Road south exit, across the car's way in, and leaves on the A34. The gap is about 4.2 s. |
| 6 | parkside-right | OK | At (-729,-1151), Parkside Avenue goes south (on the right of the car heading ENE) and Andrus Way goes north (on the left). No other road on the right after instructAt. The silver car is oncoming at about 4.5 s, so waiting is right. Looking into both side roads before turning is right. |
| 7 | parkside-emerge | OK | Parkside Avenue meets Beaconside at (-342,-1218), heading north, so right is east. The blue car comes west in the near lane from the right at about 4.0 s. Chaulden Road, passed before the end, does not affect "end of the road". |
| 8 | browning-mini | Minor | The 3-arm mini (153310381: Sandon Road NE, B5066/Gaol Road S, Browning Street WSW). Browning Street is the 2nd and last exit, but only about 30 degrees right of ahead. The yellow car from Browning Street goes round the disc clockwise across the car's entry, so giving way is right. Explain line 600, "no left signal is needed to come off", contradicts HC 186/188 (signal left after passing the exit before yours), which the Beaconside explain (line 395) teaches. |

## stafford-2
Route-level: Follows its evidence roads (Greyfriars Way, Greyfriars Place, Foregate Street, Chell Road, Doxey Road; 60%, 5 of 8 known, as routeEvidence.json). Chell Road and the Doxey Road link are 20 mph in the scene. No learner text states a speed. Priority at the Greyfriars Way and Greyfriars Place junction (challenges 1 and 8) comes from geometry: Greyfriars Way runs straight into the arm, and both OSM Greyfriars Place ways share a name. It is not surveyed (ROUTES.md open items). Three pauses show gaps inside section 4's "learner's choice, never marked" band while "go" is marked dangerous (below).
| # | Challenge id | Verdict | Why |
|---|---|---|---|
| 1 | leave-test-centre | OK | Nursery Lane (55,-460) and Frank Foley Way are on the left, so Greyfriars Place (south, from (94,-476)) is the next road on the right. The white car comes along the arm from the southbound link (trunk 1268207760, one-way into the arm) and turns left into Greyfriars Place. As the oncoming car, it has priority (about 3.5 s). |
| 2 | pans-crossing | OK | The arm (886332976) meets the eastbound (north) carriageway of Pans Road at (187,-150), so the left turn crosses no other carriageway. The pedestrian starts on the car's left, is 1.3 m left of centre (in the car's lane) at the line, and is 4 m right of centre at "clear". The lights are held green. Giving way to someone still on the crossing is right. |
| 3 | broad-eye-roundabout | Minor | Exit count right: clockwise ring from Chell Road (188,340): Broad Street (191,344), Tenterbanks (184,363), Broad Eye (168,355), so Broad Eye is the 3rd exit, to the right. But at the line pause the black car is at (143.5,331.8), still on Broad Eye about 30 m short of its own entry, about 45 m (5.6 s at 8 m/s) from the car's way in. Section 4 calls 4 to 6 s at a roundabout "the learner's choice, never marked". "Go" is marked dangerous with "coming round the roundabout ... was close" (staffordRoute2.ts:246, 274-275). |
| 4 | mahogany-pull-up | OK | Mahogany Drive (69284315) is straight here. The stop is 28 m past Spruce Way (on the left, at x=-283) and 16 m before a gentle bend. Nothing is parked on that side. Handbrake, neutral and cancel the signal is right. |
| 5 | mahogany-move-off | OK | The cyclist is 18 m behind at "check" and 18 m ahead at "clear", on Mahogany Drive. Waiting, then the checks, then go is right. |
| 6 | timberfields-emerge | Minor | Geometry right: Timberfields Road meets Doxey Road (934995758/886332979) from the north at (-191,170), right is west, and the blue car comes east in the near lane from the right. But at the pause the blue car (-246.7,175) is about 54 m along its path from the car's way, 6.0 s at 9 m/s. Section 4 puts 5 to 8 s for a right turn in the "never marked" band, yet "go" is dangerous with "was close" (line 428, 453-454). |
| 7 | doxey-roundabout | Minor | Pans Road (754866059, from (0,189)) is the first exit after the Doxey Road entry (-6,192), to the left. The silver car enters from the Broad Eye side (886332983) and comes round the west side across the car's entry, so giving way is right. The gap at the pause is about 4.7 s (38 m at 8 m/s), inside section 4's 4 to 6 s roundabout band, while "go" is marked dangerous with "was close" (line 499, 527-528). |
| 8 | greyfriars-way-emerge | OK | The car comes north up Greyfriars Place and turns left (west) into Greyfriars Way. Nothing joins between instructAt and the end. The yellow car comes along the arm from the right (east) at about 3.9 s, into the lane being joined. Looking right, then giving way is right, given that Greyfriars Way and the arm are the through road (see route-level). |

## WRONG (one line each: route-id / challenge-id: what is wrong, file:line)
- None.
## MINOR (one line each)
- stafford-1 / leave-test-centre: "drive along to the end of the road and turn left" skips the right turn at the T where the service road meets Greyfriars Way (scene way 59824685 has an 8.6 m stub to the left there). The first "end of the road" is that T (staffordRoute1.ts:89).
- stafford-1 / browning-mini: explain says "no left signal is needed to come off" (staffordRoute1.ts:600), against HC 186/188 and the route's own Beaconside explain (line 395). Browning Street is also only about 30 degrees right of ahead; "take the second exit" would match the layout as well.
- stafford-2 / broad-eye-roundabout: the black car is still on Broad Eye, about 5.6 s from the car's way in, when "go" is marked dangerous as "coming round the roundabout ... was close" (staffordRoute2.ts:246, 274-275). Section 4 says 4 to 6 s at a roundabout is never marked. Move the "when" point closer (about 25 m on).
- stafford-2 / timberfields-emerge: the blue car is about 6.0 s away (54 m at 9 m/s), in section 4's never-marked 5 to 8 s band for a right turn, yet "go" is dangerous (staffordRoute2.ts:428, 453-454).
- stafford-2 / doxey-roundabout: the silver car is about 4.7 s away (38 m at 8 m/s), in the never-marked 4 to 6 s roundabout band, yet "go" is dangerous (staffordRoute2.ts:499, 527-528).
