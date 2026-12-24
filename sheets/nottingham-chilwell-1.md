# nottingham-chilwell-1: Chilwell: Nottingham Road and High Road
8 scenarios, 3.9 km. Briefing: Chilwell: Nottingham Road and High Road: scenarios The car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then

## 1. nottingham-road-lights (Traffic lights, left turn) | Eldon Road, left at the lights on to Nottingham Road
said: "At the traffic lights, turn left, please." 40 m before the stop
map: Eldon Road (?) -> Nottingham Road (30), goes left -94°; lights at 27 m; ahead goes on: Ranson Road; passes Nottingham Road R 37 m, (unnamed: unclassified) L -28 m, Ranson Road R 37 m
approach (moving, right: wait)
  state: Approaching the lights on Eldon Road. They are red.
  marking: set 45
clear (stop, right: go)
  state: At the stop line. The lights have turned green.
  marking: set 46

## 2. barton-lane-lights (Traffic lights, ahead) | Nottingham Road, the lights at Barton Lane
said: "Follow the road ahead, please." 75 m before the stop
map: Nottingham Road (30) -> Nottingham Road (30), goes ahead 21°; lights at -15 m; signal crossing at 30 m; passes Barton Lane L 7 m, Swiney Way R 16 m
approach (moving, right: wait)
  state: Approaching the lights on Nottingham Road. They are red.
  marking: set 39
clear (stop, right: go)
  state: At the stop line. The lights have turned green.
  marking: set 40

## 3. high-road-lights (Traffic lights, right turn) | Nottingham Road, right at the lights on to High Road
said: "At the traffic lights, turn right, please." 63 m before the stop
map: Nottingham Road (30) -> High Road (30), goes right 93°; lights at 28 m; signal crossing at 36 m; ahead goes on: Nottingham Road; passes High Road R 38 m
approach (moving, right: wait)
  state: Approaching the lights on Nottingham Road. They are red.
  marking: set 16
clear (stop, right: go)
  state: At the stop line. The lights have turned green.
  marking: set 17

## 4. swiney-lights (Traffic lights, right turn) | Stapleford Lane, right at the lights on to Swiney Way
said: "At the traffic lights, turn right, please." 65 m before the stop
map: Stapleford Lane (30) -> Swiney Way (?), goes right 99°; lights at 27 m; signal crossing at 34 m, signal crossing at 24 m; no road ahead; passes Swiney Way R 38 m, Banks Road L 38 m, Carrfield Avenue L 7 m
approach (moving, right: wait)
  state: Approaching the lights on Stapleford Lane. They are red.
  marking: set 16
clear (stop, right: go)
  state: At the stop line. The lights have turned green.
  marking: set 17

## 5. swiney-pull-up (Pulling up on the left) | Swiney Way, on the straight
said: "Pull up on the left at a convenient place, please." 45 m before the stop
map: Swiney Way (?) -> Swiney Way (?), goes ahead 24°; near: end of Chetwynd Road 22 m, end of Chetwynd Road 23 m, end of Chetwynd Road 28 m
approach (moving, right: approach)
  state: On Swiney Way.
  marking: set 7
stopped (stop, right: approach)
  state: Stopped at the kerb.
  marking: set 8

## 6. swiney-move-off (Moving off) | Swiney Way, from the kerb
said: "Move off when you're ready, please." 0 m before the stop
map: Swiney Way (?) -> Swiney Way (?), goes ahead 8°; near: end of Chetwynd Road 19 m
check (stop, right: wait) | who: cyclist, 21 m behind, on Swiney Way, going the car's way, 4.5 s from the car's way
  state: Stopped at the kerb, in Park.
  marking: set 9, names Select Drive
clear (stop, right: go) | who: cyclist, 35 m ahead, on Swiney Way, going the car's way, 0.0 s from the car's way
  state: Still at the kerb.
  marking: set 10, names Select Drive
?? names "Select Drive": not a road in this scene

## 7. swiney-crossing (Pedestrian crossing) | Swiney Way, the signal crossing
said: "Follow the road ahead, please." 18 m before the stop
map: Swiney Way (?) -> Swiney Way (?), goes ahead 2°; lights at 42 m; signal crossing at 36 m; passes Shaw Road L 4 m
approach (moving, right: wait) | who: pedestrian, 44 m ahead, on Swiney Way, going left to right, 2.3 s from the car's way
  state: On Swiney Way, the crossing just ahead.
  marking: set 11
clear (stop, right: go) | who: pedestrian, 11 m ahead right, on Swiney Way, going left to right, no longer meets the car's way
  state: Still at the crossing.
  marking: set 12

## 8. ranson-roundabout (Roundabout, ahead (second exit)) | Swiney Way at the Ranson Road roundabout, ahead on to Ranson Road
said: "At the roundabout, take the second exit, please." 80 m before the stop
map: Swiney Way (?) -> Ranson Road (30), goes ahead 5°; roundabout at 0 m; passes Woodward Avenue L 20 m, Ranson Road R 20 m
approach (stop, right: wait) | who: white car, 27 m right, on Swiney Way, going right to left, 3.1 s from the car's way
  state: At the give way line of the roundabout.
  marking: set 37
clear (stop, right: go) | who: white car, 22 m ahead left, on Woodward Avenue, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 38
