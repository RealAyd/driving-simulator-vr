# berwick-on-tweed-1: Berwick-On-Tweed: Cornhill Road and Cemetery Lane
8 scenarios, 5.4 km. Briefing: Berwick-On-Tweed: Cornhill Road and Cemetery Lane: scenarios The car drives itself. At each scenario the scene stops: choose your observations and actions, in o

## 1. northumberland-crossing (Pedestrian crossing) | Northumberland Road, the signal crossing
said: "Follow the road ahead, please." 32 m before the stop
map: Northumberland Road (30) -> Northumberland Road (30), goes right 69°; lights at 41 m; signal crossing at 38 m; roundabout at 5 m; no road ahead
approach (moving, right: wait) | who: pedestrian, 42 m ahead, on Northumberland Road, going left to right, 2.3 s from the car's way
  state: On Northumberland Road, the crossing just ahead.
  marking: set 11
clear (stop, right: go) | who: pedestrian, 13 m ahead right, on Northumberland Road, going left to right, no longer meets the car's way
  state: Still at the crossing.
  marking: set 12
?? says ahead, the car goes right (69°)

## 2. ord-mini (Mini-roundabout, ahead) | Ord Drive at the mini-roundabout, ahead on to Ord Drive
said: "At the mini-roundabout, follow the road ahead, please." 83 m before the stop
map: Ord Drive (?) -> Ord Drive (?), goes ahead 1°; mini at 13 m
approach (stop, right: wait) | who: white car, 32 m ahead, on Ord Drive, coming towards it, 2.9 s from the car's way
  state: At the give way line of the mini-roundabout.
  marking: set 76
clear (stop, right: go) | who: white car, 24 m ahead left, on (unnamed: unclassified), going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 38

## 3. cornhill-roundabout (Roundabout, turn left (first exit)) | Ord Drive at the roundabout, left on to Cornhill Road
said: "At the roundabout, take the first exit, please." 102 m before the stop
map: Ord Drive (?) -> Cornhill Road (30), goes left -37°; roundabout at -3 m; ahead goes on: (unnamed: a698); passes Cornhill Road L 20 m, (unnamed: a698) R 2 m
approach (stop, right: wait) | who: grey car, 24 m right, on (unnamed: a698), coming towards it, 3.1 s from the car's way
  state: At the give way line of the roundabout.
  marking: set 41
clear (stop, right: go) | who: grey car, 22 m ahead, on Cornhill Road, going the car's way, 0.0 s from the car's way
  state: Still at the give way line.
  marking: set 32

## 4. cornhill-pull-up (Pulling up on the left) | Cornhill Road, on the straight
said: "Pull up on the left at a convenient place, please." 21 m before the stop
map: Cornhill Road (30) -> Cornhill Road (30), goes ahead 2°; near: bus stop The Pastures 8 m, bus stop The Pastures 24 m
approach (moving, right: approach)
  state: On Cornhill Road.
  marking: set 7
stopped (stop, right: approach)
  state: Stopped at the kerb.
  marking: set 8
?? said only 21 m before the stop

## 5. cornhill-move-off (Moving off) | Cornhill Road, from the kerb
said: "Move off when you're ready, please." 0 m before the stop
map: Cornhill Road (30) -> Cornhill Road (30), goes ahead -2°; near: bus stop The Pastures 30 m
check (stop, right: wait) | who: cyclist, 21 m behind, on Cornhill Road, going the car's way, 4.8 s from the car's way
  state: Stopped at the kerb, in Park.
  marking: set 9, names Select Drive
clear (stop, right: go) | who: cyclist, 35 m ahead, on Cornhill Road, going the car's way, 0.0 s from the car's way
  state: Still at the kerb.
  marking: set 10, names Select Drive
?? names "Select Drive": not a road in this scene

## 6. etal-right (Emerging, right turn) | The end of Cornhill Road, right on to Etal Road
said: "At the end of the road, turn right, please." 82 m before the stop
map: Cornhill Road (30) -> Etal Road (30), goes right 99°; no road ahead; passes Etal Road R 7 m
approach (stop, right: wait) | who: blue car, 33 m right, on Etal Road, going right to left, 3.3 s from the car's way
  state: At the end of Cornhill Road, at the edge of Etal Road.
  marking: set 1, names Etal Road
clear (stop, right: go) | who: blue car, 23 m ahead left, on Etal Road, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 2, names Etal Road

## 7. etal-pedestrian (Pedestrian stepping out) | Etal Road, someone stepping out
said: "Follow the road ahead, please." 12 m before the stop
map: Etal Road (30) -> Etal Road (30), goes ahead -1°; passes Mansefield Road R 30 m
approach (moving, right: wait) | who: pedestrian, 50 m ahead, on Etal Road, going left to right, 0.0 s from the car's way
  state: On Etal Road.
  marking: set 3
held (stop, right: go) | who: pedestrian, 17 m ahead, on Etal Road, going left to right, no longer meets the car's way
  state: Stopped short of where the pedestrian crossed.
  marking: set 4

## 8. northumberland-left (Emerging, left turn) | The end of Cemetery Lane, left on to Northumberland Road
said: "At the end of the road, turn left, please." 83 m before the stop
map: Cemetery Lane (30) -> Northumberland Road (30), goes left -95°; no road ahead; passes Sunnyside Mews L -70 m
approach (stop, right: wait) | who: red car, 29 m right, on Northumberland Road, going right to left, 3.0 s from the car's way
  state: At the end of Cemetery Lane, at the edge of Northumberland Road.
  marking: set 34, names Northumberland Road
clear (stop, right: go) | who: red car, 30 m left, on Northumberland Road, going right to left, 0.0 s from the car's way
  state: Still at the give way line.
  marking: set 35, names Northumberland Road
