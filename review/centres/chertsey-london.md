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
