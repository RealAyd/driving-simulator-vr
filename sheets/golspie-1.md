# golspie-1: Golspie: Back Road and Main Street
8 scenarios, 3.4 km. Briefing: Golspie: Back Road and Main Street: scenarios The car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then conf

## 1. back-right (Right turn across oncoming traffic) | Station Road, right into Back Road
said: "Take the next road on the right, please." 100 m before the stop
map: Station Road (20) -> Back Road (20), goes right 96°; ahead goes on: Station Road; passes Alistair Road L -74 m, Back Road R 7 m
approach (stop, right: wait) | who: white car, 36 m ahead, on Station Road, coming towards it, 3.2 s from the car's way
  state: Waiting to turn right into Back Road.
  marking: set 13, names Station Road
clear (stop, right: go) | who: white car, 21 m behind, on Station Road, coming towards it, no longer meets the car's way
  state: Still waiting to turn right.
  marking: set 14, names Back Road, Check Back Road

## 2. back-pull-up (Pulling up on the left) | Back Road, on the straight
said: "Pull up on the left at a convenient place, please." 40 m before the stop
map: Back Road (20) -> Back Road (20), goes ahead 1°
approach (moving, right: approach)
  state: On Back Road.
  marking: set 7
stopped (stop, right: approach)
  state: Stopped at the kerb.
  marking: set 8

## 3. back-move-off (Moving off) | Back Road, from the kerb
said: "Move off when you're ready, please." 0 m before the stop
map: Back Road (20) -> Back Road (20), goes ahead 14°
check (stop, right: wait) | who: cyclist, 21 m behind, on Back Road, going the car's way, 5.1 s from the car's way
  state: Stopped at the kerb, in Park.
  marking: set 9, names Select Drive
clear (stop, right: go) | who: cyclist, 35 m ahead, on Back Road, going the car's way, 0.0 s from the car's way
  state: Still at the kerb.
  marking: set 10, names Select Drive
?? names "Select Drive": not a road in this scene

## 4. back-pedestrian (Pedestrian stepping out) | Back Road, someone stepping out
said: "Follow the road ahead, please." 12 m before the stop
map: Back Road (20) -> Back Road (20), goes ahead 7°
approach (moving, right: wait) | who: pedestrian, 50 m ahead, on Back Road, going left to right, 0.0 s from the car's way
  state: On Back Road.
  marking: set 3
held (stop, right: go) | who: pedestrian, 17 m ahead, on Back Road, going left to right, no longer meets the car's way
  state: Stopped short of where the pedestrian crossed.
  marking: set 4

## 5. main-right (Emerging, right turn) | The end of Back Road, right on to Main Street
said: "At the end of the road, turn right, please." 98 m before the stop
map: Back Road (20) -> Main Street (20), goes right 118°; no road ahead
approach (stop, right: wait) | who: grey car, 32 m right, on Main Street, going right to left, 3.3 s from the car's way
  state: At the end of Back Road, at the edge of Main Street.
  marking: set 1, names Main Street
clear (stop, right: go) | who: grey car, 24 m left, on Main Street, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 2, names Main Street

## 6. main-crossing (Pedestrian crossing) | Main Street, the signal crossing
said: "Follow the road ahead, please." 25 m before the stop
map: Main Street (20) -> Main Street (20), goes ahead 2°; lights at 40 m; signal crossing at 37 m; passes Fountain Road R 68 m
approach (moving, right: wait) | who: pedestrian, 46 m ahead, on Main Street, going left to right, 2.3 s from the car's way
  state: On Main Street, the crossing just ahead.
  marking: set 11
clear (stop, right: go) | who: pedestrian, 12 m ahead right, on Main Street, going left to right, no longer meets the car's way
  state: Still at the crossing.
  marking: set 12

## 7. main-pedestrian (Pedestrian stepping out) | Main Street, someone stepping out
said: "Follow the road ahead, please." 12 m before the stop
map: Main Street (20) -> Main Street (20), goes ahead 26°
approach (moving, right: wait) | who: pedestrian, 50 m ahead, on Main Street, going left to right, 0.0 s from the car's way
  state: On Main Street.
  marking: set 3
held (stop, right: go) | who: pedestrian, 17 m ahead, on Main Street, going left to right, no longer meets the car's way
  state: Stopped short of where the pedestrian crossed.
  marking: set 4

## 8. seaforth-right (Emerging, right turn) | The end of Seaforth Road, right on to Main Street
said: "At the end of the road, turn right, please." 98 m before the stop
map: Seaforth Road (20) -> Main Street (20), goes right 94°; no road ahead; passes (unnamed: residential) R -32 m
approach (stop, right: wait) | who: blue car, 33 m right, on Main Street, going right to left, 3.3 s from the car's way
  state: At the end of Seaforth Road, at the edge of Main Street.
  marking: set 1, names Main Street
clear (stop, right: go) | who: blue car, 23 m left, on Main Street, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 2, names Main Street
