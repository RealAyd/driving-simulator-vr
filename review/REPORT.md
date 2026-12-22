# Scenario review: centres not yet live, and new routes at live centres

Branch reliability/starting-up, reviewed against commit 376488c (live). Read-only review: nothing changed, nothing committed.
Verdicts: OK; Minor (wording or small); Wrong (would teach or mark something incorrectly, or wrong place / impossible / unfair).
Per-scenario tables: review/centres/<centre>.md. Drive checks: `ROUTES=<id> npx vitest run tests/unit/decisionDrive.centre.test.ts`.

## Scope

- 22 centres not live at 376488c (32 routes) plus 20 new routes at live centres = 52 routes (centre-routes.json and sim/index.html buttons).
- tolworth-london-3 and -4: scenarios reviewed by reviewer 1 (the lead's instruction); only drive checks here. Unasked notes from a scene check are in centres/tolworth-london.md (t-3 king-charles-pull-up 4.8 m from Britannia Road and on the zebra zig-zags; t-4 ravenswood-pull-up opposite Selbourne Avenue; t-4 PRINCES_CAR drives one-way Princes Avenue the wrong way).
- farnborough-3 has a route file but is not in centre-routes.json or the buttons: not reviewed.
- Other route files not listed on the branch (bromley, cambridge, cheetham hill, dudley, featherstone, ipswich, mitcham, norwich, nottingham, paisley, peterborough, portsmouth, reading, worcester): not in scope.

## Patterns (one fix each would cover many routes)

1. **Pull-ups near junctions and bus stops.** Six Wrongs are pull-ups within 10 m of a side road (often on the right, or just past one) or at a bus stop (HC 243): warwick, goodmayes, greenock, belvedere-3, huddersfield-1/2. The pull-up junction check looks only at side roads on the left and ignores bus stops and zig-zags.
2. **"Next road on the left/right" / "end of the road" given before an earlier junction.** pinner (joel-zebra), uxbridge-2, east-kilbride, huddersfield-2, bodmin-4, kingstanding-2. Worth an automatic check: the first junction on the instructed side after instructAt must be the turn.
3. **Traffic that is not a conflict marked as one.** The waited-for road user's path ends or turns off before the junction, or never enters the car's way, yet going is marked dangerous: bletchley-4, clacton-1, chingford, west-wickham-4, burgess-hill (vanishes in view), pembroke-dock-4 (blue car on the left at a mini-roundabout), west-wickham-3 (car from the left described as from the right). Worth an automatic check: at the line pause the actor must reach the car's way.
4. **Stated speeds not matching the scene's limit** (shown `state`): east-kilbride (30 vs 40), pontefract-2 (40 vs 30), glasgow-anniesland (30 vs 20); smaller ones in Minors.
5. **Move-off clear stage** (Minor, nearly every route): `fresh-blind-spot` is serious with the road clear (DL25: usually a driving fault); `no-signal` is a minor when nobody benefits (HC 159 says signal if necessary). The `pulled-into-cyclist` message says "beside you, in your blind spot" when the cyclist is 19-20 m behind.
6. **Generated text** (Minor): "close, close." and doubled verbs in `pulled-out`/`explain` of emerging scenarios; "Mini-mini-roundabout" titles (pinner, chingford).
7. **Waiting points for right turns 15-20 m short of the side road's mouth** (Minor, several routes).
8. **BEFORE merges** ask for mirrors/signal at a stopped line pause (the HC puts them on the approach); this is the owner's beforeAfter rule, so not counted.


## Summary

| Route | OK | Minor | Wrong | Drive checks (6) |
|---|---|---|---|---|
| huddersfield-1 | 17 | 0 | 1 | 6 passed (6) |
| huddersfield-2 | 17 | 0 | 2 | 6 passed (6) |
| birmingham-kingstanding-1 | 14 | 3 | 0 | 6 passed (6) |
| birmingham-kingstanding-2 | 14 | 3 | 3 | 6 passed (6) |
| birmingham-kingstanding-3 | 19 | 1 | 0 | 6 passed (6) |
| birmingham-kingstanding-4 | 17 | 4 | 0 | 6 passed (6) |
| uxbridge-london-1 | 14 | 2 | 0 | 6 passed (6) |
| uxbridge-london-2 | 13 | 2 | 1 | 6 passed (6) |
| aberdeen-south-cove-1 | 14 | 2 | 0 | 6 passed (6) |
| aberdeen-south-cove-2 | 14 | 2 | 0 | 6 passed (6) |
| aberdeen-north-1 | 15 | 1 | 0 | 6 passed (6) |
| atherton-manchester-1 | 20 | 2 | 0 | 6 passed (6) |
| atherton-manchester-2 | 20 | 2 | 0 | 6 passed (6) |
| east-kilbride-1 | 15 | 3 | 2 | 6 passed (6) |
| greenock-1 | 14 | 7 | 1 | 6 passed (6) |
| bolton-manchester-1 | 15 | 1 | 0 | 6 passed (6) |
| bredbury-manchester-1 | 15 | 1 | 0 | 1 passed | 5 skipped (6) |
| bredbury-manchester-2 | 12 | 3 | 1 | 1 passed | 5 skipped (6) |
| bristol-avonmouth-1 | 14 | 2 | 0 | 1 passed | 5 skipped (6) |
| bristol-avonmouth-2 | 14 | 2 | 0 | 1 passed | 5 skipped (6) |
| burgess-hill-1 | 15 | 2 | 1 | 1 passed | 5 skipped (6) |
| chingford-london-1 | 18 | 2 | 1 | 1 passed | 5 skipped (6) |
| clacton-on-sea-1 | 17 | 3 | 2 | 1 passed | 5 skipped (6) |
| clacton-on-sea-2 | 19 | 2 | 1 | 1 passed | 5 skipped (6) |
| glasgow-anniesland-1 | 16 | 4 | 1 | 1 passed | 5 skipped (6) |
| goodmayes-london-1 | 14 | 3 | 1 | 1 passed | 5 skipped (6) |
| guildford-1 | 16 | 3 | 1 | 1 passed | 5 skipped (6) |
| horsforth-1 | 18 | 2 | 0 | 1 passed | 5 skipped (6) |
| leicester-cannock-street-1 | 18 | 3 | 0 | 1 passed | 5 skipped (6) |
| pinner-london-1 | 18 | 2 | 2 | 1 passed | 5 skipped (6) |
| swindon-1 | 20 | 2 | 0 | 1 passed | 5 skipped (6) |
| warwick-wedgenock-house-1 | 16 | 4 | 1 | 1 passed | 5 skipped (6) |
| bodmin-3 | 18 | 1 | 0 | 1 passed | 5 skipped (6) |
| bodmin-4 | 18 | 2 | 1 | 1 passed | 5 skipped (6) |
| derby-alvaston-3 | 17 | 4 | 0 | 1 passed | 5 skipped (6) |
| glasgow-baillieston-2 | 18 | 1 | 0 | 1 passed | 5 skipped (6) |
| pembroke-dock-3 | 23 | 1 | 0 | 1 passed | 5 skipped (6) |
| pembroke-dock-4 | 21 | 1 | 1 | 1 passed | 5 skipped (6) |
| stevenage-2 | 18 | 2 | 1 | 1 passed | 5 skipped (6) |
| tolworth-london-3 | - | - | - | 1 passed | 5 skipped (6) (scenarios: reviewer 1) |
| tolworth-london-4 | - | - | - | 1 passed | 5 skipped (6) (scenarios: reviewer 1) |
| west-wickham-london-3 | 18 | 3 | 1 | 1 passed | 5 skipped (6) |
| west-wickham-london-4 | 18 | 2 | 1 | 1 passed | 5 skipped (6) |
| burton-on-trent-2 | 18 | 2 | 0 | 1 passed | 5 skipped (6) |
| burton-on-trent-3 | 18 | 3 | 0 | 1 passed | 5 skipped (6) |
| aylesbury-3 | 13 | 3 | 0 | 1 passed | 5 skipped (6) |
| aylesbury-4 | 10 | 6 | 0 | 1 passed | 5 skipped (6) |
| belvedere-london-3 | 10 | 5 | 1 | 1 passed | 5 skipped (6) |
| belvedere-london-4 | 13 | 3 | 0 | 1 passed | 5 skipped (6) |
| bletchley-3 | 12 | 4 | 0 | 1 passed | 5 skipped (6) |
| bletchley-4 | 11 | 4 | 1 | 1 passed | 5 skipped (6) |
| pontefract-2 | 13 | 1 | 1 | 1 passed | 5 skipped (6) |
| **Total** | 799 | 123 | 30 | |

## Every Wrong item

- **huddersfield-1**, bradley-pull-up / approach: Pull-up stop p(155,-330.8) is 17 m before the OSM bus stop "Bradley Boulevard Sheepridge Grove" at (142.9,-318.6), on the car's own kerb (3.0 m from centreline, same side as the stop); a stop that close sits in the bus stop's stopping area (HC 243: do not stop near a bus stop), yet the scenario marks it as the correct "convenient place". Sheepridge Grove itself is 48 m on, so the junction wording is fine.
- **huddersfield-2**, long-hill-turn / approach: `instructAt` p(402.1,-117.5) is on New House Road, 26 m before its T-junction with Bradley Boulevard at (380,-132), where the car turns left; "Take the next road on the right, please." given there points the candidate right at the end of New House Road (Bradley Boulevard NE, bearing 033). Needs the instruction after the left turn (or "At the end of the road turn left, then take the first road on the right").
- **huddersfield-2**, ashbrow-pull-up / approach: Stop p(-362.6,360.2) is 3.3 m from the OSM bus stop "Ash Brow Road Central Avenue" (-361.9,357.0) on the car's own (left) kerb: the scenario teaches stopping at a bus stop as the correct "convenient place" (HC 243). Also `where` "before the Bradley Boulevard mini-roundabout" is 220 m short of it; Central Avenue (on the right, 20 m ahead) would place it better.
- **birmingham-kingstanding-2**, old-oscott-left / approach: Scene: Birdbrook Road ends at (209,-507), where Old Oscott Lane (bearing 228) and Old Oscott Hill (bearing 048) run straight through; the car is emerging left from the end of Birdbrook Road, not turning off a main road. `instruction` "Take the next road on the left" should be "At the end of the road, turn left"; route 3 (challenge 2) treats the same junction as Birdbrook Road giving way to Old Oscott Hill.
- **birmingham-kingstanding-2**, old-oscott-left / line: Same junction: accepted `['give-way']` and `['look-left','give-way']` never ask for a look right, though traffic coming down Old Oscott Hill (from the right, route 3's red car) has priority over the car emerging into the near lane. The pedestrian crossing the mouth (HC 170) part is right.
- **birmingham-kingstanding-2**, old-oscott-left / clear: Accepted `['look-left','go']` lets the car pull out of a give way junction without looking right; there should be a required fresh look right (Junctions - observation).
- **uxbridge-london-2**, wellington-emerge / line: `instruction:'At the end of the road, turn right, please.'` is spoken at `instructAt:(235.8,-303.4)` on How's Road, 30 m before How's Road ends at a T with Wellington Road at (243,-274), where the route turns LEFT (east, wellington-road-4408749; the right arm is wellington-road-1547197186 west). Taken literally the candidate turns right at the wrong junction. Needs e.g. "Take the next road on the left, then at the end of the road turn right" or instructAt after the corner. Geometry at Cowley Road is right (grey car north in the near lane, from the right).
- **east-kilbride-1**, east-mains-pull-up / approach: `state:'On East Mains Road at 30 mph.'`, but the pause (-328,-112.8) and the kerb (-335.8,-89.1) are on east-mains-road-28453056, speedLimitMph 40 (OSM way 28453056 maxspeed). East Mains Road turns 30 only on 435210349, from z=-10 south. Should say 40 mph. Otherwise the place is clear of side roads.
- **east-kilbride-1**, bosfield-place-turn / approach: `instruction:'Take the next road on the left, please.'` is given at instructAt (191.4,-62.3). The next road on the left along Old Coach Road is Bosfield Road (bosfield-road-86497358, two-way, joins on the left/north-west at 221,-90, about 40 m on), not Bosfield Place (278,-148). Dunglass Avenue at (185,-54) is behind and on the right. Name it ("turn left into Bosfield Place", "the second road on the left") or move instructAt past (221,-90).
- **greenock-1**, west-stewart-pull-up / approach: The kerb stop (106.8,23.0) is 4.6 m from node (108.8,27.2), which jamaica-street-4417745 and west-stewart-street-4418814 share: a crossroads. That is inside the 10 m that HC rule 243 forbids, yet the right answer is `stop-past-junction` ("clear of the side roads") and the `shifts` comment says "no side roads along it here". The approach pause (117.6,45.6) is 20 m before the crossroads, so the car crosses Jamaica Street and stops in its mouth. "at 20 mph" is also unsourced (no maxspeed).
- **bredbury-manchester-2**, brinnington-lights / approach (merged): Stop line (-153.7,-58.9) = signals-3 Brinnington Road stop, pause 5.7 m short: fine. But the `signal-left` distractor message "a left signal says you are turning into Northumberland Road" puts Northumberland Road on the left: in the scene it leaves the T-junction at (-161.76,-38.62) heading 291 while the car heads 202, i.e. on the right, and no road leaves on the left. Teaches the wrong side; `signal-right` would be the matching distractor.
- **burgess-hill-1**, charles-right / clear: CHARLES_CAR ends at (97.2,-109.7) = Charles Avenue along 158.5, but the Edward Way junction is at along 142.7 (scene): the car vanishes about 16 m short of the junction, in view, without passing; `clear` (when car at 97.2,-109.7) and explain "the white car had gone by" never actually happen on screen. Path should run on past the junction north along Charles Avenue.
- **chingford-london-1**, four-wents-mini / line: Scene mini-450122973 at (-111.6,408.8) has 3 arms (King's Road W, Whitehall Road E, Friday Hill S). MINI_CAR comes up Friday Hill and turns LEFT on to King's Road ((-114.9,409.9) then west at z 408), passing (-123.4,408.1), 3.5 m south of the learner's stop (-123.5,404.6), i.e. out along the opposite lane of the learner's own arm. It never crosses the learner's W to E path (north side of the disc), so `pulled-out` "Pulled out in front of the white car... The examiner had to stop the car" (dangerous) and "coming round ... from your right" describe a conflict that does not exist. Waiting is still prudent (HC 170, do not rely on its signal), but the car should be routed Friday Hill to Whitehall Road (across the learner's path) for the fault to be true.
- **clacton-on-sea-1**, st-pauls-emerge / line: PARADE_CAR runs NE along Marine Parade East only to (598.2,172.1) and turns up Thoroughgood Road (scene: thoroughgood-road-26448738 at (585.2,119.3) and (580.9,96.1)); it never reaches the end of St Pauls Road. At the `line` pause (when at (585.2,119.3)) it is about 150 m from the learner on another road, so `pulled-out` (dangerous, "was close, in the lane you were crossing") and explain "the blue car ... was close" are false: nothing is coming. Path must continue NE along Marine Parade East past (725,72).
- **clacton-on-sea-1**, st-pauls-emerge / clear: Same path: the `clear` pause waits for the blue car at (580.9,96.1) on Thoroughgood Road; the "blue car had gone by" never happens at this junction.
- **clacton-on-sea-2**, rosemary-lights / approach: Scene: the approach pause (-117.2,131.7) is 2.2 m from where Rosemary Road West ends on Pier Avenue (-117.8,129.4), in the mouth of an unannounced right turn (Rosemary Road West heading about 53 to 80, Pier Avenue 140). Pier Avenue then ends 27 m on at a fork (-102.5,151.5): one-way Jackson Road bears right (189) and one-way Rosemary Road bears left (118 vs arrival 160). The car bears LEFT on to Rosemary Road (the evidence list in ROUTES.md says "Left Rosemary Rd"), yet the instruction is "follow the road ahead", `explain` says "No signal: you were going ahead", and the `signal-left` distractor (serious, "a left signal says you are turning on to Pier Avenue": no Pier Avenue leaves on the left there) marks a correct left signal as a serious fault.
- **glasgow-anniesland-1**, leave-test-centre / approach: `place.approach.state:'On Helensburgh Drive at 30 mph.'`, but the scene gives Helensburgh Drive (helensburgh-drive-59394449) `speedLimitMph:20` from OSM maxspeed: states the wrong limit. Mirrors then signal right is correct; Seggielea Road is the next road on the right after instructAt (157.4,-183.2) (Wilmot Road is behind, at the Ryvra Road node).
- **goodmayes-london-1**, felbrigge-pull-up / approach: Stop point (-272.7,256.7) is ~5 m past Haslemere Road's junction with Felbrigge Road (haslemere-road-17705485 ends at (-278,258), joining from the south, i.e. the car's right): the car pulls up opposite the mouth of a side road, within 10 m of it (HC rule 243). The route's own fault text ("Never stop within 10 metres of a junction") and `explain` ("well clear of the junctions on Felbrigge Road") contradict it; ROUTES.md's pull_up_junctions check only looked for side roads on the left.
- **guildford-1**, woking-roundabout / approach: Ring checked (a320-892445823 S to W, 789698584 W to N, 153153386 N to E, 892837618 E to S): from the south entry the exits are 1st Hazel Avenue (W), 2nd Woking Road (N), 3rd Woodlands Road (E). The `signal-left` fault message says "signal left only once you pass the exit before yours, Woodlands Road"; the exit before yours is Hazel Avenue, Woodlands Road is past your exit. Teaches the wrong exit to signal after. "take the second exit" itself is right.
- **pinner-london-1**, joel-mini / approach: Fault message "Signal right on the approach: you are taking the third exit." Scene `mini-60366004` has 3 arms (High Road Eastcote NE, Joel Street NW, High Road Eastcote S): from the NE entry, clockwise, Joel Street is the 2nd exit. Title "Mini-mini-roundabout, right turn" is also a typo (Minor).
- **pinner-london-1**, joel-zebra / zebra: Stage is right (car stops ~5 m short of the line, ped on the crossing), but `instruction:'Follow the road ahead, please.'` for this challenge is wrong for the route: 21 m past the zebra the car turns right (heading ~6 to ~110) into `tolcarne-drive-8409073` at (-483,-730), where Joel Street goes on north as a one-way pair. That right turn across oncoming traffic gets no instruction anywhere (test-centre-left's is at (48.5,-476.9)).
- **warwick-wedgenock-house-1**, cape-pull-up / approach: Stop `stopped` at (439.8,177.9) is in the mouth of Deerpark Drive: scene `deerpark-drive-302629835` ends on Cape Road at (439.4,181.1), on the car's left (east, car heading SSE), 3 m from the car's middle, so the car covers the junction. HC 243: not within 10 m of a junction; the challenge's own `at-junction` fault says the same while `stop-past-junction` is the accepted answer. (Also 22 m past the near-side Newburgh Road bus stop at (436.1,155.6).)
- **bodmin-4**, fore-left / approach: `instruction` "Take the next road on the left, please." is given at instructAt (181.4,-415) on St Nicholas Street, but Crinnick's Hill (crinnick-s-hill-43843969, two-way) joins on the left at (176,-458), 43 m later and about 60 m before Fore Street (202.1,-516.1). Checked in scene bodmin-route-4. The next road on the left is Crinnick's Hill, not Fore Street: instructAt needs to move past (176,-458) (or say "second road on the left"). Mirrors, signal left and slowing for the pedestrian are right.
- **pembroke-dock-4**, laws-mini / line: Checked scene: the car comes along Bush Street from the east arm (bearing 99) heading west, so right is Laws Street north (9); LAWS_CAR comes up Laws Street from the south arm (189, z 219 to 44), on the car's LEFT, and passes the west side of the island. Under HC rule 188 the car gives way to traffic from the right; the blue car from the left gives way to it. Marking `go` dangerous ("Pulled out in front of the blue car ... on your right") and the explain "on your right, was there first" teach the wrong priority; also the frame (yaw -60, looking right, as in the other right-hand hazards) points away from the blue car, so the hazard may not be in view. Needs the blue car from Laws Street north (or Albion Road going round), or a different story.
- **stevenage-2**, drapers-left / line: Checked PRIMETT_CAR against primett-road-4430008 (2 lanes of 3 m, no centre line): at the line pause the silver car (-525.8,-168.6) is 0.2 m on the southbound side of the centreline, 15 m away and closing at 9 m/s. Its path stays within ±0.9 m of the centre past the junction, so it straddles the middle, partly in the lane the car turns into. `explain` and the hesitation message ("going straight on in the far lane, past you"; waiting is a minor fault) mark a learner down for waiting for a car that is not in the far lane. Keep it in its lane here (left of centre by about 1.5 m) or accept waiting.
- **west-wickham-london-3**, croydon-emerge / line: CROYDON_CAR (doc: "West along Croydon Road") comes from the east: at the `when` point (780,428.2) it is at bearing ~114° from the junction, i.e. on the car's LEFT (car faces ~205°), and it passes the mouth at z 412.3 (1.7 m south of the centreline: the westbound, far lane, the one being joined). The `pulled-out` message and `explain` say "from the right ... in the lane you were crossing", `look-before-waiting` needs `look-right` only, and the frame `yaw:-70` (this file's "look right" side, as at the roundabout and the mini) looks away from the car. ROUTES.md row 7 repeats "from the right". Teaches the wrong side and may not show the hazard.
- **west-wickham-london-4**, leave-test-centre / line: Checked the planned path (`decisionPath`, src/decision/plan.ts, on this scene): from Rose Walk the car turns left at (382.9,629.3) on to the parade's service road (glebe-way-544183178, OSM-named "Glebe Way"), 11.6 m short of the A232 (Glebe Way proper, 166970747/23875727, met at 388.4,619.1), and follows it to (205,559). GLEBE_CAR stays on the A232 throughout (e.g. (345.4,599.5) vs the service road's (346,613)), so it never enters the lane the car joins: "in the lane you were joining", give way as the only safe answer and `pulled-out` as dangerous mark a conflict that does not exist; endAt (346.2,612.1) is on the service road.
- **belvedere-london-3**, halt-robin-pull-up / approach: Stop (240.5,-170) is 6.7 m past Gladeswood Road's junction on the same (left) side: Gladeswood Road (gladeswood-road-5180714) leaves Halt Robin Road at (246.3,-173.4) and runs south. The accepted answer `stop-past-junction` ("on the straight, clear of the side roads") teaches stopping within 10 m of a junction (HC 243). ROUTES.md places it "45 m east of Gideon Close" and does not mention Gladeswood Road.
- **bletchley-4**, church-green-right / approach (at the line): Line (-179.8,220.4) is at Shenley Road's end (Church Green Road 6.9 m), but the grey car's `when` point (-2.0,199.2) is 179 m east along Church Green Road and its path (`shen-car`) ends at (-31.8,202.8), 149 m short of the junction. It never reaches the junction, yet `pulled-out` marks going as dangerous ("from the right, close, close. The examiner had to stop the car") and the safe answer is to wait. At 9 m/s it is about 20 s away: pulling out is safe.
- **pontefract-2**, colorado-pull-up / approach: `state` "On Colorado Way at 40 mph." is shown (no BEFORE merge) but colorado-way-4880154 is 30 mph in the scene (OSM maxspeed) and live route 1 says "On Colorado Way at 30 mph.": presents the car above the limit. Place itself fine: 80 m past the Thunderhead Ridge roundabout, no side road, crossing or bus stop near (scene checked).

## Drive check failures

- bredbury-manchester-1: 1 passed | 5 skipped (6) (log review/drives/bredbury-manchester-1.log)
- bredbury-manchester-2: 1 passed | 5 skipped (6) (log review/drives/bredbury-manchester-2.log)
- bristol-avonmouth-1: 1 passed | 5 skipped (6) (log review/drives/bristol-avonmouth-1.log)
- bristol-avonmouth-2: 1 passed | 5 skipped (6) (log review/drives/bristol-avonmouth-2.log)
- burgess-hill-1: 1 passed | 5 skipped (6) (log review/drives/burgess-hill-1.log)
- chingford-london-1: 1 passed | 5 skipped (6) (log review/drives/chingford-london-1.log)
- clacton-on-sea-1: 1 passed | 5 skipped (6) (log review/drives/clacton-on-sea-1.log)
- clacton-on-sea-2: 1 passed | 5 skipped (6) (log review/drives/clacton-on-sea-2.log)
- glasgow-anniesland-1: 1 passed | 5 skipped (6) (log review/drives/glasgow-anniesland-1.log)
- goodmayes-london-1: 1 passed | 5 skipped (6) (log review/drives/goodmayes-london-1.log)
- guildford-1: 1 passed | 5 skipped (6) (log review/drives/guildford-1.log)
- horsforth-1: 1 passed | 5 skipped (6) (log review/drives/horsforth-1.log)
- leicester-cannock-street-1: 1 passed | 5 skipped (6) (log review/drives/leicester-cannock-street-1.log)
- pinner-london-1: 1 passed | 5 skipped (6) (log review/drives/pinner-london-1.log)
- swindon-1: 1 passed | 5 skipped (6) (log review/drives/swindon-1.log)
- warwick-wedgenock-house-1: 1 passed | 5 skipped (6) (log review/drives/warwick-wedgenock-house-1.log)
- bodmin-3: 1 passed | 5 skipped (6) (log review/drives/bodmin-3.log)
- bodmin-4: 1 passed | 5 skipped (6) (log review/drives/bodmin-4.log)
- derby-alvaston-3: 1 passed | 5 skipped (6) (log review/drives/derby-alvaston-3.log)
- glasgow-baillieston-2: 1 passed | 5 skipped (6) (log review/drives/glasgow-baillieston-2.log)
- pembroke-dock-3: 1 passed | 5 skipped (6) (log review/drives/pembroke-dock-3.log)
- pembroke-dock-4: 1 passed | 5 skipped (6) (log review/drives/pembroke-dock-4.log)
- stevenage-2: 1 passed | 5 skipped (6) (log review/drives/stevenage-2.log)
- tolworth-london-3: 1 passed | 5 skipped (6) (log review/drives/tolworth-london-3.log)
- tolworth-london-4: 1 passed | 5 skipped (6) (log review/drives/tolworth-london-4.log)
- west-wickham-london-3: 1 passed | 5 skipped (6) (log review/drives/west-wickham-london-3.log)
- west-wickham-london-4: 1 passed | 5 skipped (6) (log review/drives/west-wickham-london-4.log)
- burton-on-trent-2: 1 passed | 5 skipped (6) (log review/drives/burton-on-trent-2.log)
- burton-on-trent-3: 1 passed | 5 skipped (6) (log review/drives/burton-on-trent-3.log)
- aylesbury-3: 1 passed | 5 skipped (6) (log review/drives/aylesbury-3.log)
- aylesbury-4: 1 passed | 5 skipped (6) (log review/drives/aylesbury-4.log)
- belvedere-london-3: 1 passed | 5 skipped (6) (log review/drives/belvedere-london-3.log)
- belvedere-london-4: 1 passed | 5 skipped (6) (log review/drives/belvedere-london-4.log)
- bletchley-3: 1 passed | 5 skipped (6) (log review/drives/bletchley-3.log)
- bletchley-4: 1 passed | 5 skipped (6) (log review/drives/bletchley-4.log)
- pontefract-2: 1 passed | 5 skipped (6) (log review/drives/pontefract-2.log)
