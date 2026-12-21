# Chingford (London): scenario review

## chingford-london-1: Chingford (London): Station Road and King's Road
Drive checks: pending
| # | Challenge / stage | Verdict | Why (one line) |
|---|---|---|---|
| 1 | station-zebra / approach | OK | Zebra on station-road-1441878308 at (-197.0,-169.7) (scene); pedestrian steps on from the south-east (nearside) footway of the WSW-heading car; interior mirror then slow down right; speed-up dangerous fair. |
| 2 | station-zebra / zebra | OK | Stopped (-188.7,-172.3) short of the zebra, pedestrian on it: wait; go = dangerous right. |
| 3 | station-zebra / clear | OK | Pedestrian at the far kerb (-200.2,-175.4); look along the crossing, go. |
| 4 | kings-road-lights / approach | OK | Signals at (-550.5,17) where Station Road meets King's Road; car heading SW turns to SE along King's Road (scene headings), so left is right; mirrors, signal left. |
| 5 | kings-road-lights / line | OK | Red: wait at the line; go = dangerous. |
| 6 | kings-road-lights / clear | OK | Green, look and go; `lights:'red'` on the clear place is the engine's usual hold-then-release pattern (196 routes' clear stages do the same). |
| 7 | four-wents-mini / approach | Minor | Mirror, no signal correct for ahead; but `title:'Mini-mini-roundabout, ahead'` has a doubled word (should be "Mini-roundabout, ahead"). |
| 8 | four-wents-mini / line | Wrong | Scene mini-450122973 at (-111.6,408.8) has 3 arms (King's Road W, Whitehall Road E, Friday Hill S). MINI_CAR comes up Friday Hill and turns LEFT on to King's Road ((-114.9,409.9) then west at z 408), passing (-123.4,408.1), 3.5 m south of the learner's stop (-123.5,404.6), i.e. out along the opposite lane of the learner's own arm. It never crosses the learner's W to E path (north side of the disc), so `pulled-out` "Pulled out in front of the white car... The examiner had to stop the car" (dangerous) and "coming round ... from your right" describe a conflict that does not exist. Waiting is still prudent (HC 170, do not rely on its signal), but the car should be routed Friday Hill to Whitehall Road (across the learner's path) for the fault to be true. |
| 9 | four-wents-mini / clear | OK | Car on King's Road behind the learner when cleared (-152.8,403.3); fresh look right, go. |
| 10 | whitehall-zebra / approach | OK | Zebra on whitehall-road-53581553 at (238.8,350.6); pedestrian from the north footway, the nearside of the eastbound car. Mirror, slow down right. |
| 11 | whitehall-zebra / zebra | OK | Stopped 8 m short, pedestrian on the crossing: wait. |
| 12 | whitehall-zebra / clear | OK | Pedestrian at the far side (238.9,357.1): look, go. |
| 13 | forest-side-pull-up / approach | OK | Stop (535.3,145.8) on Forest Side (20 mph), 31 m past The Copse and 44 m short of Oakhurst Gardens (scene), no bus stop or crossing near; mirrors, place, signal left. |
| 14 | forest-side-pull-up / stopped | OK | Handbrake, neutral, cancel signal. |
| 15 | forest-side-move-off / check | OK | Cyclist 22 m behind and coming past: mirror/blind spot, wait. |
| 16 | forest-side-move-off / clear | Minor | `fresh-blind-spot` is `serious` with the cyclist gone and nothing else coming; DL25 would normally mark this a driving fault (minor). |
| 17 | rangers-left / approach | OK | Forest Side (880818870) meets Ranger's Road (30 mph) at a T 8 m ahead of the line pause; car heading north turns left (west); mirrors, signal left. |
| 18 | rangers-left / line | OK | RANGERS_CAR westbound along Ranger's Road from the east = from the right, in the lane joined; 44 m off at 9 m/s; give way right. |
| 19 | rangers-left / clear | OK | Red car at (334.0,-384.9), 41 m past; look right and left, go. |
| 20 | station-pedestrian / approach | OK | Station Road (20 mph) heading SW; pedestrian from the south-east (nearside) footway near the Chingford Station bus stop; mirror, slow and stop. |
| 21 | station-pedestrian / held | OK | Held 16 m short; go once across. |

Route vs evidence: OK, Station Road, King's Road and Ranger's Road (routepov traces) as ROUTES.md says; all roads 20 mph in the scene except Ranger's Road 30, no `state:` speed claims. No em/en dashes.
Counts: OK 18, Minor 2, Wrong 1
