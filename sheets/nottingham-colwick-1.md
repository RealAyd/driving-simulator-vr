# nottingham-colwick-1: Nottingham (Colwick): Colwick Loop Road and Victoria Road
8 scenarios, 4.1 km. Briefing: Nottingham (Colwick): Colwick Loop Road and Victoria Road: scenarios The car drives itself. At each scenario the scene stops: choose your observations and actio

## 1. private-road-3-left (Emerging, left turn) | Leaving the test centre: the end of Private Road No. 5, left on to Private Road No. 3
said: "At the end of the road, turn left, please." 70 m before the stop
map: Private Road No. 5 (30) -> Private Road No. 3 (?), goes left -94°; no road ahead
approach (stop, right: wait) | who: white car, 25 m right, on Private Road No. 3, going right to left, 2.9 s from the car's way
  state: At the end of Private Road No. 5, at the edge of Private Road No. 3.
  marking: set 34, names Private Road
clear (stop, right: go) | who: white car, 33 m left, on Private Road No. 3, going right to left, 0.0 s from the car's way
  state: Still at the give way line.
  marking: set 35, names Private Road
?? names "Private Road": not a road in this scene

## 2. loop-road-lights (Traffic lights, ahead) | Colwick Loop Road, the lights at the Private Road No. 3 link
said: "Follow the road ahead, please." 21 m before the stop
map: Colwick Loop Road (40) -> Colwick Loop Road (40), goes ahead 3°; lights at 24 m; signal crossing at 23 m, signal crossing at 28 m; passes (unnamed: tertiary) L 36 m
approach (moving, right: wait)
  state: Approaching the lights on Colwick Loop Road. They are red.
  marking: set 39
clear (stop, right: go)
  state: At the stop line. The lights have turned green.
  marking: set 40
?? names "Private Road": not a road in this scene

## 3. victoria-zebra (Zebra crossing) | Victoria Road, the zebra crossing
said: "Follow the road ahead, please." 32 m before the stop
map: Victoria Road (?) -> Victoria Road (?), goes ahead 2°; zebra crossing at 35 m
approach (moving, right: wait) | who: pedestrian, 46 m ahead, on Victoria Road, going left to right, 0.0 s from the car's way
  state: On Victoria Road, the crossing just ahead.
  marking: set 42
clear (stop, right: go) | who: pedestrian, 12 m ahead right, on Victoria Road, going left to right, no longer meets the car's way
  state: Still at the crossing.
  marking: set 43

## 4. meadow-mini (Mini-roundabout, left turn) | Victoria Road at the Meadow Road mini-roundabout, left on to Meadow Road
said: "At the mini-roundabout, turn left, please." 80 m before the stop
map: Victoria Road (?) -> Meadow Road (30), goes left -90°; zebra crossing at 28 m; mini at 6 m; ahead goes on: Victoria Road
approach (stop, right: wait) | who: black car, 31 m ahead right, on Victoria Road, coming towards it, 3.7 s from the car's way
  state: At the give way line of the mini-roundabout.
  marking: set 47
clear (stop, right: go) | who: black car, 33 m left, on Meadow Road, going right to left, 0.0 s from the car's way
  state: Still at the give way line.
  marking: set 32

## 5. chaworth-pull-up (Pulling up on the left) | Chaworth Road, on the straight
said: "Pull up on the left at a convenient place, please." 45 m before the stop
map: Chaworth Road (30) -> Chaworth Road (30), goes ahead 25°
approach (moving, right: approach)
  state: On Chaworth Road.
  marking: set 7
stopped (stop, right: approach)
  state: Stopped at the kerb.
  marking: set 8

## 6. chaworth-move-off (Moving off) | Chaworth Road, from the kerb
said: "Move off when you're ready, please." 0 m before the stop
map: Chaworth Road (30) -> Chaworth Road (?), goes ahead 7°
check (stop, right: wait) | who: cyclist, 22 m behind, on Chaworth Road, going the car's way, 4.9 s from the car's way
  state: Stopped at the kerb, in Park.
  marking: set 9, names Select Drive
clear (stop, right: go) | who: cyclist, 35 m ahead, on Chaworth Road, going the car's way, 0.0 s from the car's way
  state: Still at the kerb.
  marking: set 10, names Select Drive
?? names "Select Drive": not a road in this scene

## 7. loop-road-crossroads-lights (Traffic lights, ahead) | Private Road No. 1, the lights across Colwick Loop Road
said: "Follow the road ahead, please." 21 m before the stop
map: Private Road No. 1 (30) -> Private Road No. 1 (30), goes ahead -1°; lights at 25 m
approach (moving, right: wait)
  state: Approaching the lights on Private Road No. 1. They are red.
  marking: set 39
clear (stop, right: go)
  state: At the stop line. The lights have turned green.
  marking: set 40
?? names "Private Road": not a road in this scene

## 8. private-road-5-right (Right turn across oncoming traffic) | Private Road No. 3, right into Private Road No. 5
said: "Take the next road on the right, please." 55 m before the stop
map: Private Road No. 3 (?) -> Private Road No. 5 (30), goes right 88°; ahead goes on: Private Road No. 3; passes Private Road No. 5 R 15 m
approach (stop, right: wait) | who: grey car, 40 m ahead, on Private Road No. 3, coming towards it, 2.4 s from the car's way
  state: Waiting to turn right into Private Road No. 5.
  marking: set 13, names Private Road
clear (stop, right: go) | who: grey car, 22 m behind, on Private Road No. 3, coming towards it, no longer meets the car's way
  state: Still waiting to turn right.
  marking: set 14, names Private Road, Check Private Road
?? names "Private Road": not a road in this scene
?? names "Check Private Road": not a road in this scene
