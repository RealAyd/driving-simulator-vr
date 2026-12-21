# Uxbridge (London): scenario review

Cross-cutting note (not counted per row): where `BEFORE` merges the approach stage into the line/centre stage with a
`pause:{kind:'stop'}` (route 1 hillingdon-roundabout; route 2 slough-mini, cowley-mill-lights), the mirrors and signal
are asked for once the car is already stopped at the line or waiting in the junction, later than the Highway Code's
"on the approach". This is the owner's beforeAfter.ts rule with a stated reason, so those rows are judged on the rest.

## uxbridge-london-1: Uxbridge (London): Cowley Mill Road and Hillingdon Road
Drive checks: pending
| # | Challenge / stage | Verdict | Why (one line) |
|---|---|---|---|
| 1 | leave-test-centre / approach (merged with line) | OK | Car heads north on the test centre's road (driving-test-centre-263647113) to the signals-0 stop line at (-523.9,286.5); right = east along Cowley Mill Road, endAt (-465.8,275.1) is on cowley-mill-road-44775092 east; Waterloo Road opposite. MSM then wait on red; red-light go = dangerous. |
| 2 | leave-test-centre / clear | OK | Look both ways then go on green; no-check = minor, hesitation = minor. |
| 3 | cowley-mill-pull-up / approach | OK | (-338,285.8) on Cowley Mill Road (30 mph in scene, matches `state`); nearest other road 67 m (Bridge Road), no bus stop or crossing within 60 m; Mill Avenue / Bridge Road either side as `where` says. Mirrors, place, signal left. |
| 4 | cowley-mill-pull-up / stopped | OK | Handbrake, neutral, cancel; hazards feedback, horn feedback. |
| 5 | cowley-mill-move-off / check | OK | Cyclist (CYCLIST path) passing at (-357.9,285.4); go = dangerous, mirror/blind spot then wait. |
| 6 | cowley-mill-move-off / clear | OK | Fresh blind spot required (serious), right mirror (minor); signal right neutral (fine, nobody to inform). |
| 7 | greenway-zebra / approach (merged with zebra) | OK | Zebra zebra-892451575 on The Greenway at (201.4,395.2), Whitehall Road 21 m away; pause stop (195,394) 6 m before it; pedestrian path crosses it at x=201.4. Interior mirror, slow, wait; speed-up dangerous, horn serious. |
| 8 | greenway-zebra / clear | OK | Look both ways along the crossing, go. |
| 9 | hillingdon-lights / approach (merged with line) | OK | Stop line (528.2,377.2) on The Greenway at signals-5; signal crossing signal-6333353226 at (537.3,376.0) 9 m ahead, pedestrian path x 536.6 to 539.5 on it, from the left (north) side first; left = north on one-way Hillingdon Road (40 mph), endAt (520.7,335.1) on hillingdon-road-1067901239. |
| 10 | hillingdon-lights / clear | OK | Check crossing and Hillingdon Road, go on green. |
| 11 | hillingdon-roundabout / approach (merged with line) | OK | Entry hillingdon-road-251051590 joins the clockwise A4020 ring at (409,-297); the next leg off the ring is hillingdon-road-4407957 west at (399,-293), so first exit is right. Blue car enters from Park Road on the east side and passes the entry from the right. The MSM decision is taken stopped at the give way line (BEFORE comment says the island hides traffic until there); decision taken stopped at the line (see cross-cutting note). |
| 12 | hillingdon-roundabout / clear | OK | Fresh look right, go once the blue car (374.8,-281.6) has left west. |
| 13 | cowley-mill-lights / approach (merged with line) | Minor | Geometry right (south on Cowley Road, right = west into cowley-mill-road-44775092, endAt (-256,295.5)). But line-stage red-light `message` says "with people crossing Cowley Mill Road ahead": no actor is shown, and the scene has no crossing on Cowley Mill Road at signals-2; the crossing ahead is signal-8899611174 on Cowley Road at (-208.7,291.4). |
| 14 | cowley-mill-lights / clear | Minor | check-junction `message` and `explain` name "the crossing on Cowley Mill Road"; per scene the crossings there are on Cowley Road (north and south arms) and Chiltern View Road. Marking itself is right. |
| 15 | test-centre-lights / approach (merged with line) | OK | West on Cowley Mill Road to stop line (-492.8,275.6); left = south into the test centre's road, endAt (-524.5,310.9). MSM, wait on red. |
| 16 | test-centre-lights / clear | OK | Check, go on green. |

Route vs evidence: OK. `through` follows Cowley Mill Road, Cowley Road, The Greenway, Hillingdon Road (both directions) and Cowley Road as ROUTES.md says; the only `state` speed (30 mph on Cowley Mill Road) matches the scene. No em or en dashes.
Counts: OK 14, Minor 2, Wrong 0

## uxbridge-london-2: Uxbridge (London): Saint John's Road and Rockingham Road
Drive checks: pending
| # | Challenge / stage | Verdict | Why (one line) |
|---|---|---|---|
| 1 | leave-test-centre / approach (merged with line) | OK | North up the test centre's road to the signals-0 line (-29.2,319); left = west, endAt (-88.6,308.3) on cowley-mill-road-25690749. MSM, wait on red; red-light go dangerous. |
| 2 | leave-test-centre / clear | OK | Look both ways, go on green. |
| 3 | cowley-mill-pull-up / approach | OK | (-188.4,309.2) on cowley-mill-road-182688102 (30 mph, matches `state`); Wallingford Road 45 m behind, Ashley Road 48 m ahead, no crossing or bus stop within 55 m. |
| 4 | cowley-mill-pull-up / stopped | OK | Handbrake, neutral, cancel signal. |
| 5 | cowley-mill-move-off / check | OK | Cyclist coming past; go dangerous; look then wait. |
| 6 | cowley-mill-move-off / clear | OK | Fresh blind spot (serious), right mirror (minor). |
| 7 | slough-mini / approach (merged with line) | OK | mini-26603362 at (-409.6,30.7): Cowley Mill Road from the south, Slough Road west, Saint John's Road east, so "turn right" is right; the red car (MINI_CAR) enters from Saint John's Road and goes round past the car's entry to Slough Road, from the right; 30 mph matches scene. Decision taken at the line (cross-cutting note). |
| 8 | slough-mini / clear | OK | Fresh look right, go once the red car is into Slough Road (-440.7,24.7). |
| 9 | rockingham-zebra / approach (merged with zebra) | OK | zebra-766150765 on Rockingham Road at (-50.7,-338.7), stop 8 m before it; pedestrian starts on the car's left (nearside) and crosses. "by Waterloo Road" is loose (Waterloo Road end 60 m away) but fine. |
| 10 | rockingham-zebra / clear | OK | Look both ways, go. |
| 11 | wellington-emerge / line | Wrong | `instruction:'At the end of the road, turn right, please.'` is spoken at `instructAt:(235.8,-303.4)` on How's Road, 30 m before How's Road ends at a T with Wellington Road at (243,-274), where the route turns LEFT (east, wellington-road-4408749; the right arm is wellington-road-1547197186 west). Taken literally the candidate turns right at the wrong junction. Needs e.g. "Take the next road on the left, then at the end of the road turn right" or instructAt after the corner. Geometry at Cowley Road is right (grey car north in the near lane, from the right). |
| 12 | wellington-emerge / clear | OK | Fresh look right and left, go. |
| 13 | cowley-mill-lights / approach (merged with centre) | OK | Geometry and priority right (south on Cowley Road, right = west into Cowley Mill Road; white car northbound going straight over has priority, HC 180; "Judgement - crossing" dangerous). Decision taken waiting in the junction (cross-cutting note). |
| 14 | cowley-mill-lights / clear | Minor | check-turn `message` "someone may be on its crossing" (Cowley Mill Road): the scene has no crossing on Cowley Mill Road at signals-2 (crossings there are on Cowley Road and Chiltern View Road). |
| 15 | test-centre-lights / approach (merged with line) | Minor | Geometry right (west on Cowley Mill Road, left = south into the test centre's road, endAt (-31.8,359.6)); pedestrian path z=316 across the mouth of the test centre's road, on red. But `where` "over its crossing" and the clear-stage "the test centre's crossing": the scene has no crossing on driving-test-centre-263647113 (signals-0 crossings are on Waterloo Road and Cowley Mill Road only). |
| 16 | test-centre-lights / clear | OK | Check, go on green once the pedestrian is across. |

Route vs evidence: OK. `through` follows Cowley Mill Road, Saint John's Road, Rockingham Road, How's Road, Wellington Road and Cowley Road as ROUTES.md says; the `state` speeds (30 mph on Cowley Mill Road and at the mini-roundabout) match the scene. No em or en dashes.
Counts: OK 13, Minor 2, Wrong 1
