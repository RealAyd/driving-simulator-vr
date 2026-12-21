# atherton-manchester

## atherton-manchester-1: Atherton (Manchester): Bag Lane and Wigan Road
Drive checks: pending
| # | Challenge / stage | Verdict | Why (one line) |
|---|---|---|---|
| 1 | leave-test-centre / approach | OK | Mirrors then signal right for emerging right; signal-left serious as misleading. |
| 2 | leave-test-centre / line | OK | Pause (-256,-309.8) 1.1 m off the way out (`ends: give-way`), 9.6 m from Gibfield Park Avenue centreline; orange car EXIT_CAR runs westbound about 1.5 m south of the centreline, so it really is in the near lane from the right. Give way correct, pull-out dangerous. |
| 3 | leave-test-centre / clear | OK | Right, left, right then go; no-look-left / stale look-right minor. |
| 4 | nelson-mini / approach | OK | "On Bag Lane at 30 mph": bag-lane-31694409-0 maxspeed 30. Ahead, no signal; signalling either way serious (misleading). |
| 5 | nelson-mini / line | OK | Mini-roundabout mini-1417116803 has Bag Lane x2, Wood Street (N) and Nelson Street (S). Approaching eastbound, Nelson Street is on the right; MINI_CAR goes north on the left side of Nelson Street and round the disc clockwise to Wood Street. Give way to the right correct. |
| 6 | nelson-mini / clear | OK | Fresh look right then go. |
| 7 | gloucester-lights / approach | OK | Right turn at signals-0 (Bag Lane stop line along 154.8); mirrors, signal right; speed-up on red dangerous. |
| 8 | gloucester-lights / line | OK | Wait at red; going on red dangerous. (Code comment says "Bag Lane south, whose traffic comes the other way", but bag-lane-31696204 is one-way away from the junction. Comment only, not shown.) |
| 9 | gloucester-lights / clear | OK | Right from southbound Bag Lane takes you west along Gloucester Street (towards 260,178), as the route says. Look both ways before turning on green. |
| 10 | wigan-roundabout / approach | OK | Ring a577-25018221: arms clockwise from the Gloucester Street entry (bearing 47) are Wigan Road east (117), Wigan Road west (270), Prestwich Street (325), so "second exit" on to Wigan Road west is right. No signal on the approach; left signal says first exit (serious). |
| 11 | wigan-roundabout / line | OK | RING_CAR enters from Wigan Road west, goes clockwise past Prestwich Street and the car's entry, and leaves by Wigan Road east, so it comes from the right. Give way correct. |
| 12 | wigan-roundabout / clear | OK | Fresh look right then go. |
| 13 | talbot-roundabout / approach | OK | "fourth exit" checked against the ring talbot-roundabout-25018217 (clockwise): from the Wigan Road east entry (-288,392), exits are Gadbury Fold (-287,396; a real two-way road beyond), Atherleigh Way (-306,419), Wigan Road west (-329,407), Gibfield Park Way (-328,386). So fourth is right. Pause sits in the right lane of the two-lane entry (1.6 m right of centreline), which is correct for a right turn. Mirrors, signal right. |
| 14 | talbot-roundabout / line | OK | TALBOT_CAR comes in from Gibfield Park Way, goes round past the entry and leaves by Atherleigh Way, so it comes from the right. Give way correct. |
| 15 | talbot-roundabout / clear | OK | Fresh look right then go. |
| 16 | gibfield-pull-up / approach | OK | Kerb at (-417.7,114.4) on gibfield-park-way-31694400 (30 mph). No other road within 45 m and no bus stop nearby. Mirrors, signal left; stopping at a junction serious. |
| 17 | gibfield-pull-up / stopped | OK | Handbrake, neutral, cancel the signal; hazards and horn feedback only. |
| 18 | gibfield-move-off / check | OK | Cyclist (CYCLIST path) coming past on the right; moving off is dangerous; mirror and blind spot, then wait. |
| 19 | gibfield-move-off / clear | Minor | `fresh-blind-spot` is level `serious` when the road is stated clear ("nothing else was coming"). A missed blind spot with nobody affected is usually a driving fault (minor) on the DL25; serious is harsh here. |
| 20 | test-centre-turn / approach | OK | Gibfield Park Avenue at 30 mph (maxspeed 30). Mirrors, signal right. |
| 21 | test-centre-turn / centre | Minor | Waits at (-271.9,-315.8): correct (eastbound) lane, 1.4 m from the centreline, but about 14 m short of the way in (driving-test-centre road 14.2 m away), not at the turning point. The grey car (westbound, south lane) has priority, and waiting is correct. Flashing lights minor. |
| 22 | test-centre-turn / clear | OK | Look into the way in (right) then turn. |
Route vs evidence: OK. Gibfield Park Avenue, the A577 Wigan Road and the Talbot Roundabout as in ROUTES.md; Gibfield Park Way is not in the sources (ROUTES.md says so).
Counts: OK 20, Minor 2, Wrong 0

## atherton-manchester-2: Atherton (Manchester): Wigan Road and Flapper Fold Lane
Drive checks: pending
| # | Challenge / stage | Verdict | Why (one line) |
|---|---|---|---|
| 1 | leave-test-centre / approach | OK | Mirrors (interior, left) then signal left; a right signal is serious (misleading). |
| 2 | leave-test-centre / line | OK | Pause (-413.2,-307.9) on the way out (`ends: give-way`). EXIT_CAR runs westbound in the lane the car turns into. Give way; pulling out is dangerous. |
| 3 | leave-test-centre / clear | OK | Right, left, right then go; the look-left reason (overtaking traffic, cyclist) fits a left emerge. |
| 4 | gibfield-pull-up / approach | OK | Kerb (-573.3,-88.5) is on the southbound car's left of gibfield-park-way-31694400 (30 mph), about 55 m south of the roundabout, with no other road within 50 m. |
| 5 | gibfield-pull-up / stopped | OK | Handbrake, neutral, cancel the signal. |
| 6 | gibfield-move-off / check | OK | Cyclist coming past; wait after the mirror and blind spot; moving off is dangerous. |
| 7 | gibfield-move-off / clear | Minor | `fresh-blind-spot` is level `serious` when nobody is there ("nothing else was coming"); a driving fault (minor) is the usual DL25 mark. |
| 8 | talbot-roundabout / approach | OK | Entering from Gibfield Park Way (north arm), the next exit clockwise is Wigan Road east, so "first exit" is right. Pause is in the left lane of the two-lane entry gibfield-park-way-43309583. Mirrors, signal left; a right signal is serious. |
| 9 | talbot-roundabout / line | OK | TALBOT_CAR comes from Wigan Road west round past the Gibfield Park Way arm, so it comes from the right. Give way. |
| 10 | talbot-roundabout / clear | OK | Fresh look right then go. |
| 11 | mealhouse-crossing / approach | OK | "On Mealhouse Lane at 20 mph": mealhouse-lane-41224071 maxspeed 20, one-way, two lanes. Interior mirror, slow for red. Sumner Street meets it 47 m before ("by Sumner Street" fits). |
| 12 | mealhouse-crossing / line | Minor | Wait at red with the pedestrian crossing left to right is correct. But signals-1 (318.24,298.45) has `crossings: []` in the scene: a stop line and light, but no crossing record. The pedestrian may walk over unmarked road; check the render. |
| 13 | mealhouse-crossing / clear | OK | Check both ways on green then go. |
| 14 | flapper-fold-lights / approach | OK | signals-3: Mealhouse Lane stop line plus crossing signal-6482424447 on flapper-fold-lane-1101521656 at along 20.6 (z~245), which is where the pedestrian walks. Mirrors, signal left, slow down. |
| 15 | flapper-fold-lights / line | OK | Wait at red; the pedestrian goes from the right kerb across the northbound lane the car turns into. |
| 16 | flapper-fold-lights / clear | OK | Check the crossing and Mealhouse Lane, then turn on green. |
| 17 | gloucester-mini / approach | OK | "On Flapper Fold Lane at 20 mph": flapper-fold-lane-1101521656 maxspeed 20. Mirrors, signal left. |
| 18 | gloucester-mini / line | OK | mini-272778707 (560.88,25.43). The car comes north up Flapper Fold Lane. MINI_CAR comes west along Gloucester Street from the east (the right) and on west, round the disc clockwise. Give way to the right is correct. |
| 19 | gloucester-mini / clear | OK | Fresh look right then go left (west), as endAt (524.3,33.5) shows. |
| 20 | test-centre-turn / approach | OK | "At the roundabout, turn left, then left into the test centre": from the Bag Lane entry, Gibfield Park Avenue is the next exit clockwise (first, left). 30 mph matches. |
| 21 | test-centre-turn / give | OK | Walker on the south footway (5 m off the centreline) crosses the way in. HC rule H2/170: people crossing the road you turn into have priority. Turning in is dangerous; horn is serious. |
| 22 | test-centre-turn / clear | OK | Check the way in and the left mirror, then turn. |
Route vs evidence: OK. Gibfield Park Avenue, the Talbot Roundabout, A577 Wigan Road and Mealhouse Lane as in ROUTES.md (Gibfield Park Way not sourced, noted there).
Counts: OK 20, Minor 2, Wrong 0
