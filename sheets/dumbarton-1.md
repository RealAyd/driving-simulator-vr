# dumbarton-1: Dumbarton: Stirling Road and Main Street
8 scenarios, 4.4 km. Briefing: Dumbarton: Stirling Road and Main Street: scenarios The car drives itself. At each scenario the scene stops: choose your observations and actions, in order, the

## 1. strathleven-pull-up (Pulling up on the left) | Strathleven Drive, on the straight
said: "Pull up on the left at a convenient place, please." 40 m before the stop
map: Strathleven Drive (30) -> Strathleven Drive (30), goes ahead 9°; passes Kirstie Place L -9 m; near: end of Kirstie Place 9 m
approach (moving, right: approach)
  state: On Strathleven Drive.
  marking: set 7
stopped (stop, right: approach)
  state: Stopped at the kerb.
  marking: set 8

## 2. strathleven-move-off (Moving off) | Strathleven Drive, from the kerb
said: "Move off when you're ready, please." 0 m before the stop
map: Strathleven Drive (30) -> Strathleven Park (30), goes left -91°; ahead goes on: Strathleven Drive; passes Strathleven Park L 32 m
check (stop, right: wait) | who: cyclist, 21 m behind, on Strathleven Drive, going the car's way, 3.1 s from the car's way
  state: Stopped at the kerb, in Park.
  marking: set 9, names Select Drive
clear (stop, right: go) | who: cyclist, 33 m ahead, on Strathleven Park, going right to left, 0.0 s from the car's way
  state: Still at the kerb.
  marking: set 10, names Select Drive
?? names "Select Drive": not a road in this scene
?? clear: needs signal-right, the car goes left

## 3. main-pedestrian (Pedestrian stepping out) | Main Street, someone stepping out
said: "Follow the road ahead, please." 12 m before the stop
map: Main Street (?) -> Main Street (?), goes ahead 2°; passes Dillichip Close L 8 m
approach (moving, right: wait) | who: pedestrian, 50 m ahead, on Main Street, going left to right, 0.0 s from the car's way
  state: On Main Street.
  marking: set 3
held (stop, right: go) | who: pedestrian, 17 m ahead, on Main Street, going left to right, no longer meets the car's way
  state: Stopped short of where the pedestrian crossed.
  marking: set 4

## 4. croft-right (Right turn across oncoming traffic) | Main Street, right into Croft Street
said: "Take the next road on the right, please." 99 m before the stop
map: Main Street then South Church Place (?) -> Croft Street (?), goes right 96°; ahead goes on: Main Street; passes Croft Street R 30 m, South Church Place L -2 m, Old School Place L -92 m
approach (stop, right: wait) | who: white car, 62 m ahead, on Main Street, coming towards it, 3.2 s from the car's way
  state: Waiting to turn right into Croft Street.
  marking: set 13, names Main Street
clear (stop, right: go) | who: white car, 21 m behind, on Main Street, coming towards it, no longer meets the car's way
  state: Still waiting to turn right.
  marking: set 14, names Croft Street, Check Croft Street

## 5. campbell-emerge (Emerging, left turn) | The end of Campbell Street, left on to Main Street
said: "At the end of the road, turn left, please." 79 m before the stop
map: Campbell Street (?) -> Main Street (?), goes left -93°; no road ahead
approach (stop, right: wait) | who: grey car, 27 m right, on Main Street, going right to left, 3.0 s from the car's way
  state: At the end of Campbell Street, at the edge of Main Street.
  marking: set 34, names Main Street
clear (stop, right: go) | who: grey car, 30 m left, on Main Street, going right to left, 0.0 s from the car's way
  state: Still at the give way line.
  marking: set 35, names Main Street

## 6. main-emerge (Emerging, right turn) | The end of Main Street, right on to the A813
said: "At the end of the road, turn right, please." 72 m before the stop
map: Main Street (?) -> A813 (30), goes right 80°; no road ahead
approach (stop, right: wait) | who: blue car, 33 m right, on A813, going right to left, 3.2 s from the car's way
  state: At the end of Main Street, at the edge of the A813.
  marking: set 78
clear (stop, right: go) | who: blue car, 24 m left, on A813, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 79

## 7. stirling-crossing (Pedestrian crossing) | Stirling Road, the signal crossing
said: "Follow the road ahead, please." 25 m before the stop
map: Stirling Road (30) -> Stirling Road (30), goes ahead 6°; lights at 41 m; signal crossing at 38 m
approach (moving, right: wait) | who: pedestrian, 46 m ahead, on Stirling Road, going left to right, 2.3 s from the car's way
  state: On Stirling Road, the crossing just ahead.
  marking: set 11
clear (stop, right: go) | who: pedestrian, 12 m ahead right, on Stirling Road, going left to right, no longer meets the car's way
  state: Still at the crossing.
  marking: set 12

## 8. stirling-roundabout (Roundabout, turn right (third exit)) | Stirling Road at the Strathleven Park roundabout, right on to Strathleven Park
said: "At the roundabout, take the third exit, please." 63 m before the stop
map: Stirling Road (30) -> Strathleven Park (30), goes right 81°; roundabout at -1 m; no road ahead; passes Strathleven Park L 56 m, Redburn L 23 m
approach (stop, right: wait) | who: red car, 25 m ahead right, on Strathleven Park, going right to left, 2.6 s from the car's way
  state: At the give way line of the roundabout.
  marking: set 36
clear (stop, right: go) | who: red car, 26 m ahead left, on Redburn, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 6
