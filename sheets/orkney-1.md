# orkney-1: Orkney: Kirkwall, Ayre Road and Junction Road
8 scenarios, 4.1 km. Briefing: Orkney: Kirkwall, Ayre Road and Junction Road: scenarios The car drives itself. At each scenario the scene stops: choose your observations and actions, in order

## 1. grainshore-pull-up (Pulling up on the left) | Grainshore Road, on the straight
said: "Pull up on the left at a convenient place, please." 45 m before the stop
map: Grainshore Road (?) -> Grainshore Road (?), goes ahead 3°
approach (moving, right: approach)
  state: On Grainshore Road.
  marking: set 7
stopped (stop, right: approach)
  state: Stopped at the kerb.
  marking: set 8

## 2. grainshore-move-off (Moving off) | Grainshore Road, from the kerb
said: "Move off when you're ready, please." 0 m before the stop
map: Grainshore Road (?) -> Grainshore Road (?), goes ahead 0°
check (stop, right: wait) | who: cyclist, 21 m behind, on Grainshore Road, going the car's way, 5.2 s from the car's way
  state: Stopped at the kerb, in Park.
  marking: set 9, names Select Drive
clear (stop, right: go) | who: cyclist, 35 m ahead, on Grainshore Road, going the car's way, 0.0 s from the car's way
  state: Still at the kerb.
  marking: set 10, names Select Drive
?? names "Select Drive": not a road in this scene

## 3. ayre-roundabout (Roundabout, turn left (first exit)) | Grainshore Road at the Pickaquoy Road roundabout, left on to Ayre Road
said: "At the roundabout, take the first exit, please." 103 m before the stop
map: Grainshore Road (?) -> Ayre Road (?), goes left -131°; roundabout at -5 m; no road ahead; passes Ayre Road L 20 m
approach (stop, right: wait) | who: white car, 27 m ahead, on (unnamed: a965), coming towards it, 3.1 s from the car's way
  state: At the give way line of the roundabout.
  marking: set 41
clear (stop, right: go) | who: white car, 23 m left, on Ayre Road, going right to left, 0.0 s from the car's way
  state: Still at the give way line.
  marking: set 32

## 4. burgh-mini (Mini-roundabout, ahead) | Ayre Road at Burgh Road, ahead on to Ayre Road
said: "At the mini-roundabout, follow the road ahead, please." 96 m before the stop
map: Ayre Road (?) -> Ayre Road (?), goes ahead 1°; mini at 8 m; passes Burgh Road R 8 m
approach (stop, right: wait) | who: grey car, 26 m right, on Burgh Road, going right to left, 3.0 s from the car's way
  state: At the give way line of the mini-roundabout.
  marking: set 76
clear (stop, right: go) | who: grey car, 25 m ahead, on Ayre Road, going the car's way, 0.0 s from the car's way
  state: Still at the give way line.
  marking: set 38

## 5. junction-mini (Mini-roundabout, turn right) | Junction Road at Pickaquoy Road, right on to Pickaquoy Road
said: "At the mini-roundabout, turn right, please." 102 m before the stop
map: Junction Road (?) -> Pickaquoy Road (?), goes right 117°; mini at 8 m; no road ahead; passes Leslie's Close L -64 m
approach (stop, right: wait) | who: blue car, 25 m right, on Pickaquoy Road, going right to left, 3.0 s from the car's way
  state: At the give way line of the mini-roundabout.
  marking: set 77
clear (stop, right: go) | who: blue car, 26 m ahead, on Junction Road, going the car's way, no longer meets the car's way
  state: Still at the give way line.
  marking: set 6

## 6. pickaquoy-zebra (Zebra crossing) | Pickaquoy Road, the zebra crossing
said: "Follow the road ahead, please." 25 m before the stop
map: Pickaquoy Road (?) -> Pickaquoy Road (?), goes ahead -1°
approach (moving, right: wait) | who: pedestrian, 51 m ahead, on Pickaquoy Road, going left to right, 2.3 s from the car's way
  state: On Pickaquoy Road, the crossing just ahead.
  marking: set 42
clear (stop, right: go) | who: pedestrian, 12 m ahead right, on Pickaquoy Road, going left to right, no longer meets the car's way
  state: Still at the crossing.
  marking: set 43

## 7. grainshore-roundabout (Roundabout, ahead (second exit)) | Pickaquoy Road at the Ayre Road roundabout, ahead on to Grainshore Road
said: "At the roundabout, take the second exit, please." 103 m before the stop
map: Pickaquoy Road (?) -> Grainshore Road (?), goes right 38°; roundabout at 0 m; no road ahead; passes Hatston Brae L 21 m, Grainshore Road L 46 m
approach (stop, right: wait) | who: red car, 26 m ahead right, on Ayre Road, going right to left, 3.0 s from the car's way
  state: At the give way line of the roundabout.
  marking: set 37
clear (stop, right: go) | who: red car, 23 m ahead left, on Hatston Brae, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 38

## 8. grainshore-pedestrian (Pedestrian stepping out) | Grainshore Road, someone stepping out
said: "Follow the road ahead, please." 12 m before the stop
map: Grainshore Road (?) -> Grainshore Road (?), goes ahead -11°
approach (moving, right: wait) | who: pedestrian, 50 m ahead, on Grainshore Road, going left to right, 0.0 s from the car's way
  state: On Grainshore Road.
  marking: set 3
held (stop, right: go) | who: pedestrian, 17 m ahead, on Grainshore Road, going left to right, no longer meets the car's way
  state: Stopped short of where the pedestrian crossed.
  marking: set 4
