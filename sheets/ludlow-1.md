# ludlow-1: Ludlow route 1
8 scenarios, 3.7 km. Briefing: Ludlow route 1: scenarios The car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are mark

## 1. sheet-right (Emerging, right turn) | Leaving the test centre: the end of Eco Park Road, right on to Sheet Road
said: "At the end of the road, turn right, please." 127 m before the stop
map: Eco Park Road (?) -> Sheet Road (60), goes right 87°; no road ahead; passes Sheet Road L 8 m
approach (stop, right: wait) | who: white car, 31 m right, on Sheet Road, going right to left, 0.0 s from the car's way
  state: At the end of Eco Park Road, at the edge of Sheet Road.
  marking: set 1, names Sheet Road
clear (stop, right: go) | who: white car, 25 m left, on Sheet Road, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 2, names Sheet Road

## 2. sheet-zebra (Zebra crossing) | Sheet Road, the zebra crossing
said: "Follow the road ahead, please." 25 m before the stop
map: Sheet Road (30) -> Sheet Road (30), goes ahead 1°; zebra crossing at 38 m; passes Foldgate Lane L 20 m
approach (moving, right: wait) | who: pedestrian, 51 m ahead, on Sheet Road, going left to right, 2.3 s from the car's way
  state: On Sheet Road, the crossing just ahead.
  marking: set 42
clear (stop, right: go) | who: pedestrian, 12 m ahead right, on Sheet Road, going left to right, no longer meets the car's way
  state: Still at the crossing.
  marking: set 43

## 3. sheet-pull-up (Pulling up on the left) | Sheet Road, on the straight
said: "Pull up on the left at a convenient place, please." 35 m before the stop
map: Sheet Road (30) -> Sheet Road (30), goes ahead 11°
approach (moving, right: approach)
  state: On Sheet Road.
  marking: set 7
stopped (stop, right: approach)
  state: Stopped at the kerb.
  marking: set 8

## 4. sheet-move-off (Moving off) | Sheet Road, from the kerb
said: "Move off when you're ready, please." 0 m before the stop
map: Sheet Road (30) -> Sheet Road (30), goes ahead 3°
check (stop, right: wait) | who: cyclist, 21 m behind, on Sheet Road, going the car's way, 4.9 s from the car's way
  state: Stopped at the kerb, in Park.
  marking: set 9, names Select Drive
clear (stop, right: go) | who: cyclist, 35 m ahead, on Sheet Road, going the car's way, 0.0 s from the car's way
  state: Still at the kerb.
  marking: set 10, names Select Drive
?? names "Select Drive": not a road in this scene

## 5. temeside-pedestrian (Pedestrian stepping out) | Temeside, someone stepping out
said: "Follow the road ahead, please." 12 m before the stop
map: Temeside (?) -> Temeside (?), goes ahead 17°; passes Temeside Gardens L 53 m
approach (moving, right: wait) | who: pedestrian, 50 m ahead, on Temeside Gardens, going left to right, 0.8 s from the car's way
  state: On Temeside.
  marking: set 3
held (stop, right: go) | who: pedestrian, 16 m ahead, on Temeside, going left to right, no longer meets the car's way
  state: Stopped short of where the pedestrian crossed.
  marking: set 4

## 6. steventon-right (Emerging, right turn) | The end of Temeside, right on to Steventon Road
said: "At the end of the road, turn right, please." 70 m before the stop
map: Temeside (?) -> Steventon Road (?), goes right 62°; no road ahead; passes Steventon New Road L 8 m, Steventon Road R 8 m
approach (stop, right: wait) | who: grey car, 36 m ahead right, on Steventon Road, going right to left, 0.0 s from the car's way
  state: At the end of Temeside, at the edge of Steventon Road.
  marking: set 1, names Steventon Road
clear (stop, right: go) | who: grey car, 19 m left, on Steventon New Road, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 2, names Steventon Road

## 7. foldgate-pedestrian (Pedestrian stepping out) | Foldgate Lane, someone stepping out
said: "Follow the road ahead, please." 12 m before the stop
map: Foldgate Lane (30) -> Foldgate Lane (30), goes ahead 7°
approach (moving, right: wait) | who: pedestrian, 50 m ahead, on Foldgate Lane, going left to right, 0.0 s from the car's way
  state: On Foldgate Lane.
  marking: set 3
held (stop, right: go) | who: pedestrian, 16 m ahead, on Foldgate Lane, going left to right, no longer meets the car's way
  state: Stopped short of where the pedestrian crossed.
  marking: set 4

## 8. sheet-roundabout (Roundabout, ahead (second exit)) | Sheet Road at the Ludlow Bypass roundabout, ahead on to Sheet Road
said: "At the roundabout, take the second exit, please." 61 m before the stop
map: Sheet Road (60) -> Sheet Road (60), goes ahead 28°; roundabout at -8 m
approach (stop, right: wait) | who: blue car, 20 m right, on (unnamed: trunk), going right to left, 2.5 s from the car's way
  state: At the give way line of the roundabout.
  marking: set 37
clear (stop, right: go) | who: blue car, 26 m ahead left, on Ludlow Bypass, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 38
