# thurso-1: Thurso: Castlegreen Road and Olrig Street
8 scenarios, 3.2 km. Briefing: Thurso: Castlegreen Road and Olrig Street: scenarios The car drives itself. At each scenario the scene stops: choose your observations and actions, in order, th

## 1. pennyland-left (Emerging, left turn) | Leaving the test centre: the end of Pennyland Drive, left on to Castlegreen Road
said: "At the end of the road, turn left, please." 106 m before the stop
map: Pennyland Drive (20) -> Castlegreen Road (20), goes left -92°; no road ahead; passes Trostan Road L -83 m
approach (stop, right: wait) | who: white car, 29 m right, on Castlegreen Road, going right to left, 3.0 s from the car's way
  state: At the end of Pennyland Drive, at the edge of Castlegreen Road.
  marking: set 34, names Castlegreen Road
clear (stop, right: go) | who: white car, 30 m left, on Castlegreen Road, going right to left, 0.0 s from the car's way
  state: Still at the give way line.
  marking: set 35, names Castlegreen Road
?? says "end of the road": the car turns off before it, at Trostan Road

## 2. castlegreen-right (Emerging, right turn) | The end of Castlegreen Road, right on to Smith Terrace
said: "At the end of the road, turn right, please." 105 m before the stop
map: Castlegreen Road (20) -> Smith Terrace (30), goes right 91°; no road ahead
approach (stop, right: wait) | who: grey car, 34 m right, on Smith Terrace, going right to left, 3.3 s from the car's way
  state: At the end of Castlegreen Road, at the edge of Smith Terrace.
  marking: set 1, names Smith Terrace
clear (stop, right: go) | who: grey car, 23 m left, on Smith Terrace, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 2, names Smith Terrace

## 3. smith-pull-up (Pulling up on the left) | Smith Terrace, on the straight
said: "Pull up on the left at a convenient place, please." 33 m before the stop
map: Smith Terrace (30) -> Smith Terrace (30), goes ahead 1°; passes Holborn Avenue R -15 m; near: end of Holborn Avenue 15 m
approach (moving, right: approach)
  state: On Smith Terrace.
  marking: set 7
stopped (stop, right: approach)
  state: Stopped at the kerb.
  marking: set 8

## 4. smith-move-off (Moving off) | Smith Terrace, from the kerb
said: "Move off when you're ready, please." 0 m before the stop
map: Smith Terrace (30) -> Smith Terrace (30), goes ahead 1°
check (stop, right: wait) | who: cyclist, 21 m behind, on Smith Terrace, going the car's way, 4.8 s from the car's way
  state: Stopped at the kerb, in Park.
  marking: set 9, names Select Drive
clear (stop, right: go) | who: cyclist, 35 m ahead, on Smith Terrace, going the car's way, 0.0 s from the car's way
  state: Still at the kerb.
  marking: set 10, names Select Drive
?? names "Select Drive": not a road in this scene

## 5. traill-lights (Traffic lights, ahead) | Traill Street, the lights at Sir George's Street
said: "Follow the road ahead, please." 20 m before the stop
map: Traill Street (20) -> Sir John's Square (?), goes ahead 2°; lights at 28 m; signal crossing at 35 m; passes Sir John's Square R 35 m, Sir George's Street L 54 m
approach (moving, right: wait)
  state: Approaching the lights on Traill Street. They are red.
  marking: set 39
clear (stop, right: go)
  state: At the stop line. The lights have turned green.
  marking: set 40

## 6. castlegreen-into (Right turn across oncoming traffic) | Princes Street, right into Castlegreen Road
said: "Take the next road on the right, please." 112 m before the stop
map: Princes Street then Ormlie Road (20) -> Castlegreen Road (20), goes right 69°; ahead goes on: Ormlie Road; passes Lovers Lane L -16 m, Castlegreen Road R 5 m
approach (stop, right: wait) | who: blue car, 37 m ahead, on Ormlie Road, coming towards it, 3.2 s from the car's way
  state: Waiting to turn right into Castlegreen Road.
  marking: set 13, names Princes Street
clear (stop, right: go) | who: blue car, 21 m behind, on Princes Street, coming towards it, no longer meets the car's way
  state: Still waiting to turn right.
  marking: set 14, names Castlegreen Road, Check Castlegreen Road

## 7. castlegreen-pedestrian (Pedestrian stepping out) | Castlegreen Road, someone stepping out
said: "Follow the road ahead, please." 12 m before the stop
map: Castlegreen Road (20) -> Castlegreen Road (20), goes ahead 20°; passes Calder Drive L 39 m
approach (moving, right: wait) | who: pedestrian, 50 m ahead, on Castlegreen Road, going left to right, 0.0 s from the car's way
  state: On Castlegreen Road.
  marking: set 3
held (stop, right: go) | who: pedestrian, 16 m ahead right, on Castlegreen Road, going left to right, no longer meets the car's way
  state: Stopped short of where the pedestrian crossed.
  marking: set 4

## 8. pennyland-pedestrian (Pedestrian stepping out) | Pennyland Drive, someone stepping out
said: "Follow the road ahead, please." 12 m before the stop
map: Pennyland Drive (20) -> Pennyland Drive (20), goes left -43°; no road ahead; passes Pennyland Place R 75 m, Trostan Road R 16 m
approach (moving, right: wait) | who: pedestrian, 43 m ahead left, on Pennyland Drive, going the car's way, 0.0 s from the car's way
  state: On Pennyland Drive.
  marking: set 3
held (stop, right: go) | who: pedestrian, 17 m ahead, on Pennyland Drive, going left to right, no longer meets the car's way
  state: Stopped short of where the pedestrian crossed.
  marking: set 4
?? says ahead, the car goes left (-43°)
