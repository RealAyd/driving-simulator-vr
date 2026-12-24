# oswestry-1: Oswestry: Maesbury Road and Salop Road
8 scenarios, 3.9 km. Briefing: Oswestry: Maesbury Road and Salop Road: scenarios The car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then 

## 1. maesbury-pull-up (Pulling up on the left) | Maesbury Road, on the straight
said: "Pull up on the left at a convenient place, please." 45 m before the stop
map: Maesbury Road (30) -> Maesbury Road (30), goes ahead 6°
approach (moving, right: approach)
  state: On Maesbury Road.
  marking: set 7
stopped (stop, right: approach)
  state: Stopped at the kerb.
  marking: set 8

## 2. maesbury-move-off (Moving off) | Maesbury Road, from the kerb
said: "Move off when you're ready, please." 0 m before the stop
map: Maesbury Road (30) -> Maesbury Road (30), goes ahead 15°
check (stop, right: wait) | who: cyclist, 21 m behind, on Maesbury Road, going the car's way, 5.4 s from the car's way
  state: Stopped at the kerb, in Park.
  marking: set 9, names Select Drive
clear (stop, right: go) | who: cyclist, 35 m ahead, on Maesbury Road, going the car's way, 0.0 s from the car's way
  state: Still at the kerb.
  marking: set 10, names Select Drive
?? names "Select Drive": not a road in this scene

## 3. maesbury-emerge (Emerging, right turn) | The end of Maesbury Road, right on to Shrewsbury Road
said: "At the end of the road, turn right, please." 72 m before the stop
map: Maesbury Road (30) -> Shrewsbury Road (30), goes right 123°; no road ahead; passes Chestnut Avenue L 30 m
approach (stop, right: wait) | who: white car, 32 m right, on Shrewsbury Road, going right to left, 3.1 s from the car's way
  state: At the end of Maesbury Road, at the edge of Shrewsbury Road.
  marking: set 1, names Shrewsbury Road
clear (stop, right: go) | who: white car, 25 m ahead left, on Salop Road, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 2, names Shrewsbury Road

## 4. shrewsbury-crossing (Pedestrian crossing) | Shrewsbury Road, the signal crossing
said: "Follow the road ahead, please." 25 m before the stop
map: Shrewsbury Road (30) -> Shrewsbury Road (30), goes ahead 11°; lights at 41 m; signal crossing at 38 m
approach (moving, right: wait) | who: pedestrian, 50 m ahead, on Shrewsbury Road, going left to right, 2.3 s from the car's way
  state: On Shrewsbury Road, the crossing just ahead.
  marking: set 11
clear (stop, right: go) | who: pedestrian, 15 m ahead right, on Shrewsbury Road, going left to right, no longer meets the car's way
  state: Still at the crossing.
  marking: set 12

## 5. roft-emerge (Emerging, right turn) | The end of Roft Street, right on to Smithfield Road
said: "At the end of the road, turn right, please." 79 m before the stop
map: Roft Street (?) -> Smithfield Road (?), goes ahead 14°; passes Ferrers Road L 8 m, Smithfield Road R 8 m
approach (stop, right: wait) | who: grey car, 34 m ahead right, on Smithfield Road, going right to left, 0.0 s from the car's way
  state: At the end of Roft Street, at the edge of Smithfield Road.
  marking: set 1, names Smithfield Road
clear (stop, right: go) | who: grey car, 23 m left, on Ferrers Road, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 2, names Smithfield Road
?? says right, the car goes ahead (14°)

## 6. leg-mini (Mini-roundabout, turn right) | English Walls at the Leg Street mini-roundabout, right on to Leg Street
said: "At the mini-roundabout, turn right, please." 63 m before the stop
map: English Walls (30) -> Salop Road (30), goes right 103°; lights at 42 m; mini at 8 m; no road ahead; passes Coney Green L 38 m
approach (stop, right: wait) | who: blue car, 22 m right, on Salop Road, going right to left, 2.6 s from the car's way
  state: At the give way line of the mini-roundabout.
  marking: set 77
clear (stop, right: go) | who: blue car, 26 m ahead left, on Leg Street, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 6

## 7. salop-pedestrian (Pedestrian stepping out) | Salop Road, someone stepping out
said: "Follow the road ahead, please." 12 m before the stop
map: Salop Road (30) -> Salop Road (30), goes ahead 0°; passes Park Street R 21 m
approach (moving, right: wait) | who: pedestrian, 50 m ahead, on Salop Road, going left to right, 0.0 s from the car's way
  state: On Salop Road.
  marking: set 3
held (stop, right: go) | who: pedestrian, 17 m ahead, on Salop Road, going left to right, no longer meets the car's way
  state: Stopped short of where the pedestrian crossed.
  marking: set 4

## 8. maesbury-right (Right turn across oncoming traffic) | Shrewsbury Road, right into Maesbury Road
said: "Take the next road on the right, please." 74 m before the stop
map: Salop Road (30) -> Maesbury Road (30), goes right 35°; ahead goes on: Shrewsbury Road; passes Maesbury Road R 19 m
approach (stop, right: wait) | who: red car, 50 m ahead, on Shrewsbury Road, coming towards it, 3.2 s from the car's way
  state: Waiting to turn right into Maesbury Road.
  marking: set 13, names Shrewsbury Road
clear (stop, right: go) | who: red car, 21 m behind, on Salop Road, coming towards it, no longer meets the car's way
  state: Still waiting to turn right.
  marking: set 14, names Maesbury Road, Check Maesbury Road
