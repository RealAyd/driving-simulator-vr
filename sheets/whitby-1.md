# whitby-1: Whitby: Spital Bridge and Green Lane
8 scenarios, 4.7 km. Briefing: Whitby: Spital Bridge and Green Lane: scenarios The car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then co

## 1. spital-bridge-pull-up (Pulling up on the left) | Spital Bridge, on the straight
said: "Pull up on the left at a convenient place, please." 21 m before the stop
map: Spital Bridge (?) -> Spital Bridge (?), goes ahead -12°
approach (moving, right: approach)
  state: On Spital Bridge.
  marking: set 7
stopped (stop, right: approach)
  state: Stopped at the kerb.
  marking: set 8

## 2. spital-bridge-move-off (Moving off) | Spital Bridge, from the kerb
said: "Move off when you're ready, please." 0 m before the stop
map: Spital Bridge (?) -> Spital Bridge (?), goes ahead 1°; passes California Road L 31 m
check (stop, right: wait) | who: cyclist, 21 m behind, on Spital Bridge, going the car's way, 4.8 s from the car's way
  state: Stopped at the kerb, in Park.
  marking: set 9, names Select Drive
clear (stop, right: go) | who: cyclist, 35 m ahead, on Spital Bridge, going the car's way, 0.0 s from the car's way
  state: Still at the kerb.
  marking: set 10, names Select Drive
?? names "Select Drive": not a road in this scene

## 3. helredale-gardens-right (Right turn across oncoming traffic) | Helredale Road, right into Helredale Gardens
said: "Take the next road on the right, please." 88 m before the stop
map: Helredale Road (30) -> Helredale Gardens (?), goes right 96°; ahead goes on: Helredale Road; passes Helredale Gardens R 7 m
approach (stop, right: wait) | who: white car, 38 m ahead, on Helredale Road, coming towards it, 3.2 s from the car's way
  state: Waiting to turn right into Helredale Gardens.
  marking: set 13, names Helredale Road
clear (stop, right: go) | who: white car, 21 m behind, on Helredale Road, coming towards it, no longer meets the car's way
  state: Still waiting to turn right.
  marking: set 14, names Helredale Gardens, Check Helredale Gardens

## 4. helredale-crossing (Pedestrian crossing) | Helredale Road, the signal crossing
said: "Follow the road ahead, please." 33 m before the stop
map: Helredale Road (30) -> Helredale Road (30), goes ahead -25°; lights at 41 m; signal crossing at 35 m
approach (moving, right: wait) | who: pedestrian, 46 m ahead, on Helredale Road, going left to right, 2.3 s from the car's way
  state: On Helredale Road, the crossing just ahead.
  marking: set 11
clear (stop, right: go) | who: pedestrian, 14 m ahead right, on Helredale Road, going left to right, no longer meets the car's way
  state: Still at the crossing.
  marking: set 12

## 5. green-right (Emerging, right turn) | The end of Saint Mary's Crescent, right on to Green Lane
said: "At the end of the road, turn right, please." 77 m before the stop
map: Saint Mary's Crescent (?) -> Green Lane (?), goes right 102°; no road ahead; passes Captain Cook Crescent L 14 m
approach (stop, right: wait) | who: grey car, 35 m right, on Green Lane, going right to left, 3.4 s from the car's way
  state: At the end of Saint Mary's Crescent, at the edge of Green Lane.
  marking: set 1, names Green Lane
clear (stop, right: go) | who: grey car, 21 m left, on Green Lane, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 2, names Green Lane

## 6. spital-bridge-left (Emerging, left turn) | The end of Green Lane, left on to Spital Bridge
said: "At the end of the road, turn left, please." 83 m before the stop
map: Green Lane (?) -> Spital Bridge (?), goes left -88°; ahead goes on: Abraham's Quay; passes (unnamed: tertiary) R 6 m, Abraham's Quay R 12 m, Spital Bridge L 6 m
approach (stop, right: wait) | who: blue car, 29 m right, on (unnamed: tertiary), going right to left, 3.0 s from the car's way
  state: At the end of Green Lane, at the edge of Spital Bridge.
  marking: set 34
clear (stop, right: go) | who: blue car, 31 m left, on Spital Bridge, going right to left, 0.0 s from the car's way
  state: Still at the give way line.
  marking: set 35
?? says "end of the road": a road goes on ahead (Abraham's Quay)

## 7. larpool-lights (Traffic lights, ahead) | Spital Bridge, the lights at Larpool Lane
said: "Follow the road ahead, please." 24 m before the stop
map: Spital Bridge (?) -> Larpool Lane (?), goes ahead 29°; lights at 41 m; signal crossing at 36 m, signal crossing at 23 m; passes Abbots Road L 3 m, A171 R 34 m, Helredale Road L 34 m
approach (moving, right: wait)
  state: Approaching the lights on Spital Bridge. They are red.
  marking: set 39
clear (stop, right: go)
  state: At the stop line. The lights have turned green.
  marking: set 40

## 8. abbots-lights (Traffic lights, ahead) | Larpool Lane, the lights at Abbots Road
said: "Follow the road ahead, please." 24 m before the stop
map: Larpool Lane (?) -> Spital Bridge (?), goes ahead 27°; lights at 28 m; signal crossing at 24 m, signal crossing at 35 m; passes A171 L 35 m, Helredale Road R 35 m
approach (moving, right: wait)
  state: Approaching the lights on Larpool Lane. They are red.
  marking: set 39
clear (stop, right: go)
  state: At the stop line. The lights have turned green.
  marking: set 40
