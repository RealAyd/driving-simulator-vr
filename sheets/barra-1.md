# barra-1: Barra: Castlebay and Rathad na Horgh
8 scenarios, 2.6 km. Briefing: Barra: Castlebay and Rathad na Horgh: scenarios The car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then co

## 1. square-pull-up (Pulling up on the left) | The Square, on the straight
said: "Pull up on the left at a convenient place, please." 40 m before the stop
map: The Square (30) -> The Square (30), goes ahead -19°
approach (moving, right: approach)
  state: On The Square.
  marking: set 7
stopped (stop, right: approach)
  state: Stopped at the kerb.
  marking: set 8
?? names "Square": not a road in this scene

## 2. square-move-off (Moving off) | The Square, from the kerb
said: "Move off when you're ready, please." 0 m before the stop
map: The Square (30) -> The Square (30), goes ahead 0°
check (stop, right: wait) | who: cyclist, 21 m behind, on The Square, going the car's way, 4.8 s from the car's way
  state: Stopped at the kerb, in Park.
  marking: set 9, names Select Drive
clear (stop, right: go) | who: cyclist, 35 m ahead, on The Square, going the car's way, 0.0 s from the car's way
  state: Still at the kerb.
  marking: set 10, names Select Drive
?? names "Square": not a road in this scene
?? names "Select Drive": not a road in this scene

## 3. horgh-pedestrian (Pedestrian stepping out) | Rathad na Horgh, someone stepping out
said: "Follow the road ahead, please." 12 m before the stop
map: Rathad na Horgh (?) -> Rathad na Horgh (?), goes right 61°; no road ahead; passes Corran Cismaol R 84 m
approach (moving, right: wait) | who: pedestrian, 49 m ahead, on Rathad na Horgh, going left to right, 0.0 s from the car's way
  state: On Rathad na Horgh.
  marking: set 3
held (stop, right: go) | who: pedestrian, 17 m ahead, on Rathad na Horgh, going left to right, no longer meets the car's way
  state: Stopped short of where the pedestrian crossed.
  marking: set 4
?? says ahead, the car goes right (61°)

## 4. housing-pedestrian (Pedestrian stepping out) | Rathad Naomh Bhrianan, someone stepping out
said: "Follow the road ahead, please." 12 m before the stop
map: Rathad Naomh Bhrianan (?) -> Rathad Naomh Bhrianan (?), goes left -36°; no road ahead
approach (moving, right: wait) | who: pedestrian, 50 m ahead, on Rathad Naomh Bhrianan, going left to right, 0.0 s from the car's way
  state: On Rathad Naomh Bhrianan.
  marking: set 3
held (stop, right: go) | who: pedestrian, 17 m ahead, on Rathad Naomh Bhrianan, going left to right, no longer meets the car's way
  state: Stopped short of where the pedestrian crossed.
  marking: set 4
?? says ahead, the car goes left (-36°)

## 5. bhrianan-right (Emerging, right turn) | The end of Rathad Naomh Bhrianan, right on to the A888
said: "At the end of the road, turn right, please." 98 m before the stop
map: Rathad Naomh Bhrianan (?) -> A888 (30), goes right 122°; no road ahead
approach (stop, right: wait) | who: white car, 32 m right, on A888, going right to left, 3.3 s from the car's way
  state: At the end of Rathad Naomh Bhrianan, at the edge of the A888.
  marking: set 78
clear (stop, right: go) | who: white car, 27 m ahead left, on A888, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 79

## 6. west-pedestrian (Pedestrian stepping out) | The Square, someone stepping out
said: "Follow the road ahead, please." 12 m before the stop
map: The Square (20) -> The Square (30), goes ahead -10°
approach (moving, right: wait) | who: pedestrian, 50 m ahead, on The Square, going left to right, 0.0 s from the car's way
  state: On The Square.
  marking: set 3
held (stop, right: go) | who: pedestrian, 17 m ahead, on The Square, going left to right, no longer meets the car's way
  state: Stopped short of where the pedestrian crossed.
  marking: set 4
?? names "Square": not a road in this scene

## 7. main-right (Right turn across oncoming traffic) | The Square, right into Main Street
said: "Take the next road on the right, please." 104 m before the stop
map: The Square (30) -> Main Street (?), goes right 102°; ahead goes on: (unnamed: a888); passes Main Street R 8 m, (unnamed: a888) L 8 m
approach (stop, right: wait) | who: grey car, 39 m ahead, on (unnamed: a888), coming towards it, 3.2 s from the car's way
  state: Waiting to turn right into Main Street.
  marking: set 13, names The Square
clear (stop, right: go) | who: grey car, 21 m behind, on The Square, coming towards it, no longer meets the car's way
  state: Still waiting to turn right.
  marking: set 14, names Main Street, Check Main Street
?? names "Square": not a road in this scene

## 8. square-left (Emerging, left turn) | The end of Main Street, left on to The Square
said: "At the end of the road, turn left, please." 101 m before the stop
map: Main Street (?) -> The Square (30), goes left -68°; no road ahead
approach (stop, right: wait) | who: blue car, 29 m right, on The Square, going right to left, 3.0 s from the car's way
  state: At the end of Main Street, at the edge of The Square.
  marking: set 34, names The Square
clear (stop, right: go) | who: blue car, 30 m left, on The Square, going right to left, 0.0 s from the car's way
  state: Still at the give way line.
  marking: set 35, names The Square
?? names "Square": not a road in this scene
