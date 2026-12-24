# bridlington-1: Bridlington: Bessingby Way and Quay Road
8 scenarios, 3.0 km. Briefing: Bridlington, Bessingby Way and Quay Road: scenarios The car drives itself. At each scenario the scene stops: choose your observations and actions, in order, the

## 1. bessingby-roundabout (Roundabout, turn right (second exit)) | Bessingby Way at the Bessingby Road roundabout, right, the second exit, on to Bessingby Road
said: "At the roundabout, take the second exit, please." 104 m before the stop
map: Bessingby Way (?) -> Bessingby Road (?), goes right 106°; roundabout at -3 m; no road ahead; passes Bessingby Road L 40 m
approach (stop, right: wait) | who: white car, 24 m right, on (unnamed: primary), going right to left, 2.8 s from the car's way
  state: At the give way line of the roundabout.
  marking: set 15
clear (stop, right: go) | who: white car, 27 m ahead left, on Bessingby Road, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 6

## 2. saint-johns-pull-up (Pulling up on the left) | Saint John's Avenue, on the straight
said: "Pull up on the left at a convenient place, please." 75 m before the stop
map: Saint John's Avenue (20) -> Saint John's Avenue (20), goes ahead 4°; passes Saint Martins Drive R -28 m; near: end of Saint Martins Drive 28 m
approach (moving, right: approach)
  state: On Saint John's Avenue.
  marking: set 7
stopped (stop, right: approach)
  state: Stopped at the kerb.
  marking: set 8

## 3. saint-johns-move-off (Moving off) | Saint John's Avenue, from the kerb
said: "Move off when you're ready, please." 0 m before the stop
map: Saint John's Avenue (20) -> Saint John's Avenue (20), goes ahead 5°
check (stop, right: wait) | who: cyclist, 18 m behind, on Saint John's Avenue, going the car's way, 5.2 s from the car's way
  state: Stopped at the kerb, in Park.
  marking: set 9, names Select Drive
clear (stop, right: go) | who: cyclist, 32 m ahead, on Saint John's Avenue, going the car's way, no longer meets the car's way
  state: Still at the kerb.
  marking: set 10, names Select Drive
?? names "Select Drive": not a road in this scene

## 4. quay-right (Emerging, right turn) | The end of Saint John's Avenue, right on to Quay Road
said: "At the end of the road, turn right, please." 78 m before the stop
map: Saint John's Avenue (20) -> Quay Road (30), goes right 71°; no road ahead; passes Quay Road L 10 m, Swindon Street L 40 m
approach (stop, right: wait) | who: blue car, 33 m ahead right, on Quay Road, going right to left, 3.0 s from the car's way
  state: At the end of Saint John's Avenue, at the edge of Quay Road.
  marking: set 1, names Quay Road
clear (stop, right: go) | who: blue car, 21 m left, on Quay Road, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 2, names Quay Road

## 5. quay-road-crossing (Pedestrian crossing) | Quay Road, the signal crossing
said: "Follow the road ahead, please." 4 m before the stop
map: Quay Road (30) -> Quay Road (30), goes ahead -3°; lights at 40 m; signal crossing at 35 m
approach (moving, right: wait) | who: pedestrian, 43 m ahead, on Quay Road, going left to right, 2.3 s from the car's way
  state: On Quay Road, the crossing just ahead.
  marking: set 11
clear (stop, right: go) | who: pedestrian, 12 m ahead right, on Quay Road, going left to right, no longer meets the car's way
  state: Still at the crossing.
  marking: set 12

## 6. hilderthorpe-lights (Traffic lights, right turn) | Station Road, right at the lights on to Hilderthorpe Road
said: "At the traffic lights, turn right, please." 25 m before the stop
map: Station Road (30) -> Hilderthorpe Road (30), goes right 74°; lights at 35 m; ahead goes on: Cardigan Road; passes Cardigan Road L 39 m, Hilderthorpe Road L 39 m
approach (moving, right: wait)
  state: Approaching the lights on Station Road. They are red.
  marking: set 16
clear (stop, right: go)
  state: At the stop line. The lights have turned green.
  marking: set 17
?? said only 25 m before the stop

## 7. bessingby-pedestrian (Pedestrian stepping out) | Bessingby Road, someone stepping out
said: "Follow the road ahead, please." 20 m before the stop
map: Bessingby Road (?) -> Bessingby Road (?), goes ahead 1°
approach (moving, right: wait) | who: pedestrian, 60 m ahead, on Bessingby Road, going left to right, 3.8 s from the car's way
  state: On Bessingby Road.
  marking: set 3
held (stop, right: go) | who: pedestrian, 21 m ahead, on Bessingby Road, going left to right, no longer meets the car's way
  state: Stopped short of where the pedestrian crossed.
  marking: set 4

## 8. enterprise-right (Right turn across oncoming traffic) | Bessingby Way, right into Enterprise Way
said: "Take the next road on the right, please." 63 m before the stop
map: Bessingby Way (30) -> Enterprise Way (30), goes right 39°; ahead goes on: Bessingby Way; passes Enterprise Way R 7 m
approach (stop, right: wait) | who: black car, 37 m ahead, on Bessingby Way, coming towards it, 2.7 s from the car's way
  state: Waiting on Bessingby Way to turn right into Enterprise Way.
  marking: set 13, names Bessingby Way
clear (stop, right: go) | who: black car, 22 m behind, on Bessingby Way, coming towards it, no longer meets the car's way
  state: Still waiting to turn right.
  marking: set 14, names Enterprise Way, Check Enterprise Way
