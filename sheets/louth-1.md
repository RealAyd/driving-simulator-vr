# louth-1: Louth: Wood Lane and Legbourne Road
8 scenarios, 4.9 km. Briefing: Louth: Wood Lane and Legbourne Road: scenarios The car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then con

## 1. sycamore-mini (Mini-roundabout, turn right) | Wood Lane at the mini-roundabout, right on to Sycamore Drive
said: "At the mini-roundabout, turn right, please." 43 m before the stop
map: Wood Lane (30) -> Sycamore Drive (?), goes right 99°; mini at 13 m; no road ahead; passes (unnamed: service) L 13 m
approach (stop, right: wait) | who: white car, 27 m right, on Sycamore Drive, going right to left, 0.0 s from the car's way
  state: At the give way line of the mini-roundabout.
  marking: set 77
clear (stop, right: go) | who: white car, 24 m ahead left, on (unnamed: service), going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 6

## 2. wood-mini (Mini-roundabout, turn left) | Sycamore Drive at the mini-roundabout, left on to Wood Lane
said: "At the mini-roundabout, turn left, please." 82 m before the stop
map: Sycamore Drive (?) -> Wood Lane (30), goes left -89°; mini at 12 m; ahead goes on: (unnamed: service); passes Wood Lane L 12 m, Hazel Grove L -69 m, (unnamed: service) R 12 m
approach (stop, right: wait) | who: grey car, 26 m right, on Wood Lane, going right to left, 3.0 s from the car's way
  state: At the give way line of the mini-roundabout.
  marking: set 31
clear (stop, right: go) | who: grey car, 20 m left, on Wood Lane, going right to left, 0.0 s from the car's way
  state: Still at the give way line.
  marking: set 32

## 3. kenwick-left (Emerging, left turn) | The end of Stewton Lane, left on to Kenwick Road
said: "At the end of the road, turn left, please." 82 m before the stop
map: Stewton Lane (30) -> Kenwick Road (30), goes left -83°; no road ahead; passes Kenwick Road L 7 m, Newmarket R 7 m
approach (stop, right: wait) | who: blue car, 27 m right, on Newmarket, going right to left, 3.0 s from the car's way
  state: At the end of Stewton Lane, at the edge of Kenwick Road.
  marking: set 34, names Kenwick Road
clear (stop, right: go) | who: blue car, 31 m left, on Kenwick Road, going right to left, 0.0 s from the car's way
  state: Still at the give way line.
  marking: set 35, names Kenwick Road

## 4. field-right (Right turn across oncoming traffic) | Legbourne Road, right into Field Drive
said: "Take the next road on the right, please." 64 m before the stop
map: Legbourne Road (40) -> Field Drive (?), goes right 115°; ahead goes on: Legbourne Road; passes Field Drive R 31 m, Fresian Way L 54 m
approach (stop, right: wait) | who: red car, 62 m ahead, on Legbourne Road, coming towards it, 3.2 s from the car's way
  state: Waiting to turn right into Field Drive.
  marking: set 13, names Legbourne Road
clear (stop, right: go) | who: red car, 21 m behind, on Legbourne Road, coming towards it, no longer meets the car's way
  state: Still waiting to turn right.
  marking: set 14, names Field Drive, Check Field Drive

## 5. legbourne-pull-up (Pulling up on the left) | Legbourne Road, on the straight
said: "Pull up on the left at a convenient place, please." 21 m before the stop
map: Legbourne Road (40) -> Legbourne Road (30), goes ahead 7°
approach (moving, right: approach)
  state: On Legbourne Road.
  marking: set 7
stopped (stop, right: approach)
  state: Stopped at the kerb.
  marking: set 8
?? said only 21 m before the stop

## 6. legbourne-move-off (Moving off) | Legbourne Road, from the kerb
said: "Move off when you're ready, please." 0 m before the stop
map: Legbourne Road (30) -> Legbourne Road (30), goes ahead 5°
check (stop, right: wait) | who: cyclist, 21 m behind, on Legbourne Road, going the car's way, 4.9 s from the car's way
  state: Stopped at the kerb, in Park.
  marking: set 9, names Select Drive
clear (stop, right: go) | who: cyclist, 35 m ahead, on Legbourne Road, going the car's way, 0.0 s from the car's way
  state: Still at the kerb.
  marking: set 10, names Select Drive
?? names "Select Drive": not a road in this scene

## 7. kenwick-pedestrian (Pedestrian stepping out) | Kenwick Road, someone stepping out
said: "Follow the road ahead, please." 12 m before the stop
map: Kenwick Road (30) -> Kenwick Road (30), goes ahead 19°
approach (moving, right: wait) | who: pedestrian, 50 m ahead, on Kenwick Road, going left to right, 0.0 s from the car's way
  state: On Kenwick Road.
  marking: set 3
held (stop, right: go) | who: pedestrian, 17 m ahead, on Kenwick Road, going left to right, no longer meets the car's way
  state: Stopped short of where the pedestrian crossed.
  marking: set 4

## 8. wood-right (Right turn across oncoming traffic) | St Bernards Avenue, right into Wood Way
said: "Take the next road on the right, please." 45 m before the stop
map: St Bernards Avenue (?) -> Wood Way (?), goes right 82°; ahead goes on: St Bernards Avenue; passes Wood Way R 23 m
approach (stop, right: wait) | who: black car, 54 m ahead, on St Bernards Avenue, coming towards it, 3.2 s from the car's way
  state: Waiting to turn right into Wood Way.
  marking: set 13, names St Bernards Avenue
clear (stop, right: go) | who: black car, 21 m behind, on St Bernards Avenue, coming towards it, no longer meets the car's way
  state: Still waiting to turn right.
  marking: set 14, names Wood Way, Check Wood Way
