# girvan-1: Girvan: Henrietta Street and Coalpots Road
8 scenarios, 4.5 km. Briefing: Girvan: Henrietta Street and Coalpots Road: scenarios The car drives itself. At each scenario the scene stops: choose your observations and actions, in order, t

## 1. henrietta-pull-up (Pulling up on the left) | Henrietta Street, on the straight
said: "Pull up on the left at a convenient place, please." 35 m before the stop
map: Henrietta Street (30) -> Henrietta Street (30), goes ahead 2°
approach (moving, right: approach)
  state: On Henrietta Street.
  marking: set 7
stopped (stop, right: approach)
  state: Stopped at the kerb.
  marking: set 8

## 2. henrietta-move-off (Moving off) | Henrietta Street, from the kerb
said: "Move off when you're ready, please." 0 m before the stop
map: Henrietta Street (30) -> Henrietta Street (30), goes ahead 0°
check (stop, right: wait) | who: cyclist, 21 m behind, on Henrietta Street, going the car's way, 5.1 s from the car's way
  state: Stopped at the kerb, in Park.
  marking: set 9, names Select Drive
clear (stop, right: go) | who: cyclist, 35 m ahead, on Henrietta Street, going the car's way, 0.0 s from the car's way
  state: Still at the kerb.
  marking: set 10, names Select Drive
?? names "Select Drive": not a road in this scene

## 3. piedmont-right (Right turn across oncoming traffic) | Glendoune Street, right into Piedmont Road
said: "Take the next road on the right, please." 86 m before the stop
map: Glendoune Street (30) -> Piedmont Road (?), goes right 128°; ahead goes on: Dalrymple Street; passes Firth Terrace L 27 m, Piedmont Road R 27 m, Dalrymple Street L 27 m
approach (stop, right: wait) | who: white car, 58 m ahead, on Dalrymple Street, coming towards it, 3.2 s from the car's way
  state: Waiting to turn right into Piedmont Road.
  marking: set 13, names Glendoune Street
clear (stop, right: go) | who: white car, 21 m behind, on Glendoune Street, coming towards it, no longer meets the car's way
  state: Still waiting to turn right.
  marking: set 14, names Piedmont Road, Check Piedmont Road

## 4. coalpots-left (Emerging, left turn) | The end of Piedmont Road, left on to Coalpots Road
said: "At the end of the road, turn left, please." 108 m before the stop
map: Piedmont Road (?) -> Coalpots Road (30), goes left -79°; no road ahead; passes Smith Crescent L -33 m
approach (stop, right: wait) | who: grey car, 26 m right, on Coalpots Road, going right to left, 3.0 s from the car's way
  state: At the end of Piedmont Road, at the edge of Coalpots Road.
  marking: set 34, names Coalpots Road
clear (stop, right: go) | who: grey car, 33 m ahead left, on Coalpots Road, going right to left, 0.0 s from the car's way
  state: Still at the give way line.
  marking: set 35, names Coalpots Road

## 5. coalpots-pedestrian (Pedestrian stepping out) | Coalpots Road, someone stepping out
said: "Follow the road ahead, please." 12 m before the stop
map: Coalpots Road (30) -> Coalpots Road (30), goes ahead 2°; passes Cuddieston Urnfield L 29 m, Gregg Place R 63 m, Byne Court L 84 m
approach (moving, right: wait) | who: pedestrian, 50 m ahead, on Coalpots Road, going left to right, 0.0 s from the car's way
  state: On Coalpots Road.
  marking: set 3
held (stop, right: go) | who: pedestrian, 17 m ahead, on Coalpots Road, going left to right, no longer meets the car's way
  state: Stopped short of where the pedestrian crossed.
  marking: set 4

## 6. avenue-pedestrian (Pedestrian stepping out) | The Avenue, someone stepping out
said: "Follow the road ahead, please." 12 m before the stop
map: The Avenue (?) -> The Avenue (?), goes ahead -1°; passes Rodney Drive R 68 m
approach (moving, right: wait) | who: pedestrian, 50 m ahead, on The Avenue, going left to right, 0.0 s from the car's way
  state: On The Avenue.
  marking: set 3
held (stop, right: go) | who: pedestrian, 17 m ahead, on The Avenue, going left to right, no longer meets the car's way
  state: Stopped short of where the pedestrian crossed.
  marking: set 4
?? names "Avenue": not a road in this scene

## 7. old-street-left (Emerging, left turn) | The end of Montgomerie Street, left on to Old Street
said: "At the end of the road, turn left, please." 104 m before the stop
map: Montgomerie Street (?) -> Old Street (30), goes left -126°; no road ahead; passes Bourtreehall R -60 m, Old Street L 6 m, Vicarton Street R 6 m
approach (stop, right: wait) | who: blue car, 28 m right, on Vicarton Street, going right to left, 3.0 s from the car's way
  state: At the end of Montgomerie Street, at the edge of Old Street.
  marking: set 34, names Old Street
clear (stop, right: go) | who: blue car, 30 m left, on Old Street, going right to left, 0.0 s from the car's way
  state: Still at the give way line.
  marking: set 35, names Old Street

## 8. bridge-lights (Traffic lights, right turn) | Bridge Street, right at the lights on to Knockcushan Street
said: "At the lights, turn right, please." 20 m before the stop
map: Bridge Street (30) -> Knockcushan Street (30), goes right 67°; lights at 27 m; no road ahead; passes Knockcushan Street R 38 m, Dalrymple Street L 38 m, Hamilton Street L 38 m
approach (moving, right: wait)
  state: Approaching the lights on Bridge Street. They are red.
  marking: set 16
clear (stop, right: go)
  state: At the stop line. The lights have turned green.
  marking: set 17
?? said only 20 m before the stop
