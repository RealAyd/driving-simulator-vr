# newtown-1: Newtown: Canal Road and Pool Road
8 scenarios, 4.4 km. Briefing: Newtown: Canal Road and Pool Road: scenarios The car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confi

## 1. park-emerge (Emerging, right turn) | The end of Park Street, right on to New Church Street
said: "At the end of the road, turn right, please." 73 m before the stop
map: Park Street (20) -> New Church Street (20), goes right 93°; ahead goes on: Market Street; passes Market Street L 8 m, Back Lane L 8 m, New Church Street R 8 m
approach (stop, right: wait) | who: white car, 32 m right, on New Church Street, going right to left, 3.2 s from the car's way
  state: At the end of Park Street, at the edge of New Church Street.
  marking: set 1, names New Church Street
clear (stop, right: go) | who: white car, 24 m left, on Back Lane, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 2, names New Church Street
?? says "end of the road": a road goes on ahead (Market Street)

## 2. new-road-lights (Traffic lights, ahead) | New Road, the lights at Pool Road
said: "Follow the road ahead, please." 27 m before the stop
map: New Road (20) -> New Road (20), goes ahead -1°; lights at 28 m; passes Old Kerry Road R 37 m, Shortbridge Street L 4 m
approach (moving, right: wait)
  state: Approaching the lights on New Road. They are red.
  marking: set 39
clear (stop, right: go)
  state: At the stop line. The lights have turned green.
  marking: set 40

## 3. canal-zebra (Zebra crossing) | Canal Road, the zebra crossing
said: "Follow the road ahead, please." 25 m before the stop
map: Lower Canal Road (20) -> Canal Road (20), goes ahead -13°; zebra crossing at 38 m; passes Canal Road R 17 m
approach (moving, right: wait) | who: pedestrian, 51 m ahead, on Canal Road, going left to right, 2.3 s from the car's way
  state: On Canal Road, the crossing just ahead.
  marking: set 42
clear (stop, right: go) | who: pedestrian, 12 m ahead right, on Canal Road, going left to right, no longer meets the car's way
  state: Still at the crossing.
  marking: set 43

## 4. canal-pull-up (Pulling up on the left) | Canal Road, on the straight
said: "Pull up on the left at a convenient place, please." 40 m before the stop
map: Canal Road (20) -> Canal Road (20), goes ahead -1°
approach (moving, right: approach)
  state: On Canal Road.
  marking: set 7
stopped (stop, right: approach)
  state: Stopped at the kerb.
  marking: set 8

## 5. canal-move-off (Moving off) | Canal Road, from the kerb
said: "Move off when you're ready, please." 0 m before the stop
map: Canal Road (20) -> Canal Road (20), goes ahead -3°
check (stop, right: wait) | who: cyclist, 21 m behind, on Canal Road, going the car's way, 4.8 s from the car's way
  state: Stopped at the kerb, in Park.
  marking: set 9, names Select Drive
clear (stop, right: go) | who: cyclist, 35 m ahead, on Canal Road, going the car's way, 0.0 s from the car's way
  state: Still at the kerb.
  marking: set 10, names Select Drive
?? names "Select Drive": not a road in this scene

## 6. canal-pedestrian (Pedestrian stepping out) | Canal Road, someone stepping out
said: "Follow the road ahead, please." 12 m before the stop
map: Canal Road (20) -> Canal Road (20), goes ahead -5°
approach (moving, right: wait) | who: pedestrian, 50 m ahead, on Canal Road, going left to right, 0.0 s from the car's way
  state: On Canal Road.
  marking: set 3
held (stop, right: go) | who: pedestrian, 17 m ahead, on Canal Road, going left to right, no longer meets the car's way
  state: Stopped short of where the pedestrian crossed.
  marking: set 4

## 7. cambrian-lights (Traffic lights, right turn) | Cambrian Way, right at the lights on to Pool Road
said: "At the lights, turn right, please." 26 m before the stop
map: Cambrian Way (20) -> Pool Road (20), goes right 93°; lights at 27 m; no road ahead; passes Pool Road L 38 m, Kerry Road L 38 m
approach (moving, right: wait)
  state: Approaching the lights on Cambrian Way. They are red.
  marking: set 16
clear (stop, right: go)
  state: At the stop line. The lights have turned green.
  marking: set 17
?? said only 26 m before the stop

## 8. butterfly-right (Right turn across oncoming traffic) | New Road, right into Butterfly Lane
said: "Take the next road on the right, please." 47 m before the stop
map: New Road (20) -> Butterfly Lane (20), goes right 71°; ahead goes on: New Road; passes Butterfly Lane R 32 m
approach (stop, right: wait) | who: grey car, 64 m ahead, on New Road, coming towards it, 3.3 s from the car's way
  state: Waiting to turn right into Butterfly Lane.
  marking: set 13, names New Road
clear (stop, right: go) | who: grey car, 22 m behind, on New Road, coming towards it, no longer meets the car's way
  state: Still waiting to turn right.
  marking: set 14, names Butterfly Lane, Check Butterfly Lane
