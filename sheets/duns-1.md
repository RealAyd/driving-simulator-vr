# duns-1: Duns: Tannage Brae and Bridgend
8 scenarios, 3.5 km. Briefing: Duns: Tannage Brae and Bridgend: scenarios The car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm

## 1. newtown-pull-up (Pulling up on the left) | Newtown Street, on the straight
said: "Pull up on the left at a convenient place, please." 35 m before the stop
map: Newtown Street (20) -> Newtown Street (20), goes ahead 2°; passes Gourlay's Wynd L -23 m, Willis Wynd R -23 m; near: end of Gourlay's Wynd 23 m, end of Willis Wynd 23 m
approach (moving, right: approach)
  state: On Newtown Street.
  marking: set 7
stopped (stop, right: approach)
  state: Stopped at the kerb.
  marking: set 8

## 2. newtown-move-off (Moving off) | Newtown Street, from the kerb
said: "Move off when you're ready, please." 0 m before the stop
map: Newtown Street (20) -> Newtown Street (20), goes ahead -6°
check (stop, right: wait) | who: cyclist, 21 m behind, on Newtown Street, going the car's way, 4.6 s from the car's way
  state: Stopped at the kerb, in Park.
  marking: set 9, names Select Drive
clear (stop, right: go) | who: cyclist, 35 m ahead, on Newtown Street, going the car's way, 0.0 s from the car's way
  state: Still at the kerb.
  marking: set 10, names Select Drive
?? names "Select Drive": not a road in this scene

## 3. tannage-right (Right turn across oncoming traffic) | Teindhill Green, right into Tannage Brae
said: "Take the next road on the right, please." 95 m before the stop
map: Teindhill Green (20) -> Tannage Brae (20), goes right 107°; ahead goes on: Preston Road; passes Tannage Brae R 7 m, Preston Road L 7 m
approach (stop, right: wait) | who: white car, 38 m ahead, on Preston Road, coming towards it, 3.2 s from the car's way
  state: Waiting to turn right into Tannage Brae.
  marking: set 13
clear (stop, right: go) | who: white car, 21 m behind, on Teindhill Green, coming towards it, no longer meets the car's way
  state: Still waiting to turn right.
  marking: set 14, names Tannage Brae, Check Tannage Brae

## 4. currie-left (Emerging, left turn) | The end of Easter Street, left on to Currie Street
said: "At the end of the road, turn left, please." 100 m before the stop
map: Easter Street (20) -> Currie Street (20), goes left -88°; ahead goes on: Easter Street; passes Currie Street L 8 m
approach (stop, right: wait) | who: grey car, 28 m right, on Currie Street, going right to left, 3.0 s from the car's way
  state: At the end of Easter Street, at the edge of Currie Street.
  marking: set 34, names Currie Street
clear (stop, right: go) | who: grey car, 31 m left, on Currie Street, going right to left, 0.0 s from the car's way
  state: Still at the give way line.
  marking: set 35, names Currie Street
?? says "end of the road": a road goes on ahead (Easter Street)

## 5. berrywell-right (Right turn across oncoming traffic) | Bridgend, right into Berrywell Drive
said: "Take the next road on the right, please." 102 m before the stop
map: Bridgend (20) -> Berrywell Drive (20), goes right 107°; ahead goes on: Bridgend; passes Berrywell Drive R 7 m
approach (stop, right: wait) | who: blue car, 38 m ahead, on Bridgend, coming towards it, 3.2 s from the car's way
  state: Waiting to turn right into Berrywell Drive.
  marking: set 13
clear (stop, right: go) | who: blue car, 21 m behind, on Bridgend, coming towards it, no longer meets the car's way
  state: Still waiting to turn right.
  marking: set 14, names Berrywell Drive, Check Berrywell Drive

## 6. winterfield-pedestrian (Pedestrian stepping out) | Winterfield Gardens, someone stepping out
said: "Follow the road ahead, please." 12 m before the stop
map: Winterfield Gardens (20) -> Winterfield Gardens (20), goes ahead 0°
approach (moving, right: wait) | who: pedestrian, 50 m ahead, on Winterfield Gardens, going left to right, 0.0 s from the car's way
  state: On Winterfield Gardens.
  marking: set 3
held (stop, right: go) | who: pedestrian, 17 m ahead, on Winterfield Gardens, going left to right, no longer meets the car's way
  state: Stopped short of where the pedestrian crossed.
  marking: set 4

## 7. station-mini (Mini-roundabout, turn right) | Bridgend at Station Road, right on to Currie Street
said: "At the mini-roundabout, turn right, please." 89 m before the stop
map: Bridgend (20) -> Currie Street (20), goes right 86°; mini at 25 m; no road ahead; passes Bridgend R 25 m, Currie Street L 25 m
approach (stop, right: wait) | who: red car, 38 m ahead right, on Currie Street, going right to left, 4.3 s from the car's way
  state: At the give way line of the mini-roundabout.
  marking: set 77
clear (stop, right: go) | who: red car, 12 m ahead left, on Station Road, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 6

## 8. new-road-right (Emerging, right turn) | The end of Langtongate, right on to New Road
said: "At the end of the road, turn right, please." 102 m before the stop
map: Langtongate (20) -> New Road (20), goes right 113°; no road ahead; passes (unnamed: a6105) L 9 m, Earlsmeadow L -24 m, New Road R 9 m
approach (stop, right: wait) | who: black car, 35 m right, on New Road, going right to left, 3.3 s from the car's way
  state: At the end of Langtongate, at the edge of New Road.
  marking: set 1, names New Road
clear (stop, right: go) | who: black car, 23 m left, on (unnamed: a6105), going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 2, names New Road
