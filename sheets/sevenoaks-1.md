# sevenoaks-1: Sevenoaks: London Road and High Street
8 scenarios, 2.6 km. Briefing: Sevenoaks: London Road and High Street: scenarios The car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then 

## 1. argyle-lights (Traffic lights, right turn) | Argyle Road, right at the lights on to London Road
said: "At the lights, turn right, please." 26 m before the stop
map: Argyle Road (?) -> Argyle Road (?), goes ahead 28°; lights at 27 m; signal crossing at 30 m
approach (moving, right: wait)
  state: Approaching the lights on Argyle Road. They are red.
  marking: set 16
clear (stop, right: go)
  state: At the stop line. The lights have turned green.
  marking: set 17
?? says right, the car goes ahead (28°)

## 2. london-road-zebra (Zebra crossing) | London Road, the zebra crossing
said: "Follow the road ahead, please." 25 m before the stop
map: London Road (20) -> London Road (20), goes ahead 3°; passes South Park R 63 m
approach (moving, right: wait) | who: pedestrian, 51 m ahead, on London Road, going left to right, 2.3 s from the car's way
  state: On London Road, the crossing just ahead.
  marking: set 42
clear (stop, right: go) | who: pedestrian, 12 m ahead right, on London Road, going left to right, no longer meets the car's way
  state: Still at the crossing.
  marking: set 43

## 3. high-street-crossing (Pedestrian crossing) | High Street, the signal crossing
said: "Follow the road ahead, please." 30 m before the stop
map: High Street (20) -> High Street (20), goes ahead 11°; lights at 42 m; signal crossing at 36 m
approach (moving, right: wait) | who: pedestrian, 46 m ahead, on High Street, going left to right, 2.3 s from the car's way
  state: On High Street, the crossing just ahead.
  marking: set 11
clear (stop, right: go) | who: pedestrian, 12 m ahead right, on High Street, going left to right, no longer meets the car's way
  state: Still at the crossing.
  marking: set 12

## 4. dartford-pull-up (Pulling up on the left) | Dartford Road, on the straight
said: "Pull up on the left at a convenient place, please." 30 m before the stop
map: Dartford Road (20) -> Dartford Road (20), goes ahead -3°; near: bus stop St Johns Road 13 m
approach (moving, right: approach)
  state: On Dartford Road.
  marking: set 7
stopped (stop, right: approach)
  state: Stopped at the kerb.
  marking: set 8

## 5. dartford-move-off (Moving off) | Dartford Road, from the kerb
said: "Move off when you're ready, please." 0 m before the stop
map: Dartford Road (20) -> Dartford Road (20), goes ahead -3°; near: bus stop St Johns Road 17 m
check (stop, right: wait) | who: cyclist, 21 m behind, on Dartford Road, going the car's way, 4.9 s from the car's way
  state: Stopped at the kerb, in Park.
  marking: set 9, names Select Drive
clear (stop, right: go) | who: cyclist, 35 m ahead, on Dartford Road, going the car's way, 0.0 s from the car's way
  state: Still at the kerb.
  marking: set 10, names Select Drive
?? names "Select Drive": not a road in this scene

## 6. the-drive-turn (Right turn across oncoming traffic) | Dartford Road, right into The Drive
said: "Take the next road on the right, please." 106 m before the stop
map: Dartford Road (20) -> The Drive (?), goes right 105°; zebra crossing at 8 m; ahead goes on: Dartford Road; passes The Drive R 6 m
approach (stop, right: wait) | who: white car, 38 m ahead, on Dartford Road, coming towards it, 3.4 s from the car's way
  state: Waiting to turn right into The Drive.
  marking: set 13, names Dartford Road
clear (stop, right: go) | who: white car, 21 m behind, on Dartford Road, coming towards it, no longer meets the car's way
  state: Still waiting to turn right.
  marking: set 14, names The Drive, Check The Drive
?? names "Drive": not a road in this scene

## 7. the-drive-left (Emerging, left turn) | The end of The Drive, left on to London Road
said: "At the end of the road, turn left, please." 59 m before the stop
map: The Drive (?) -> London Road (30), goes left -147°; no road ahead; passes Tubs Hill R 7 m, London Road L 7 m
approach (stop, right: wait) | who: grey car, 30 m ahead right, on Tubs Hill, going right to left, 3.0 s from the car's way
  state: At the end of The Drive, at the edge of London Road.
  marking: set 34, names London Road
clear (stop, right: go) | who: grey car, 29 m left, on London Road, going right to left, 0.0 s from the car's way
  state: Still at the give way line.
  marking: set 35, names London Road
?? names "Drive": not a road in this scene

## 8. london-road-lights (Traffic lights, right turn) | London Road, right at the lights on to Argyle Road
said: "At the lights, turn right, please." 26 m before the stop
map: London Road (20) -> Argyle Road (?), goes right 56°; lights at 28 m; ahead goes on: London Road; passes Eardley Road R 2 m, Argyle Road R 36 m, Pembroke Road L 36 m, A224 L 36 m
approach (moving, right: wait)
  state: Approaching the lights on London Road. They are red.
  marking: set 16
clear (stop, right: go)
  state: At the stop line. The lights have turned green.
  marking: set 17
?? said only 26 m before the stop
