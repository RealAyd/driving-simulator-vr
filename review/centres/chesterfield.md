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
