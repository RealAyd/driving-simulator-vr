# hinckley-1: Hinckley: Rugby Road and Sketchley Road
8 scenarios, 5.1 km. Briefing: Hinckley: Rugby Road and Sketchley Road: scenarios The car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then

## 1. brookside-lights (Traffic lights, right turn) | Brookside, right at the lights on to Rugby Road
said: "At the lights, turn right, please." 33 m before the stop
map: Brookside (?) -> Rugby Road (30), goes right 93°; lights at 28 m; signal crossing at 13 m; ahead goes on: Dudley Rise; passes Dudley Rise L 38 m, Rugby Road R 38 m, (unnamed: residential) L 22 m
approach (moving, right: wait)
  state: Approaching the lights on Brookside. They are red.
  marking: set 16
clear (stop, right: go)
  state: At the stop line. The lights have turned green.
  marking: set 17

## 2. rugby-crossing (Pedestrian crossing) | Rugby Road, the signal crossing
said: "Follow the road ahead, please." 25 m before the stop
map: (unnamed: b4109) (30) -> Rugby Road (30), goes right 31°; lights at 42 m; signal crossing at 37 m; no road ahead
approach (moving, right: wait) | who: pedestrian, 46 m ahead, on (unnamed: b4109), going left to right, 3.8 s from the car's way
  state: On Rugby Road, the crossing just ahead.
  marking: set 11
clear (stop, right: go) | who: pedestrian, 11 m ahead right, on (unnamed: b4109), going left to right, no longer meets the car's way
  state: Still at the crossing.
  marking: set 12
?? says ahead, the car goes right (31°)

## 3. sketchley-mini (Mini-roundabout, turn left) | Rugby Road at the Sketchley Road mini-roundabout, left on to Sketchley Road
said: "At the mini-roundabout, turn left, please." 62 m before the stop
map: Rugby Road (30) -> Sketchley Road (?), goes left -85°; mini at 10 m; ahead goes on: Rugby Road; passes Herald Way R 10 m, Sketchley Road L 10 m
approach (stop, right: wait) | who: white car, 23 m right, on Herald Way, going right to left, 2.5 s from the car's way
  state: At the give way line of the mini-roundabout.
  marking: set 31
clear (stop, right: go) | who: white car, 25 m ahead left, on Sketchley Road, going right to left, 0.0 s from the car's way
  state: Still at the give way line.
  marking: set 32

## 4. pyeharps-right (Right turn across oncoming traffic) | Sketchley Road, right into Pyeharps Road
said: "Take the next road on the right, please." 72 m before the stop
map: Sketchley Road (?) -> Pyeharps Road (?), goes right 87°; ahead goes on: Sketchley Road; passes Pyeharps Road R 26 m, Goosehills Road L 26 m
approach (stop, right: wait) | who: grey car, 57 m ahead, on Sketchley Road, coming towards it, 3.2 s from the car's way
  state: Waiting to turn right into Pyeharps Road.
  marking: set 13, names Sketchley Road
clear (stop, right: go) | who: grey car, 21 m behind, on Sketchley Road, coming towards it, no longer meets the car's way
  state: Still waiting to turn right.
  marking: set 14, names Pyeharps Road, Check Pyeharps Road

## 5. pyeharps-emerge (Emerging, right turn) | The end of Pyeharps Road, right on to Coventry Road
said: "At the end of the road, turn right, please." 67 m before the stop
map: Pyeharps Road (?) -> Coventry Road (?), goes right 92°; no road ahead; passes Coventry Road L 8 m
approach (stop, right: wait) | who: blue car, 32 m right, on Coventry Road, going right to left, 3.1 s from the car's way
  state: At the end of Pyeharps Road, at the edge of Coventry Road.
  marking: set 1, names Coventry Road
clear (stop, right: go) | who: blue car, 25 m ahead left, on Coventry Road, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 2, names Coventry Road

## 6. rugby-pull-up (Pulling up on the left) | Rugby Road, on the straight
said: "Pull up on the left at a convenient place, please." 45 m before the stop
map: Rugby Road (40) -> Rugby Road (40), goes ahead 2°
approach (moving, right: approach)
  state: On Rugby Road.
  marking: set 7
stopped (stop, right: approach)
  state: Stopped at the kerb.
  marking: set 8

## 7. rugby-move-off (Moving off) | Rugby Road, from the kerb
said: "Move off when you're ready, please." 0 m before the stop
map: Rugby Road (40) -> Rugby Road (40), goes ahead 3°
check (stop, right: wait) | who: cyclist, 21 m behind, on Rugby Road, going the car's way, 4.9 s from the car's way
  state: Stopped at the kerb, in Park.
  marking: set 9, names Select Drive
clear (stop, right: go) | who: cyclist, 35 m ahead, on Rugby Road, going the car's way, 0.0 s from the car's way
  state: Still at the kerb.
  marking: set 10, names Select Drive
?? names "Select Drive": not a road in this scene

## 8. rugby-lights (Traffic lights, right turn) | Rugby Road, right at the lights on to Brookside
said: "At the lights, turn right, please." 35 m before the stop
map: Rugby Road (30) -> Brookside (?), goes right 91°; lights at 28 m; ahead goes on: Rugby Road; passes Brookside R 37 m, Dudley Rise L 37 m, (unnamed: residential) R 53 m
approach (moving, right: wait)
  state: Approaching the lights on Rugby Road. They are red.
  marking: set 16
clear (stop, right: go)
  state: At the stop line. The lights have turned green.
  marking: set 17
