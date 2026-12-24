# ashfield-1: Ashfield: Coxmoor Road and Hamilton Road
8 scenarios, 2.5 km. Briefing: Ashfield: Coxmoor Road and Hamilton Road: scenarios The car drives itself. At each scenario the scene stops: choose your observations and actions, in order, the

## 1. hamilton-mini-left (Mini-roundabout, turn left) | Coxmoor Road at Hamilton Road, left on to Hamilton Road
said: "At the mini-roundabout, turn left, please." 115 m before the stop
map: Coxmoor Road (30) -> Hamilton Road (?), goes left -80°; mini at 12 m; ahead goes on: Coxmoor Road; passes Hamilton Road L 12 m
approach (stop, right: wait) | who: white car, 30 m ahead, on Coxmoor Road, coming towards it, 2.9 s from the car's way
  state: At the give way line of the mini-roundabout.
  marking: set 31
clear (stop, right: go) | who: white car, 23 m ahead left, on Hamilton Road, going right to left, 0.0 s from the car's way
  state: Still at the give way line.
  marking: set 32

## 2. hamilton-pedestrian (Pedestrian stepping out) | Hamilton Road, someone stepping out
said: "Follow the road ahead, please." 12 m before the stop
map: Hamilton Road (?) -> Hamilton Road (?), goes ahead 2°
approach (moving, right: wait) | who: pedestrian, 50 m ahead, on Hamilton Road, going left to right, 0.0 s from the car's way
  state: On Hamilton Road.
  marking: set 3
held (stop, right: go) | who: pedestrian, 17 m ahead, on Hamilton Road, going left to right, no longer meets the car's way
  state: Stopped short of where the pedestrian crossed.
  marking: set 4

## 3. sherwood-way-lights (Traffic lights, ahead) | Hamilton Road, the lights at Sherwood Way South
said: "Follow the road ahead, please." 18 m before the stop
map: Hamilton Road (?) -> Hamilton Road (?), goes ahead 10°; lights at 28 m; passes (unnamed: trunk-link) R 50 m, Sherwood Way South R 50 m
approach (moving, right: wait)
  state: Approaching the lights on Hamilton Road. They are red.
  marking: set 39
clear (stop, right: go)
  state: At the stop line. The lights have turned green.
  marking: set 40
?? names "Sherwood Way": not a road in this scene

## 4. hamilton-roundabout (Roundabout, turn right (third exit)) | Hamilton Road at the Hamilton Road roundabout, right on to Hamilton Road
said: "At the roundabout, take the third exit, please." 39 m before the stop
map: Hamilton Road (?) -> Hamilton Road (?), goes left -167°; roundabout at 1 m; no road ahead
approach (stop, right: wait) | who: grey car, 27 m ahead left, on Hamilton Road, going left to right, 3.1 s from the car's way
  state: At the give way line of the roundabout.
  marking: set 36
clear (stop, right: go) | who: grey car, 33 m ahead right, on Hamilton Road, going left to right, 3.9 s from the car's way
  state: Still at the give way line.
  marking: set 6
?? approach: words say from the right, it is ahead left
?? clear: going is right with the grey car 3.9 s away

## 5. hamilton-pull-up (Pulling up on the left) | Hamilton Road, on the straight
said: "Pull up on the left at a convenient place, please." 30 m before the stop
map: Hamilton Road (?) -> Hamilton Road (?), goes ahead 5°
approach (moving, right: approach)
  state: On Hamilton Road.
  marking: set 7
stopped (stop, right: approach)
  state: Stopped at the kerb.
  marking: set 8

## 6. hamilton-move-off (Moving off) | Hamilton Road, from the kerb
said: "Move off when you're ready, please." 0 m before the stop
map: Hamilton Road (?) -> Hamilton Road (?), goes ahead 1°
check (stop, right: wait) | who: cyclist, 21 m behind, on Hamilton Road, going the car's way, 4.6 s from the car's way
  state: Stopped at the kerb, in Park.
  marking: set 9, names Select Drive
clear (stop, right: go) | who: cyclist, 35 m ahead, on Hamilton Road, going the car's way, 0.0 s from the car's way
  state: Still at the kerb.
  marking: set 10, names Select Drive
?? names "Select Drive": not a road in this scene

## 7. hamilton-mini-right (Mini-roundabout, turn right) | Hamilton Road at Coxmoor Road, right on to Coxmoor Road
said: "At the mini-roundabout, turn right, please." 51 m before the stop
map: Hamilton Road (?) -> Coxmoor Road (30), goes right 79°; mini at 12 m; no road ahead
approach (stop, right: wait) | who: blue car, 29 m ahead right, on Coxmoor Road, going right to left, 3.0 s from the car's way
  state: At the give way line of the mini-roundabout.
  marking: set 77
clear (stop, right: go) | who: blue car, 25 m ahead left, on (unnamed: b6139), going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 6

## 8. coxmoor-pedestrian (Pedestrian stepping out) | Coxmoor Road, someone stepping out
said: "Follow the road ahead, please." 12 m before the stop
map: Coxmoor Road (30) -> Coxmoor Road (30), goes ahead 3°
approach (moving, right: wait) | who: pedestrian, 50 m ahead, on Coxmoor Road, going left to right, 0.0 s from the car's way
  state: On Coxmoor Road.
  marking: set 3
held (stop, right: go) | who: pedestrian, 17 m ahead, on Coxmoor Road, going left to right, no longer meets the car's way
  state: Stopped short of where the pedestrian crossed.
  marking: set 4
