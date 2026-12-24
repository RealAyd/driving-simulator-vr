# lanark-1: Lanark: Hyndford Road and St Leonard Street
8 scenarios, 6.3 km. Briefing: Lanark: Hyndford Road and St Leonard Street: scenarios The car drives itself. At each scenario the scene stops: choose your observations and actions, in order, 

## 1. acorn-roundabout (Roundabout, turn left (first exit)) | Acorn Road at the Acorn Road roundabout, left on to Hyndford Road
said: "At the roundabout, take the first exit, please." 79 m before the stop
map: Acorn Road (?) -> Hyndford Road (40), goes left -83°; roundabout at -4 m; no road ahead; passes Hyndford Road L 22 m
approach (stop, right: wait) | who: white car, 24 m ahead right, on Hyndford Road, going right to left, 3.1 s from the car's way
  state: At the give way line of the roundabout.
  marking: set 41
clear (stop, right: go) | who: white car, 24 m ahead left, on Hyndford Road, going right to left, 0.0 s from the car's way
  state: Still at the give way line.
  marking: set 32

## 2. hyndford-pull-up (Pulling up on the left) | Hyndford Road, on the straight
said: "Pull up on the left at a convenient place, please." 45 m before the stop
map: Hyndford Road (30) -> Hyndford Road (30), goes ahead 2°; near: bus stop Lake Avenue 23 m, bus stop Lake Avenue 26 m
approach (moving, right: approach)
  state: On Hyndford Road.
  marking: set 7
stopped (stop, right: approach)
  state: Stopped at the kerb.
  marking: set 8

## 3. hyndford-move-off (Moving off) | Hyndford Road, from the kerb
said: "Move off when you're ready, please." 0 m before the stop
map: Hyndford Road (30) -> Hyndford Road (30), goes ahead -1°; passes (unnamed: residential) R 32 m; near: bus stop Lake Avenue 9 m
check (stop, right: wait) | who: cyclist, 21 m behind, on Hyndford Road, going the car's way, 5.1 s from the car's way
  state: Stopped at the kerb, in Park.
  marking: set 9, names Select Drive
clear (stop, right: go) | who: cyclist, 35 m ahead, on Hyndford Road, going the car's way, 0.0 s from the car's way
  state: Still at the kerb.
  marking: set 10, names Select Drive
?? names "Select Drive": not a road in this scene

## 4. ladyacre-roundabout (Roundabout, ahead (first exit)) | Hyndford Road at the Ladyacre Road roundabout, ahead on to Hyndford Road
said: "At the roundabout, take the first exit, please." 91 m before the stop
map: Hyndford Road (30) -> Hyndford Road (30), goes ahead -11°; roundabout at -6 m; passes Hyndford Road L 32 m, (unnamed: a73) R 5 m
approach (stop, right: wait) | who: grey car, 25 m ahead right, on (unnamed: a73), coming towards it, 3.0 s from the car's way
  state: At the give way line of the roundabout.
  marking: set 37
clear (stop, right: go) | who: grey car, 25 m ahead, on (unnamed: a73), going the car's way, 0.0 s from the car's way
  state: Still at the give way line.
  marking: set 38

## 5. high-street-crossing (Pedestrian crossing) | High Street, the signal crossing
said: "Follow the road ahead, please." 27 m before the stop
map: High Street (20) -> High Street (20), goes ahead -5°; lights at 42 m; signal crossing at 36 m
approach (moving, right: wait) | who: pedestrian, 45 m ahead, on High Street, going left to right, 3.8 s from the car's way
  state: On High Street, the crossing just ahead.
  marking: set 11
clear (stop, right: go) | who: pedestrian, 11 m ahead right, on High Street, going left to right, no longer meets the car's way
  state: Still at the crossing.
  marking: set 12

## 6. woodstock-zebra (Zebra crossing) | Woodstock Road, the zebra crossing
said: "Follow the road ahead, please." 24 m before the stop
map: Woodstock Road (30) -> St Vincent Place (30), goes left -84°; no road ahead; passes Bannatyne Street R 67 m, St Vincent Place L 67 m, Wellhead Court R -17 m
approach (moving, right: wait) | who: pedestrian, 51 m ahead, on Woodstock Road, going left to right, 2.3 s from the car's way
  state: On Woodstock Road, the crossing just ahead.
  marking: set 42
clear (stop, right: go) | who: pedestrian, 12 m ahead right, on Woodstock Road, going left to right, no longer meets the car's way
  state: Still at the crossing.
  marking: set 43
?? says ahead, the car goes left (-84°)

## 7. ladyacre-return-roundabout (Roundabout, turn left (first exit)) | Ladyacre Road at the Ladyacre Road roundabout, left on to Hyndford Road
said: "At the roundabout, take the first exit, please." 86 m before the stop
map: Ladyacre Road (30) -> Hyndford Road (30), goes left -34°; roundabout at -6 m; no road ahead; passes Hyndford Road L 50 m, (unnamed: a73) L 4 m
approach (stop, right: wait) | who: blue car, 24 m right, on Hyndford Road, going right to left, 3.1 s from the car's way
  state: At the give way line of the roundabout.
  marking: set 41
clear (stop, right: go) | who: blue car, 24 m ahead left, on (unnamed: a73), going the car's way, 0.0 s from the car's way
  state: Still at the give way line.
  marking: set 32

## 8. acorn-return-roundabout (Roundabout, turn right (second exit)) | Hyndford Road at the Acorn Road roundabout, right on to Acorn Road
said: "At the roundabout, take the second exit, please." 87 m before the stop
map: Hyndford Road (40) -> Acorn Road (?), goes right 108°; roundabout at 2 m; no road ahead; passes (unnamed: a73) R 6 m, Hyndford Road L 32 m, Acorn Road L 46 m
approach (stop, right: wait) | who: red car, 27 m ahead right, on Acorn Road, going right to left, 0.0 s from the car's way
  state: At the give way line of the roundabout.
  marking: set 72
clear (stop, right: go) | who: red car, 23 m ahead left, on (unnamed: a73), going the car's way, no longer meets the car's way
  state: Still at the give way line.
  marking: set 6
