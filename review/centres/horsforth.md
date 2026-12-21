# horsforth

## horsforth-1: Horsforth: Low Lane and Broadway
Drive checks: pending
| # | Challenge / stage | Verdict | Why (one line) |
|---|---|---|---|
| 1 | low-lane-pedestrian / approach | OK | Low Lane (30 mph) heading south-east; pedestrian from the east (car's left) footway at (223,-158), 16 m past Springfield Mount; interior mirror, slow and stop; going dangerous, horn serious. |
| 2 | low-lane-pedestrian / held | OK | Go on once across; hesitation marked. |
| 3 | horsforth-roundabout / approach | Minor | Exit count checked: ring a6120-7974997 runs clockwise; from the Low Lane entry (374,145) exits are 1st Ring Road Horsforth (E), 2nd Low Lane (S), 3rd Broadway (W), so "take the third exit" and the right signal are right. The entry slip (low-lane-24759909) has 2 lanes; lane choice for a right turn (HC 186) is not asked or modelled. |
| 4 | horsforth-roundabout / line | Minor | Giving way to the white car from Broadway (west, the car's right) going round past the Low Lane entry is right. But the stop (356.6,126.3) is ~23 m from the ring, at the dual-carriageway split (359,130) where the scene puts the give-way (low-lane-24759909 `ends.start`), not at the roundabout; "At the give way line" is 20+ m short of the junction. |
| 5 | horsforth-roundabout / clear | OK | Look right again, go once the white car has gone round to the east exit. |
| 6 | broadway-pull-up / approach | OK | Stop (132.3,175.6) on broadway-157962139 (40 mph); no side road, bus stop or crossing within 45 m; stop-past-junction is the right pick (no junction near, "on the straight"). |
| 7 | broadway-pull-up / stopped | OK | Handbrake, neutral, cancel signal. |
| 8 | broadway-move-off / check | OK | Mirror and blind spot, wait for the cyclist; going dangerous. |
| 9 | broadway-move-off / clear | OK | Blind spot required, right mirror, signal optional. |
| 10 | alexandra-right / approach | OK | "Take the next road on the right" at (-232.9,234.7): no side road between there and the Alexandra Road crossroads (-309,245); alexandra-road-39427602 runs north, the car's right; mirrors, signal right. |
| 11 | alexandra-right / centre | OK | Red car eastbound on Broadway, oncoming, has priority; wait; flash-lights minor. Wait point ~8 m short of the mouth, acceptable. |
| 12 | alexandra-right / clear | OK | Look into Alexandra Road, then turn. |
| 13 | broadgate-right / approach | OK | Alexandra Road (20 mph) ends at Broadgate Lane (-347,-87) with a give-way (`ends.end`); MS right. |
| 14 | broadgate-right / line | OK | Blue car westbound on Broadgate Lane, from the right in the near lane; give way; creep serious. |
| 15 | broadgate-right / clear | OK | Fresh looks right and left. |
| 16 | broadgate-pedestrian / approach | OK | Pedestrian from the south (car's left) footway at (-18,44), 26 m before Broadgate Avenue/Wood Lane; slow and stop. |
| 17 | broadgate-pedestrian / held | OK | Go on once across. |
| 18 | low-lane-left / approach | OK | Broadgate Lane meets Low Lane at (337,71) with a give-way (broadgate-lane-4901889 `ends.start`); MS left. |
| 19 | low-lane-left / line | OK | Black car northbound on Low Lane, in the near (west) lane, from the right; give way. |
| 20 | low-lane-left / clear | OK | Fresh looks, hesitation once clear. |

Route vs evidence: Minor. `through` follows ROUTES.md (Low Lane, the roundabout, Broadway, Alexandra Road, Broadgate Lane, Low Lane) and both known junctions are used. ROUTES.md says the scene has no pedestrian crossing near the roads, but the route drives over a zebra on Low Lane at (333.3,55.3) (zebra-3626084227), twice; no challenge there (doc only). No speeds stated in `state` lines. No em or en dashes.
Counts: OK 18, Minor 2, Wrong 0
