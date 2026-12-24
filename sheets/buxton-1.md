# buxton-1: Buxton: London Road and Duke's Drive
8 scenarios, 4.9 km. Briefing: Buxton: London Road and Duke's Drive: scenarios The car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then co

## 1. robertson-right (Right turn across oncoming traffic) | Green Lane, right into Robertson Road
said: "Take the next road on the right, please." 74 m before the stop
map: Green Lane (?) -> Robertson Road (?), goes right 118°; ahead goes on: Green Lane; passes Robertson Road R 9 m
approach (stop, right: wait) | who: white car, 40 m ahead, on Green Lane, coming towards it, 3.2 s from the car's way
  state: Waiting to turn right into Robertson Road.
  marking: set 13, names Green Lane
clear (stop, right: go) | who: white car, 21 m behind, on Green Lane, coming towards it, no longer meets the car's way
  state: Still waiting to turn right.
  marking: set 14, names Robertson Road, Check Robertson Road

## 2. west-lights (Traffic lights, left turn) | Green Lane, left at the lights on to West Road
said: "At the lights, turn left, please." 25 m before the stop
map: Green Lane (?) -> West Road (30), goes left -124°; lights at 27 m; no road ahead; passes West Road L 34 m, Dale Road R 34 m
approach (moving, right: wait)
  state: Approaching the lights on Green Lane. They are red.
  marking: set 45
clear (stop, right: go)
  state: At the stop line. The lights have turned green.
  marking: set 46
?? said only 25 m before the stop

## 3. bath-emerge (Emerging, right turn) | The end of Bath Road, right on to High Street
said: "At the end of the road, turn right, please." 71 m before the stop
map: Bath Road (?) -> High Street (30), goes right 67°; no road ahead; passes Torr Street L -53 m, High Street L 9 m, Church Street R 21 m
approach (stop, right: wait) | who: grey car, 33 m right, on High Street, going right to left, 3.1 s from the car's way
  state: At the end of Bath Road, at the edge of High Street.
  marking: set 1, names High Street
clear (stop, right: go) | who: grey car, 25 m left, on High Street, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 2, names High Street

## 4. london-crossing (Pedestrian crossing) | London Road, the signal crossing
said: "Follow the road ahead, please." 25 m before the stop
map: London Road (30) -> London Road (30), goes ahead 18°; lights at 40 m; signal crossing at 37 m; passes Mosley Road R 16 m
approach (moving, right: wait) | who: pedestrian, 44 m ahead, on London Road, going left to right, 2.3 s from the car's way
  state: On London Road, the crossing just ahead.
  marking: set 11
clear (stop, right: go) | who: pedestrian, 11 m ahead right, on London Road, going left to right, no longer meets the car's way
  state: Still at the crossing.
  marking: set 12

## 5. london-pull-up (Pulling up on the left) | London Road, on the straight
said: "Pull up on the left at a convenient place, please." 38 m before the stop
map: London Road (30) -> London Road (30), goes ahead 2°; passes White Knowle Road R -25 m, Highland Close L 0 m; near: end of Highland Close 2 m, end of White Knowle Road 25 m, bus stop Buxton, London Road / White Knowle Road 28 m
approach (moving, right: approach)
  state: On London Road.
  marking: set 75
stopped (stop, right: approach)
  state: Stopped at the kerb.
  marking: set 8

## 6. london-move-off (Moving off) | London Road, from the kerb
said: "Move off when you're ready, please." 0 m before the stop
map: London Road (30) -> London Road (30), goes ahead -8°; near: end of Highland Close 25 m
check (stop, right: wait) | who: cyclist, 21 m behind, on London Road, going the car's way, 4.8 s from the car's way
  state: Stopped at the kerb, in Park.
  marking: set 9, names Select Drive
clear (stop, right: go) | who: cyclist, 35 m ahead, on London Road, going the car's way, 0.0 s from the car's way
  state: Still at the kerb.
  marking: set 10, names Select Drive
?? names "Select Drive": not a road in this scene

## 7. dukes-emerge (Emerging, left turn) | The end of Duke's Drive, left on to the A6
said: "At the end of the road, turn left, please." 76 m before the stop
map: Duke's Drive (50) -> (unnamed: a6) (30), goes ahead -16°; roundabout at 22 m; passes (unnamed: a6) R 7 m, A6 L 7 m
approach (stop, right: wait) | who: blue car, 27 m right, on (unnamed: a6), going right to left, 3.0 s from the car's way
  state: At the end of Duke's Drive, at the edge of the A6.
  marking: set 83
clear (stop, right: go) | who: blue car, 23 m ahead left, on A6, going right to left, 0.0 s from the car's way
  state: Still at the give way line.
  marking: set 84
?? says left, the car goes ahead (-16°)

## 8. dale-lights (Traffic lights, left turn) | Dale Road, left at the lights on to Green Lane
said: "At the lights, turn left, please." 28 m before the stop
map: Dale Road (30) -> Green Lane (?), goes left -39°; lights at 28 m; no road ahead; passes West Road R 36 m, High Street R 36 m, Green Lane L 36 m, London Road L 36 m
approach (moving, right: wait)
  state: Approaching the lights on Dale Road. They are red.
  marking: set 45
clear (stop, right: go)
  state: At the stop line. The lights have turned green.
  marking: set 46
?? said only 28 m before the stop
