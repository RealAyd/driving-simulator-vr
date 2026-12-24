# sale-1: Sale (Manchester): Poplar Grove and Marsland Road
8 scenarios, 2.8 km. Briefing: Sale (Manchester): Poplar Grove and Marsland Road: scenarios The car drives itself. At each scenario the scene stops: choose your observations and actions, in o

## 1. hope-left (Emerging, left turn) | Leaving the test centre: the end of Poplar Grove, left on to Hope Road
said: "At the end of the road, turn left, please." 77 m before the stop
map: Poplar Grove (?) -> Hope Road (30), goes left -76°; no road ahead; passes Melrose Avenue R -72 m
approach (stop, right: wait) | who: white car, 27 m right, on Hope Road, going right to left, 3.0 s from the car's way
  state: At the end of Poplar Grove, at the edge of Hope Road.
  marking: set 34, names Hope Road
clear (stop, right: go) | who: white car, 32 m left, on Hope Road, going right to left, 0.0 s from the car's way
  state: Still at the give way line.
  marking: set 35, names Hope Road

## 2. marsland-lights (Traffic lights, left turn) | Hope Road, left at the lights on to Marsland Road
said: "At the traffic lights, turn left, please." 27 m before the stop
map: Hope Road (30) -> Marsland Road (30), goes left -130°; lights at 27 m; signal crossing at 35 m; no road ahead; passes Brooklands Road R 45 m, Marsland Road L 45 m
approach (moving, right: wait)
  state: Approaching the lights on Hope Road. They are red.
  marking: set 45
clear (stop, right: go)
  state: At the stop line. The lights have turned green.
  marking: set 46
?? said only 27 m before the stop

## 3. marsland-zebra (Zebra crossing) | Marsland Road, the zebra crossing
said: "Follow the road ahead, please." 25 m before the stop
map: Marsland Road (30) -> Marsland Road (30), goes ahead 1°; passes Beaufort Road R 62 m
approach (moving, right: wait) | who: pedestrian, 51 m ahead, on Marsland Road, going left to right, 2.3 s from the car's way
  state: On Marsland Road, the crossing just ahead.
  marking: set 42
clear (stop, right: go) | who: pedestrian, 12 m ahead right, on Marsland Road, going left to right, no longer meets the car's way
  state: Still at the crossing.
  marking: set 43

## 4. derbyshire-pedestrian (Pedestrian stepping out) | Derbyshire Road, someone stepping out
said: "Follow the road ahead, please." 24 m before the stop
map: Derbyshire Road (30) -> Derbyshire Road (30), goes ahead 13°
approach (moving, right: wait) | who: pedestrian, 38 m ahead, on Derbyshire Road, going left to right, 0.0 s from the car's way
  state: On Derbyshire Road.
  marking: set 3
held (stop, right: go) | who: pedestrian, 17 m ahead, on Derbyshire Road, going left to right, no longer meets the car's way
  state: Stopped short of where the pedestrian crossed.
  marking: set 4

## 5. derbyshire-pull-up (Pulling up on the left) | Derbyshire Road, on the straight
said: "Pull up on the left at a convenient place, please." 40 m before the stop
map: Derbyshire Road (30) -> Derbyshire Road (30), goes ahead 2°; passes Matlock Close L 2 m, Trinity Road R 2 m; near: end of Matlock Close 2 m, end of Trinity Road 2 m
approach (moving, right: approach)
  state: On Derbyshire Road.
  marking: set 75
stopped (stop, right: approach)
  state: Stopped at the kerb.
  marking: set 8

## 6. derbyshire-move-off (Moving off) | Derbyshire Road, from the kerb
said: "Move off when you're ready, please." 0 m before the stop
map: Derbyshire Road (30) -> Derbyshire Road (30), goes ahead 0°; near: end of Matlock Close 24 m, end of Trinity Road 24 m
check (stop, right: wait) | who: cyclist, 21 m behind, on Derbyshire Road, going the car's way, 4.9 s from the car's way
  state: Stopped at the kerb, in Park.
  marking: set 9, names Select Drive
clear (stop, right: go) | who: cyclist, 35 m ahead, on Derbyshire Road, going the car's way, 0.0 s from the car's way
  state: Still at the kerb.
  marking: set 10, names Select Drive
?? names "Select Drive": not a road in this scene

## 7. wardle-lights (Traffic lights, left turn) | Northenden Road, left at the lights on to Wardle Road
said: "At the traffic lights, turn left, please." 10 m before the stop
map: Northenden Road (30) -> Wardle Road (?), goes left -96°; lights at 27 m; signal crossing at 38 m; ahead goes on: Northenden Road; passes Wardle Road L 50 m, Woodlands Road R 50 m
approach (moving, right: wait)
  state: Approaching the lights on Northenden Road. They are red.
  marking: set 45
clear (stop, right: go)
  state: At the stop line. The lights have turned green.
  marking: set 46
?? said only 10 m before the stop

## 8. poplar-right (Right turn across oncoming traffic) | Wardle Road, right into Poplar Grove
said: "Take the next road on the right, please." 58 m before the stop
map: Wardle Road (?) -> Poplar Grove (?), goes right 87°; ahead goes on: Wardle Road; passes Poplar Grove R 6 m, Clifton Road L 6 m
approach (stop, right: wait) | who: grey car, 38 m ahead, on Wardle Road, coming towards it, 3.2 s from the car's way
  state: Waiting to turn right into Poplar Grove.
  marking: set 13, names Wardle Road
clear (stop, right: go) | who: grey car, 21 m behind, on Wardle Road, coming towards it, no longer meets the car's way
  state: Still waiting to turn right.
  marking: set 14, names Poplar Grove, Check Poplar Grove
