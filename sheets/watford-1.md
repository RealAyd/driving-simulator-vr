# watford-1: Watford: Hartspring Lane and Aldenham Road
8 scenarios, 4.5 km. Briefing: Watford: Hartspring Lane and Aldenham Road: scenarios The car drives itself. At each scenario the scene stops: choose your observations and actions, in order, t

## 1. park-right (Emerging, right turn) | Leaving the test centre: the end of Otterspool Way, right on to Park Avenue
said: "At the end of the road, turn right, please." 81 m before the stop
map: Otterspool Way (30) -> Park Avenue (30), goes right 93°; no road ahead; passes Park Avenue R 7 m
approach (stop, right: wait) | who: white car, 34 m right, on Park Avenue, going right to left, 3.3 s from the car's way
  state: At the end of Otterspool Way, at the edge of Park Avenue.
  marking: set 1, names Park Avenue
clear (stop, right: go) | who: white car, 24 m ahead left, on Park Avenue, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 2, names Park Avenue

## 2. park-roundabout (Roundabout, turn left (first exit)) | Park Avenue at the Park Avenue roundabout, left on to Bushey Mill Lane
said: "At the roundabout, take the first exit, please." 86 m before the stop
map: Park Avenue (30) -> Bushey Mill Lane (30), goes left -97°; roundabout at -11 m; no road ahead; passes Bushey Mill Lane L 32 m
approach (stop, right: wait) | who: grey car, 27 m ahead right, on (unnamed: tertiary), coming towards it, 3.0 s from the car's way
  state: At the give way line of the roundabout.
  marking: set 41
clear (stop, right: go) | who: grey car, 23 m ahead left, on (unnamed: tertiary), going the car's way, 0.0 s from the car's way
  state: Still at the give way line.
  marking: set 32

## 3. aldenham-lights (Traffic lights, right turn) | Bushey Mill Lane, right at the lights on to Aldenham Road
said: "At the traffic lights, turn right, please." 54 m before the stop
map: Bushey Mill Lane (30) -> Aldenham Road (30), goes right 109°; lights at 28 m; signal crossing at 32 m, signal crossing at 37 m; no road ahead; passes Little Bushey Lane L 56 m
approach (moving, right: wait)
  state: Approaching the lights on Bushey Mill Lane. They are red.
  marking: set 16
clear (stop, right: go)
  state: At the stop line. The lights have turned green.
  marking: set 17

## 4. aldenham-pull-up (Pulling up on the left) | Aldenham Road, on the straight
said: "Pull up on the left at a convenient place, please." 45 m before the stop
map: Aldenham Road (30) -> Aldenham Road (30), goes ahead -2°
approach (moving, right: approach)
  state: On Aldenham Road.
  marking: set 7
stopped (stop, right: approach)
  state: Stopped at the kerb.
  marking: set 8

## 5. aldenham-move-off (Moving off) | Aldenham Road, from the kerb
said: "Move off when you're ready, please." 0 m before the stop
map: Aldenham Road (30) -> Aldenham Road (30), goes ahead -1°
check (stop, right: wait) | who: cyclist, 21 m behind, on Aldenham Road, going the car's way, 4.8 s from the car's way
  state: Stopped at the kerb, in Park.
  marking: set 9, names Select Drive
clear (stop, right: go) | who: cyclist, 35 m ahead, on Aldenham Road, going the car's way, 0.0 s from the car's way
  state: Still at the kerb.
  marking: set 10, names Select Drive
?? names "Select Drive": not a road in this scene

## 6. aldenham-pedestrian (Pedestrian stepping out) | Aldenham Road, someone stepping out
said: "Follow the road ahead, please." 24 m before the stop
map: Aldenham Road (30) -> Aldenham Road (30), goes ahead -9°
approach (moving, right: wait) | who: pedestrian, 38 m ahead, on Aldenham Road, going left to right, 0.0 s from the car's way
  state: On Aldenham Road.
  marking: set 3
held (stop, right: go) | who: pedestrian, 17 m ahead, on Aldenham Road, going left to right, no longer meets the car's way
  state: Stopped short of where the pedestrian crossed.
  marking: set 4

## 7. hartspring-lights (Traffic lights, ahead) | Aldenham Road, the lights at Hartspring Lane
said: "Follow the road ahead, please." 73 m before the stop
map: Aldenham Road (30) -> Hartspring Lane (30), goes ahead -10°; lights at 28 m; signal crossing at 32 m, signal crossing at 36 m; passes Bushey Mill Lane L 55 m, Little Bushey Lane R 42 m
approach (moving, right: wait)
  state: Approaching the lights on Aldenham Road. They are red.
  marking: set 39
clear (stop, right: go)
  state: At the stop line. The lights have turned green.
  marking: set 40

## 8. hartspring-roundabout (Roundabout, turn left (first exit)) | Hartspring Lane at Hartspring Roundabout, left on to Otterspool Way
said: "At the roundabout, take the first exit, please." 69 m before the stop
map: Hartspring Lane (30) -> Otterspool Way (70), goes left -54°; roundabout at -9 m; ahead goes on: Hartspring Roundabout; passes Park Avenue L -47 m
approach (stop, right: wait) | who: blue car, 24 m right, on Hartspring Roundabout, going right to left, 3.1 s from the car's way
  state: At the give way line of the roundabout.
  marking: set 41
clear (stop, right: go) | who: blue car, 22 m ahead, on Otterspool Way, going the car's way, 0.0 s from the car's way
  state: Still at the give way line.
  marking: set 32
