# Clacton-on-Sea: scenario review

## clacton-on-sea-1: Clacton: Holland Road and the seafront
Drive checks: pending
| # | Challenge / stage | Verdict | Why (one line) |
|---|---|---|---|
| 1 | pier-mini / approach | OK | Scene mini-289841100 (-145.1,84.9): arms Wellesley Road (learner, heading SW), Pier Avenue SE (61005835) and Pier Avenue NW; clockwise the first exit is Pier Avenue SE, as instructed; mirrors, signal left. |
| 2 | pier-mini / line | OK | MINI_CAR comes from Pier Avenue NW (learner's right) and goes round past the Wellesley Road entry to Pier Avenue SE, so it crosses the learner's way; give way, go = dangerous right. |
| 3 | pier-mini / clear | OK | Red car 17 m down Pier Avenue SE (-134.8,98.6) when cleared; look right again, go. |
| 4 | high-street-lights / approach | OK | High Street (26535620, one-way eastbound, 30 mph) to the signals at (261.9,62.1) with Carnarvon Road; "at 30 mph" matches the scene; mirror, slow, no signal for ahead. |
| 5 | high-street-lights / line | OK | Stop line pause (245.8,69.3) 5 m before the signal crossing on High Street; wait at red. |
| 6 | high-street-lights / clear | OK | Green: look both ways along Carnarvon Road, go. Ahead continues as High Street (26380832) as the signal messages say. |
| 7 | st-pauls-right / approach | Minor | Correct right turn from Holland Road (NNE) into St Pauls Road (starts at (619.8,-213), heading ESE). `position-right` is a button with a rule but is in no `accepted` sequence and not in `explain` ("Interior and right mirrors, then signal right."), so the model answer leaves out the P of MSPSL (position just left of centre, HC 179). |
| 8 | st-pauls-right / centre | OK | Oncoming silver car on Holland Road 20 m off at 8 m/s; it turns left into St Pauls Road itself (path bends at (619.8,-213) into St Pauls Road, contrary to the paths-file comment "past the end of St Pauls Road"), still a conflict, so waiting is right. |
| 9 | st-pauls-right / clear | OK | Silver car 27 m into St Pauls Road; look into St Pauls Road, go. |
| 10 | st-pauls-emerge / approach | OK | End of St Pauls Road (725.1,67.2) at Marine Parade East (30 mph); right turn; mirrors, signal right. |
| 11 | st-pauls-emerge / line | Wrong | PARADE_CAR runs NE along Marine Parade East only to (598.2,172.1) and turns up Thoroughgood Road (scene: thoroughgood-road-26448738 at (585.2,119.3) and (580.9,96.1)); it never reaches the end of St Pauls Road. At the `line` pause (when at (585.2,119.3)) it is about 150 m from the learner on another road, so `pulled-out` (dangerous, "was close, in the lane you were crossing") and explain "the blue car ... was close" are false: nothing is coming. Path must continue NE along Marine Parade East past (725,72). |
| 12 | st-pauls-emerge / clear | Wrong | Same path: the `clear` pause waits for the blue car at (580.9,96.1) on Thoroughgood Road; the "blue car had gone by" never happens at this junction. |
| 13 | parade-pull-up / approach | OK | Stop (480.6,257.1) on Marine Parade East (30 mph), Anglefield junction 34 m ahead, nothing within 10 m; mirrors, place, signal left. |
| 14 | parade-pull-up / stopped | OK | Handbrake, neutral, cancel signal. |
| 15 | parade-move-off / check | OK | Cyclist starts about 80 m back when the car stops and is 14 m behind at the pause; mirror/blind spot, wait. |
| 16 | parade-move-off / clear | Minor | `fresh-blind-spot` `serious` with the cyclist gone and nothing else coming; normally a driving fault (minor) on the DL25. |
| 17 | carnarvon-crossing / approach | OK | Signal crossing on Carnarvon Road at (133.6,-125.8) by Station Road (scene); car heading NNW, pedestrian from the left (SW) pavement; "at 30 mph" matches; mirror, slow. |
| 18 | carnarvon-crossing / line | Minor | Wait at red right; placement: CROSSING_PEDESTRIAN's line crosses about 3.7 m short of the crossing's centre (Carnarvon Road along about 17.8 vs crossing at 14.1), i.e. just outside the studs between the stop line and the crossing. |
| 19 | carnarvon-crossing / clear | OK | Green, pedestrian across: check both ways, go. |
| 20 | carnarvon-roundabout / approach | OK | Learner enters from Carnarvon Road (east side, give way at (-16.4,-328.5) on the one-way entry 44501850); clockwise the first exit is Wellesley Road south to the test centre; mirrors, signal left. |
| 21 | carnarvon-roundabout / line | OK | RING_CAR from Wellesley Road north goes round the east side of the island past the learner's entry (within 5 m) to Wellesley Road south: give way right. |
| 22 | carnarvon-roundabout / clear | OK | Green car leaving by Wellesley Road (-36,-319.6); look right again, go. |

Route vs evidence: OK, Wellesley Road, High Street, Carnarvon Road, Holland Road and Marine Parade East as in ROUTES.md (routepov counts); all 30 mph `state:` claims match the scene. No em/en dashes.
Counts: OK 17, Minor 3, Wrong 2

## clacton-on-sea-2: Clacton: Old Road and Anchor Road
Drive checks: pending
| # | Challenge / stage | Verdict | Why (one line) |
|---|---|---|---|
| 1 | carnarvon-roundabout / approach | OK | Scene ring (clockwise): learner enters from Wellesley Road south (inbound 44501847, line pause 7.7 m from the ring); next exit is Wellesley Road north (44501846), Saint Andrew's Road only joins Wellesley Road on the approach; first exit right; mirrors, signal left. |
| 2 | carnarvon-roundabout / line | OK | RING_CAR enters from Carnarvon Road (10 m from its line at the pause) and goes round past the learner's entry to Wellesley Road north: from the right, give way. |
| 3 | carnarvon-roundabout / clear | OK | Green car leaving north at (-36.7,-338.4); look right again, go. |
| 4 | coppins-mini / approach | Minor | Scene mini-289322984: arms at bearings 30 (Old Road N, learner arriving heading 210), 199 (Old Road S) and 284 (Coppins Road). The first exit, Old Road S, is 11 degrees off straight ahead, so `title:'Mini-roundabout, left turn'` / `turn:'left'` misdescribe it; signalling left for the first exit is still per HC 186, so the marking stands. |
| 5 | coppins-mini / line | OK | MINI_CAR from Coppins Road (learner's right) goes round past the Old Road N entry to Old Road S: crosses the learner's way; give way. |
| 6 | coppins-mini / clear | OK | Red car 20 m down Old Road S (-207.7,-573.8); look right, go. |
| 7 | old-road-zebra / approach | OK | Zebra on Old Road at (-293.3,-307.0) by Page Road (scene); car southbound, pedestrian from the east (nearside) pavement; mirror, slow. |
| 8 | old-road-zebra / zebra | OK | Stopped 5.7 m short, pedestrian on the zebra: wait. |
| 9 | old-road-zebra / clear | OK | Pedestrian at the far side (-297,-308.1): look, go. |
| 10 | alton-park-mini / approach | OK | Scene mini-289009277: learner from St Osyth Road east (heading 281); Alton Park Road at bearing 193 is the first exit and a left turn; mirrors, signal left. |
| 11 | alton-park-mini / line | OK | ALTON_CAR from St Osyth Road west goes round the north and east of the disc, past the learner's entry, into Alton Park Road: give way. ("on your right" is loose, it starts from the opposite arm, but it does come round from the right.) |
| 12 | alton-park-mini / clear | OK | Blue car in Alton Park Road (-474.1,-170.1); look right, go. |
| 13 | anchor-pull-up / approach | OK | Stop (-471.3,-32.7) on Anchor Road (30 mph), no side road within 45 m (Upper Park Road about 85 m back); mirrors, place, signal. |
| 14 | anchor-pull-up / stopped | OK | Handbrake, neutral, cancel signal. |
| 15 | anchor-move-off / check | OK | Cyclist 14 m behind: mirror/blind spot, wait. |
| 16 | anchor-move-off / clear | Minor | `fresh-blind-spot` `serious` with nobody there; normally a driving fault (minor). |
| 17 | rosemary-lights / approach | Wrong | Scene: the approach pause (-117.2,131.7) is 2.2 m from where Rosemary Road West ends on Pier Avenue (-117.8,129.4), in the mouth of an unannounced right turn (Rosemary Road West heading about 53 to 80, Pier Avenue 140). Pier Avenue then ends 27 m on at a fork (-102.5,151.5): one-way Jackson Road bears right (189) and one-way Rosemary Road bears left (118 vs arrival 160). The car bears LEFT on to Rosemary Road (the evidence list in ROUTES.md says "Left Rosemary Rd"), yet the instruction is "follow the road ahead", `explain` says "No signal: you were going ahead", and the `signal-left` distractor (serious, "a left signal says you are turning on to Pier Avenue": no Pier Avenue leaves on the left there) marks a correct left signal as a serious fault. |
| 18 | rosemary-lights / line | OK | Stop pause (-99.6,153.1) on Rosemary Road 6 m before the signal stop (along 9.6, scene signals-3); wait at red. |
| 19 | rosemary-lights / clear | OK | Green, look, go. |
| 20 | hayes-emerge / approach | OK | End of Hayes Road (heading NE) at Carnarvon Road (crossroads with one-way Skelmersdale Road opposite); left turn to the NW; mirrors, signal left. |
| 21 | hayes-emerge / line | OK | CARNARVON_CAR north-west along Carnarvon Road from the right, in the lane joined, 19 m off at the pause: give way. |
| 22 | hayes-emerge / clear | OK | White car past at (42,-257.2); look right and left, go. |

Route vs evidence: OK, Wellesley Road, Old Road, St Osyth Road, Alton Park Road, Anchor Road, Hayes Road and Carnarvon Road as ROUTES.md says; the lights are where the list has "Left Rosemary Rd Ahead T/L" (see row 17). "at 30 mph" in `rosemary-lights` approach matches Pier Avenue/Rosemary Road (30). No em/en dashes.
Counts: OK 19, Minor 2, Wrong 1
