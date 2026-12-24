# banff-1: Banff: Bellevue Road and Seafield Street
8 scenarios, 2.4 km. Briefing: Banff: Bellevue Road and Seafield Street: scenarios The car drives itself. At each scenario the scene stops: choose your observations and actions, in order, the

## 1. high-crossing (Pedestrian crossing) | High Street, the signal crossing
said: "Follow the road ahead, please." 25 m before the stop
map: Castle Lane then Castle Street (30) -> High Street (30), goes ahead 2°; lights at 42 m; signal crossing at 36 m; passes Strait Path L 54 m, Boyndie Street R 36 m
approach (moving, right: wait) | who: pedestrian, 45 m ahead, on High Street, going left to right, 2.3 s from the car's way
  state: On High Street, the crossing just ahead.
  marking: set 11
clear (stop, right: go) | who: pedestrian, 12 m ahead right, on High Street, going left to right, no longer meets the car's way
  state: Still at the crossing.
  marking: set 12

## 2. bellevue-mini (Mini-roundabout, turn right) | Sandyhill Road at Bellevue Road, right on to Bellevue Road
said: "At the mini-roundabout, turn right, please." 101 m before the stop
map: Sandyhill Road (30) -> Bellevue Road (?), goes right 71°; mini at 8 m; ahead goes on: Sandyhill Road; passes Bellevue Road R 8 m, Gardiner's Brae R -59 m
approach (stop, right: wait) | who: white car, 28 m ahead right, on Bellevue Road, going right to left, 0.0 s from the car's way
  state: At the give way line of the mini-roundabout.
  marking: set 77
clear (stop, right: go) | who: white car, 25 m ahead, on Sandyhill Road, going the car's way, no longer meets the car's way
  state: Still at the give way line.
  marking: set 6

## 3. bellevue-pedestrian (Pedestrian stepping out) | Bellevue Road, someone stepping out
said: "Follow the road ahead, please." 12 m before the stop
map: Bellevue Road (?) -> Bellevue Road (?), goes ahead 0°; passes St Combs Court L -7 m
approach (moving, right: wait) | who: pedestrian, 50 m ahead, on Bellevue Road, going left to right, 0.8 s from the car's way
  state: On Bellevue Road.
  marking: set 3
held (stop, right: go) | who: pedestrian, 17 m ahead, on Bellevue Road, going left to right, no longer meets the car's way
  state: Stopped short of where the pedestrian crossed.
  marking: set 4

## 4. whinhill-right (Emerging, right turn) | The end of Bellevue Road, right on to Whinhill Road
said: "At the end of the road, turn right, please." 107 m before the stop
map: Bellevue Road (?) -> Whinhill Road (?), goes right 100°; no road ahead; passes Whinhill Road R 8 m
approach (stop, right: wait) | who: grey car, 33 m right, on Whinhill Road, going right to left, 3.3 s from the car's way
  state: At the end of Bellevue Road, at the edge of Whinhill Road.
  marking: set 1, names Whinhill Road
clear (stop, right: go) | who: grey car, 23 m left, on Whinhill Road, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 2, names Whinhill Road

## 5. tannery-roundabout (Roundabout, ahead (second exit)) | Whinhill Road at the Tannery Street roundabout, ahead on to Duncan Street
said: "At the roundabout, take the second exit, please." 62 m before the stop
map: Whinhill Road (?) -> Duncan Street (?), goes left -64°; roundabout at -2 m; no road ahead; passes Malcolm Road R -10 m, Duncan Street L 36 m, (unnamed: tertiary) L 7 m
approach (stop, right: wait) | who: blue car, 25 m right, on (unnamed: tertiary), going right to left, 3.0 s from the car's way
  state: At the give way line of the roundabout.
  marking: set 37
clear (stop, right: go) | who: blue car, 22 m ahead, on Tannery Street, going the car's way, no longer meets the car's way
  state: Still at the give way line.
  marking: set 38

## 6. duncan-right (Emerging, right turn) | The end of Duncan Street, right on to Boyndie Street West
said: "At the end of the road, turn right, please." 71 m before the stop
map: Duncan Street (?) -> Boyndie Street West (30), goes right 120°; no road ahead; passes Boyndie Street West R 8 m, Moray View L 5 m, Victoria Place L 8 m
approach (stop, right: wait) | who: red car, 33 m right, on Boyndie Street West, going right to left, 3.3 s from the car's way
  state: At the end of Duncan Street, at the edge of Boyndie Street West.
  marking: set 1, names Boyndie Street
clear (stop, right: go) | who: red car, 23 m left, on Victoria Place, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 2, names Boyndie Street

## 7. seafield-pull-up (Pulling up on the left) | Seafield Street, on the straight
said: "Pull up on the left at a convenient place, please." 35 m before the stop
map: Seafield Street (30) -> Seafield Street (30), goes ahead 1°
approach (moving, right: approach)
  state: On Seafield Street.
  marking: set 7
stopped (stop, right: approach)
  state: Stopped at the kerb.
  marking: set 8

## 8. seafield-move-off (Moving off) | Seafield Street, from the kerb
said: "Move off when you're ready, please." 0 m before the stop
map: Seafield Street (30) -> Seafield Street (30), goes ahead 0°
check (stop, right: wait) | who: cyclist, 21 m behind, on Seafield Street, going the car's way, 4.9 s from the car's way
  state: Stopped at the kerb, in Park.
  marking: set 9, names Select Drive
clear (stop, right: go) | who: cyclist, 35 m ahead, on Seafield Street, going the car's way, 0.0 s from the car's way
  state: Still at the kerb.
  marking: set 10, names Select Drive
?? names "Select Drive": not a road in this scene
