# bristol-kingswood-1: Kingswood: Station Road and Siston Hill
8 scenarios, 4.1 km. Briefing: Kingswood: Station Road and Siston Hill: scenarios The car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then

## 1. station-left (Emerging, left turn) | Leaving the test centre: the end of the test centre's road, left on to Station Road
said: "At the end of the road, turn left, please." 34 m before the stop
map: Driving Test Centre (?) -> Station Road (30), goes left -145°; no road ahead
approach (stop, right: wait) | who: white car, 28 m right, on Station Road, going right to left, 3.0 s from the car's way
  state: At the end of the test centre's road, at the edge of Station Road.
  marking: set 34, names Station Road
clear (stop, right: go) | who: white car, 30 m left, on Station Road, going right to left, 0.0 s from the car's way
  state: Still at the give way line.
  marking: set 35, names Station Road

## 2. siston-lights (Traffic lights, right turn) | Station Road Link, right at the lights on to Siston Hill Roundabout
said: "At the roundabout, take the fourth exit, please." 62 m before the stop
map: Station Road Link (30) -> Siston Hill Roundabout (30), goes ahead -28°; lights at 28 m; roundabout at 27 m; passes Siston Hill Roundabout R 49 m
approach (moving, right: wait)
  state: Approaching the lights on Station Road Link. They are red.
  marking: set 16
clear (stop, right: go)
  state: At the stop line. The lights have turned green.
  marking: set 17

## 3. station-roundabout (Roundabout, ahead (second exit)) | Station Road Link at the Station Road roundabout, ahead on to Station Road
said: "At the roundabout, take the second exit, please." 79 m before the stop
map: Siston Common then Station Road Link (30) -> Station Road (30), goes right 92°; roundabout at -5 m; no road ahead; passes (unnamed: a4175) R 70 m, (unnamed: a4175) R 8 m
approach (stop, right: wait) | who: grey car, 24 m right, on (unnamed: a4175), going right to left, 3.0 s from the car's way
  state: At the give way line of the roundabout.
  marking: set 37
clear (stop, right: go) | who: grey car, 23 m ahead, on Anchor Road, going the car's way, no longer meets the car's way
  state: Still at the give way line.
  marking: set 38

## 4. bridge-mini (Mini-roundabout, ahead) | Station Road at the Bridge Road mini-roundabout, ahead on to Station Road
said: "At the mini-roundabout, follow the road ahead, please." 69 m before the stop
map: Station Road (30) -> Station Road (30), goes ahead -19°; mini at 18 m; passes Hot Water Lane R -40 m, Bridge Road R 18 m
approach (stop, right: wait) | who: blue car, 26 m right, on Bridge Road, going right to left, 3.0 s from the car's way
  state: At the give way line of the mini-roundabout.
  marking: set 76
clear (stop, right: go) | who: blue car, 25 m ahead, on Station Road, going the car's way, 0.0 s from the car's way
  state: Still at the give way line.
  marking: set 38

## 5. station-pull-up (Pulling up on the left) | Station Road, on the straight
said: "Pull up on the left at a convenient place, please." 45 m before the stop
map: Station Road (30) -> Station Road (30), goes ahead -10°; passes Jubilee Road L -19 m; near: bus stop Jubilee Road 14 m, end of Jubilee Road 19 m
approach (moving, right: approach)
  state: On Station Road.
  marking: set 7
stopped (stop, right: approach)
  state: Stopped at the kerb.
  marking: set 8

## 6. station-move-off (Moving off) | Station Road, from the kerb
said: "Move off when you're ready, please." 0 m before the stop
map: Station Road (30) -> Station Road (30), goes ahead -30°; near: bus stop Jubilee Road 21 m
check (stop, right: wait) | who: cyclist, 21 m behind, on Station Road, going the car's way, 4.3 s from the car's way
  state: Stopped at the kerb, in Park.
  marking: set 9, names Select Drive
clear (stop, right: go) | who: cyclist, 34 m ahead, on Station Road, going the car's way, 0.0 s from the car's way
  state: Still at the kerb.
  marking: set 10, names Select Drive
?? names "Select Drive": not a road in this scene

## 7. chiphouse-right (Emerging, right turn) | The end of Chiphouse Road, right on to Station Road
said: "At the end of the road, turn right, please." 103 m before the stop
map: Chiphouse Road (30) -> Station Road (30), goes right 74°; no road ahead
approach (stop, right: wait) | who: red car, 36 m right, on Station Road, going right to left, 3.3 s from the car's way
  state: At the end of Chiphouse Road, at the edge of Station Road.
  marking: set 1, names Station Road
clear (stop, right: go) | who: red car, 21 m left, on Station Road, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 2, names Station Road

## 8. centre-left (Left turn, someone crossing the side road) | Station Road, left into the test centre's road
said: "Take the next road on the left, please." 36 m before the stop
map: Station Road (30) -> Driving Test Centre (?), goes ahead -26°; passes Driving Test Centre L 9 m
approach (stop, right: wait) | who: pedestrian, 15 m ahead left, on Driving Test Centre, coming towards it, 0.0 s from the car's way
  state: Waiting to turn left into the test centre's road.
  marking: set 81
clear (stop, right: go) | who: pedestrian, 12 m left, on Driving Test Centre, coming towards it, no longer meets the car's way
  state: Still waiting to turn left.
  marking: set 82
?? says left, the car goes ahead (-26°)
