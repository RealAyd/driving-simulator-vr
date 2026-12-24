# hereford-1: Hereford: Grandstand Road and Roman Road
8 scenarios, 5.6 km. Briefing: Hereford: Grandstand Road and Roman Road: scenarios The car drives itself. At each scenario the scene stops: choose your observations and actions, in order, the

## 1. faraday-emerge (Emerging, right turn) | The end of Faraday Road, right on to Grandstand Road
said: "At the end of the road, turn right, please." 77 m before the stop
map: Faraday Road (?) -> Grandstand Road (30), goes right 91°; no road ahead
approach (stop, right: wait) | who: white car, 32 m right, on Grandstand Road, going right to left, 3.1 s from the car's way
  state: At the end of Faraday Road, at the edge of Grandstand Road.
  marking: set 1, names Grandstand Road
clear (stop, right: go) | who: white car, 24 m left, on Grandstand Road, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 2, names Grandstand Road

## 2. grandstand-pull-up (Pulling up on the left) | Grandstand Road, on the straight
said: "Pull up on the left at a convenient place, please." 40 m before the stop
map: Grandstand Road (30) -> Grandstand Road (30), goes ahead 3°; passes Armadale Close R -30 m
approach (moving, right: approach)
  state: On Grandstand Road.
  marking: set 7
stopped (stop, right: approach)
  state: Stopped at the kerb.
  marking: set 8

## 3. grandstand-move-off (Moving off) | Grandstand Road, from the kerb
said: "Move off when you're ready, please." 0 m before the stop
map: Grandstand Road (30) -> Grandstand Road (30), goes left -34°; no road ahead
check (stop, right: wait) | who: cyclist, 21 m behind, on Grandstand Road, going the car's way, 5.1 s from the car's way
  state: Stopped at the kerb, in Park.
  marking: set 9, names Select Drive
clear (stop, right: go) | who: cyclist, 34 m ahead, on Grandstand Road, going the car's way, 0.0 s from the car's way
  state: Still at the kerb.
  marking: set 10, names Select Drive
?? names "Select Drive": not a road in this scene
?? clear: needs signal-right, the car goes left

## 4. perseverance-emerge (Emerging, right turn) | The end of Perseverance Road, right on to Holmer Road
said: "At the end of the road, turn right, please." 76 m before the stop
map: Perseverance Road (?) -> Holmer Road (?), goes right 76°; no road ahead; passes Holmer Road L 8 m
approach (stop, right: wait) | who: grey car, 33 m right, on Holmer Road, going right to left, 3.2 s from the car's way
  state: At the end of Perseverance Road, at the edge of Holmer Road.
  marking: set 1, names Holmer Road
clear (stop, right: go) | who: grey car, 23 m left, on Holmer Road, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 2, names Holmer Road

## 5. holmer-roundabout (Roundabout, turn left (first exit)) | Holmer Road at the Roman Road roundabout, left on to Roman Road
said: "At the roundabout, take the first exit, please." 68 m before the stop
map: Holmer Road (30) -> Roman Road (30), goes left -54°; roundabout at -11 m; no road ahead
approach (stop, right: wait) | who: blue car, 15 m right, on Holmer Roundabout, going right to left, 2.0 s from the car's way
  state: At the give way line of the roundabout.
  marking: set 41
clear (stop, right: go) | who: blue car, 31 m ahead, on Roman Road, going the car's way, 0.0 s from the car's way
  state: Still at the give way line.
  marking: set 32

## 6. roman-crossing (Pedestrian crossing) | Roman Road, the signal crossing
said: "Follow the road ahead, please." 25 m before the stop
map: Roman Road (30) -> Roman Road (30), goes ahead 1°; lights at 42 m; signal crossing at 36 m
approach (moving, right: wait) | who: pedestrian, 46 m ahead, on Roman Road, going left to right, 2.3 s from the car's way
  state: On Roman Road, the crossing just ahead.
  marking: set 11
clear (stop, right: go) | who: pedestrian, 12 m ahead right, on Roman Road, going left to right, no longer meets the car's way
  state: Still at the crossing.
  marking: set 12

## 7. yazor-mini (Mini-roundabout, ahead) | Grandstand Road at the Yazor Road mini-roundabout, ahead on to Grandstand Road
said: "At the mini-roundabout, follow the road ahead, please." 53 m before the stop
map: Grandstand Road (30) -> Grandstand Road (30), goes ahead -19°; mini at 21 m
approach (stop, right: wait) | who: red car, 23 m ahead right, on Yazor Road, going right to left, 2.5 s from the car's way
  state: At the give way line of the mini-roundabout.
  marking: set 76
clear (stop, right: go) | who: red car, 27 m ahead, on Grandstand Road, going the car's way, 0.0 s from the car's way
  state: Still at the give way line.
  marking: set 38

## 8. faraday-right (Right turn across oncoming traffic) | Grandstand Road, right into Faraday Road
said: "Take the next road on the right, please." 81 m before the stop
map: Grandstand Road (30) -> Faraday Road (?), goes right 96°; ahead goes on: Grandstand Road; passes Faraday Road R 7 m
approach (stop, right: wait) | who: black car, 38 m ahead, on Grandstand Road, coming towards it, 3.2 s from the car's way
  state: Waiting to turn right into Faraday Road.
  marking: set 13, names Grandstand Road
clear (stop, right: go) | who: black car, 21 m behind, on Grandstand Road, coming towards it, no longer meets the car's way
  state: Still waiting to turn right.
  marking: set 14, names Faraday Road, Check Faraday Road
