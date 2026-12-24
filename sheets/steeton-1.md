# steeton-1: Steeton route 1
8 scenarios, 3.4 km. Briefing: Steeton route 1: scenarios The car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are mar

## 1. station-right (Emerging, right turn) | The end of Steeton Grove, right on to Station Road
said: "At the end of the road, turn right, please." 33 m before the stop
map: Steeton Grove (?) -> Station Road (30), goes right 82°; no road ahead
approach (stop, right: wait) | who: white car, 33 m right, on Station Road, going right to left, 3.2 s from the car's way
  state: At the end of Steeton Grove, at the edge of Station Road.
  marking: set 1, names Station Road
clear (stop, right: go) | who: white car, 24 m left, on Station Road, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 2, names Station Road

## 2. skipton-lights (Traffic lights, right turn) | Station Road, right at the lights on to Skipton Road
said: "At the lights, turn right, please." 121 m before the stop
map: Station Road (30) -> Skipton Road (30), goes right 70°; lights at 28 m; ahead goes on: School Street; passes East Parade L -37 m, Low Fold R -53 m, Keighley Road L 37 m, Station View L -21 m, Skipton Road R 37 m
approach (moving, right: wait)
  state: Approaching the lights on Station Road. They are red.
  marking: set 16
clear (stop, right: go)
  state: At the stop line. The lights have turned green.
  marking: set 17

## 3. skipton-pull-up (Pulling up on the left) | Skipton Road, on the straight
said: "Pull up on the left at a convenient place, please." 30 m before the stop
map: Forge View then Skipton Road (30) -> Skipton Road (30), goes ahead -4°; passes Elmsley Street R -4 m; near: end of Elmsley Street 4 m, bus stop Forge View 22 m, end of Croft Street 25 m
approach (moving, right: approach)
  state: On Skipton Road.
  marking: set 7
stopped (stop, right: approach)
  state: Stopped at the kerb.
  marking: set 8

## 4. skipton-move-off (Moving off) | Skipton Road, from the kerb
said: "Move off when you're ready, please." 0 m before the stop
map: Skipton Road (30) -> Skipton Road (30), goes ahead -6°; near: end of Croft Street 25 m, end of Elmsley Street 29 m
check (stop, right: wait) | who: cyclist, 21 m behind, on Skipton Road, going the car's way, 4.8 s from the car's way
  state: Stopped at the kerb, in Park.
  marking: set 9, names Select Drive
clear (stop, right: go) | who: cyclist, 35 m ahead, on Skipton Road, going the car's way, 0.0 s from the car's way
  state: Still at the kerb.
  marking: set 10, names Select Drive
?? names "Select Drive": not a road in this scene

## 5. thornhill-turn (Right turn across oncoming traffic) | Skipton Road, right into Thornhill Road
said: "Take the next road on the right, please." 42 m before the stop
map: Skipton Road (30) -> Thornhill Road (?), goes right 90°; ahead goes on: Skipton Road; passes Thornhill Road R 7 m
approach (stop, right: wait) | who: grey car, 40 m ahead, on Skipton Road, coming towards it, 3.2 s from the car's way
  state: Waiting to turn right into Thornhill Road.
  marking: set 13, names Skipton Road
clear (stop, right: go) | who: grey car, 21 m behind, on Skipton Road, coming towards it, no longer meets the car's way
  state: Still waiting to turn right.
  marking: set 14, names Thornhill Road, Check Thornhill Road

## 6. halsteads-pedestrian (Pedestrian stepping out) | Halsteads Way, someone stepping out
said: "Follow the road ahead, please." 12 m before the stop
map: Halsteads Way (?) -> Halsteads Way (?), goes ahead -11°; passes Garforth Avenue R 65 m
approach (moving, right: wait) | who: pedestrian, 50 m ahead, on Halsteads Way, going left to right, 0.0 s from the car's way
  state: On Halsteads Way.
  marking: set 3
held (stop, right: go) | who: pedestrian, 17 m ahead, on Halsteads Way, going left to right, no longer meets the car's way
  state: Stopped short of where the pedestrian crossed.
  marking: set 4

## 7. clough-left (Emerging, left turn) | The end of Clough Avenue, left on to Skipton Road
said: "At the end of the road, turn left, please." 69 m before the stop
map: Clough Avenue (?) -> Skipton Road (30), goes left -87°; no road ahead
approach (stop, right: wait) | who: blue car, 28 m right, on Skipton Road, going right to left, 3.0 s from the car's way
  state: At the end of Clough Avenue, at the edge of Skipton Road.
  marking: set 34, names Skipton Road
clear (stop, right: go) | who: blue car, 31 m left, on Skipton Road, going right to left, 0.0 s from the car's way
  state: Still at the give way line.
  marking: set 35, names Skipton Road

## 8. station-lights (Traffic lights, left turn) | Skipton Road, left at the lights on to Station Road
said: "At the lights, turn left, please." 17 m before the stop
map: Skipton Road (30) -> Station Road (30), goes left -75°; lights at 28 m; ahead goes on: Keighley Road; passes Station Road L 36 m, School Street R 36 m
approach (moving, right: wait)
  state: Approaching the lights on Skipton Road. They are red.
  marking: set 45
clear (stop, right: go)
  state: At the stop line. The lights have turned green.
  marking: set 46
?? said only 17 m before the stop
