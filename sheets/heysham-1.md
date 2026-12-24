# heysham-1: Heysham route 1
8 scenarios, 3.2 km. Briefing: Heysham route 1: scenarios The car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are mar

## 1. rothesay-lights (Traffic lights, left turn) | Port Way, left at the lights on to Rothesay Road
said: "At the lights, turn left, please." 28 m before the stop
map: Port Way (?) -> Rothesay Road (30), goes left -77°; lights at 28 m; no road ahead; passes Princess Alexandra Way R 45 m, Moneyclose Lane L -12 m, Moneyclose Lane R 45 m, Rothesay Road L 45 m
approach (moving, right: wait)
  state: Approaching the lights on Port Way. They are red.
  marking: set 45
clear (stop, right: go)
  state: At the stop line. The lights have turned green.
  marking: set 46

## 2. rothesay-pedestrian (Pedestrian stepping out) | Rothesay Road, someone stepping out
said: "Follow the road ahead, please." 12 m before the stop
map: Rothesay Road (30) -> Rothesay Road (30), goes ahead 12°; passes Londonderry Road R 9 m
approach (moving, right: wait) | who: pedestrian, 50 m ahead, on Rothesay Road, going left to right, 0.0 s from the car's way
  state: On Rothesay Road.
  marking: set 3
held (stop, right: go) | who: pedestrian, 17 m ahead, on Rothesay Road, going left to right, no longer meets the car's way
  state: Stopped short of where the pedestrian crossed.
  marking: set 4

## 3. trumacar-roundabout (Roundabout, turn left (first exit)) | Trumacar Lane at the Trumacar Lane roundabout, left on to Middleton Road
said: "At the roundabout, take the first exit, please." 72 m before the stop
map: Trumacar Lane (30) -> Middleton Road (30), goes left -65°; roundabout at -3 m; no road ahead; passes Middleton Road L 16 m
approach (stop, right: wait) | who: white car, 24 m right, on (unnamed: a589), going right to left, 3.0 s from the car's way
  state: At the give way line of the roundabout.
  marking: set 41
clear (stop, right: go) | who: white car, 22 m ahead left, on Middleton Road, going right to left, 0.0 s from the car's way
  state: Still at the give way line.
  marking: set 32

## 4. middleton-crossing (Pedestrian crossing) | Middleton Way, the signal crossing
said: "Follow the road ahead, please." 25 m before the stop
map: Middleton Way (30) -> Middleton Way (30), goes ahead -7°; lights at 41 m; signal crossing at 38 m; passes Warton Avenue L 28 m, Tomlinson Road R 28 m
approach (moving, right: wait) | who: pedestrian, 46 m ahead, on Middleton Way, going left to right, 2.3 s from the car's way
  state: On Middleton Way, the crossing just ahead.
  marking: set 11
clear (stop, right: go) | who: pedestrian, 12 m ahead right, on Middleton Way, going left to right, no longer meets the car's way
  state: Still at the crossing.
  marking: set 12

## 5. smithy-turn (Right turn across oncoming traffic) | Middleton Road, right into Smithy Lane
said: "Take the next road on the right, please." 51 m before the stop
map: Middleton Road (20) -> Smithy Lane (20), goes right 71°; ahead goes on: Middleton Road; passes Smithy Lane R 6 m
approach (stop, right: wait) | who: grey car, 38 m ahead, on Middleton Road, coming towards it, 3.2 s from the car's way
  state: Waiting to turn right into Smithy Lane.
  marking: set 13, names Middleton Road
clear (stop, right: go) | who: grey car, 21 m behind, on Middleton Road, coming towards it, no longer meets the car's way
  state: Still waiting to turn right.
  marking: set 14, names Smithy Lane, Check Smithy Lane

## 6. smithy-pull-up (Pulling up on the left) | Smithy Lane, on the straight
said: "Pull up on the left at a convenient place, please." 30 m before the stop
map: Smithy Lane (30) -> Smithy Lane (30), goes ahead -2°; passes Moon Bay Wharf R -22 m; near: end of Moon Bay Wharf 22 m
approach (moving, right: approach)
  state: On Smithy Lane.
  marking: set 7
stopped (stop, right: approach)
  state: Stopped at the kerb.
  marking: set 8

## 7. smithy-move-off (Moving off) | Smithy Lane, from the kerb
said: "Move off when you're ready, please." 0 m before the stop
map: Smithy Lane (30) -> Smithy Lane (30), goes ahead 20°
check (stop, right: wait) | who: cyclist, 21 m behind, on Smithy Lane, going the car's way, 5.1 s from the car's way
  state: Stopped at the kerb, in Park.
  marking: set 9, names Select Drive
clear (stop, right: go) | who: cyclist, 35 m ahead, on Smithy Lane, going the car's way, 0.0 s from the car's way
  state: Still at the kerb.
  marking: set 10, names Select Drive
?? names "Select Drive": not a road in this scene

## 8. penrod-left (Emerging, left turn) | The end of Smithy Lane, left on to Penrod Way
said: "At the end of the road, turn left, please." 74 m before the stop
map: Smithy Lane (30) -> Penrod Way (30), goes left -91°; no road ahead; passes Penrod Way L 6 m
approach (stop, right: wait) | who: blue car, 30 m right, on Penrod Way, going right to left, 3.0 s from the car's way
  state: At the end of Smithy Lane, at the edge of Penrod Way.
  marking: set 34, names Penrod Way
clear (stop, right: go) | who: blue car, 29 m left, on Penrod Way, going right to left, 0.0 s from the car's way
  state: Still at the give way line.
  marking: set 35, names Penrod Way
