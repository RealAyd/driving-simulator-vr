# wellingborough-1: Wellingborough: Northampton Road and Queensway
8 scenarios, 4.1 km. Briefing: Wellingborough: Northampton Road and Queensway: scenarios The car drives itself. At each scenario the scene stops: choose your observations and actions, in orde

## 1. queensway-right (Emerging, right turn) | The end of Burns Road, right on to Queensway
said: "At the end of the road, turn right, please." 81 m before the stop
map: Burns Road (?) -> Queensway (20), goes right 86°; no road ahead
approach (stop, right: wait) | who: white car, 34 m right, on Queensway, going right to left, 3.3 s from the car's way
  state: At the end of Burns Road, at the edge of Queensway.
  marking: set 1
clear (stop, right: go) | who: white car, 23 m left, on Queensway, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 2

## 2. queensway-pull-up (Pulling up on the left) | Queensway, on the straight
said: "Pull up on the left at a convenient place, please." 21 m before the stop
map: Queensway (20) -> Queensway (20), goes ahead -6°
approach (moving, right: approach)
  state: On Queensway.
  marking: set 7
stopped (stop, right: approach)
  state: Stopped at the kerb.
  marking: set 8
?? said only 21 m before the stop

## 3. queensway-move-off (Moving off) | Queensway, from the kerb
said: "Move off when you're ready, please." 0 m before the stop
map: Queensway (20) -> Queensway (20), goes ahead -8°
check (stop, right: wait) | who: cyclist, 21 m behind, on Queensway, going the car's way, 4.8 s from the car's way
  state: Stopped at the kerb, in Park.
  marking: set 9, names Select Drive
clear (stop, right: go) | who: cyclist, 35 m ahead, on Queensway, going the car's way, 0.0 s from the car's way
  state: Still at the kerb.
  marking: set 10, names Select Drive
?? names "Select Drive": not a road in this scene

## 4. queensway-lights (Traffic lights, ahead) | Northampton Road, the lights at Queensway
said: "Follow the road ahead, please." 25 m before the stop
map: Northampton Road (30) -> Northampton Road (30), goes ahead 3°; lights at 27 m; signal crossing at 31 m, signal crossing at 31 m, signal crossing at 22 m, signal crossing at 36 m; passes Queensway R 42 m, Kingsway R 50 m
approach (moving, right: wait)
  state: Approaching the lights on Northampton Road. They are red.
  marking: set 39
clear (stop, right: go)
  state: At the stop line. The lights have turned green.
  marking: set 40

## 5. northampton-crossing (Pedestrian crossing) | Northampton Road, the signal crossing
said: "Follow the road ahead, please." 33 m before the stop
map: Northampton Road (30) -> Northampton Road (30), goes ahead -1°; lights at 41 m; signal crossing at 38 m; passes Gillitts Road R -7 m
approach (moving, right: wait) | who: pedestrian, 46 m ahead, on Northampton Road, going left to right, 2.3 s from the car's way
  state: On Northampton Road, the crossing just ahead.
  marking: set 11
clear (stop, right: go) | who: pedestrian, 13 m ahead right, on Northampton Road, going left to right, no longer meets the car's way
  state: Still at the crossing.
  marking: set 12

## 6. northampton-mini (Mini-roundabout, ahead) | Westfield Road at the mini-roundabout, ahead on to Northampton Road
said: "At the mini-roundabout, follow the road ahead, please." 83 m before the stop
map: Westfield Road (30) -> Northampton Road (30), goes ahead 10°; mini at 12 m; passes Northampton Road L 12 m
approach (stop, right: wait) | who: grey car, 33 m ahead, on Northampton Road, coming towards it, 3.0 s from the car's way
  state: At the give way line of the mini-roundabout.
  marking: set 76
clear (stop, right: go) | who: grey car, 19 m left, on Northampton Road, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 38

## 7. lea-right (Right turn across oncoming traffic) | Northampton Road, right into Lea Way
said: "Take the next road on the right, please." 64 m before the stop
map: Northampton Road (30) -> Lea Way (?), goes right 94°; ahead goes on: Northampton Road; passes Gillitts Road L -16 m, Lea Way R 31 m
approach (stop, right: wait) | who: blue car, 64 m ahead, on Northampton Road, coming towards it, 3.2 s from the car's way
  state: Waiting to turn right into Lea Way.
  marking: set 13, names Northampton Road
clear (stop, right: go) | who: blue car, 22 m behind, on Northampton Road, coming towards it, no longer meets the car's way
  state: Still waiting to turn right.
  marking: set 14, names Lea Way, Check Lea Way

## 8. queensway-left (Emerging, left turn) | The end of Brickhill Road, left on to Queensway
said: "At the end of the road, turn left, please." 84 m before the stop
map: Brickhill Road (30) -> Burns Road (?), goes left -34°; no road ahead; passes Burns Road R 55 m
approach (stop, right: wait) | who: red car, 29 m right, on Queensway, going right to left, 3.0 s from the car's way
  state: At the end of Brickhill Road, at the edge of Queensway.
  marking: set 34
clear (stop, right: go) | who: red car, 30 m left, on Queensway, going right to left, 0.0 s from the car's way
  state: Still at the give way line.
  marking: set 35
