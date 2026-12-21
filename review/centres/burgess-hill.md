# Burgess Hill: scenario review

## burgess-hill-1: Burgess Hill: Charles Avenue and Jane Murray Way
Drive checks: pending
| # | Challenge / stage | Verdict | Why (one line) |
|---|---|---|---|
| 1 | charles-right / approach | OK | Edward Way (scene edward-way-29057062) ends on Charles Avenue at (87.3,-122.0); learner heading ENE turns right to SSE; interior + right mirror then signal right is correct; instructAt (20.9,-106.9) on Edward Way 66 m before the end. |
| 2 | charles-right / line | OK | White car (CHARLES_CAR) is northbound on Charles Avenue, i.e. from the right and on its own left side (checked lateral offset vs CHARLES_SOUTH_CAR); 44 m away at 8 m/s when paused; give way correct, go = dangerous, creep = serious reasonable. |
| 3 | charles-right / clear | Wrong | CHARLES_CAR ends at (97.2,-109.7) = Charles Avenue along 158.5, but the Edward Way junction is at along 142.7 (scene): the car vanishes about 16 m short of the junction, in view, without passing; `clear` (when car at 97.2,-109.7) and explain "the white car had gone by" never actually happen on screen. Path should run on past the junction north along Charles Avenue. |
| 4 | charles-pedestrian / approach | OK | Charles Avenue (charles-avenue-4777402, OSM maxspeed 30); car southbound, pedestrian steps from the east (nearside) footway at z 153 by the "The Acorn" bus stop; interior mirror then slow/stop correct; horn/flash faults sensible. |
| 5 | charles-pedestrian / held | OK | Held 16 m short (176.3,137.3); go once the pedestrian is across. |
| 6 | jane-murray-pull-up / approach | OK | Stop (63.9,317.8) on Jane Murray Way (35068752, 40 mph), no side road, crossing or bus stop within 80 m in the scene; mirrors, place, signal left right; stop-at-junction serious ok. |
| 7 | jane-murray-pull-up / stopped | OK | Handbrake, neutral, cancel signal; hazards = feedback only, right. |
| 8 | jane-murray-move-off / check | Minor | Answer right (cyclist 22 m behind, wait). Placement: scene gives this Jane Murray Way way `lanes:{count:1,width:3.5}` two-way, so the carriageway is 3.5 m; the CYCLIST path swings to 1.8 to 2.1 m right of the centreline past the car (edge at 1.75 m), i.e. along the offside kerb, and a parked car leaves no room for oncoming traffic. Scene data, not route logic. |
| 9 | jane-murray-move-off / clear | Minor | `fresh-blind-spot` is `serious` while the cyclist has gone and "nothing else was coming"; DL25 would normally mark a missed blind spot with nobody there as a driving fault (minor). |
| 10 | jane-murray-pedestrian / approach | OK | Jane Murray Way (519027404, 40 mph), car heading north, pedestrian from the west (nearside) footway 30 m before the York Road roundabout bus stops; correct answer. |
| 11 | jane-murray-pedestrian / held | OK | Held 16 m short; go once across. |
| 12 | york-pedestrian / approach | OK | York Road (317840851, 30 mph), car eastbound, pedestrian from the north (nearside) footway; correct. |
| 13 | york-pedestrian / held | OK | Held 16 m short; go once across. |
| 14 | albert-pedestrian / approach | OK | Albert Drive, car westbound; pedestrian steps out from the north (offside) footway, still a fair hazard ahead; correct answer. |
| 15 | albert-pedestrian / held | OK | Held at (454.9,25.0), 16 m short; go once across. |
| 16 | jubilee-right / approach | OK | Jubilee Road meets Charles Avenue at (149.2,-49.0); line pause 9.5 m from it; mirrors and signal right correct. |
| 17 | jubilee-right / line | OK | Grey car (CHARLES_SOUTH_CAR) southbound from the north-west = from the right of a WSW-heading learner, 27 m off at 8 m/s; give way correct. |
| 18 | jubilee-right / clear | OK | Grey car at (162.8,-21.6) is 30 m past the junction on Charles Avenue (904174308) when cleared; look right/left, go. |

Route vs evidence: OK, Charles Avenue, Jane Murray Way and York Road (routepov traces) carry the challenges as ROUTES.md says; 30/40 mph limits match the scene (no `state:` speeds stated). No em/en dashes in the file.
Counts: OK 15, Minor 2, Wrong 1
