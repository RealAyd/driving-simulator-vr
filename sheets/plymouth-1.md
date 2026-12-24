# plymouth-1: Plymouth: Ernesettle Lane and Victoria Road
8 scenarios, 5.6 km. Briefing: Plymouth: Ernesettle Lane and Victoria Road: scenarios The car drives itself. At each scenario the scene stops: choose your observations and actions, in order, 

## 1. ernesettle-left (Emerging, left turn) | Leaving the test centre: the end of the test centre's road, left on to Ernesettle Lane
said: "At the end of the road, turn left, please." 57 m before the stop
map: Driving Test Centre (?) -> Ernesettle Lane (?), goes left -90°; no road ahead
approach (stop, right: wait) | who: white car, 29 m right, on Ernesettle Lane, going right to left, 3.0 s from the car's way
  state: At the end of the test centre's road, at the edge of Ernesettle Lane.
  marking: set 34, names Ernesettle Lane
clear (stop, right: go) | who: white car, 30 m left, on Ernesettle Lane, going right to left, 0.0 s from the car's way
  state: Still at the give way line.
  marking: set 35, names Ernesettle Lane

## 2. crownhill-roundabout (Roundabout, turn right (third exit)) | Ernesettle Lane at the Crownhill Road roundabout, right on to the A38 bridge
said: "At the roundabout, take the third exit, please." 76 m before the stop
map: Ernesettle Lane (30) -> B3413 (30), goes right 84°; roundabout at -6 m; no road ahead; passes (unnamed: a38) L 46 m, Crownhill Road L 18 m
approach (stop, right: wait) | who: grey car, 27 m ahead right, on (unnamed: b3413), going right to left, 3.0 s from the car's way
  state: At the give way line of the roundabout.
  marking: set 36
clear (stop, right: go) | who: grey car, 23 m ahead left, on Crownhill Road, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 6

## 3. victoria-lights (Traffic lights, ahead) | Victoria Road, the lights at Agaton Road
said: "Follow the road ahead, please." 65 m before the stop
map: Victoria Road (30) -> Victoria Road (30), goes ahead 4°; lights at 28 m; passes Ernesettle Road R 20 m
approach (moving, right: wait)
  state: Approaching the lights on Victoria Road. They are red.
  marking: set 39
clear (stop, right: go)
  state: At the stop line. The lights have turned green.
  marking: set 40

## 4. fletemoor-mini (Mini-roundabout, turn left) | Wolseley Road at the Fletemoor Road mini-roundabout, left on to Fletemoor Road
said: "At the mini-roundabout, turn left, please." 77 m before the stop
map: Wolseley Road (?) -> Fletemoor Road (?), goes left -80°; mini at 13 m; ahead goes on: Wolseley Road; passes Tresluggan Road L 43 m, (unnamed: service) R 13 m, Fletemoor Road L 13 m
approach (stop, right: wait) | who: blue car, 28 m ahead, on Wolseley Road, coming towards it, 2.8 s from the car's way
  state: At the give way line of the mini-roundabout.
  marking: set 31
clear (stop, right: go) | who: blue car, 22 m ahead left, on Fletemoor Road, going right to left, 0.0 s from the car's way
  state: Still at the give way line.
  marking: set 32

## 5. fletemoor-pull-up (Pulling up on the left) | Fletemoor Road, on the straight
said: "Pull up on the left at a convenient place, please." 45 m before the stop
map: Fletemoor Road (?) -> Fletemoor Road (?), goes ahead 11°; passes Moor Lane L -42 m
approach (moving, right: approach)
  state: On Fletemoor Road.
  marking: set 7
stopped (stop, right: approach)
  state: Stopped at the kerb.
  marking: set 8

## 6. fletemoor-move-off (Moving off) | Fletemoor Road, from the kerb
said: "Move off when you're ready, please." 0 m before the stop
map: Fletemoor Road (?) -> Fletemoor Road (?), goes ahead 2°
check (stop, right: wait) | who: cyclist, 21 m behind, on Fletemoor Road, going the car's way, 5.1 s from the car's way
  state: Stopped at the kerb, in Park.
  marking: set 9, names Select Drive
clear (stop, right: go) | who: cyclist, 35 m ahead, on Fletemoor Road, going the car's way, 0.0 s from the car's way
  state: Still at the kerb.
  marking: set 10, names Select Drive
?? names "Select Drive": not a road in this scene

## 7. roman-zebra (Zebra crossing) | Roman Way, the zebra crossing
said: "Follow the road ahead, please." 25 m before the stop
map: Roman Way (30) -> Roman Way (30), goes ahead 11°; zebra crossing at 38 m; passes Mollison Road L 23 m, Plaistow Crescent L 23 m
approach (moving, right: wait) | who: pedestrian, 51 m ahead, on Roman Way, going left to right, 2.3 s from the car's way
  state: On Roman Way, the crossing just ahead.
  marking: set 42
clear (stop, right: go) | who: pedestrian, 12 m ahead right, on Roman Way, going left to right, no longer meets the car's way
  state: Still at the crossing.
  marking: set 43

## 8. centre-right (Right turn across oncoming traffic) | Ernesettle Lane, right into the test centre's road
said: "Take the next road on the right, please." 81 m before the stop
map: Ernesettle Lane (?) -> Driving Test Centre (?), goes right 97°; ahead goes on: Ernesettle Lane; passes Driving Test Centre R 6 m
approach (stop, right: wait) | who: red car, 38 m ahead, on Ernesettle Lane, coming towards it, 3.2 s from the car's way
  state: Waiting to turn right into the test centre's road.
  marking: set 13, names Ernesettle Lane
clear (stop, right: go) | who: red car, 21 m behind, on Ernesettle Lane, coming towards it, no longer meets the car's way
  state: Still waiting to turn right.
  marking: set 74
