# Swindon

## swindon-1: Swindon: Roughmoor Way and Tewkesbury Cross
Drive checks: pending
| # | Challenge / stage | Verdict | Why (one line) |
|---|---|---|---|
| 1 | leave-test-centre / approach | OK | Interior + right mirror, then signal right; left signal serious. Fenn Close (north side cul-de-sac) meets Peatmoor Way at (-36.5,-831.6): right turn checked. |
| 1 | leave-test-centre / line | Minor | Give way to the white car eastbound in Peatmoor Way's near (north) lane, from the right: right. But the `pulled-out` message says it comes "at 40 mph": Peatmoor Way is 40 mph in the scene, the actor moves at `speed:10` (10 m/s, about 22 mph). |
| 1 | leave-test-centre / clear | OK | Fresh look right, look left (far lane from Wild Duck Mead), then go. |
| 2 | roughmoor-crossing / approach | OK | Signal crossing `signals-0` on `roughmoor-way-19807201` (40 mph, matches `state` "at 40 mph"); mirror then slow; speed-up dangerous. |
| 2 | roughmoor-crossing / line | OK | Car middle at along 259, stop line (dir -1) at 255.2: front just short of the line. Pedestrian starts on the east footway, the car's left (car heading south). Go on red dangerous. |
| 2 | roughmoor-crossing / clear | OK | Lights go green once the pedestrian is across (runner `redNow`); check the crossing, then go. |
| 3 | tewkesbury-roundabout / approach | OK | Scene ring: entry from Roughmoor Way at (-619,267), Tewkesbury Way SE exit leaves at the same node: 1st exit, then Tregoze Way, Tewkesbury Way W, Roughmoor Way N. Signal left right. |
| 3 | tewkesbury-roundabout / line | OK | Stop 6 m short of the entry's end; green car enters from Tewkesbury Way W at (-641,256) and passes the entry clockwise: give way to the right. |
| 3 | tewkesbury-roundabout / clear | OK | Look right again then go. |
| 4 | tewkesbury-cross / approach | OK | Entry `tewkesbury-way-4954363` has 3 lanes; Whitehill Way NE (`whitehill-way-4862785`) is the 1st exit clockwise, then Tewkesbury Way SE, Whitehill Way SW. Left lane, signal left. |
| 4 | tewkesbury-cross / line | OK | Black car enters from Whitehill Way SW at (-87,898) and passes the entry at (-77,886): give way to the right. |
| 4 | tewkesbury-cross / clear | OK | Look right again then go. |
| 5 | whitehill-pull-up / approach | OK | Stop (288.7,579) on `whitehill-way-10363632` (40 mph): no side road ending within 40 m, no bus stop within 120 m in the scene. |
| 5 | whitehill-pull-up / stopped | OK | Handbrake, neutral, cancel signal. |
| 6 | whitehill-move-off / check | OK | Cyclist set going 82 m behind as the car stops, paused 20 m behind: wait; go dangerous. |
| 6 | whitehill-move-off / clear | OK | Mirror and blind spot again, then go. |
| 7 | hillmead-roundabout / approach | OK | Scene ring from Mead Way S entry (153,-669): Hillmead Drive 1st exit (149,-671), Mead Way N 2nd (146,-696): "second exit", ahead, no signal on approach, signal left after Hillmead Drive. |
| 7 | hillmead-roundabout / line | OK | Yellow car enters from Forest Park Road (172,-676), passes the entry, exits Hillmead Drive: give way to the right. |
| 7 | hillmead-roundabout / clear | OK | Look right again then go. |
| 8 | fenn-close-right / approach | OK | "Take the next road on the right" from (20.8,-847.3): Fenn Close is the first road on the right (scene: no other road joins Peatmoor Way between). |
| 8 | fenn-close-right / centre | Minor | Waiting in its lane (south of the centreline, westbound) 8 m short of Fenn Close, oncoming silver car eastbound: right. `turned-across` message says "at 40 mph": the actor moves at `speed:10` (about 22 mph). |
| 8 | fenn-close-right / clear | OK | Look into Fenn Close, then turn. |

Route vs evidence: OK. `through` follows ROUTES.md's roads (Peatmoor Way, Roughmoor Way, Tewkesbury Way, Tewkesbury Cross, Whitehill Way, Mead Way; evidence share 0.77, 4 known junctions); speed in `state` (Roughmoor Way 40 mph) matches the scene. The roundabouts passed between challenges (Century Road, Roughmoor Way 1st exit, Sandacre, Middleleaze, Ramleaze, Fiveways, Eastleaze, Withymead, Renault, Wild Duck Mead) get no examiner instruction, as on other decision routes.
Counts: OK 20, Minor 2, Wrong 0
