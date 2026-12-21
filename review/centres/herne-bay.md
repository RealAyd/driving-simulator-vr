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
