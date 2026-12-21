# east-kilbride

## east-kilbride-1: East Kilbride: Old Coach Road and East Mains Road
Drive checks: pending
| # | Challenge / stage | Verdict | Why (one line) |
|---|---|---|---|
| 1 | old-coach-left / approach | OK | Mirrors (interior, left) then signal left; a right signal is serious. |
| 2 | old-coach-left / line | Minor | Give way to EXIT_CAR (north-east along Old Coach Road, the lane joined) is correct. But `explain` has a double verb: "the orange car was coming along Old Coach Road from the right was close". The line pause (273.9,-152.9) is 0.3 m from the Bosfield Place centreline (approach 0.1 m), so the car waits astride the middle, not on the left. |
| 3 | old-coach-left / clear | OK | Right, left, right then go. |
| 4 | mavor-roundabout / approach | OK | Mavor ring (centre ~298,-430): Old Coach Road enters at bearing 228; the next arm clockwise is East Mains Road west (exit 28453055, bearing 237), so "first exit" is right. Mirrors, signal left. |
| 5 | mavor-roundabout / line | OK | Nothing close coming round: look right, go. No look right serious; creeping minor. |
| 6 | markethill-roundabout / approach | OK | Markethill ring (centre ~-154,-328): from the East Mains Road east entry (bearing 99), the next exit clockwise is East Mains Road south (435210352, bearing 186). "First exit" is right. |
| 7 | markethill-roundabout / line | OK | As 5. |
| 8 | east-mains-pull-up / approach | Wrong | `state:'On East Mains Road at 30 mph.'`, but the pause (-328,-112.8) and the kerb (-335.8,-89.1) are on east-mains-road-28453056, speedLimitMph 40 (OSM way 28453056 maxspeed). East Mains Road turns 30 only on 435210349, from z=-10 south. Should say 40 mph. Otherwise the place is clear of side roads. |
| 9 | east-mains-pull-up / stopped | OK | Handbrake, neutral, cancel the signal. |
| 10 | east-mains-move-off / check | OK | Cyclist coming past behind (same direction, CYCLIST path); wait after the mirror and blind spot. |
| 11 | east-mains-move-off / clear | Minor | `fresh-blind-spot` is level `serious` with the road clear; a driving fault (minor) is the usual DL25 mark when nobody is affected. |
| 12 | west-mains-roundabout / approach | OK | Ring b761 (centre ~-358,260): from the East Mains Road entry (N), the next exit clockwise is West Mains Road east (481826134). "First exit" is right. 30 mph roads. |
| 13 | west-mains-roundabout / line | OK | WMR_CAR enters from West Mains Road west and goes N then E, round past the entry. It comes from the right; give way. |
| 14 | west-mains-roundabout / clear | OK | Fresh look right then go. |
| 15 | main-street-left / approach | OK | "Turn left into Kittoch Street, then at the end of the road, turn left": checked as two lefts (West Mains Road SE, then Kittoch Street NE, then Main Street N). Mirrors, signal left. |
| 16 | main-street-left / line | Minor | MAIN_CAR comes north up Main Street from the right, in the lane joined; give way correct. `explain` has the same double verb: "the grey car was coming up Main Street from the right was close". |
| 17 | main-street-left / clear | OK | Right, left, right then go. |
| 18 | bosfield-place-turn / approach | Wrong | `instruction:'Take the next road on the left, please.'` is given at instructAt (191.4,-62.3). The next road on the left along Old Coach Road is Bosfield Road (bosfield-road-86497358, two-way, joins on the left/north-west at 221,-90, about 40 m on), not Bosfield Place (278,-148). Dunglass Avenue at (185,-54) is behind and on the right. Name it ("turn left into Bosfield Place", "the second road on the left") or move instructAt past (221,-90). |
| 19 | bosfield-place-turn / give | OK | Walker on the north-west footway (5.6 m left of the Old Coach Road centreline) crosses the mouth. HC H2/170 priority; turning in is dangerous; horn is serious. |
| 20 | bosfield-place-turn / clear | OK | Check the left / left mirror, then turn. |
Route vs evidence: Minor. Only Bosfield Place (7%) is sourced; the bar is 50%. Declared in ROUTES.md as a Premium shortfall; the A725 that tests use is not on the route.
Counts: OK 15, Minor 3, Wrong 2
