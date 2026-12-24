# armagh-1: Armagh: Hamiltonsbawn Road and Barrack Hill
7 scenarios, 2.0 km. Briefing: Armagh: Hamiltonsbawn Road and Barrack Hill: scenarios The car drives itself. At each scenario the scene stops: choose your observations and actions, in order, 

## 1. hamiltonsbawn-pedestrian (Pedestrian stepping out) | Hamiltonsbawn Road, someone stepping out
said: "Follow the road ahead, please." 12 m before the stop
map: Hamiltonsbawn Road (30) -> Hamiltonsbawn Road (30), goes ahead -3°
approach (moving, right: wait) | who: pedestrian, 50 m ahead, on Hamiltonsbawn Road, going left to right, 0.0 s from the car's way
  state: On Hamiltonsbawn Road.
  marking: set 3
held (stop, right: go) | who: pedestrian, 17 m ahead, on Hamiltonsbawn Road, going left to right, no longer meets the car's way
  state: Stopped short of where the pedestrian crossed.
  marking: set 4

## 2. barrack-hill-crossing (Pedestrian crossing) | Barrack Hill, the signal crossing
said: "Follow the road ahead, please." 18 m before the stop
map: Hamiltonsbawn Road (30) -> Barrack Hill (30), goes ahead -13°; lights at 40 m; signal crossing at 36 m; passes Drumadd Terrace R 24 m, Ballynahone Avenue L 17 m
approach (moving, right: wait) | who: pedestrian, 48 m ahead, on Barrack Hill, going left to right, 2.3 s from the car's way
  state: On Barrack Hill, the crossing just ahead.
  marking: set 11
clear (stop, right: go) | who: pedestrian, 15 m ahead right, on Barrack Hill, going left to right, no longer meets the car's way
  state: Still at the crossing.
  marking: set 12

## 3. barrack-hill-pull-up (Pulling up on the left) | Barrack Hill, on the straight
said: "Pull up on the left at a convenient place, please." 30 m before the stop
map: Barrack Hill (30) -> Barrack Hill (30), goes ahead 0°
approach (moving, right: approach)
  state: On Barrack Hill.
  marking: set 7
stopped (stop, right: approach)
  state: Stopped at the kerb.
  marking: set 8

## 4. barrack-hill-move-off (Moving off) | Barrack Hill, from the kerb
said: "Move off when you're ready, please." 0 m before the stop
map: Barrack Hill (30) -> Barrack Hill (30), goes ahead 1°
check (stop, right: wait) | who: cyclist, 21 m behind, on Barrack Hill, going the car's way, 4.8 s from the car's way
  state: Stopped at the kerb, in Park.
  marking: set 9, names Select Drive
clear (stop, right: go) | who: cyclist, 35 m ahead, on Barrack Hill, going the car's way, 0.0 s from the car's way
  state: Still at the kerb.
  marking: set 10, names Select Drive
?? names "Select Drive": not a road in this scene

## 5. georges-right (Emerging, right turn) | The end of Georges Street, right on to Barrack Hill
said: "At the end of the road, turn right, please." 41 m before the stop
map: Georges Street (30) -> Barrack Hill (30), goes right 107°; ahead goes on: (unnamed: secondary-link); passes Barrack Hill R 8 m, (unnamed: secondary-link) L 8 m
approach (stop, right: wait) | who: white car, 33 m right, on Barrack Hill, going right to left, 3.3 s from the car's way
  state: At the end of Georges Street, at the edge of Barrack Hill.
  marking: set 1, names Barrack Hill
clear (stop, right: go) | who: white car, 25 m ahead left, on Gaol Square, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 2, names Barrack Hill
?? says "end of the road": a road goes on ahead ((unnamed: secondary-link))

## 6. barrack-hill-pedestrian (Pedestrian stepping out) | Barrack Hill, someone stepping out
said: "Follow the road ahead, please." 12 m before the stop
map: Barrack Hill (30) -> Barrack Hill (30), goes ahead 18°
approach (moving, right: wait) | who: pedestrian, 50 m ahead, on Barrack Hill, going left to right, 0.0 s from the car's way
  state: On Barrack Hill.
  marking: set 3
held (stop, right: go) | who: pedestrian, 17 m ahead, on Barrack Hill, going left to right, no longer meets the car's way
  state: Stopped short of where the pedestrian crossed.
  marking: set 4

## 7. hamiltonsbawn-pedestrian-back (Pedestrian stepping out) | Hamiltonsbawn Road, someone stepping out
said: "Follow the road ahead, please." 13 m before the stop
map: Barrack Hill then Hamiltonsbawn Road (30) -> Hamiltonsbawn Road (30), goes ahead 17°; passes Drumadd Terrace L 6 m, Ballynahone Avenue R 13 m
approach (moving, right: wait) | who: pedestrian, 50 m ahead, on Hamiltonsbawn Road, going left to right, 0.0 s from the car's way
  state: On Hamiltonsbawn Road.
  marking: set 3
held (stop, right: go) | who: pedestrian, 17 m ahead, on Hamiltonsbawn Road, going left to right, no longer meets the car's way
  state: Stopped short of where the pedestrian crossed.
  marking: set 4
