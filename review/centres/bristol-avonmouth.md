# bristol-avonmouth

## bristol-avonmouth-1: Bristol (Avonmouth): Kings Weston Lane and Shirehampton
Drive checks: pending
| # | Challenge / stage | Verdict | Why (one line) |
|---|---|---|---|
| 1 | leave-test-centre / approach (merged) | OK | Stop (-744.1,-1524.6) on the site road 8.5 m from Merebank Road (30 mph); car heading ~138, right = south-west; merebank-car comes south-west from the car's left into the far lane the car joins; look both ways, give way; pull out = dangerous. |
| 2 | leave-test-centre / clear | OK | White car at (-769.1,-1488.1), gone by; look right and left, go. |
| 3 | merebank-emerge / approach (merged) | OK | Stop (-1049.2,-1240.5) on the one-way in-arm merebank-road-543999134 at Kings Weston Lane (40 mph in scene, as the message says); left = south-east; kwl-car comes south-east from the right in the lane joined; give way; pull out = dangerous. |
| 4 | merebank-emerge / clear | OK | Blue car at (-1023.8,-1212.8), gone by; look right and left, go. |
| 5 | long-cross-roundabout / approach (merged) | OK | Ring (tertiary-14857992xx) runs clockwise (checked); from the Kings Weston Lane NW entry (229,442) the exits are Long Cross NE (241,443) then Kings Weston Lane SE (244,454), so second exit = ahead and "signal left once you pass Long Cross" is right; ring-car enters from the Long Cross SW arm and crosses the entry; no signal, give way. |
| 6 | long-cross-roundabout / clear | OK | Ring-car at (250.2,434.8), off along Long Cross NE (two Long Cross arms, so "from Long Cross" and "gone off along Long Cross" are both right); look right, go. |
| 7 | shirehampton-pull-up / approach | OK | Stop (433.5,1329.6) on Shirehampton Road (30 mph), no side road within 30 m, no bus stop near; mirrors, spot, signal left. |
| 8 | shirehampton-pull-up / stopped | OK | Handbrake, neutral, cancel signal. |
| 9 | shirehampton-move-off / check | OK | Cyclist west along Shirehampton Road from behind, at (450.1,1325.1); mirrors, signal, wait; go = dangerous. |
| 10 | shirehampton-move-off / clear | Minor | `fresh-blind-spot` missing is `serious` with the road clear (a driving fault would be usual); `no-signal` (scope challenge) marks a minor with nobody to benefit (HC 159). |
| 11 | high-street-zebra / approach (merged) | OK | Zebra (-613.5,1486.3) on High Street (20 mph), Waverley Road joining on the left 14 m beyond; pedestrian steps on from the car's left (bearing 221 vs car 307); mirror, slow, stop (HC 195); go = dangerous, horn = serious. |
| 12 | high-street-zebra / clear | OK | Pedestrian at (-611,1483.4), across; look both ways, go. |
| 13 | kings-weston-avenue-lights / approach (merged) | OK | signals-11 at (-922.13,1011.45); car waits in the junction at (-923,1014), its own side (checked), Kings Weston Avenue leaves on the right (heading 60 vs car 333); lights-car comes south-south-east straight over on the other side; wait (HC 180). |
| 14 | kings-weston-avenue-lights / clear | OK | Grey car at (-907.6,1036.9), past; look into Kings Weston Avenue (it has a signal crossing at (-911.8,1004)), go. |
| 15 | merebank-right / approach (merged) | Minor | Decision right: oncoming-car south-east-bound in its lane at 40 mph, wait. But the car waits at (-1046.4,-1225.6), beside the exit-only in-arm (-1052.86,-1230.38) and ~17 m short of the one-way arm it turns into, merebank-road-543999135 at (-1061.48,-1235.04): early for the point of turning. |
| 16 | merebank-right / clear | OK | Oncoming car at (-1012.4,-1202.8), past; look into Merebank Road, go. |

Route vs evidence: OK, Merebank Road, Kings Weston Lane, Long Cross, Shirehampton Road, High Street and Lower High Street are the evidence roads in ROUTES.md and the five known junctions are challenged; the 40 mph in the Kings Weston Lane messages matches the scene (kings-weston-lane-15085706xx, 40).
Counts: OK 14, Minor 2, Wrong 0

## bristol-avonmouth-2: Bristol (Avonmouth): Saint Andrews Road and the Avonmouth roundabouts
Drive checks: pending
| # | Challenge / stage | Verdict | Why (one line) |
|---|---|---|---|
| 1 | leave-test-centre / approach (merged) | OK | Stop (535.6,-970.1) on the site road 12 m from Merebank Road (30 mph); car heading ~138, left = north-east; merebank-car comes north-east from the right in the lane joined; signal left, look right, give way; pull out = dangerous. |
| 2 | leave-test-centre / clear | OK | White car at (578.1,-993.1), gone by; look right and left, go. |
| 3 | cabot-roundabout / approach (merged) | Minor | Ring (unclassified-15085706xx) runs clockwise (checked); from the Merebank in-arm (770,-1232) the exits are Poplar Way West (766,-1257), Moorend Farm Avenue (796,-1278), Poplar Way East (822,-1244), Merebank Road out (805,-1222): fourth exit, Poplar Way West first and Poplar Way East before it, all right; ring-car enters from Poplar Way East and crosses the entry. Only the `instruction` "take the fourth exit, that's to the right." calls a U-turn back the way the car came "to the right". |
| 4 | cabot-roundabout / clear | OK | Ring-car at (765.7,-1254.6), off into Poplar Way West; look right, go. |
| 5 | merebank-emerge / approach (merged) | OK | Stop (233.8,-686.8) on the one-way in-arm merebank-road-543999134 at Kings Weston Lane (40 mph, as the message says); right = north-west; kwl-car comes south-east from the right in the near lane crossed; give way; pull out = dangerous. |
| 6 | merebank-emerge / clear | OK | Blue car at (255.4,-658.4), gone by; look right and left, go. |
| 7 | sta-pull-up / approach | OK | Stop (-607.4,-130.8) on two-way Saint Andrews Road (40 mph), no side road or bus stop within 30 m; mirrors, spot, signal left. (`where` "south of the Kings Weston Lane lights" is true but ~690 m south.) |
| 8 | sta-pull-up / stopped | OK | Handbrake, neutral, cancel signal. |
| 9 | sta-move-off / check | OK | Cyclist south along Saint Andrews Road from behind; mirrors, signal, wait; go = dangerous. |
| 10 | sta-move-off / clear | Minor | `fresh-blind-spot` missing is `serious` with the road clear (a driving fault would be usual); `no-signal` (scope challenge) marks a minor with nobody to benefit (HC 159). |
| 11 | avonmouth-mini / approach (merged) | OK | mini-3756450660 (-634.2,934.53): car from Saint Andrews Road (north), left = Avonmouth Road east (232430397), right = Avonmouth Road west; mini-car goes west to east round the north side of the disc (correct way, checked) across the entry; signal left, give way to the right (HC 188). |
| 12 | avonmouth-mini / clear | OK | Yellow car at (-613.4,947.3), gone on east; look right, go; the zebra the `explain` mentions is in the scene at (-616.4,947.5), 22 m on. |
| 13 | crowley-crossing / approach (merged) | OK | lights (-672.5,518.7) = signals-1 stop on one-way Crowley Way (40 mph), pause 4.1 m short; pedestrian steps on from the car's left (south) and ends at the central island; mirror, slow, stop. Third exit checked: ring trunk-15085706xx clockwise, from the Crowley Way entry (-744,521) exits McLaren Road, King Road Avenue, Saint Andrews Road, so "left once you pass King Road Avenue" is right. |
| 14 | crowley-crossing / clear | OK | Pedestrian at (-675.9,513.4), off the carriageway; check both ways, go. |
| 15 | kwl-lights / approach (merged) | OK | signals-13; car past its stop line (-465.9,-815.7) waiting 8 m short of the junction node (-461.4,-834.76), coming from the south; Kings Weston Lane east is right; sta-car comes south straight over; wait (HC 180). |
| 16 | kwl-lights / clear | OK | Grey car at (-467.1,-800.7), past; look into Kings Weston Lane (signal crossing at (-448.2,-831.9)), go. |

Route vs evidence: OK, Merebank Road, Kings Weston Lane, Saint Andrews Road, Crowley Way and the St Andrews roundabout are the evidence roads in ROUTES.md; Cabot Park and the Avonmouth Road mini are unnamed by sources, as ROUTES.md says; 40 mph in the Kings Weston Lane message matches the scene.
Counts: OK 14, Minor 2, Wrong 0
