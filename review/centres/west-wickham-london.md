# West Wickham (London): review of west-wickham-london-3 and west-wickham-london-4

Scenes checked: public/scenes/west-wickham-london-route-3.json.gz, west-wickham-london-route-4.json.gz (x east, z
south; bearings below are compass, north = -z; checked against the start heading and other pauses).

## west-wickham-london-3: West Wickham (London): Bourne Way and Prestons Road
Drive checks: pending
| # | Challenge / stage | Verdict | Why (one line) |
|---|---|---|---|
| 1 | leave-test-centre / approach | OK | Loop (a232-607732330 ... 38553273) runs clockwise; from the Glebe Way west entry (184450259, 341° from the centre) the exits are Addington Road north (41°, 1st), Glebe Way south-east (106°, 2nd), Addington Road south-west (220°, 3rd): second exit towards Croydon Road correct; no signal on the approach (HC rule 186); Glebe Way 30 mph matches. |
| 2 | leave-test-centre / line | OK | RING_CAR comes in from Addington Road south-west (220°) and round past the car's entry to Addington Road north: from the right; give way. |
| 3 | leave-test-centre / clear | OK | Clear `when` (-9.1,197.8) is out on Addington Road north; fresh look right. |
| 4 | croydon-crossing / approach | OK | Signal crossing signal-256694516 on eastbound croydon-road-38553274 (one-way, 2 lanes, 30 mph) at along 25.6, Kingsway at its start; red, mirror, slow down, no signal. |
| 5 | croydon-crossing / line | OK | Car in the left lane (along 15.7, 1.8 m left); pedestrian walks from the left kerb (5.0 m left) across, at the `when` point (142.3,373.6) in the car's lane: wait. |
| 6 | croydon-crossing / clear | OK | Pedestrian at (141.1,380.5), 5 m right of the centreline, past the car's lanes; check both ways, go. |
| 7 | station-mini / approach | Minor | Mini-roundabout mini-22452505: Bourne Way in from the west, Station Hill ahead (109°), Station Approach left, Larkfield Close right (187°): "straight ahead", no signal, the signal messages' road names all right. But `state` "approaching the mini-roundabout at 20 mph": Bourne Way is 30 mph in the scene (OSM way 17674224 maxspeed). |
| 8 | station-mini / line | OK | LARKFIELD_CAR from Larkfield Close (the right) to Station Approach (346°) passes the car's entry; ~29 m out at 8 m/s at the `when` point: give way to the right. |
| 9 | station-mini / clear | OK | Green car on station-approach-117428954 at (822.1,-335.4); fresh look right, go. |
| 10 | prestons-right / approach | OK | Warren Road heading east; Prestons Road leaves the junction (1066,-114) to the SSW: a right; no other road on the right between instructAt (along 99.7) and it. Warren Road maxspeed unmapped; "at 30 mph" plausible. Positioning stripped by the owner's rule. |
| 11 | prestons-right / centre | OK | WARREN_CAR westbound in its own lane, ~41 m away at 9 m/s (about 4.5 s): wait (HC rule 180). |
| 12 | prestons-right / clear | OK | White car past at (1020.1,-112.6); look into Prestons Road, go. |
| 13 | prestons-pull-up / approach | OK | Stop (955.2,118.7) on the left at along 337 of prestons-road-276601870, ~258 m from Warren Road, no side roads on Prestons Road between its ends. |
| 14 | prestons-pull-up / stopped | OK | Handbrake, neutral, cancel; hazards feedback. |
| 15 | prestons-move-off / check | OK | PASS_CAR ~15 m behind in the other lane at 10 m/s, coming past: wait; dangerous for going fair. |
| 16 | prestons-move-off / clear | OK | Grey car back in lane ~29 m ahead at (940.2,144.1); blind spot, mirror, go. |
| 17 | croydon-emerge / approach | Minor | Prestons Road ends at (741,410.6) heading ~205°; Croydon Road west (towards Glebe Way, ~265°) is the right turn: instruction right. `state` "at 20 mph" while prestons-pull-up's `state` says "On Prestons Road at 30 mph" (Prestons Road unmapped in the scene): one of them is wrong. |
| 18 | croydon-emerge / line | Wrong | CROYDON_CAR (doc: "West along Croydon Road") comes from the east: at the `when` point (780,428.2) it is at bearing ~114° from the junction, i.e. on the car's LEFT (car faces ~205°), and it passes the mouth at z 412.3 (1.7 m south of the centreline: the westbound, far lane, the one being joined). The `pulled-out` message and `explain` say "from the right ... in the lane you were crossing", `look-before-waiting` needs `look-right` only, and the frame `yaw:-70` (this file's "look right" side, as at the roundabout and the mini) looks away from the car. ROUTES.md row 7 repeats "from the right". Teaches the wrong side and may not show the hazard. |
| 19 | croydon-emerge / clear | Minor | Red car past at (718.7,410.5), west; look both ways is right, but `fresh-look-right` message "before the red car went by" follows the same wrong side. |
| 20 | glebe-lights / approach | OK | Crossroads signals-0: Glebe Way from the east (heading ~280°), Wickham Court Road leaves at 181°: a left; High Street west, Station Road north (the `where` and speed-up message's names right); 30 mph matches. |
| 21 | glebe-lights / line | OK | Stop (-941.8,-277.3) on glebe-way-23706557 short of the junction (-955,-281): wait at red. |
| 22 | glebe-lights / clear | OK | Green, look into Wickham Court Road, go. |

Route vs evidence: OK, `through` follows ROUTES.md (Rose Walk, Glebe Way, the roundabout second exit, Croydon Road, Coney Hill Road, Bourne Way, Station Hill, Warren Road, Prestons Road, Croydon Road, Glebe Way, Wickham Court Road, Rose Walk); 77% on likely roads, 2 of 8 at known junctions; Glebe Way, Croydon Road and Wickham Court Road 30 mph match the scene.
Counts: OK 18, Minor 3, Wrong 1

## west-wickham-london-4: West Wickham (London): South Eden Park Road and High Street
Drive checks: pending
| # | Challenge / stage | Verdict | Why (one line) |
|---|---|---|---|
| 1 | leave-test-centre / line | Wrong | Checked the planned path (`decisionPath`, src/decision/plan.ts, on this scene): from Rose Walk the car turns left at (382.9,629.3) on to the parade's service road (glebe-way-544183178, OSM-named "Glebe Way"), 11.6 m short of the A232 (Glebe Way proper, 166970747/23875727, met at 388.4,619.1), and follows it to (205,559). GLEBE_CAR stays on the A232 throughout (e.g. (345.4,599.5) vs the service road's (346,613)), so it never enters the lane the car joins: "in the lane you were joining", give way as the only safe answer and `pulled-out` as dangerous mark a conflict that does not exist; endAt (346.2,612.1) is on the service road. |
| 2 | leave-test-centre / clear | Minor | Look both ways and go is fine in itself, but "the orange car had gone by and Glebe Way was clear" follows from the same misplacement. |
| 3 | glebe-right / approach | OK | Car west on glebe-way-23706557 (30 mph) to signals-0 (95,539); Station Road leaves north: a right; positioning stripped by the owner's rule. |
| 4 | glebe-right / centre | OK | Waiting at (98.5,541.2), ~4 m from the junction centre; HIGH_CAR straight over from High Street on its green, ~36 m away at 9 m/s: wait (HC rule 180). |
| 5 | glebe-right / clear | OK | Blue car past at (115,540.8); look into Station Road, go; endAt (93.8,489.1) on Station Road. |
| 6 | station-lights / approach | Minor | signals-2 at (96.8,92): the car arrives heading ~333°; Beckenham Road leaves at 326° and bends to ~319° (10 to 15° left of straight on), Red Lodge Road at 44° (right fork), Ravenswood Crescent at 226° (the real left, sharp back). "Turn left, please" with a required left signal for what is the road ahead / left fork is questionable; an examiner may say "follow the road ahead", and a left signal may suggest Ravenswood Crescent. Check the real lane markings before changing. 30 mph matches. |
| 7 | station-lights / line | OK | Stop (108.1,118.6), short of the stop line on station-road-1340631524; red: wait. |
| 8 | station-lights / clear | OK | Green, look, go; endAt (82.6,75.4) on Beckenham Road. |
| 9 | eden-pull-up / approach | OK | Stop (-265.2,-311) on the left of South Eden Park Road (30 mph), ~66 m past St David's Close (mouth at -219,-263, on the left behind), no other side road before it. |
| 10 | eden-pull-up / stopped | OK | Handbrake, neutral, cancel; hazards feedback. |
| 11 | eden-move-off / check | OK | CYCLIST ~16 m behind at (-252.2,-301.1), coming past: wait; dangerous for going fair. |
| 12 | eden-move-off / clear | OK | Cyclist past at (-285.6,-335.2); blind spot, mirror, go. |
| 13 | eden-roundabout / approach | OK | Loop (primary-568363522 ... 568363523) runs clockwise; from the South Eden Park Road south entry (1579632143, ~173° from the centre) the first exit is Monks Orchard Road (986772477, ~198°), then South Eden Park Road north (~5°): first exit, signal left; 30 mph matches. |
| 14 | eden-roundabout / line | OK | RING_CAR from South Eden Park Road north enters at ~39° and comes round past the car's entry to Monks Orchard Road: from the right; at the `when` point (-541,-670) about 30 m of ring away at 8 m/s: give way. |
| 15 | eden-roundabout / clear | OK | Black car out on Monks Orchard Road at (-573,-640.7); fresh look right, go. |
| 16 | high-crossing / approach | OK | Signal crossing signal-13808319 on High Street (30 mph) at along 165.7; red with a pedestrian, mirror, slow down. `where` "by Surrey Road": Surrey Road is 93 m on (along 258), Manor Road 72 m back; fine. |
| 17 | high-crossing / line | OK | Car at along 156.8 in the left lane; pedestrian crosses from the left kerb (5.6 m left) to the right (5.5 m right), in front of the car: wait. |
| 18 | high-crossing / clear | OK | Pedestrian at (-394.5,382.5), past; check both ways, go. |
| 19 | glebe-ahead / approach | OK | High Street east to signals-0 (stop line along 672.4, car at 667.6); ahead is Glebe Way (endAt (116.9,541.1) on 23706557); no signal; danger names Station Road and Wickham Court Road, the side arms. |
| 20 | glebe-ahead / line | OK | Red: wait. |
| 21 | glebe-ahead / clear | OK | Green, look both ways, go. |

Route vs evidence: Minor, `through` follows ROUTES.md's roads, but the way out after Rose Walk runs ~190 m on the parade's service road (glebe-way-544183178/544183176, OSM-named Glebe Way) instead of the A232 that ROUTES.md and challenge 1 describe; 62% on likely roads, 2 of 8 at known junctions; speed limits (30 mph throughout) match the scene.
Counts: OK 18, Minor 2, Wrong 1
