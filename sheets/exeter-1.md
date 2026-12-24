# exeter-1: Exeter: Hennock Road and Bad Homburg Way
8 scenarios, 2.7 km. Briefing: Exeter: Hennock Road and Bad Homburg Way: scenarios The car drives itself. At each scenario the scene stops: choose your observations and actions, in order, the

## 1. thorverton-right (Emerging, right turn) | The end of Thorverton Road, right on to Silverton Road
said: "At the end of the road, turn right, please." 97 m before the stop
map: Thorverton Road (30) -> Silverton Road (30), goes right 89°; no road ahead
approach (stop, right: wait) | who: white car, 54 m right, on Silverton Road, going right to left, 0.1 s from the car's way
  state: At the end of Thorverton Road, at the edge of Silverton Road.
  marking: set 1, names Silverton Road
clear (stop, right: go) | who: white car, 7 m ahead, on Silverton Road, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 2, names Silverton Road

## 2. hennock-lights (Traffic lights, right turn) | Hennock Road East, right at the lights on to Hennock Road
said: "At the lights, turn right, please." 30 m before the stop
map: Hennock Road East (30) -> Hennock Road (30), goes right 67°; lights at 27 m; no road ahead; passes Bad Homburg Way L 37 m, Hennock Road R 37 m
approach (moving, right: wait)
  state: Approaching the lights on Hennock Road East. They are red.
  marking: set 16
clear (stop, right: go)
  state: At the stop line. The lights have turned green.
  marking: set 17

## 3. hennock-roundabout (Roundabout, turn right (fourth exit)) | Hennock Road at the Hennock Road roundabout, right on to Hennock Road
said: "At the roundabout, take the fourth exit, please." 83 m before the stop
map: Hennock Road (30) -> Hennock Road (30), goes left -147°; roundabout at 12 m; no road ahead; passes Alphinbrook Road L 10 m, (unnamed: secondary) R 7 m, Alphinbrook Road L 50 m, Hennock Road North R 35 m, Hennock Road L 70 m
approach (stop, right: wait) | who: grey car, 25 m right, on Alphinbrook Road, going right to left, 0.1 s from the car's way
  state: At the give way line of the roundabout.
  marking: set 80
clear (stop, right: go) | who: grey car, 22 m ahead left, on Alphinbrook Road, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 6

## 4. hennock-pull-up (Pulling up on the left) | Hennock Road, on the straight
said: "Pull up on the left at a convenient place, please." 25 m before the stop
map: Hennock Road (30) -> Hennock Road (30), goes ahead 3°
approach (moving, right: approach)
  state: On Hennock Road.
  marking: set 7
stopped (stop, right: approach)
  state: Stopped at the kerb.
  marking: set 8
?? said only 25 m before the stop

## 5. hennock-move-off (Moving off) | Hennock Road, from the kerb
said: "Move off when you're ready, please." 0 m before the stop
map: Hennock Road (30) -> Hennock Road (30), goes ahead 4°
check (stop, right: wait) | who: cyclist, 21 m behind, on Hennock Road, going the car's way, 4.6 s from the car's way
  state: Stopped at the kerb, in Park.
  marking: set 9, names Select Drive
clear (stop, right: go) | who: cyclist, 35 m ahead, on Hennock Road, going the car's way, 0.0 s from the car's way
  state: Still at the kerb.
  marking: set 10, names Select Drive
?? names "Select Drive": not a road in this scene

## 6. homburg-pedestrian (Pedestrian stepping out) | Bad Homburg Way, someone stepping out
said: "Follow the road ahead, please." 15 m before the stop
map: Bad Homburg Way (40) -> Bad Homburg Way (40), goes ahead 5°
approach (moving, right: wait) | who: pedestrian, 50 m ahead, on Bad Homburg Way, going left to right, 0.0 s from the car's way
  state: On Bad Homburg Way.
  marking: set 3
held (stop, right: go) | who: pedestrian, 17 m ahead, on Bad Homburg Way, going left to right, no longer meets the car's way
  state: Stopped short of where the pedestrian crossed.
  marking: set 4

## 7. homburg-roundabout (Roundabout, turn left (first exit)) | Bad Homburg Way at the Yeoford Way roundabout, left on to Yeoford Way
said: "At the roundabout, take the first exit, please." 115 m before the stop
map: Bad Homburg Way (40) -> Yeoford Way (40), goes left -88°; roundabout at -12 m; no road ahead; passes Yeoford Way L 18 m
approach (stop, right: wait) | who: blue car, 25 m right, on (unnamed: secondary), coming towards it, 3.0 s from the car's way
  state: At the give way line of the roundabout.
  marking: set 41
clear (stop, right: go) | who: blue car, 22 m ahead left, on Yeoford Way, going right to left, 0.0 s from the car's way
  state: Still at the give way line.
  marking: set 32

## 8. thorverton-turn (Right turn across oncoming traffic) | Silverton Road, right into Thorverton Road
said: "Take the next road on the right, please." 118 m before the stop
map: Silverton Road (30) -> Thorverton Road (30), goes right 67°; no road ahead; passes Sigford Road L -107 m, Thorverton Road R 27 m
approach (stop, right: wait) | who: red car, 59 m ahead, on Silverton Road, coming towards it, 3.4 s from the car's way
  state: Waiting to turn right into Thorverton Road.
  marking: set 13, names Silverton Road
clear (stop, right: go) | who: red car, 21 m behind, on Silverton Road, coming towards it, no longer meets the car's way
  state: Still waiting to turn right.
  marking: set 14, names Thorverton Road, Check Thorverton Road
