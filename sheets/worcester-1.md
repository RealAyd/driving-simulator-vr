# worcester-1: Worcester: Brindley Road and Berkeley Way
8 scenarios, 2.6 km. Briefing: Worcester: Brindley Road and Berkeley Way: scenarios The car drives itself. At each scenario the scene stops: choose your observations and actions, in order, th

## 1. berkeley-crossing (Pedestrian crossing) | Berkeley Way, the signal crossing
said: "Follow the road ahead, please." 17 m before the stop
map: Berkeley Way (40) -> Berkeley Way (40), goes ahead 5°; lights at 38 m; signal crossing at 35 m
approach (moving, right: wait) | who: pedestrian, 41 m ahead, on Berkeley Way, going left to right, 0.0 s from the car's way
  state: On Berkeley Way, the crossing just ahead.
  marking: set 11
clear (stop, right: go) | who: pedestrian, 11 m ahead right, on Berkeley Way, going left to right, no longer meets the car's way
  state: Still at the crossing.
  marking: set 12

## 2. berkeley-east-crossing (Pedestrian crossing) | Berkeley Way, the signal crossing
said: "Follow the road ahead, please." 17 m before the stop
map: Berkeley Way (50) -> Berkeley Way (50), goes ahead 0°; lights at 41 m; signal crossing at 35 m
approach (moving, right: wait) | who: pedestrian, 41 m ahead, on Berkeley Way, going left to right, 0.0 s from the car's way
  state: On Berkeley Way, the crossing just ahead.
  marking: set 11
clear (stop, right: go) | who: pedestrian, 11 m ahead right, on Berkeley Way, going left to right, no longer meets the car's way
  state: Still at the crossing.
  marking: set 12

## 3. berkeley-pull-up (Pulling up on the left) | Berkeley Way, on the straight
said: "Pull up on the left at a convenient place, please." 45 m before the stop
map: Berkeley Way (50) -> Berkeley Way (50), goes ahead -2°; passes Hastings Drive R -12 m; near: end of Hastings Drive 7 m, end of Hastings Drive 12 m, end of St Nicholas Lane 27 m
approach (moving, right: approach)
  state: On Berkeley Way.
  marking: set 7
stopped (stop, right: approach)
  state: Stopped at the kerb.
  marking: set 8

## 4. berkeley-move-off (Moving off) | Berkeley Way, from the kerb
said: "Move off when you're ready, please." 0 m before the stop
map: Berkeley Way (50) -> Berkeley Way (50), goes ahead 0°; near: end of Hastings Drive 19 m
check (stop, right: wait) | who: cyclist, 22 m behind, on Berkeley Way, going the car's way, 5.5 s from the car's way
  state: Stopped at the kerb, in Park.
  marking: set 9, names Select Drive
clear (stop, right: go) | who: cyclist, 34 m ahead, on Berkeley Way, going the car's way, 0.0 s from the car's way
  state: Still at the kerb.
  marking: set 10, names Select Drive
?? names "Select Drive": not a road in this scene

## 5. wainwright-pedestrian (Pedestrian stepping out) | Wainwright Road, someone stepping out
said: "Follow the road ahead, please." 12 m before the stop
map: Wainwright Road (?) -> Wainwright Road (?), goes ahead -17°
approach (moving, right: wait) | who: pedestrian, 57 m ahead, on Wainwright Road, going left to right, 0.0 s from the car's way
  state: On Wainwright Road.
  marking: set 3
held (stop, right: go) | who: pedestrian, 17 m ahead, on Wainwright Road, going left to right, no longer meets the car's way
  state: Stopped short of where the pedestrian crossed.
  marking: set 4

## 6. wainwright-west-pedestrian (Pedestrian stepping out) | Wainwright Road, someone stepping out
said: "Follow the road ahead, please." 12 m before the stop
map: Wainwright Road (?) -> Wainwright Road (?), goes ahead 12°; passes (unnamed: unclassified) L 87 m
approach (moving, right: wait) | who: pedestrian, 58 m ahead, on Wainwright Road, going left to right, 0.0 s from the car's way
  state: On Wainwright Road.
  marking: set 3
held (stop, right: go) | who: pedestrian, 17 m ahead, on Wainwright Road, going left to right, no longer meets the car's way
  state: Stopped short of where the pedestrian crossed.
  marking: set 4

## 7. wainwright-north-pedestrian (Pedestrian stepping out) | Wainwright Road, someone stepping out
said: "Follow the road ahead, please." 12 m before the stop
map: Wainwright Road (?) -> Wainwright Road (?), goes ahead 19°; passes Knightsbridge Park L 80 m
approach (moving, right: wait) | who: pedestrian, 58 m ahead, on Wainwright Road, going left to right, 0.0 s from the car's way
  state: On Wainwright Road.
  marking: set 3
held (stop, right: go) | who: pedestrian, 17 m ahead, on Wainwright Road, going left to right, no longer meets the car's way
  state: Stopped short of where the pedestrian crossed.
  marking: set 4

## 8. brindley-pedestrian (Pedestrian stepping out) | Brindley Road, someone stepping out
said: "Follow the road ahead, please." 12 m before the stop
map: Wainwright Road (?) -> Brindley Road (?), goes left -60°; roundabout at -20 m; no road ahead; passes Brindley Road L 3 m, Gresley Road R 73 m
approach (moving, right: wait) | who: pedestrian, 57 m left, on Brindley Road, going the car's way, 0.0 s from the car's way
  state: On Brindley Road.
  marking: set 3
held (stop, right: go) | who: pedestrian, 17 m ahead, on Brindley Road, going left to right, no longer meets the car's way
  state: Stopped short of where the pedestrian crossed.
  marking: set 4
?? says ahead, the car goes left (-60°)
