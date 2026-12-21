# bolton-manchester

## bolton-manchester-1: Bolton (Manchester): Weston Street and Manchester Road
Drive checks: pending
| # | Challenge / stage | Verdict | Why (one line) |
|---|---|---|---|
| 1 | weston-pedestrian / approach | OK | Pedestrian path WESTON_PEDESTRIAN crosses Weston Street (weston-street-51972420, 30 mph) from the north footway, the car's left; pause 58 m short; interior mirror then slow/stop is right; drive on = dangerous, horn/flash = serious, fair. |
| 2 | weston-pedestrian / held | OK | Stopped at (-256.1,345.6), 19 m short of where they crossed; go once across. |
| 3 | bradford-road-lights / approach (merged with line) | OK | Lights p(148.49,167.63) = scene signals-1 (Weston St, Nelson St, Bradford Rd stops); Weston stop line at (131.5,181.3), line pause 4 m short; mirror, slow, wait at red; speed-up dangerous, go on red dangerous. |
| 4 | bradford-road-lights / clear | OK | Stopped with no `when`: red at the line then green (runner redNow), so state "The lights have turned green." matches; look both ways then go. |
| 5 | manchester-left / approach (merged with line) | OK | Stop (382.8,47.2) is on the Weston Street one-way arm (weston-street-583154018) at Manchester Road; MANCHESTER_CAR comes north-west up Manchester Road from the right, the lane being joined; mirrors, signal left, look right, give way; pull out = dangerous. |
| 6 | manchester-left / clear | OK | Car at (375.2,22.4) is past the mouth on Manchester Road; fresh look right and look left then go. |
| 7 | manchester-crossing / approach (merged with line) | OK | lights p(175.14,-265.18) = scene signals-7, signal crossing on manchester-road-148263482; stop 4.9 m short of the line at (176.7,-262.9); pedestrian on the crossing; drive on = dangerous. |
| 8 | manchester-crossing / clear | OK | Red until the pedestrian reaches (180.4,-268.9), the far side; look both ways then go. |
| 9 | orlando-pull-up / approach | OK | Stop (-42.3,-440.6) on two-way Orlando Street (orlando-street-51865811, 30 mph), no side road within 30 m (Moncrieffe St junction ~70 m on), no bus stop near; mirrors, choose spot, signal left. |
| 10 | orlando-pull-up / stopped | OK | Handbrake, neutral, cancel signal; hazards = feedback only, fair. |
| 11 | orlando-move-off / check | OK | Cyclist (CYCLIST path) comes along Orlando Street behind and out round the car; mirror and blind spot, wait; go = dangerous. |
| 12 | orlando-move-off / clear | Minor | `fresh-blind-spot` missing marked `serious` though the cyclist has gone and nothing else is coming; DL25 would normally record a driving fault (minor) here. |
| 13 | grecian-left / approach (merged with mouth) | OK | Lever Street (lever-street-42718833) meets Grecian Crescent at crossroads (-426.96,9.12); Grecian heads 145 from car heading 237 = a left; no other road on the left after instructAt; MOUTH_PEDESTRIAN crosses ~15 m into the mouth; pedestrian has priority (HC rule H2/170); turn in = dangerous. |
| 14 | grecian-left / clear | OK | Look into the road and left mirror, then go. |
| 15 | grecian-pedestrian / approach | OK | GRECIAN_PEDESTRIAN crosses Grecian Crescent from the east footway (car's left, car heading ~161) about 4 m from the Rishton Lane (rishton-lane-58425836) mouth; mirror then stop. |
| 16 | grecian-pedestrian / held | OK | Stopped 18 m short; go once across. |

Route vs evidence: OK, Weston Street, Manchester Road and Grecian Crescent are the evidence's traced roads (ROUTES.md); 30 mph in the scene on all challenge roads; no `state` states a limit; no em/en dashes in the file.
Counts: OK 15, Minor 1, Wrong 0
