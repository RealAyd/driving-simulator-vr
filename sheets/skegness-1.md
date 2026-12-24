# skegness-1: Skegness: Roman Bank and Burgh Road
8 scenarios, 4.5 km. Briefing: Skegness: Roman Bank and Burgh Road: scenarios The car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then con

## 1. queens-emerge (Emerging, left turn) | The end of Queens Road, left on to Wainfleet Road
said: "At the end of the road, turn left, please." 52 m before the stop
map: Queens Road (30) -> Wainfleet Road (30), goes left -94°; no road ahead; passes Wainfleet Road L 7 m
approach (stop, right: wait) | who: white car, 29 m right, on Wainfleet Road, going right to left, 3.1 s from the car's way
  state: At the end of Queens Road, at the edge of Wainfleet Road.
  marking: set 34, names Wainfleet Road
clear (stop, right: go) | who: white car, 29 m left, on Wainfleet Road, going right to left, 0.0 s from the car's way
  state: Still at the give way line.
  marking: set 35, names Wainfleet Road

## 2. wainfleet-crossing (Pedestrian crossing) | Wainfleet Road, the signal crossing
said: "Follow the road ahead, please." 25 m before the stop
map: Wainfleet Road (30) -> Wainfleet Road (30), goes ahead 4°; lights at 41 m; signal crossing at 38 m; passes Robin Hood Road R 65 m, Alexandra Road R 7 m
approach (moving, right: wait) | who: pedestrian, 47 m ahead, on Wainfleet Road, going left to right, 2.3 s from the car's way
  state: On Wainfleet Road, the crossing just ahead.
  marking: set 11
clear (stop, right: go) | who: pedestrian, 13 m ahead right, on Wainfleet Road, going left to right, no longer meets the car's way
  state: Still at the crossing.
  marking: set 12

## 3. roman-zebra (Zebra crossing) | Roman Bank, the zebra crossing
said: "Follow the road ahead, please." 25 m before the stop
map: Lincoln Road (30) -> Roman Bank (30), goes left -75°; zebra crossing at 35 m; no road ahead; passes Algitha Road R 71 m
approach (moving, right: wait) | who: pedestrian, 47 m ahead, on Roman Bank, going left to right, 3.1 s from the car's way
  state: On Roman Bank, the crossing just ahead.
  marking: set 42
clear (stop, right: go) | who: pedestrian, 12 m ahead right, on Roman Bank, going left to right, no longer meets the car's way
  state: Still at the crossing.
  marking: set 43
?? says ahead, the car goes left (-75°)

## 4. burgh-lights (Traffic lights, left turn) | Roman Bank, left at the lights on to Burgh Road
said: "At the lights, turn left, please." 30 m before the stop
map: Roman Bank (30) -> Burgh Road (30), goes left -79°; lights at 27 m; signal crossing at 31 m; ahead goes on: Roman Bank; passes Castleton Boulevard R 42 m, Burgh Road L 42 m
approach (moving, right: wait)
  state: Approaching the lights on Roman Bank. They are red.
  marking: set 45
clear (stop, right: go)
  state: At the stop line. The lights have turned green.
  marking: set 46

## 5. burgh-pull-up (Pulling up on the left) | Burgh Road, on the straight
said: "Pull up on the left at a convenient place, please." 45 m before the stop
map: Burgh Road (30) -> Burgh Road (30), goes ahead 2°; near: bus stop Greenfield Park 21 m
approach (moving, right: approach)
  state: On Burgh Road.
  marking: set 7
stopped (stop, right: approach)
  state: Stopped at the kerb.
  marking: set 8

## 6. burgh-move-off (Moving off) | Burgh Road, from the kerb
said: "Move off when you're ready, please." 0 m before the stop
map: Burgh Road (30) -> Burgh Road (30), goes ahead 0°
check (stop, right: wait) | who: cyclist, 21 m behind, on Burgh Road, going the car's way, 5.1 s from the car's way
  state: Stopped at the kerb, in Park.
  marking: set 9, names Select Drive
clear (stop, right: go) | who: cyclist, 35 m ahead, on Burgh Road, going the car's way, 0.0 s from the car's way
  state: Still at the kerb.
  marking: set 10, names Select Drive
?? names "Select Drive": not a road in this scene

## 7. lyndhurst-emerge (Emerging, left turn) | The end of Lyndhurst Avenue, left on to Lincoln Road
said: "At the end of the road, turn left, please." 76 m before the stop
map: Lyndhurst Avenue (30) -> Lincoln Road (30), goes left -94°; no road ahead; passes Queens Road R 33 m, Lincoln Road L 7 m, Beaufort Court R -36 m
approach (stop, right: wait) | who: grey car, 29 m right, on Lincoln Road, going right to left, 3.0 s from the car's way
  state: At the end of Lyndhurst Avenue, at the edge of Lincoln Road.
  marking: set 34, names Lincoln Road
clear (stop, right: go) | who: grey car, 30 m left, on Lincoln Road, going right to left, 0.0 s from the car's way
  state: Still at the give way line.
  marking: set 35, names Lincoln Road

## 8. grantham-right (Right turn across oncoming traffic) | Lincoln Road, right into Grantham Drive
said: "Take the next road on the right, please." 51 m before the stop
map: Lincoln Road (30) -> Grantham Drive (30), goes right 90°; ahead goes on: Lincoln Road; passes Schrimshaw Court L -8 m, Grantham Drive R 11 m
approach (stop, right: wait) | who: blue car, 41 m ahead, on Lincoln Road, coming towards it, 3.1 s from the car's way
  state: Waiting to turn right into Grantham Drive.
  marking: set 13, names Lincoln Road
clear (stop, right: go) | who: blue car, 21 m behind, on Lincoln Road, coming towards it, no longer meets the car's way
  state: Still waiting to turn right.
  marking: set 14, names Grantham Drive, Check Grantham Drive
