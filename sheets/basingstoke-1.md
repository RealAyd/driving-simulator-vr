# basingstoke-1: Basingstoke: Sullivan Road, Hatch Warren Way and Brighton Way
8 scenarios, 3.8 km. Briefing: Basingstoke, Sullivan Road, Hatch Warren Way and Brighton Way: scenarios The car drives itself. At each scenario the scene stops: choose your observations and a

## 1. sullivan-right (Emerging, right turn) | The end of Brighton Hill, right on to Sullivan Road
said: "At the end of the road, turn right, please." 31 m before the stop
map: Brighton Hill (30) -> Sullivan Road (30), goes right 38°; no road ahead
approach (stop, right: wait) | who: white car, 32 m ahead right, on Sullivan Road, going right to left, 2.9 s from the car's way
  state: At the end of Brighton Hill, at the edge of Sullivan Road.
  marking: set 1, names Sullivan Road
clear (stop, right: go) | who: white car, 24 m left, on Sullivan Road, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 2, names Sullivan Road

## 2. sullivan-pedestrian (Pedestrian stepping out) | Sullivan Road, someone stepping out
said: "Follow the road ahead, please." 20 m before the stop
map: Sullivan Road (30) -> Sullivan Road (30), goes right 59°; no road ahead; passes Bliss Close L 59 m, Walton Close L -14 m
approach (moving, right: wait) | who: pedestrian, 62 m ahead, on Bliss Close, coming towards it, 3.1 s from the car's way
  state: On Sullivan Road.
  marking: set 3
held (stop, right: go) | who: pedestrian, 20 m ahead right, on Sullivan Road, going left to right, no longer meets the car's way
  state: Stopped short of where the pedestrian crossed.
  marking: set 4
?? says ahead, the car goes right (59°)

## 3. hatch-warren-right (Emerging, right turn) | The end of Sullivan Road, right on to Hatch Warren Way
said: "At the end of the road, turn right, please." 67 m before the stop
map: Sullivan Road (30) -> Hatch Warren Way (30), goes right 91°; no road ahead; passes Hatch Warren Way R 9 m, Britten Road R -41 m
approach (stop, right: wait) | who: blue car, 30 m right, on Hatch Warren Way, going right to left, 2.9 s from the car's way
  state: At the end of Sullivan Road, at the edge of Hatch Warren Way.
  marking: set 1, names Hatch Warren Way
clear (stop, right: go) | who: blue car, 24 m left, on Hatch Warren Way, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 2, names Hatch Warren Way

## 4. woods-lane-roundabout (Roundabout, turn right (third exit)) | Hatch Warren Way at the Woods Lane Roundabout, right, the third exit, on to Brighton Way
said: "At the roundabout, take the third exit, please." 75 m before the stop
map: Hatch Warren Way (30) -> Brighton Way (30), goes right 127°; roundabout at -12 m; no road ahead; passes Brighton Way L 127 m, Woods Lane Roundabout L 9 m, Woods Lane L 55 m, Cliddesden Lane L 82 m
approach (stop, right: wait) | who: black car, 22 m right, on Woods Lane Roundabout, going right to left, 2.9 s from the car's way
  state: At the give way line of the roundabout.
  marking: set 5
clear (stop, right: go) | who: black car, 31 m ahead, on Woods Lane Roundabout, going the car's way, 0.0 s from the car's way
  state: Still at the give way line.
  marking: set 6

## 5. brighton-way-pull-up (Pulling up on the left) | Brighton Way, on the straight
said: "Pull up on the left at a convenient place, please." 75 m before the stop
map: Brighton Way (30) -> Brighton Way (30), goes ahead 2°; passes Gershwin Road L -65 m
approach (moving, right: approach)
  state: On Brighton Way.
  marking: set 7
stopped (stop, right: approach)
  state: Stopped at the kerb.
  marking: set 8

## 6. brighton-way-move-off (Moving off) | Brighton Way, from the kerb
said: "Move off when you're ready, please." 0 m before the stop
map: Brighton Way (30) -> Brighton Way (30), goes ahead 0°
check (stop, right: wait) | who: cyclist, 18 m behind, on Brighton Way, going the car's way, 4.3 s from the car's way
  state: Stopped at the kerb, in Park.
  marking: set 9, names Select Drive
clear (stop, right: go) | who: cyclist, 32 m ahead, on Brighton Way, going the car's way, 0.0 s from the car's way
  state: Still at the kerb.
  marking: set 10, names Select Drive
?? names "Select Drive": not a road in this scene

## 7. brighton-way-crossing (Pedestrian crossing) | Brighton Way, the signal crossing
said: "Follow the road ahead, please." 107 m before the stop
map: Brighton Way (30) -> Brighton Way (30), goes ahead 2°; lights at 38 m; signal crossing at 36 m; passes Quilter Road L 12 m, Chopin Road R -38 m
approach (moving, right: wait) | who: pedestrian, 43 m ahead, on Brighton Way, going left to right, 2.3 s from the car's way
  state: On Brighton Way, the crossing just ahead.
  marking: set 11
clear (stop, right: go) | who: pedestrian, 13 m ahead right, on Brighton Way, going left to right, no longer meets the car's way
  state: Still at the crossing.
  marking: set 12

## 8. brighton-hill-right (Right turn across oncoming traffic) | Sullivan Road, right into Brighton Hill
said: "Take the next road on the right, please." 66 m before the stop
map: Sullivan Road (30) -> Brighton Hill (30), goes right 97°; no road ahead; passes Brighton Hill R 7 m
approach (stop, right: wait) | who: orange car, 36 m ahead, on Sullivan Road, coming towards it, 2.8 s from the car's way
  state: Waiting on Sullivan Road to turn right into Brighton Hill.
  marking: set 13, names Sullivan Road
clear (stop, right: go) | who: orange car, 21 m behind, on Sullivan Road, coming towards it, no longer meets the car's way
  state: Still waiting to turn right.
  marking: set 14, names Brighton Hill, Check Brighton Hill
