# ullapool-1: Ullapool: Riverside Terrace and Shore Street
8 scenarios, 3.4 km. Briefing: Ullapool: Riverside Terrace and Shore Street: scenarios The car drives itself. At each scenario the scene stops: choose your observations and actions, in order,

## 1. moss-mini (Mini-roundabout, turn left) | Riverside Terrace at Moss Road, left on to Old Moss Road
said: "At the mini-roundabout, turn left, please." 66 m before the stop
map: Riverside Terrace (20) -> Old Moss Road (20), goes left -69°; mini at 15 m; no road ahead; passes Old Moss Road L 15 m, Moss Road R 15 m
approach (stop, right: wait) | who: white car, 26 m right, on Moss Road, going right to left, 3.0 s from the car's way
  state: At the give way line of the mini-roundabout.
  marking: set 31
clear (stop, right: go) | who: white car, 23 m ahead left, on Old Moss Road, going right to left, 0.0 s from the car's way
  state: Still at the give way line.
  marking: set 32

## 2. north-right (Emerging, right turn) | The end of Old Moss Road, right on to North Road
said: "At the end of the road, turn right, please." 97 m before the stop
map: Old Moss Road (20) -> North Road (20), goes right 134°; no road ahead
approach (stop, right: wait) | who: grey car, 31 m right, on North Road, going right to left, 3.3 s from the car's way
  state: At the end of Old Moss Road, at the edge of North Road.
  marking: set 1, names North Road
clear (stop, right: go) | who: grey car, 25 m ahead left, on North Road, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 2, names North Road

## 3. north-pull-up (Pulling up on the left) | North Road, on the straight
said: "Pull up on the left at a convenient place, please." 40 m before the stop
map: North Road (20) -> North Road (20), goes ahead 1°
approach (moving, right: approach)
  state: On North Road.
  marking: set 7
stopped (stop, right: approach)
  state: Stopped at the kerb.
  marking: set 8

## 4. north-move-off (Moving off) | North Road, from the kerb
said: "Move off when you're ready, please." 0 m before the stop
map: North Road (20) -> North Road (20), goes ahead 2°
check (stop, right: wait) | who: cyclist, 21 m behind, on North Road, going the car's way, 4.8 s from the car's way
  state: Stopped at the kerb, in Park.
  marking: set 9, names Select Drive
clear (stop, right: go) | who: cyclist, 35 m ahead, on North Road, going the car's way, 0.0 s from the car's way
  state: Still at the kerb.
  marking: set 10, names Select Drive
?? names "Select Drive": not a road in this scene

## 5. shore-right (Emerging, right turn) | The end of Mill Street, right on to Shore Street
said: "At the end of the road, turn right, please." 99 m before the stop
map: Mill Street (20) -> Shore Street (20), goes right 92°; no road ahead; passes Argyle Street R -12 m, Garve Road L 9 m, Shore Street R 9 m, Royal Park L -82 m
approach (stop, right: wait) | who: blue car, 31 m right, on Shore Street, going right to left, 3.3 s from the car's way
  state: At the end of Mill Street, at the edge of Shore Street.
  marking: set 1, names Shore Street
clear (stop, right: go) | who: blue car, 27 m ahead left, on Garve Road, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 2, names Shore Street

## 6. quay-right (Right turn across oncoming traffic) | Shore Street, right into Quay Street
said: "Take the next road on the right, please." 98 m before the stop
map: Shore Street (20) -> Quay Street (20), goes right 98°; ahead goes on: Shore Street; passes Quay Street R 7 m
approach (stop, right: wait) | who: red car, 38 m ahead, on Shore Street, coming towards it, 3.2 s from the car's way
  state: Waiting to turn right into Quay Street.
  marking: set 13, names Shore Street
clear (stop, right: go) | who: red car, 21 m behind, on Shore Street, coming towards it, no longer meets the car's way
  state: Still waiting to turn right.
  marking: set 14, names Quay Street, Check Quay Street

## 7. terrace-pedestrian (Pedestrian stepping out) | West Terrace, someone stepping out
said: "Follow the road ahead, please." 12 m before the stop
map: West Terrace (20) -> West Terrace (20), goes ahead 2°
approach (moving, right: wait) | who: pedestrian, 50 m ahead, on West Terrace, going left to right, 0.8 s from the car's way
  state: On West Terrace.
  marking: set 3
held (stop, right: go) | who: pedestrian, 17 m ahead, on West Terrace, going left to right, no longer meets the car's way
  state: Stopped short of where the pedestrian crossed.
  marking: set 4

## 8. castle-right (Emerging, right turn) | The end of Castle Terrace, right on to Quay Street
said: "At the end of the road, turn right, please." 96 m before the stop
map: Castle Terrace (20) -> Quay Street (20), goes right 61°; no road ahead; passes Riverside Terrace L 9 m, Quay Street R 9 m
approach (stop, right: wait) | who: black car, 37 m right, on Quay Street, going right to left, 3.3 s from the car's way
  state: At the end of Castle Terrace, at the edge of Quay Street.
  marking: set 1, names Quay Street
clear (stop, right: go) | who: black car, 27 m ahead left, on Riverside Terrace, going the car's way, no longer meets the car's way
  state: Still at the give way line.
  marking: set 2, names Quay Street
