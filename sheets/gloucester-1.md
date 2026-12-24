# gloucester-1: Gloucester: Bristol Road and Olympus Park
8 scenarios, 2.5 km. Briefing: Gloucester: Bristol Road and Olympus Park: scenarios The car drives itself. At each scenario the scene stops: choose your observations and actions, in order, th

## 1. merlin-roundabout (Roundabout, turn right (third exit)) | Falcon Close at the Merlin Drive roundabout, right on to Merlin Drive
said: "At the roundabout, take the third exit, please." 207 m before the stop
map: Driving Test Centre then Falcon Close (30) -> Merlin Drive (30), goes right 87°; roundabout at -1 m; no road ahead; passes Merlin Drive L 24 m, Falcon Close L -171 m, Merlin Drive L 53 m, Sabre Close L 47 m, (unnamed: unclassified) R 5 m
approach (stop, right: wait) | who: white car, 26 m right, on Merlin Drive, going right to left, 3.0 s from the car's way
  state: At the give way line of the roundabout.
  marking: set 36
clear (stop, right: go) | who: white car, 23 m left, on Merlin Drive, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 6

## 2. bristol-lights-right (Traffic lights, right turn) | Merlin Drive, right at the lights on to Bristol Road
said: "At the lights, turn right, please." 39 m before the stop
map: Merlin Drive (30) -> Bristol Road (30), goes right 86°; lights at 28 m; signal crossing at 32 m; ahead goes on: Olympus Park; passes Bristol Road L 47 m, Olympus Park L 63 m
approach (moving, right: wait)
  state: Approaching the lights on Merlin Drive. They are red.
  marking: set 16
clear (stop, right: go)
  state: At the stop line. The lights have turned green.
  marking: set 17

## 3. bristol-pull-up (Pulling up on the left) | Bristol Road, on the straight
said: "Pull up on the left at a convenient place, please." 20 m before the stop
map: Bristol Road (30) -> Bristol Road (30), goes ahead 1°; near: end of Old Elmore Lane 22 m
approach (moving, right: approach)
  state: On Bristol Road.
  marking: set 7
stopped (stop, right: approach)
  state: Stopped at the kerb.
  marking: set 8
?? said only 20 m before the stop

## 4. bristol-move-off (Moving off) | Bristol Road, from the kerb
said: "Move off when you're ready, please." 0 m before the stop
map: Bristol Road (30) -> Bristol Road (30), goes ahead 1°
check (stop, right: wait) | who: cyclist, 21 m behind, on Bristol Road, going the car's way, 4.8 s from the car's way
  state: Stopped at the kerb, in Park.
  marking: set 9, names Select Drive
clear (stop, right: go) | who: cyclist, 35 m ahead, on Bristol Road, going the car's way, 0.0 s from the car's way
  state: Still at the kerb.
  marking: set 10, names Select Drive
?? names "Select Drive": not a road in this scene

## 5. bristol-crossing (Pedestrian crossing) | Bristol Road, the signal crossing
said: "Follow the road ahead, please." 27 m before the stop
map: Bristol Road (30) -> Bristol Road (30), goes ahead 4°; lights at 42 m; signal crossing at 37 m
approach (moving, right: wait) | who: pedestrian, 46 m ahead, on Bristol Road, going left to right, 2.3 s from the car's way
  state: On Bristol Road, the crossing just ahead.
  marking: set 11
clear (stop, right: go) | who: pedestrian, 12 m ahead right, on Bristol Road, going left to right, no longer meets the car's way
  state: Still at the crossing.
  marking: set 12

## 6. olympus-mini (Mini-roundabout, ahead) | Olympus Park at the mini-roundabout, ahead on to Olympus Park
said: "At the mini-roundabout, follow the road ahead, please." 101 m before the stop
map: Olympus Park (30) -> Olympus Park (30), goes ahead 15°; mini at 20 m; passes (unnamed: unclassified) R -70 m, Olympus Park L 20 m
approach (stop, right: wait) | who: grey car, 45 m ahead, on Olympus Park, coming towards it, 0.0 s from the car's way
  state: At the give way line of the mini-roundabout.
  marking: set 76
clear (stop, right: go) | who: grey car, 17 m ahead left, on (unnamed: service), going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 38

## 7. olympus-pedestrian (Pedestrian stepping out) | Olympus Park, someone stepping out
said: "Follow the road ahead, please." 32 m before the stop
map: Olympus Park (30) -> Olympus Park (30), goes ahead 14°
approach (moving, right: wait) | who: pedestrian, 38 m ahead, on Olympus Park, going left to right, 0.0 s from the car's way
  state: On Olympus Park.
  marking: set 3
held (stop, right: go) | who: pedestrian, 17 m ahead, on Olympus Park, going left to right, no longer meets the car's way
  state: Stopped short of where the pedestrian crossed.
  marking: set 4

## 8. olympus-lights (Traffic lights, ahead) | Olympus Park, the lights at Bristol Road
said: "Follow the road ahead, please." 53 m before the stop
map: Olympus Park (30) -> Merlin Drive (30), goes ahead -19°; lights at 27 m; passes Bristol Road L 37 m
approach (moving, right: wait)
  state: Approaching the lights on Olympus Park. They are red.
  marking: set 39
clear (stop, right: go)
  state: At the stop line. The lights have turned green.
  marking: set 40
