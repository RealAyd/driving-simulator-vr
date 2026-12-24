# norwich-peachman-way-1: Norwich (Peachman Way): Cranley Road, Broadland Way and Peachman Way
8 scenarios, 3.3 km. Briefing: Norwich (Peachman Way): Cranley Road, Broadland Way and Peachman Way: scenarios The car drives itself. At each scenario the scene stops: choose your observation

## 1. cranley-pedestrian (Pedestrian stepping out) | Cranley Road, someone stepping out
said: "Follow the road ahead, please." 12 m before the stop
map: Cranley Road (30) -> Cranley Road (30), goes ahead 17°
approach (moving, right: wait) | who: pedestrian, 58 m ahead, on Cranley Road, going left to right, 0.0 s from the car's way
  state: On Cranley Road.
  marking: set 3
held (stop, right: go) | who: pedestrian, 17 m ahead, on Cranley Road, going left to right, no longer meets the car's way
  state: Stopped short of where the pedestrian crossed.
  marking: set 4

## 2. broadland-pull-up (Pulling up on the left) | Broadland Way, on the straight
said: "Pull up on the left at a convenient place, please." 45 m before the stop
map: Broadland Way (40) -> Broadland Way (40), goes ahead 0°
approach (moving, right: approach)
  state: On Broadland Way.
  marking: set 7
stopped (stop, right: approach)
  state: Stopped at the kerb.
  marking: set 8

## 3. broadland-move-off (Moving off) | Broadland Way, from the kerb
said: "Move off when you're ready, please." 0 m before the stop
map: Broadland Way (40) -> Broadland Way (40), goes ahead 0°
check (stop, right: wait) | who: cyclist, 22 m behind, on Broadland Way, going the car's way, 4.9 s from the car's way
  state: Stopped at the kerb, in Park.
  marking: set 9, names Select Drive
clear (stop, right: go) | who: cyclist, 35 m ahead, on Broadland Way, going the car's way, 0.0 s from the car's way
  state: Still at the kerb.
  marking: set 10, names Select Drive
?? names "Select Drive": not a road in this scene

## 4. maple-pedestrian (Pedestrian stepping out) | Maple Way, someone stepping out
said: "Follow the road ahead, please." 12 m before the stop
map: Maple Way (30) -> Maple Way (30), goes ahead 8°
approach (moving, right: wait) | who: pedestrian, 58 m ahead, on Maple Way, going left to right, 0.0 s from the car's way
  state: On Maple Way.
  marking: set 3
held (stop, right: go) | who: pedestrian, 17 m ahead, on Maple Way, going left to right, no longer meets the car's way
  state: Stopped short of where the pedestrian crossed.
  marking: set 4

## 5. maple-north-pedestrian (Pedestrian stepping out) | Maple Way, someone stepping out
said: "Follow the road ahead, please." 12 m before the stop
map: Maple Way (30) -> Maple Way (30), goes ahead -14°
approach (moving, right: wait) | who: pedestrian, 58 m ahead, on Maple Way, going left to right, 0.0 s from the car's way
  state: On Maple Way.
  marking: set 3
held (stop, right: go) | who: pedestrian, 17 m ahead, on Maple Way, going left to right, no longer meets the car's way
  state: Stopped short of where the pedestrian crossed.
  marking: set 4

## 6. poppy-pedestrian (Pedestrian stepping out) | Poppy Way, someone stepping out
said: "Follow the road ahead, please." 12 m before the stop
map: Poppy Way (40) -> Poppy Way (40), goes ahead 3°
approach (moving, right: wait) | who: pedestrian, 58 m ahead, on Poppy Way, going left to right, 0.0 s from the car's way
  state: On Poppy Way.
  marking: set 3
held (stop, right: go) | who: pedestrian, 17 m ahead, on Poppy Way, going left to right, no longer meets the car's way
  state: Stopped short of where the pedestrian crossed.
  marking: set 4

## 7. peachman-pedestrian (Pedestrian stepping out) | Peachman Way, someone stepping out
said: "Follow the road ahead, please." 12 m before the stop
map: Peachman Way (30) -> Peachman Way (30), goes right 36°; no road ahead
approach (moving, right: wait) | who: pedestrian, 58 m ahead, on Peachman Way, going left to right, 0.0 s from the car's way
  state: On Peachman Way.
  marking: set 3
held (stop, right: go) | who: pedestrian, 16 m ahead, on Peachman Way, going left to right, no longer meets the car's way
  state: Stopped short of where the pedestrian crossed.
  marking: set 4
?? says ahead, the car goes right (36°)

## 8. peachman-north-pedestrian (Pedestrian stepping out) | Peachman Way, someone stepping out
said: "Follow the road ahead, please." 12 m before the stop
map: Peachman Way (30) -> Peachman Way (30), goes ahead -1°
approach (moving, right: wait) | who: pedestrian, 58 m ahead, on Peachman Way, going left to right, 0.0 s from the car's way
  state: On Peachman Way.
  marking: set 3
held (stop, right: go) | who: pedestrian, 17 m ahead, on Peachman Way, going left to right, no longer meets the car's way
  state: Stopped short of where the pedestrian crossed.
  marking: set 4
