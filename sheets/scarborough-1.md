# scarborough-1: Scarborough: Seamer Road and Hinderwell Road
8 scenarios, 2.6 km. Briefing: Scarborough, Seamer Road and Hinderwell Road: scenarios The car drives itself. At each scenario the scene stops: choose your observations and actions, in order,

## 1. seamer-lights (Traffic lights, left turn) | Lismore Road, left at the lights on to Seamer Road
said: "At the traffic lights, turn left, please." 35 m before the stop
map: Lismore Road (?) -> Seamer Road (?), goes left -103°; lights at 29 m; no road ahead; passes Phoenix Drive R -12 m
approach (moving, right: wait)
  state: Approaching the lights on Lismore Road. They are red.
  marking: set 45
clear (stop, right: go)
  state: At the stop line. The lights have turned green.
  marking: set 46

## 2. seamer-pull-up (Pulling up on the left) | Seamer Road, on the straight
said: "Pull up on the left at a convenient place, please." 75 m before the stop
map: Seamer Road (?) -> Seamer Road (?), goes ahead 3°; passes Edgehill Road L -65 m
approach (moving, right: approach)
  state: On Seamer Road.
  marking: set 7
stopped (stop, right: approach)
  state: Stopped at the kerb.
  marking: set 8

## 3. seamer-move-off (Moving off) | Seamer Road, from the kerb
said: "Move off when you're ready, please." 0 m before the stop
map: Seamer Road (?) -> Seamer Road (?), goes ahead -4°
check (stop, right: wait) | who: cyclist, 18 m behind, on Seamer Road, going the car's way, 4.2 s from the car's way
  state: Stopped at the kerb, in Park.
  marking: set 9, names Select Drive
clear (stop, right: go) | who: cyclist, 32 m ahead, on Seamer Road, going the car's way, 0.0 s from the car's way
  state: Still at the kerb.
  marking: set 10, names Select Drive
?? names "Select Drive": not a road in this scene

## 4. asquith-left (Left turn, someone crossing the side road) | Seamer Road, left into Asquith Avenue
said: "Take the next road on the left, please." 68 m before the stop
map: Seamer Road (?) -> Asquith Avenue (?), goes left -96°; no road ahead; passes Asquith Avenue L 8 m
approach (stop, right: wait) | who: pedestrian, 10 m ahead left, on Asquith Avenue, going the car's way, 0.0 s from the car's way
  state: Waiting to turn left into Asquith Avenue.
  marking: set 44, names Asquith Avenue
clear (stop, right: go) | who: pedestrian, 15 m ahead left, on Asquith Avenue, going the car's way, no longer meets the car's way
  state: Still waiting to turn left.
  marking: set 21, names Asquith Avenue

## 5. rosebery-right (Emerging, right turn) | The end of Rosebery Avenue, right on to Seamer Road
said: "At the end of the road, turn right, please." 99 m before the stop
map: Rosebery Avenue (?) -> Seamer Road (?), goes right 100°; no road ahead; passes Harcourt Avenue R -54 m
approach (stop, right: wait) | who: white car, 28 m right, on Seamer Road, going right to left, 2.9 s from the car's way
  state: At the end of Rosebery Avenue, at the edge of Seamer Road.
  marking: set 1, names Seamer Road
clear (stop, right: go) | who: white car, 26 m ahead left, on Seamer Road, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 2, names Seamer Road

## 6. seamer-pedestrian (Pedestrian stepping out) | Seamer Road, someone stepping out
said: "Follow the road ahead, please." 20 m before the stop
map: Seamer Road (?) -> Seamer Road (?), goes ahead 2°
approach (moving, right: wait) | who: pedestrian, 60 m ahead, on Seamer Road, going left to right, 3.8 s from the car's way
  state: On Seamer Road.
  marking: set 3
held (stop, right: go) | who: pedestrian, 21 m ahead, on Seamer Road, going left to right, no longer meets the car's way
  state: Stopped short of where the pedestrian crossed.
  marking: set 4

## 7. hinderwell-right (Right turn across oncoming traffic) | Seamer Road, right into Hinderwell Road
said: "Take the next road on the right, please." 63 m before the stop
map: Seamer Road (?) -> Hinderwell Road (?), goes right 67°; ahead goes on: Seamer Road; passes Hinderwell Road R 6 m
approach (stop, right: wait) | who: blue car, 36 m ahead, on Seamer Road, coming towards it, 2.8 s from the car's way
  state: Waiting on Seamer Road to turn right into Hinderwell Road.
  marking: set 13, names Seamer Road
clear (stop, right: go) | who: blue car, 22 m behind, on Seamer Road, coming towards it, no longer meets the car's way
  state: Still waiting to turn right.
  marking: set 14, names Hinderwell Road, Check Hinderwell Road

## 8. hinderwell-pedestrian (Pedestrian stepping out) | Hinderwell Road, someone stepping out
said: "Follow the road ahead, please." 20 m before the stop
map: Hinderwell Road (?) -> Hinderwell Road (?), goes ahead 2°; passes Wyecourt L 35 m
approach (moving, right: wait) | who: pedestrian, 60 m ahead, on Hinderwell Road, going left to right, 4.6 s from the car's way
  state: On Hinderwell Road.
  marking: set 3
held (stop, right: go) | who: pedestrian, 21 m ahead, on Hinderwell Road, going left to right, no longer meets the car's way
  state: Stopped short of where the pedestrian crossed.
  marking: set 4
