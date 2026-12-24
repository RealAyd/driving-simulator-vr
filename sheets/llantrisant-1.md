# llantrisant-1: Llantrisant: School Road and Windsor Drive
8 scenarios, 3.0 km. Briefing: Llantrisant: School Road and Windsor Drive: scenarios The car drives itself. At each scenario the scene stops: choose your observations and actions, in order, t

## 1. school-road-roundabout (Roundabout, turn left (first exit)) | School Road at the School Road roundabout, left on to School Road
said: "At the roundabout, take the first exit, please." 85 m before the stop
map: School Road (30) -> School Road (20), goes left -50°; roundabout at -7 m; no road ahead
approach (stop, right: wait) | who: white car, 25 m right, on School Road, going right to left, 3.1 s from the car's way
  state: At the give way line of the roundabout.
  marking: set 41
clear (stop, right: go) | who: white car, 22 m ahead left, on School Road, going the car's way, 0.0 s from the car's way
  state: Still at the give way line.
  marking: set 32

## 2. school-road-pedestrian (Pedestrian stepping out) | School Road, someone stepping out
said: "Follow the road ahead, please." 12 m before the stop
map: School Road (20) -> School Road (20), goes ahead 0°
approach (moving, right: wait) | who: pedestrian, 50 m ahead, on School Road, going left to right, 0.0 s from the car's way
  state: On School Road.
  marking: set 3
held (stop, right: go) | who: pedestrian, 17 m ahead, on School Road, going left to right, no longer meets the car's way
  state: Stopped short of where the pedestrian crossed.
  marking: set 4

## 3. miskin-mini (Mini-roundabout, turn right) | School Road at Miskin, right on to the B4264
said: "At the mini-roundabout, turn right, please." 92 m before the stop
map: School Road (20) -> (unnamed: b4264) (30), goes right 124°; mini at 26 m; no road ahead
approach (stop, right: wait) | who: grey car, 35 m right, on (unnamed: b4264), going right to left, 4.3 s from the car's way
  state: At the give way line of the mini-roundabout.
  marking: set 77
clear (stop, right: go) | who: grey car, 14 m ahead, on (unnamed: b4264), going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 6

## 4. miskin-crescent-pull-up (Pulling up on the left) | Miskin Crescent, on the straight
said: "Pull up on the left at a convenient place, please." 151 m before the stop
map: Windsor Drive then Miskin Crescent (20) -> Miskin Crescent (20), goes ahead 9°; near: end of Windsor Drive 25 m
approach (moving, right: approach)
  state: On Miskin Crescent.
  marking: set 7
stopped (stop, right: approach)
  state: Stopped at the kerb.
  marking: set 8

## 5. miskin-crescent-move-off (Moving off) | Miskin Crescent, from the kerb
said: "Move off when you're ready, please." 0 m before the stop
map: Miskin Crescent (20) -> Miskin Crescent (20), goes ahead -2°
check (stop, right: wait) | who: cyclist, 21 m behind, on Miskin Crescent, going the car's way, 5.1 s from the car's way
  state: Stopped at the kerb, in Park.
  marking: set 9, names Select Drive
clear (stop, right: go) | who: cyclist, 35 m ahead, on Miskin Crescent, going the car's way, 0.0 s from the car's way
  state: Still at the kerb.
  marking: set 10, names Select Drive
?? names "Select Drive": not a road in this scene

## 6. new-mill-turn (Right turn across oncoming traffic) | the B4264, right into New Mill Corner
said: "Take the next road on the right, please." 93 m before the stop
map: (unnamed: b4264) (30) -> New Mill Corner (20), goes right 136°; no road ahead; passes New Mill Corner R 22 m
approach (stop, right: wait) | who: blue car, 53 m ahead, on (unnamed: b4264), coming towards it, 3.2 s from the car's way
  state: Waiting to turn right into New Mill Corner.
  marking: set 93
clear (stop, right: go) | who: blue car, 21 m behind, on (unnamed: b4264), coming towards it, no longer meets the car's way
  state: Still waiting to turn right.
  marking: set 14

## 7. school-road-pedestrian-back (Pedestrian stepping out) | School Road, someone stepping out
said: "Follow the road ahead, please." 12 m before the stop
map: School Road (20) -> School Road (20), goes ahead -22°; passes The Chestnuts R 74 m
approach (moving, right: wait) | who: pedestrian, 50 m ahead, on School Road, going left to right, 0.0 s from the car's way
  state: On School Road.
  marking: set 3
held (stop, right: go) | who: pedestrian, 17 m ahead, on School Road, going left to right, no longer meets the car's way
  state: Stopped short of where the pedestrian crossed.
  marking: set 4

## 8. school-road-roundabout-back (Roundabout, turn right (third exit)) | School Road at the School Road roundabout, right on to School Road
said: "At the roundabout, take the third exit, please." 125 m before the stop
map: School Road (20) -> School Road (30), goes right 130°; roundabout at -15 m; no road ahead; passes Ffordd Cefn-yr-Hendy L 95 m
approach (stop, right: wait) | who: red car, 25 m right, on School Road, going right to left, 3.0 s from the car's way
  state: At the give way line of the roundabout.
  marking: set 36
clear (stop, right: go) | who: red car, 22 m ahead left, on School Road, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 6
