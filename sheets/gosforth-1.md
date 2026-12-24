# gosforth-1: Gosforth: Sandy Lane and Great North Road
8 scenarios, 3.4 km. Briefing: Gosforth: Sandy Lane and Great North Road: scenarios The car drives itself. At each scenario the scene stops: choose your observations and actions, in order, th

## 1. sandy-right (Emerging, right turn) | Leaving the test centre: the end of the test centre's road, right on to Sandy Lane
said: "At the end of the road, turn right, please." 45 m before the stop
map: (unnamed: service) (?) -> Sandy Lane (?), goes right 96°; no road ahead; passes Sandy Lane R 8 m
approach (stop, right: wait) | who: white car, 36 m right, on Sandy Lane, going right to left, 3.2 s from the car's way
  state: At the end of the test centre's road, at the edge of Sandy Lane.
  marking: set 1, names Sandy Lane
clear (stop, right: go) | who: white car, 19 m left, on Sandy Lane, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 2, names Sandy Lane

## 2. sandy-crossing (Pedestrian crossing) | Sandy Lane, the signal crossing
said: "Follow the road ahead, please." 47 m before the stop
map: Sandy Lane (?) -> Sandy Lane (40), goes ahead -9°; lights at 43 m; signal crossing at 37 m
approach (moving, right: wait) | who: pedestrian, 45 m ahead, on Sandy Lane, going left to right, 2.3 s from the car's way
  state: On Sandy Lane, the crossing just ahead.
  marking: set 11
clear (stop, right: go) | who: pedestrian, 12 m ahead right, on Sandy Lane, going left to right, no longer meets the car's way
  state: Still at the crossing.
  marking: set 12

## 3. great-north-road-lights (Traffic lights, right turn) | Sandy Lane, right at the lights on to Great North Road
said: "At the traffic lights, turn right, please." 46 m before the stop
map: Sandy Lane then (unnamed: primary-link) (40) -> Great North Road (40), goes right 104°; lights at 27 m; ahead goes on: (unnamed: primary-link); passes Great North Road R 39 m, Sandy Lane R 49 m
approach (moving, right: wait)
  state: Approaching the lights on Sandy Lane. They are red.
  marking: set 16
clear (stop, right: go)
  state: At the stop line. The lights have turned green.
  marking: set 17

## 4. havannah-right (Right turn across oncoming traffic) | Great North Road, right into Havannah Drive
said: "Take the next road on the right, please." 89 m before the stop
map: Great North Road (30) -> Havannah Drive (20), goes right 93°; ahead goes on: Great North Road; passes Havannah Drive R 6 m
approach (stop, right: wait) | who: grey car, 51 m ahead, on Great North Road, coming towards it, 3.2 s from the car's way
  state: Waiting to turn right into Havannah Drive.
  marking: set 13, names Great North Road
clear (stop, right: go) | who: grey car, 21 m behind, on Great North Road, coming towards it, no longer meets the car's way
  state: Still waiting to turn right.
  marking: set 14, names Havannah Drive, Check Havannah Drive

## 5. havannah-left (Emerging, left turn) | The end of Havannah Drive, left on to Great North Road
said: "At the end of the road, turn left, please." 137 m before the stop
map: Havannah Drive (20) -> Great North Road (30), goes left -93°; no road ahead
approach (stop, right: wait) | who: blue car, 41 m right, on Great North Road, going right to left, 3.0 s from the car's way
  state: At the end of Havannah Drive, at the edge of Great North Road.
  marking: set 34, names Great North Road
clear (stop, right: go) | who: blue car, 29 m left, on Great North Road, going right to left, 0.0 s from the car's way
  state: Still at the give way line.
  marking: set 35, names Great North Road

## 6. sandy-lights (Traffic lights, left turn) | Great North Road, left at the lights on to Sandy Lane
said: "At the traffic lights, turn left, please." 86 m before the stop
map: Great North Road (40) -> Sandy Lane (40), goes left -118°; lights at 28 m; signal crossing at 32 m, signal crossing at 31 m; no road ahead
approach (moving, right: wait)
  state: Approaching the lights on Great North Road. They are red.
  marking: set 45
clear (stop, right: go)
  state: At the stop line. The lights have turned green.
  marking: set 46

## 7. sandy-pull-up (Pulling up on the left) | Sandy Lane, on the straight
said: "Pull up on the left at a convenient place, please." 75 m before the stop
map: Sandy Lane (?) -> Sandy Lane (?), goes ahead 21°
approach (moving, right: approach)
  state: On Sandy Lane.
  marking: set 7
stopped (stop, right: approach)
  state: Stopped at the kerb.
  marking: set 8

## 8. sandy-move-off (Moving off) | Sandy Lane, from the kerb
said: "Move off when you're ready, please." 0 m before the stop
map: Sandy Lane (?) -> Sandy Lane (?), goes ahead 5°
check (stop, right: wait) | who: cyclist, 21 m behind, on Sandy Lane, going the car's way, 5.4 s from the car's way
  state: Stopped at the kerb, in Park.
  marking: set 9, names Select Drive
clear (stop, right: go) | who: cyclist, 35 m ahead, on Sandy Lane, going the car's way, 0.0 s from the car's way
  state: Still at the kerb.
  marking: set 10, names Select Drive
?? names "Select Drive": not a road in this scene
