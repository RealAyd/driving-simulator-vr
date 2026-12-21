# Glasgow (Anniesland): scenario review

## glasgow-anniesland-1: Glasgow (Anniesland): Chamberlain Road and Southbrae Drive
Drive checks: pending
| # | Challenge / stage | Verdict | Why (one line) |
|---|---|---|---|
| 1 | leave-test-centre / approach | Wrong | `place.approach.state:'On Helensburgh Drive at 30 mph.'`, but the scene gives Helensburgh Drive (helensburgh-drive-59394449) `speedLimitMph:20` from OSM maxspeed: states the wrong limit. Mirrors then signal right is correct; Seggielea Road is the next road on the right after instructAt (157.4,-183.2) (Wilmot Road is behind, at the Ryvra Road node). |
| 2 | leave-test-centre / centre | OK | SEGGIELEA_CAR westbound on Helensburgh Drive, 40 m off at 9 m/s when paused: wait, go = dangerous right. |
| 3 | leave-test-centre / clear | OK | Blue car past the learner at (197.3,-190.6); look into Seggielea Road, go. |
| 4 | chamberlain-right / approach | OK | Jordanhill Drive (heading ENE) ends on Chamberlain Road at (427.7,-69.9); right is south; mirrors, signal right. |
| 5 | chamberlain-right / line | Minor | Answer right (CHAMBERLAIN_CAR northbound from the right, 20 m off). Placement: the `line` pause (415,-66.9) is 13.0 m from the junction node on a 6 m wide Chamberlain Road, about 8 m short of where a give way line would be, while `state` says "At the give way line." (other routes put it 5 to 9 m from the node). |
| 6 | chamberlain-right / clear | OK | White car at (419.2,-103.5), north of the junction; look both ways, go. |
| 7 | southbrae-lights / approach | OK | Signals-2 at (385.2,399.2), Southbrae Drive (30 mph) to Southbrae Drive straight across Westbrae Drive; mirror, slow. |
| 8 | southbrae-lights / line | OK | Wait at red. |
| 9 | southbrae-lights / clear | OK | Green: look both ways, go. |
| 10 | southbrae-pull-up / approach | Minor | No side road within 60 m of the stop (57,430.5) (scene), so the marking is right; but the stop is 7.4 m from the "Jordanhill, Southbrae Drive/ Number 94" bus stop on the opposite side (64.4,424.6), i.e. about opposite a bus stop, which is not a convenient place to pull up. |
| 11 | southbrae-pull-up / stopped | OK | Handbrake, neutral, cancel signal. |
| 12 | southbrae-move-off / check | OK | Cyclist 19 m behind, coming past: mirror/blind spot, wait. |
| 13 | southbrae-move-off / clear | Minor | `fresh-blind-spot` `serious` with the cyclist gone and nothing else coming; normally a driving fault (minor). |
| 14 | anniesland-right / approach | OK | Southbrae Drive (heading north) ends at Anniesland Road; right turn; mirrors, signal right. |
| 15 | anniesland-right / line | Minor | Answer right: ANNIESLAND_CAR is on the near carriageway (anniesland-road-157427831, one-way SW, 2 lanes) from the right, 23 m off at 10 m/s. Anniesland Road is a dual carriageway here (144454794 one-way NE beyond), but the messages speak of "the near lane ... which you cross" and (clear) "the far lane": should say carriageway and treat the central reservation per HC 173. |
| 16 | anniesland-right / clear | OK | Black car past (-544.2,103.8); look right and left (far carriageway), go. |
| 17 | anniesland-pedestrian / approach | OK | NE carriageway (144454794, 30 mph, "at 30 mph" matches); pedestrian from the nearside (NW) kerb walking to the central reservation (other carriageway 10 m SE); mirror, slow and stop. |
| 18 | anniesland-pedestrian / held | OK | Held 12 m short; go once the pedestrian is on the reservation. |
| 19 | test-centre-turn / approach | OK | Eastbound carriageway (157427843, 30 mph, matches "at 30 mph"); Ryvra Road runs south through the reservation gap to it at (89.3,-324.0); mirrors, signal right. |
| 20 | test-centre-turn / centre | OK | ONCOMING_CAR on the westbound carriageway (29307030), 41 m off at 9 m/s: wait. |
| 21 | test-centre-turn / clear | OK | Grey car past (60,-307.7); look into Ryvra Road, go. |

Route vs evidence: OK, Southbrae Drive and Anniesland Road (routepov traces) as ROUTES.md says, other roads chosen from the map; one speed claim wrong (row 1). No em/en dashes.
Counts: OK 16, Minor 4, Wrong 1
