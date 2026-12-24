# ipswich-1: Ipswich: Central Avenue and Ransomes Way
8 scenarios, 2.6 km. Briefing: Ipswich: Central Avenue and Ransomes Way: scenarios The car drives itself. At each scenario the scene stops: choose your observations and actions, in order, the

## 1. central-pedestrian (Pedestrian stepping out) | Central Avenue, someone stepping out
said: "Follow the road ahead, please." 2 m before the stop
map: Central Avenue (30) -> Central Avenue (30), goes right 102°; roundabout at -21 m; no road ahead
approach (moving, right: wait) | who: pedestrian, 55 m ahead right, on Central Avenue, going left to right, 0.0 s from the car's way
  state: On Central Avenue.
  marking: set 3
held (stop, right: go) | who: pedestrian, 17 m ahead, on Central Avenue, going left to right, no longer meets the car's way
  state: Stopped short of where the pedestrian crossed.
  marking: set 4
?? says ahead, the car goes right (102°)

## 2. central-pull-up (Pulling up on the left) | Central Avenue, on the straight
said: "Pull up on the left at a convenient place, please." 45 m before the stop
map: Central Avenue (30) -> Central Avenue (30), goes ahead 1°
approach (moving, right: approach)
  state: On Central Avenue.
  marking: set 7
stopped (stop, right: approach)
  state: Stopped at the kerb.
  marking: set 8

## 3. central-move-off (Moving off) | Central Avenue, from the kerb
said: "Move off when you're ready, please." 0 m before the stop
map: Central Avenue (30) -> Central Avenue (30), goes ahead 0°
check (stop, right: wait) | who: cyclist, 22 m behind, on Central Avenue, going the car's way, 4.9 s from the car's way
  state: Stopped at the kerb, in Park.
  marking: set 9, names Select Drive
clear (stop, right: go) | who: cyclist, 35 m ahead, on Central Avenue, going the car's way, 0.0 s from the car's way
  state: Still at the kerb.
  marking: set 10, names Select Drive
?? names "Select Drive": not a road in this scene

## 4. central-west-pedestrian (Pedestrian stepping out) | Central Avenue, someone stepping out
said: "Follow the road ahead, please." 12 m before the stop
map: Central Avenue (30) -> Ransomes Way (30), goes ahead -30°
approach (moving, right: wait) | who: pedestrian, 58 m ahead, on Central Avenue, going left to right, 0.0 s from the car's way
  state: On Central Avenue.
  marking: set 3
held (stop, right: go) | who: pedestrian, 17 m ahead, on Central Avenue, going left to right, no longer meets the car's way
  state: Stopped short of where the pedestrian crossed.
  marking: set 4

## 5. foxtail-mini (Mini-roundabout, left turn) | Bluestem Road at the Foxtail Road mini-roundabout, left to stay on Bluestem Road
said: "At the mini-roundabout, turn left, please." 80 m before the stop
map: Bluestem Road (30) -> Bluestem Road (30), goes left -89°; mini at 9 m; no road ahead; passes Foxtail Road R 9 m
approach (stop, right: wait) | who: black car, 31 m right, on Foxtail Road, going right to left, no longer meets the car's way
  state: At the give way line of the mini-roundabout.
  marking: set 47
clear (stop, right: go) | who: black car, 24 m behind, on Bluestem Road, coming towards it, no longer meets the car's way
  state: Still at the give way line.
  marking: set 32
?? approach: waiting is right, but the black car never comes to the car's way

## 6. bluestem-pedestrian (Pedestrian stepping out) | Bluestem Road, someone stepping out
said: "Follow the road ahead, please." 12 m before the stop
map: Bluestem Road (30) -> Bluestem Road (30), goes ahead -6°
approach (moving, right: wait) | who: pedestrian, 58 m ahead, on Bluestem Road, going left to right, 0.0 s from the car's way
  state: On Bluestem Road.
  marking: set 3
held (stop, right: go) | who: pedestrian, 17 m ahead, on Bluestem Road, going left to right, no longer meets the car's way
  state: Stopped short of where the pedestrian crossed.
  marking: set 4

## 7. bluestem-east-pedestrian (Pedestrian stepping out) | Bluestem Road, someone stepping out
said: "Follow the road ahead, please." 12 m before the stop
map: Bluestem Road (30) -> Bluestem Road (30), goes ahead 3°
approach (moving, right: wait) | who: pedestrian, 58 m ahead, on Bluestem Road, going left to right, 1.5 s from the car's way
  state: On Bluestem Road.
  marking: set 3
held (stop, right: go) | who: pedestrian, 16 m ahead, on Bluestem Road, going left to right, no longer meets the car's way
  state: Stopped short of where the pedestrian crossed.
  marking: set 4

## 8. bluestem-north-pedestrian (Pedestrian stepping out) | Bluestem Road, someone stepping out
said: "Follow the road ahead, please." 12 m before the stop
map: Bluestem Road (30) -> Bluestem Road (30), goes left -46°; no road ahead
approach (moving, right: wait) | who: pedestrian, 57 m ahead, on Bluestem Road, going left to right, 0.0 s from the car's way
  state: On Bluestem Road.
  marking: set 3
held (stop, right: go) | who: pedestrian, 17 m ahead, on Bluestem Road, going left to right, no longer meets the car's way
  state: Stopped short of where the pedestrian crossed.
  marking: set 4
?? says ahead, the car goes left (-46°)
