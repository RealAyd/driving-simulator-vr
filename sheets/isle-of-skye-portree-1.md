# isle-of-skye-portree-1: Portree: Woodpark Road and Home Farm Road
8 scenarios, 3.2 km. Briefing: Portree: Woodpark Road and Home Farm Road: scenarios The car drives itself. At each scenario the scene stops: choose your observations and actions, in order, th

## 1. liseagaraidh-left (Emerging, left turn) | The end of Ionad na Liseagaraidh, left on to A87
said: "At the end of the road, turn left, please." 95 m before the stop
map: Ionad na Liseagaraidh (?) -> A87 (40), goes left -103°; no road ahead
approach (stop, right: wait) | who: white car, 29 m right, on A87, going right to left, 3.0 s from the car's way
  state: At the end of Ionad na Liseagaraidh, at the edge of A87.
  marking: set 34
clear (stop, right: go) | who: white car, 29 m left, on A87, going right to left, 0.0 s from the car's way
  state: Still at the give way line.
  marking: set 35

## 2. woodpark-pedestrian (Pedestrian stepping out) | Woodpark Road, someone stepping out
said: "Follow the road ahead, please." 12 m before the stop
map: Woodpark Road (30) -> Woodpark Road (30), goes left -38°; roundabout at -18 m; no road ahead
approach (moving, right: wait) | who: pedestrian, 50 m ahead, on Woodpark Road, going left to right, 0.0 s from the car's way
  state: On Woodpark Road.
  marking: set 3
held (stop, right: go) | who: pedestrian, 17 m ahead, on Woodpark Road, going left to right, no longer meets the car's way
  state: Stopped short of where the pedestrian crossed.
  marking: set 4
?? says ahead, the car goes left (-38°)

## 3. woodpark-roundabout (Roundabout, turn right (third exit)) | Woodpark Road at the Woodpark Road roundabout, right on to Rathad nan Ciobairean
said: "At the roundabout, take the third exit, please." 97 m before the stop
map: Woodpark Road (30) -> (unnamed: residential) (30), goes right 98°; roundabout at 1 m; no road ahead; passes Woodpark Road L 35 m, (unnamed: residential) L 49 m, (unnamed: unclassified) L 22 m
approach (stop, right: wait) | who: grey car, 27 m ahead right, on (unnamed: residential), going right to left, 0.0 s from the car's way
  state: At the give way line of the roundabout.
  marking: set 36
clear (stop, right: go) | who: grey car, 25 m ahead, on (unnamed: primary), going the car's way, no longer meets the car's way
  state: Still at the give way line.
  marking: set 6

## 4. home-farm-pedestrian (Pedestrian stepping out) | Home Farm Road, someone stepping out
said: "Follow the road ahead, please." 12 m before the stop
map: Home Farm Road (20) -> Home Farm Place (20), goes ahead 3°
approach (moving, right: wait) | who: pedestrian, 50 m ahead, on Home Farm Road, going left to right, 0.0 s from the car's way
  state: On Home Farm Road.
  marking: set 3
held (stop, right: go) | who: pedestrian, 17 m ahead, on Home Farm Road, going left to right, no longer meets the car's way
  state: Stopped short of where the pedestrian crossed.
  marking: set 4

## 5. bridge-right (Emerging, right turn) | The end of Somerled Square, right on to Bridge Road
said: "At the end of the road, turn right, please." 69 m before the stop
map: Somerled Square (20) -> Bridge Road (20), goes right 63°; no road ahead; passes Bridge Road R 8 m, The Green L 8 m
approach (stop, right: wait) | who: blue car, 35 m right, on Bridge Road, going right to left, 3.3 s from the car's way
  state: At the end of Somerled Square, at the edge of Bridge Road.
  marking: set 1, names Bridge Road
clear (stop, right: go) | who: blue car, 22 m left, on The Green, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 2, names Bridge Road

## 6. dunvegan-lights (Traffic lights, right turn) | Bridge Road, right at the lights on to Dunvegan Road
said: "At the lights, turn right, please." 20 m before the stop
map: Bridge Road (20) -> Dunvegan Road (20), goes right 70°; lights at 27 m; signal crossing at 32 m; no road ahead; passes Viewfield Road L 44 m, Dunvegan Road R 44 m
approach (moving, right: wait)
  state: Approaching the lights on Bridge Road. They are red.
  marking: set 16
clear (stop, right: go)
  state: At the stop line. The lights have turned green.
  marking: set 17
?? said only 20 m before the stop

## 7. dunvegan-pull-up (Pulling up on the left) | Dunvegan Road, on the straight
said: "Pull up on the left at a convenient place, please." 40 m before the stop
map: Dunvegan Road (30) -> Dunvegan Road (30), goes ahead 4°; passes Cùirt Urchadain L -15 m; near: end of Cùirt Urchadain 16 m
approach (moving, right: approach)
  state: On Dunvegan Road.
  marking: set 7
stopped (stop, right: approach)
  state: Stopped at the kerb.
  marking: set 8

## 8. dunvegan-move-off (Moving off) | Dunvegan Road, from the kerb
said: "Move off when you're ready, please." 0 m before the stop
map: Dunvegan Road (30) -> Dunvegan Road (30), goes ahead 5°; near: bus stop Co-op Near 20 m
check (stop, right: wait) | who: cyclist, 21 m behind, on Dunvegan Road, going the car's way, 4.8 s from the car's way
  state: Stopped at the kerb, in Park.
  marking: set 9, names Select Drive
clear (stop, right: go) | who: cyclist, 35 m ahead, on Dunvegan Road, going the car's way, 0.0 s from the car's way
  state: Still at the kerb.
  marking: set 10, names Select Drive
?? names "Select Drive": not a road in this scene
