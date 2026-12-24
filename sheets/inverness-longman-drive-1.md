# inverness-longman-drive-1: Inverness (Longman Drive): Longman Drive and Henderson Drive
8 scenarios, 2.4 km. Briefing: Inverness (Longman Drive), Longman Drive and Henderson Drive: scenarios The car drives itself. At each scenario the scene stops: choose your observations and ac

## 1. longman-pedestrian (Pedestrian stepping out) | Longman Drive, someone stepping out
said: "Follow the road ahead, please." 20 m before the stop
map: Longman Drive (20) -> Longman Drive (20), goes ahead -19°
approach (moving, right: wait) | who: pedestrian, 60 m ahead, on Longman Drive, going left to right, 3.8 s from the car's way
  state: On Longman Drive.
  marking: set 3
held (stop, right: go) | who: pedestrian, 21 m ahead, on Longman Drive, going left to right, no longer meets the car's way
  state: Stopped short of where the pedestrian crossed.
  marking: set 4

## 2. longman-right (Emerging, right turn) | The end of the road from the test centre, right on to Longman Drive
said: "At the end of the road, turn right, please." 97 m before the stop
map: Longman Drive (20) -> Longman Drive (20), goes right 81°; no road ahead
approach (stop, right: wait) | who: white car, 31 m right, on Longman Drive, going right to left, 2.9 s from the car's way
  state: At the end of the road from the test centre, at the edge of Longman Drive.
  marking: set 1, names Longman Drive
clear (stop, right: go) | who: white car, 23 m left, on Longman Drive, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 2, names Longman Drive

## 3. henderson-drive-right (Right turn across oncoming traffic) | Longman Drive, right into Henderson Drive
said: "Take the next road on the right, please." 60 m before the stop
map: Longman Drive (20) -> Henderson Drive (20), goes right 90°; ahead goes on: Longman Drive; passes Henderson Drive R 7 m
approach (stop, right: wait) | who: blue car, 37 m ahead, on Longman Drive, coming towards it, 2.8 s from the car's way
  state: Waiting on Longman Drive to turn right into Henderson Drive.
  marking: set 13, names Longman Drive
clear (stop, right: go) | who: blue car, 21 m behind, on Longman Drive, coming towards it, no longer meets the car's way
  state: Still waiting to turn right.
  marking: set 14, names Henderson Drive, Check Henderson Drive

## 4. henderson-pedestrian (Pedestrian stepping out) | Henderson Drive, someone stepping out
said: "Follow the road ahead, please." 20 m before the stop
map: Henderson Drive (20) -> Henderson Drive (20), goes ahead 0°
approach (moving, right: wait) | who: pedestrian, 60 m ahead, on Henderson Drive, going left to right, 3.8 s from the car's way
  state: On Henderson Drive.
  marking: set 3
held (stop, right: go) | who: pedestrian, 21 m ahead, on Henderson Drive, going left to right, no longer meets the car's way
  state: Stopped short of where the pedestrian crossed.
  marking: set 4

## 5. lotland-right (Emerging, right turn) | The end of Henderson Road, right on to Lotland Street
said: "At the end of the road, turn right, please." 67 m before the stop
map: Henderson Road (20) -> Lotland Street (20), goes right 74°; no road ahead; passes Lotland Street R 8 m
approach (stop, right: wait) | who: black car, 31 m right, on Lotland Street, going right to left, 2.8 s from the car's way
  state: At the end of Henderson Road, at the edge of Lotland Street.
  marking: set 1, names Lotland Street
clear (stop, right: go) | who: black car, 25 m ahead left, on Lotland Street, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 2, names Lotland Street

## 6. longman-return-right (Emerging, right turn) | The end of Lotland Street, right on to Longman Drive
said: "At the end of the road, turn right, please." 67 m before the stop
map: Lotland Street (20) -> Longman Drive (30), goes right 111°; no road ahead; passes Longman Drive R 8 m, Cromwell Road L 8 m
approach (stop, right: wait) | who: orange car, 30 m right, on Longman Drive, going right to left, 2.9 s from the car's way
  state: At the end of Lotland Street, at the edge of Longman Drive.
  marking: set 1, names Longman Drive
clear (stop, right: go) | who: orange car, 23 m left, on Cromwell Road, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 2, names Longman Drive

## 7. longman-drive-pull-up (Pulling up on the left) | Longman Drive, on the straight
said: "Pull up on the left at a convenient place, please." 75 m before the stop
map: Longman Drive (30) -> Longman Drive (30), goes ahead 4°
approach (moving, right: approach)
  state: On Longman Drive.
  marking: set 7
stopped (stop, right: approach)
  state: Stopped at the kerb.
  marking: set 8

## 8. longman-drive-move-off (Moving off) | Longman Drive, from the kerb
said: "Move off when you're ready, please." 0 m before the stop
map: Longman Drive (30) -> Longman Drive (30), goes ahead 0°
check (stop, right: wait) | who: cyclist, 18 m behind, on Longman Drive, going the car's way, 4.3 s from the car's way
  state: Stopped at the kerb, in Park.
  marking: set 9, names Select Drive
clear (stop, right: go) | who: cyclist, 32 m ahead, on Longman Drive, going the car's way, 0.0 s from the car's way
  state: Still at the kerb.
  marking: set 10, names Select Drive
?? names "Select Drive": not a road in this scene
