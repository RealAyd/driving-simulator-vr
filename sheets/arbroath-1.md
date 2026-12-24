# arbroath-1: Arbroath: Westway and Viewfield Road
7 scenarios, 3.3 km. Briefing: Arbroath: Westway and Viewfield Road: scenarios The car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then co

## 1. westway-left (Emerging, left turn) | Leaving the test centre: the end of the test centre's way out, left on to Westway
said: "At the end of the road, turn left, please." 80 m before the stop
map: Driving Test Centre (?) -> Westway (30), goes left -88°; no road ahead; passes Westway L 7 m
approach (stop, right: wait) | who: white car, 29 m right, on Westway, going right to left, 3.0 s from the car's way
  state: At the end of the test centre's way out, at the edge of Westway.
  marking: set 34
clear (stop, right: go) | who: white car, 30 m left, on Westway, going right to left, 0.0 s from the car's way
  state: Still at the give way line.
  marking: set 35

## 2. arbirlot-right (Right turn across oncoming traffic) | Westway, right into Arbirlot Road
said: "Take the next road on the right, please." 110 m before the stop
map: Westway (30) -> Arbirlot Road (30), goes right 86°; ahead goes on: Westway; passes Antiquary Gardens L -82 m, Arbirlot Road R 7 m
approach (stop, right: wait) | who: grey car, 38 m ahead, on Westway, coming towards it, 3.2 s from the car's way
  state: Waiting to turn right into Arbirlot Road.
  marking: set 13
clear (stop, right: go) | who: grey car, 21 m behind, on Westway, coming towards it, no longer meets the car's way
  state: Still waiting to turn right.
  marking: set 14, names Arbirlot Road, Check Arbirlot Road

## 3. arbirlot-pull-up (Pulling up on the left) | Arbirlot Road, on the straight
said: "Pull up on the left at a convenient place, please." 40 m before the stop
map: Arbirlot Road (30) -> Arbirlot Road (30), goes ahead 2°
approach (moving, right: approach)
  state: On Arbirlot Road.
  marking: set 7
stopped (stop, right: approach)
  state: Stopped at the kerb.
  marking: set 8

## 4. arbirlot-move-off (Moving off) | Arbirlot Road, from the kerb
said: "Move off when you're ready, please." 0 m before the stop
map: Arbirlot Road (30) -> Arbirlot Road (30), goes ahead -2°
check (stop, right: wait) | who: cyclist, 21 m behind, on Arbirlot Road, going the car's way, 4.6 s from the car's way
  state: Stopped at the kerb, in Park.
  marking: set 9, names Select Drive
clear (stop, right: go) | who: cyclist, 35 m ahead, on Arbirlot Road, going the car's way, 0.0 s from the car's way
  state: Still at the kerb.
  marking: set 10, names Select Drive
?? names "Select Drive": not a road in this scene

## 5. viewfield-pedestrian (Pedestrian stepping out) | Viewfield Road, someone stepping out
said: "Follow the road ahead, please." 12 m before the stop
map: Viewfield Road (?) -> Salisbury Place (?), goes ahead 0°
approach (moving, right: wait) | who: pedestrian, 50 m ahead, on Viewfield Road, going left to right, 0.0 s from the car's way
  state: On Viewfield Road.
  marking: set 3
held (stop, right: go) | who: pedestrian, 17 m ahead, on Viewfield Road, going left to right, no longer meets the car's way
  state: Stopped short of where the pedestrian crossed.
  marking: set 4

## 6. infirmary-mini (Mini-roundabout, ahead) | Viewfield Road at Infirmary Brae, ahead on to Dundee Road
said: "At the mini-roundabout, follow the road ahead, please." 102 m before the stop
map: Viewfield Road (?) -> Dundee Road (30), goes ahead 20°; mini at 7 m; passes Dundee Road R 7 m, Monkbarns Drive R -72 m, Roseberry Place L -72 m
approach (stop, right: wait) | who: blue car, 29 m ahead, on Dundee Road, coming towards it, 3.0 s from the car's way
  state: At the give way line of the mini-roundabout.
  marking: set 76
clear (stop, right: go) | who: blue car, 24 m ahead left, on Infirmary Brae, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 38

## 7. westway-crossing (Pedestrian crossing) | Westway, the signal crossing
said: "Follow the road ahead, please." 25 m before the stop
map: Dundee Road then Westway (30) -> Westway (30), goes ahead 18°; lights at 41 m; signal crossing at 36 m
approach (moving, right: wait) | who: pedestrian, 46 m ahead, on Westway, going left to right, 2.3 s from the car's way
  state: On Westway, the crossing just ahead.
  marking: set 11
clear (stop, right: go) | who: pedestrian, 13 m ahead right, on Westway, going left to right, no longer meets the car's way
  state: Still at the crossing.
  marking: set 12
