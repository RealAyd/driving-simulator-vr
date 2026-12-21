# guildford

## guildford-1: Guildford: Moorfield Road and Woking Road
Drive checks: pending
| # | Challenge / stage | Verdict | Why (one line) |
|---|---|---|---|
| 1 | leave-test-centre / line | OK | Way out (unclassified-13979999) meets Moorfield Road (30 mph) at (273,-195), test centre to the south; white car westbound in the near lane from the right; look right, signal left, wait. |
| 2 | leave-test-centre / clear | OK | Fresh looks right and left, hesitation once clear. |
| 3 | moorfield-lights / approach | OK | Westbound to `signals-0` stop (-231,-357); toucan `signal-3401343706` at (-242.5,-358) between the stop line and the junction; pedestrian from the south (car's left) kerb; MSM, slow for red. |
| 4 | moorfield-lights / line | OK | Red with pedestrian crossing in front: wait; going dangerous. |
| 5 | moorfield-lights / clear | OK | Green once across; check and turn left on to Woking Road (woking-road-338547743 runs south, the car's left). |
| 6 | old-farm-turn / approach | OK | "On Woodlands Road at 30 mph." matches scene (woodlands-road-13979710 maxspeed 30); MSM, position right. |
| 7 | old-farm-turn / centre | Minor | Crossroads checked (Woodlands Road, Slyfield Green, Old Farm Road, Jacobs Green meet at (72,-15)); grey car ahead from Slyfield Green, wait is right. But pause `centre` (54.4,-27.1) is ~15 to 20 m short of the Old Farm Road mouth (66,-10)/(72,-15): the car waits well before the point of turn. |
| 8 | old-farm-turn / clear | OK | Look into Old Farm Road, then go. |
| 9 | old-farm-pull-up / approach | OK | Stop (-46,73.5) is ~59 m past Lock Road (joins on the left at (7,48)); no other road ends within 70 m; stop-past-junction is the right pick. (ROUTES.md says "stop past / at the junction" is not asked; the code does ask it. Doc only.) |
| 10 | old-farm-pull-up / stopped | OK | Handbrake, neutral, cancel signal. |
| 11 | old-farm-move-off / check | OK | Mirror and blind spot, wait for the cyclist; going dangerous; left signal serious. |
| 12 | old-farm-move-off / clear | OK | Blind spot required (serious), right mirror, signal optional. |
| 13 | a320-emerge / line | OK | Service road (woking-road-892837617) meets Woking Road at (-306,-94); stop (-293.7,-92.9); red car southbound from the roundabout, i.e. from the right in the near lane; signal right, wait. |
| 14 | a320-emerge / clear | OK | Fresh looks both ways, hesitation once clear. |
| 15 | woking-roundabout / approach | Wrong | Ring checked (a320-892445823 S to W, 789698584 W to N, 153153386 N to E, 892837618 E to S): from the south entry the exits are 1st Hazel Avenue (W), 2nd Woking Road (N), 3rd Woodlands Road (E). The `signal-left` fault message says "signal left only once you pass the exit before yours, Woodlands Road"; the exit before yours is Hazel Avenue, Woodlands Road is past your exit. Teaches the wrong exit to signal after. "take the second exit" itself is right. |
| 16 | woking-roundabout / line | OK | Blue car from the Woodlands Road entry (east, the car's right) going round past the south entry to Hazel Avenue; give way is right; creep serious. |
| 17 | woking-roundabout / clear | OK | Look right again, go; hesitation once the blue car has left into Hazel Avenue. |
| 18 | test-centre-turn / approach | Minor | Marking right; "On Moorfield Road at 30 mph." matches. But `instruction` "Turn right into the test centre, please." is given at instructAt (-138.7,-327.7), ~410 m before the way in, with two right turns in between (service road at (4,-281), Cobbett Park at (152,-234)); DVSA would give it nearer the turn. |
| 19 | test-centre-turn / centre | Minor | Give way to the oncoming black car is right, but pause `centre` (253.8,-202.8) is ~20 m short of the way in's mouth at (273,-195). |
| 20 | test-centre-turn / clear | OK | Look into the way in, then go. |

Route vs evidence: OK, `through` follows ROUTES.md (Moorfield Road, Woking Road lights, roundabout first exit to Woodlands Road, Old Farm Road, service road, A320, roundabout ahead, Moorfield Road); stated speeds (30 on Moorfield, Woodlands, Old Farm (unmapped)) match. No em or en dashes.
Counts: OK 16, Minor 3, Wrong 1
