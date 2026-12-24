# campbeltown-1: Campbeltown: Esplanade and Millknowe Road
8 scenarios, 3.0 km. Briefing: Campbeltown: Esplanade and Millknowe Road: scenarios The car drives itself. At each scenario the scene stops: choose your observations and actions, in order, th

## 1. kilkerran-pull-up (Pulling up on the left) | Kilkerran Road, on the straight
said: "Pull up on the left at a convenient place, please." 40 m before the stop
map: Kilkerran Road (?) -> Kilkerran Road (?), goes ahead 1°
approach (moving, right: approach)
  state: On Kilkerran Road.
  marking: set 7
stopped (stop, right: approach)
  state: Stopped at the kerb.
  marking: set 8

## 2. kilkerran-move-off (Moving off) | Kilkerran Road, from the kerb
said: "Move off when you're ready, please." 0 m before the stop
map: Kilkerran Road (?) -> Kilkerran Road (?), goes ahead 0°
check (stop, right: wait) | who: cyclist, 21 m behind, on Kilkerran Road, going the car's way, 4.9 s from the car's way
  state: Stopped at the kerb, in Park.
  marking: set 9, names Select Drive
clear (stop, right: go) | who: cyclist, 35 m ahead, on Kilkerran Road, going the car's way, 0.0 s from the car's way
  state: Still at the kerb.
  marking: set 10, names Select Drive
?? names "Select Drive": not a road in this scene

## 3. esplanade-right (Right turn across oncoming traffic) | Kinloch Road, right into Esplanade
said: "Take the next road on the right, please." 71 m before the stop
map: Kinloch Road (?) -> Esplanade (?), goes right 43°; ahead goes on: Kinloch Road; passes Esplanade R 7 m
approach (stop, right: wait) | who: white car, 38 m ahead, on Kinloch Road, coming towards it, 3.2 s from the car's way
  state: Waiting to turn right into Esplanade.
  marking: set 13, names Kinloch Road
clear (stop, right: go) | who: white car, 21 m behind, on Kinloch Road, coming towards it, no longer meets the car's way
  state: Still waiting to turn right.
  marking: set 14

## 4. high-left (Emerging, left turn) | The end of Prince's Street, left on to High Street
said: "At the end of the road, turn left, please." 102 m before the stop
map: Prince's Street (?) -> High Street (?), goes left -86°; no road ahead; passes High Street L 6 m, The Walk R 6 m, Queen Street R -44 m
approach (stop, right: wait) | who: grey car, 29 m right, on High Street, going right to left, 3.0 s from the car's way
  state: At the end of Prince's Street, at the edge of High Street.
  marking: set 34, names High Street
clear (stop, right: go) | who: grey car, 30 m left, on High Street, going right to left, 0.0 s from the car's way
  state: Still at the give way line.
  marking: set 35, names High Street

## 5. dalaruan-pedestrian (Pedestrian stepping out) | Dalaruan Street, someone stepping out
said: "Follow the road ahead, please." 12 m before the stop
map: Dalaruan Street (?) -> Dalaruan Street (?), goes ahead -1°
approach (moving, right: wait) | who: pedestrian, 50 m ahead, on Dalaruan Street, going left to right, 0.0 s from the car's way
  state: On Dalaruan Street.
  marking: set 3
held (stop, right: go) | who: pedestrian, 17 m ahead, on Dalaruan Street, going left to right, no longer meets the car's way
  state: Stopped short of where the pedestrian crossed.
  marking: set 4

## 6. millknowe-left (Emerging, left turn) | The end of Dalaruan Street, left on to Millknowe Road
said: "At the end of the road, turn left, please." 100 m before the stop
map: Dalaruan Street (?) -> Millknowe Road (30), goes left -112°; no road ahead; passes Millknowe Road L 6 m, Craiggowan Road R -93 m, Tarbert Road R 6 m
approach (stop, right: wait) | who: blue car, 30 m right, on Tarbert Road, going right to left, 3.0 s from the car's way
  state: At the end of Dalaruan Street, at the edge of Millknowe Road.
  marking: set 34, names Millknowe Road
clear (stop, right: go) | who: blue car, 29 m left, on Millknowe Road, going right to left, 0.0 s from the car's way
  state: Still at the give way line.
  marking: set 35, names Millknowe Road

## 7. millknowe-pedestrian (Pedestrian stepping out) | Millknowe Road, someone stepping out
said: "Follow the road ahead, please." 12 m before the stop
map: Millknowe Road (30) -> Millknowe Road (30), goes ahead 0°; passes (unnamed: unclassified) L 28 m, Glengyle Road R 74 m
approach (moving, right: wait) | who: pedestrian, 50 m ahead, on Millknowe Road, going left to right, 0.0 s from the car's way
  state: On Millknowe Road.
  marking: set 3
held (stop, right: go) | who: pedestrian, 17 m ahead, on Millknowe Road, going left to right, no longer meets the car's way
  state: Stopped short of where the pedestrian crossed.
  marking: set 4

## 8. quay-roundabout (Roundabout, ahead (third exit)) | Kinloch Road at the Old Quay Head roundabout, ahead on to Main Street
said: "At the roundabout, take the third exit, please." 88 m before the stop
map: Kinloch Road (?) -> Main Street (30), goes right 90°; roundabout at 14 m; no road ahead; passes Hall Street L 26 m, Hall Street L 52 m, Old Quay Street L 56 m, (unnamed: trunk) R 8 m, Main Street L 75 m
approach (stop, right: wait) | who: red car, 23 m right, on Main Street, going right to left, 3.0 s from the car's way
  state: At the give way line of the roundabout.
  marking: set 37
clear (stop, right: go) | who: red car, 22 m ahead, on Old Quay Head, going the car's way, no longer meets the car's way
  state: Still at the give way line.
  marking: set 38
