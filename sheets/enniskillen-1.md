# enniskillen-1: Enniskillen: Irvinestown Road and Lower Chanterhill Road
8 scenarios, 4.1 km. Briefing: Enniskillen: Irvinestown Road and Lower Chanterhill Road: scenarios The car drives itself. At each scenario the scene stops: choose your observations and action

## 1. coa-roundabout (Roundabout, ahead (second exit)) | Coa Road at the Coa Road Roundabout, ahead on to Lower Chanterhill Road
said: "At the roundabout, take the second exit, please." 56 m before the stop
map: Coa Road (40) -> Lower Chanterhill Road (40), goes ahead 13°; roundabout at -6 m; passes Lower Chanterhill Road L 67 m, Crannog Way L 54 m
approach (stop, right: wait) | who: white car, 27 m ahead right, on Crannog Way, going right to left, 3.0 s from the car's way
  state: At the give way line of the roundabout.
  marking: set 37
clear (stop, right: go) | who: white car, 23 m ahead left, on Coa Road Roundabout, going the car's way, no longer meets the car's way
  state: Still at the give way line.
  marking: set 38

## 2. chanterhill-pedestrian (Pedestrian stepping out) | Lower Chanterhill Road, someone stepping out
said: "Follow the road ahead, please." 12 m before the stop
map: Lower Chanterhill Road (40) -> Lower Chanterhill Road (30), goes ahead 3°; passes Drumlar Park L -6 m
approach (moving, right: wait) | who: pedestrian, 50 m ahead, on Lower Chanterhill Road, going left to right, 0.0 s from the car's way
  state: On Lower Chanterhill Road.
  marking: set 3
held (stop, right: go) | who: pedestrian, 17 m ahead, on Lower Chanterhill Road, going left to right, no longer meets the car's way
  state: Stopped short of where the pedestrian crossed.
  marking: set 4

## 3. chanterhill-right (Emerging, right turn) | The end of Lower Chanterhill Road, right on to Irvinestown Road
said: "At the end of the road, turn right, please." 57 m before the stop
map: Lower Chanterhill Road (40) -> Irvinestown Road (40), goes right 148°; no road ahead; passes Irvinestown Road R 8 m
approach (stop, right: wait) | who: grey car, 36 m right, on Irvinestown Road, going right to left, 2.6 s from the car's way
  state: At the end of Lower Chanterhill Road, at the edge of Irvinestown Road.
  marking: set 1, names Irvinestown Road
clear (stop, right: go) | who: grey car, 20 m ahead left, on Irvinestown Road, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 2, names Irvinestown Road

## 4. irvinestown-pull-up (Pulling up on the left) | Irvinestown Road, on the straight
said: "Pull up on the left at a convenient place, please." 35 m before the stop
map: Irvinestown Road (40) -> Irvinestown Road (40), goes ahead 2°
approach (moving, right: approach)
  state: On Irvinestown Road.
  marking: set 7
stopped (stop, right: approach)
  state: Stopped at the kerb.
  marking: set 8

## 5. irvinestown-move-off (Moving off) | Irvinestown Road, from the kerb
said: "Move off when you're ready, please." 0 m before the stop
map: Irvinestown Road (40) -> Irvinestown Road (40), goes ahead 5°
check (stop, right: wait) | who: cyclist, 21 m behind, on Irvinestown Road, going the car's way, 4.8 s from the car's way
  state: Stopped at the kerb, in Park.
  marking: set 9, names Select Drive
clear (stop, right: go) | who: cyclist, 35 m ahead, on Irvinestown Road, going the car's way, 0.0 s from the car's way
  state: Still at the kerb.
  marking: set 10, names Select Drive
?? names "Select Drive": not a road in this scene

## 6. cherrymount-roundabout (Roundabout, turn right (fourth exit)) | Irvinestown Road at the Cherrymount Roundabout, right on to Irvinestown Road
said: "At the roundabout, take the fourth exit, please." 68 m before the stop
map: Irvinestown Road (40) -> Irvinestown Road (40), goes left -165°; roundabout at -2 m; no road ahead; passes Cherrymount Roundabout R 95 m, (unnamed: a32) L 58 m, Irvinestown Road L 92 m, Cornagrade Road L 31 m
approach (stop, right: wait) | who: blue car, 25 m right, on Crannog Way, going right to left, 0.4 s from the car's way
  state: At the give way line of the roundabout.
  marking: set 80
clear (stop, right: go) | who: blue car, 22 m ahead left, on Cornagrade Road, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 6

## 7. irvinestown-pedestrian (Pedestrian stepping out) | Irvinestown Road, someone stepping out
said: "Follow the road ahead, please." 12 m before the stop
map: Irvinestown Road (40) -> Irvinestown Road (40), goes ahead -6°
approach (moving, right: wait) | who: pedestrian, 50 m ahead, on Irvinestown Road, going left to right, 0.0 s from the car's way
  state: On Irvinestown Road.
  marking: set 3
held (stop, right: go) | who: pedestrian, 17 m ahead, on Irvinestown Road, going left to right, no longer meets the car's way
  state: Stopped short of where the pedestrian crossed.
  marking: set 4

## 8. coa-roundabout-back (Roundabout, ahead (second exit)) | Lower Chanterhill Road at the Coa Road Roundabout, ahead on to Coa Road
said: "At the roundabout, take the second exit, please." 60 m before the stop
map: Lower Chanterhill Road (40) -> Coa Road (40), goes ahead -28°; roundabout at -8 m; passes Coa Road L 59 m, Crannog Way L 43 m
approach (stop, right: wait) | who: red car, 26 m ahead right, on Crannog Way, going right to left, 3.0 s from the car's way
  state: At the give way line of the roundabout.
  marking: set 37
clear (stop, right: go) | who: red car, 22 m ahead left, on Coa Road Roundabout, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 38
