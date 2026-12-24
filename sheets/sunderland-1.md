# sunderland-1: Sunderland: Castletown Way and Wessington Way
7 scenarios, 2.5 km. Briefing: Sunderland: Castletown Way and Wessington Way: scenarios The car drives itself. At each scenario the scene stops: choose your observations and actions, in order

## 1. riverbank-right (Emerging, right turn) | The end of Riverbank Road, right on to Castletown Way
said: "At the end of the road, turn right, please." 95 m before the stop
map: Riverbank Road (?) -> Castletown Way (30), goes right 104°; no road ahead
approach (stop, right: wait) | who: white car, 34 m right, on Castletown Way, going right to left, 0.0 s from the car's way
  state: At the end of Riverbank Road, at the edge of Castletown Way.
  marking: set 1, names Castletown Way
clear (stop, right: go) | who: white car, 22 m left, on Castletown Way, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 2, names Castletown Way

## 2. castletown-pedestrian (Pedestrian stepping out) | Castletown Road, someone stepping out
said: "Follow the road ahead, please." 14 m before the stop
map: Castletown Road (30) -> Castletown Road (30), goes ahead -11°
approach (moving, right: wait) | who: pedestrian, 50 m ahead, on Castletown Road, going left to right, 0.0 s from the car's way
  state: On Castletown Road.
  marking: set 3
held (stop, right: go) | who: pedestrian, 17 m ahead, on Castletown Road, going left to right, no longer meets the car's way
  state: Stopped short of where the pedestrian crossed.
  marking: set 4

## 3. castletown-pull-up (Pulling up on the left) | Castletown Road, on the straight
said: "Pull up on the left at a convenient place, please." 30 m before the stop
map: Castletown Road (30) -> Castletown Road (30), goes ahead 9°
approach (moving, right: approach)
  state: On Castletown Road.
  marking: set 7
stopped (stop, right: approach)
  state: Stopped at the kerb.
  marking: set 8

## 4. castletown-move-off (Moving off) | Castletown Road, from the kerb
said: "Move off when you're ready, please." 0 m before the stop
map: Castletown Road (30) -> Castletown Road (30), goes ahead 7°
check (stop, right: wait) | who: cyclist, 21 m behind, on Castletown Road, going the car's way, 4.8 s from the car's way
  state: Stopped at the kerb, in Park.
  marking: set 9, names Select Drive
clear (stop, right: go) | who: cyclist, 35 m ahead, on Castletown Road, going the car's way, 0.0 s from the car's way
  state: Still at the kerb.
  marking: set 10, names Select Drive
?? names "Select Drive": not a road in this scene

## 5. wessington-roundabout (Roundabout, ahead (second exit)) | the link from Dene Road at the Wessington Way roundabout, ahead on to Wessington Way
said: "At the roundabout, take the second exit, please." 107 m before the stop
map: Dene Road then (unnamed: unclassified) (30) -> Wessington Way (50), goes left -39°; roundabout at -15 m; no road ahead; passes Fairleigh Road R -37 m, (unnamed: unclassified) L -37 m, Castellian Road L 21 m, Castle View R -100 m, Wessington Way R 4 m
approach (stop, right: wait) | who: grey car, 23 m right, on Wessington Way, going right to left, 4.9 s from the car's way
  state: At the give way line of the roundabout.
  marking: set 37
clear (stop, right: go) | who: grey car, 28 m ahead left, on Wessington Way, going the car's way, 0.0 s from the car's way
  state: Still at the give way line.
  marking: set 38

## 6. wessington-lights (Traffic lights, left turn) | Wessington Way, left at the lights on to Castletown Way
said: "At the lights, turn left, please." 24 m before the stop
map: Wessington Way (50) -> Castletown Way (30), goes left -79°; lights at 28 m; signal crossing at 28 m; ahead goes on: Wessington Way; passes Castletown Way L 41 m, (unnamed: trunk-link) R 41 m
approach (moving, right: wait)
  state: Approaching the lights on Wessington Way. They are red.
  marking: set 45
clear (stop, right: go)
  state: At the stop line. The lights have turned green.
  marking: set 46
?? said only 24 m before the stop

## 7. castletown-way-lights (Traffic lights, left turn) | Castletown Way, left at the lights on to North Hylton Road
said: "At the lights, turn left, please." 23 m before the stop
map: Castletown Way (30) -> North Hylton Road (?), goes left -90°; lights at 27 m; no road ahead; passes North Hylton Road R 35 m
approach (moving, right: wait)
  state: Approaching the lights on Castletown Way. They are red.
  marking: set 45
clear (stop, right: go)
  state: At the stop line. The lights have turned green.
  marking: set 46
?? said only 23 m before the stop
