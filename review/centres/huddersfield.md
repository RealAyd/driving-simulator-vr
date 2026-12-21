# Huddersfield: scenario review

Scene checks: python on public/scenes/huddersfield-route-{1,2}.json.gz (x east, z south). Bearings below are compass.

## huddersfield-1: Huddersfield: Bradley Boulevard and Fartown Green Road
Drive checks: pending
| # | Challenge / stage | Verdict | Why (one line) |
|---|---|---|---|
| 1 | leave-test-centre / line | OK | Car faces west on Chestnut Street, endAt (275.5,-138.5) is north on Sheepridge Road: right turn correct; white car from the north (right) in the near lane; look right, signal right, wait; dangerous for pulling out only with the car close is fair. |
| 2 | leave-test-centre / clear | OK | Fresh look right and look left before going (right turn joins the far lane); hesitation minor. |
| 3 | bradley-pull-up / approach | Wrong | Pull-up stop p(155,-330.8) is 17 m before the OSM bus stop "Bradley Boulevard Sheepridge Grove" at (142.9,-318.6), on the car's own kerb (3.0 m from centreline, same side as the stop); a stop that close sits in the bus stop's stopping area (HC 243: do not stop near a bus stop), yet the scenario marks it as the correct "convenient place". Sheepridge Grove itself is 48 m on, so the junction wording is fine. |
| 4 | bradley-pull-up / stopped | OK | Handbrake, neutral, cancel signal; hazards feedback only; levels sensible. |
| 5 | bradley-move-off / check | OK | Cyclist passing behind: mirror and blind spot then wait; moving off into it dangerous; left signal serious (misleading). |
| 6 | bradley-move-off / clear | OK | Fresh blind spot required (serious if missing, as DL25 move off safety); signal optional with no one to signal to. |
| 7 | ashbrow-mini / approach | OK | Scene mini-910652163: arms Bradley Boulevard 060 (entry), Ashbrow Road east 120 (1st exit, left), Ashbrow Road west 241 (2nd exit, ahead): "second exit" counted right; red car on the left gives way to the car; no signal ahead; look right required. |
| 8 | a641-emerge / line | OK | Scene: Bradford Road southbound is one way, 40 mph, traffic only from the north (right); endAt to the south is a left turn; "at 40 mph" matches speedLimitMph 40. |
| 9 | a641-emerge / clear | OK | Fresh look right; look left neutral (one way); fine. |
| 10 | fartown-lights / approach | OK | Mirrors, signal left, slow for red; speed-up at red with a pedestrian dangerous is fair. Note: OSM also has a left slip (primary-link-28007467) with its own signal crossing; the car stops in the main carriageway's left lane at the A641 stop line (lights p(-491.5,551.3)), so the pedestrian crossing at z 559 is in its lane as the story says. |
| 11 | fartown-lights / line | OK | Wait at red; horn at pedestrian serious. |
| 12 | fartown-lights / clear | OK | Scene has the signal crossing on Fartown Green Road (-482.1,565.1) that the message mentions; check then go on green. |
| 13 | woodhouse-mini / approach | OK | Arms: Fartown Green Road 242 (entry), Woodhouse Hill 032 (1st exit, left), Alder Street 159 (on the right); first exit and left signal correct. |
| 14 | woodhouse-mini / line | OK | Blue car from Alder Street (right) goes round past the entry to Woodhouse Hill: give way correct; creep serious reasonable. `state` here says "Fartown Green Road mini-roundabout" while `where` says "Alder Street mini-roundabout" (same junction; consistent naming would be tidier). |
| 15 | woodhouse-mini / clear | OK | Fresh look right before going. |
| 16 | test-centre-turn / approach | OK | Chestnut Street is the first road on the right after instructAt (scene: no side road on the right between); MSM plus position-right. "at 30 mph" on Sheepridge Road: no maxspeed in the scene, plausible residential default. |
| 17 | test-centre-turn / centre | OK | Black car oncoming from the north-east; wait; flashing lights minor. |
| 18 | test-centre-turn / clear | OK | Look into Chestnut Street then go. |

Route vs evidence: OK, `through` follows ROUTES.md (Sheepridge Road, Wiggan Lane, New House Road, Bradley Boulevard, Ashbrow Road, Bradford Road A641, Fartown Green Road, Woodhouse Hill); the two known junctions are challenges 6 and 7.
Counts: OK 17, Minor 0, Wrong 1

## huddersfield-2: Huddersfield: Long Hill Road and Bradford Road
Drive checks: pending
| # | Challenge / stage | Verdict | Why (one line) |
|---|---|---|---|
| 1 | leave-test-centre / line | OK | Right out of Chestnut Street to the NE arm of Sheepridge Road; white car from the SW arm (left) heading for the lane joined; look left, signal right, wait. |
| 2 | leave-test-centre / clear | OK | Look right and fresh look left before going. |
| 3 | wiggan-turn / approach | OK | Wiggan Lane is the first road on the left after instructAt (55 m, scene); MSM, slow; horn at pedestrian serious. |
| 4 | wiggan-turn / line | OK | Pedestrian path (509,130)->(499,128.5) crosses the mouth of Wiggan Lane (centreline x≈504 there); HC 170 give way to people crossing the road you turn into. |
| 5 | wiggan-turn / clear | OK | Look into Wiggan Lane again, then turn. |
| 6 | long-hill-turn / approach | Wrong | `instructAt` p(402.1,-117.5) is on New House Road, 26 m before its T-junction with Bradley Boulevard at (380,-132), where the car turns left; "Take the next road on the right, please." given there points the candidate right at the end of New House Road (Bradley Boulevard NE, bearing 033). Needs the instruction after the left turn (or "At the end of the road turn left, then take the first road on the right"). |
| 7 | long-hill-turn / centre | OK | Junction (356,-101): car heading SW on Bradley Boulevard, Long Hill Road at bearing 308 is a right turn; grey car oncoming from the SW arm; wait correct. |
| 8 | long-hill-turn / clear | OK | Look into Long Hill Road, then go. |
| 9 | long-hill-mini / approach | OK | mini-371621136: entry Long Hill Road 117, 1st exit Robin Hood Road 225 (left), 2nd Long Hill Road 295 (ahead), 3rd Sylvan Ridge 025 (right): "second exit" and left/right names correct; no signal, look right. |
| 10 | bradford-roundabout / approach | OK | Ring traced from the one-way primary ways (clockwise); from the Bradford Road entry at the NE corner the first exit is Bradford Road south: left signal right. |
| 11 | bradford-roundabout / line | OK | Blue car from residential-297343761 (the road by the shops, west arm) goes round the north side past the entry: give way correct. |
| 12 | bradford-roundabout / clear | OK | Fresh look right, go. |
| 13 | ashbrow-pull-up / approach | Wrong | Stop p(-362.6,360.2) is 3.3 m from the OSM bus stop "Ash Brow Road Central Avenue" (-361.9,357.0) on the car's own (left) kerb: the scenario teaches stopping at a bus stop as the correct "convenient place" (HC 243). Also `where` "before the Bradley Boulevard mini-roundabout" is 220 m short of it; Central Avenue (on the right, 20 m ahead) would place it better. |
| 14 | ashbrow-pull-up / stopped | OK | Handbrake, neutral, cancel signal. |
| 15 | ashbrow-move-off / check | OK | Cyclist coming past; mirror and blind spot, wait. |
| 16 | ashbrow-move-off / clear | OK | Fresh blind spot, go. "at 30 mph" on Ashbrow Road matches speedLimitMph 30. |
| 17 | test-centre-turn / approach | OK | Chestnut Street is the only road on the right after instructAt (73 m); MSM, position. |
| 18 | test-centre-turn / centre | OK | Pedestrian path x≈270, z 321->332 crosses Chestnut Street's mouth (centreline z≈327 there); wait correct (HC 170). |
| 19 | test-centre-turn / clear | OK | Look into Chestnut Street again, then turn. |

Route vs evidence: OK, `through` follows ROUTES.md (Sheepridge Road, Wiggan Lane, New House Road, Bradley Boulevard, Long Hill Road, Bradford Road A641 and its roundabout, Ashbrow Road); known junctions 2, 3, 5 are challenges.
Counts: OK 17, Minor 0, Wrong 2
