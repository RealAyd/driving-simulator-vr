# inverurie-1: Inverurie: North Street and Blackhall Road
8 scenarios, 4.9 km. Briefing: Inverurie: North Street and Blackhall Road: scenarios The car drives itself. At each scenario the scene stops: choose your observations and actions, in order, t

## 1. bainzie-right (Right turn across oncoming traffic) | B9001, right into Bainzie Road
said: "Take the next road on the right, please." 54 m before the stop
map: B9001 (30) -> Bainzie Road (30), goes right 90°; ahead goes on: B9001; passes Bainzie Road R 6 m
approach (stop, right: wait) | who: white car, 38 m ahead, on B9001, coming towards it, 3.2 s from the car's way
  state: Waiting to turn right into Bainzie Road.
  marking: set 13
clear (stop, right: go) | who: white car, 21 m behind, on B9001, coming towards it, no longer meets the car's way
  state: Still waiting to turn right.
  marking: set 14, names Bainzie Road, Check Bainzie Road

## 2. north-right (Emerging, right turn) | The end of Bainzie Road, right on to North Street
said: "At the end of the road, turn right, please." 81 m before the stop
map: Bainzie Road (30) -> North Street (40), goes right 86°; no road ahead; passes North Street R 8 m, Irvine Way R -31 m
approach (stop, right: wait) | who: grey car, 34 m right, on North Street, going right to left, 3.3 s from the car's way
  state: At the end of Bainzie Road, at the edge of North Street.
  marking: set 1, names North Street
clear (stop, right: go) | who: grey car, 23 m left, on North Street, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 2, names North Street

## 3. burghmuir-zebra (Zebra crossing) | Burghmuir Drive, the zebra crossing
said: "Follow the road ahead, please." 11 m before the stop
map: Burghmuir Drive (30) -> Burghmuir Drive (30), goes ahead -8°; zebra crossing at 37 m; passes Old Chapel Road R 66 m, Townhead Road L 26 m
approach (moving, right: wait) | who: pedestrian, 51 m ahead, on Burghmuir Drive, going left to right, 2.3 s from the car's way
  state: On Burghmuir Drive, the crossing just ahead.
  marking: set 42
clear (stop, right: go) | who: pedestrian, 12 m ahead right, on Burghmuir Drive, going left to right, no longer meets the car's way
  state: Still at the crossing.
  marking: set 43

## 4. blackhall-roundabout (Roundabout, turn left (first exit)) | Boroughmuir Drive at the roundabout, left on to Blackhall Road
said: "At the roundabout, take the first exit, please." 101 m before the stop
map: Burghmuir Drive then Boroughmuir Drive (30) -> Blackhall Road (30), goes left -108°; roundabout at -10 m; no road ahead; passes Burghmuir Circle R -94 m, Blackhall Road L 13 m
approach (stop, right: wait) | who: blue car, 25 m right, on (unnamed: b9170), going right to left, 3.1 s from the car's way
  state: At the give way line of the roundabout.
  marking: set 41
clear (stop, right: go) | who: blue car, 21 m ahead left, on Blackhall Road, going right to left, 0.0 s from the car's way
  state: Still at the give way line.
  marking: set 32

## 5. blackhall-pull-up (Pulling up on the left) | Blackhall Road, on the straight
said: "Pull up on the left at a convenient place, please." 21 m before the stop
map: Blackhall Road (30) -> Blackhall Road (30), goes ahead 2°; near: bus stop Gordon House 9 m, bus stop Gordon House 21 m
approach (moving, right: approach)
  state: On Blackhall Road.
  marking: set 7
stopped (stop, right: approach)
  state: Stopped at the kerb.
  marking: set 8
?? said only 21 m before the stop

## 6. blackhall-move-off (Moving off) | Blackhall Road, from the kerb
said: "Move off when you're ready, please." 0 m before the stop
map: Blackhall Road (30) -> Blackhall Road (30), goes ahead 0°
check (stop, right: wait) | who: cyclist, 21 m behind, on Blackhall Road, going the car's way, 4.5 s from the car's way
  state: Stopped at the kerb, in Park.
  marking: set 9, names Select Drive
clear (stop, right: go) | who: cyclist, 35 m ahead, on Blackhall Road, going the car's way, 0.0 s from the car's way
  state: Still at the kerb.
  marking: set 10, names Select Drive
?? names "Select Drive": not a road in this scene

## 7. north-mini (Mini-roundabout, turn left) | Blackhall Road at the mini-roundabout, left on to North Street
said: "At the mini-roundabout, turn left, please." 83 m before the stop
map: Blackhall Road (30) -> North Street (30), goes left -101°; mini at 13 m; no road ahead; passes North Street L 13 m, Western Road R 32 m, Victoria Street R 13 m, Middlemuir Road L -44 m, West High Street R 13 m
approach (stop, right: wait) | who: red car, 26 m right, on Victoria Street, going right to left, 3.0 s from the car's way
  state: At the give way line of the mini-roundabout.
  marking: set 31
clear (stop, right: go) | who: red car, 22 m ahead left, on North Street, going right to left, 0.0 s from the car's way
  state: Still at the give way line.
  marking: set 32

## 8. harlaw-left (Emerging, left turn) | The end of Allan Place, left on to Harlaw Road
said: "At the end of the road, turn left, please." 83 m before the stop
map: Allan Place (?) -> Harlaw Road (30), goes left -88°; no road ahead
approach (stop, right: wait) | who: black car, 29 m right, on Harlaw Road, going right to left, 3.0 s from the car's way
  state: At the end of Allan Place, at the edge of Harlaw Road.
  marking: set 34, names Harlaw Road
clear (stop, right: go) | who: black car, 30 m left, on Harlaw Road, going right to left, 0.0 s from the car's way
  state: Still at the give way line.
  marking: set 35, names Harlaw Road
