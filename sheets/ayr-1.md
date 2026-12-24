# ayr-1: Ayr: Heathfield Road and Prestwick Road
8 scenarios, 4.0 km. Briefing: Ayr: Heathfield Road and Prestwick Road: scenarios The car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then

## 1. boundary-emerge (Emerging, right turn) | The end of Boundary Road, right on to Heathfield Road
said: "At the end of the road, turn right, please." 75 m before the stop
map: Boundary Road (?) -> Heathfield Road (30), goes right 86°; no road ahead
approach (stop, right: wait) | who: white car, 33 m right, on Heathfield Road, going right to left, 3.2 s from the car's way
  state: At the end of Boundary Road, at the edge of Heathfield Road.
  marking: set 1, names Heathfield Road
clear (stop, right: go) | who: white car, 24 m left, on Heathfield Road, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 2, names Heathfield Road

## 2. heathfield-crossing (Pedestrian crossing) | Heathfield Road, the signal crossing
said: "Follow the road ahead, please." 25 m before the stop
map: Heathfield Road (30) -> Heathfield Road (30), goes ahead -6°; lights at 40 m; signal crossing at 37 m; passes Heathpark R 8 m
approach (moving, right: wait) | who: pedestrian, 44 m ahead, on Heathfield Road, going left to right, 2.3 s from the car's way
  state: On Heathfield Road, the crossing just ahead.
  marking: set 11
clear (stop, right: go) | who: pedestrian, 11 m ahead right, on Heathfield Road, going left to right, no longer meets the car's way
  state: Still at the crossing.
  marking: set 12

## 3. woodfield-right (Right turn across oncoming traffic) | Prestwick Road, right into Woodfield Avenue
said: "Take the next road on the right, please." 81 m before the stop
map: Prestwick Road (30) -> Woodfield Avenue (?), goes right 88°; ahead goes on: Prestwick Road; passes Woodfield Avenue R 6 m
approach (stop, right: wait) | who: grey car, 38 m ahead, on Prestwick Road, coming towards it, 3.3 s from the car's way
  state: Waiting to turn right into Woodfield Avenue.
  marking: set 13, names Prestwick Road
clear (stop, right: go) | who: grey car, 21 m behind, on Prestwick Road, coming towards it, no longer meets the car's way
  state: Still waiting to turn right.
  marking: set 14, names Woodfield Avenue, Check Woodfield Avenue

## 4. marchfield-lights (Traffic lights, ahead) | Marchfield Road, the lights at Heathfield Road
said: "Follow the road ahead, please." 20 m before the stop
map: Marchfield Road (?) -> Heathfield Road (30), goes ahead -2°; lights at 28 m; signal crossing at 36 m, signal crossing at 36 m; passes Prestwick Road R 38 m, Ayr Road L 38 m
approach (moving, right: wait)
  state: Approaching the lights on Marchfield Road. They are red.
  marking: set 39
clear (stop, right: go)
  state: At the stop line. The lights have turned green.
  marking: set 40

## 5. heathfield-pull-up (Pulling up on the left) | Heathfield Road, on the straight
said: "Pull up on the left at a convenient place, please." 40 m before the stop
map: Heathfield Road (30) -> Heathfield Road (30), goes ahead 2°; passes Moor Road L 2 m; near: end of Moor Road 2 m
approach (moving, right: approach)
  state: On Heathfield Road.
  marking: set 75
stopped (stop, right: approach)
  state: Stopped at the kerb.
  marking: set 8

## 6. heathfield-move-off (Moving off) | Heathfield Road, from the kerb
said: "Move off when you're ready, please." 0 m before the stop
map: Heathfield Road (30) -> Heathfield Road (30), goes ahead 0°; passes Noltmire Road R 24 m; near: end of Moor Road 23 m, end of Noltmire Road 24 m
check (stop, right: wait) | who: cyclist, 21 m behind, on Heathfield Road, going the car's way, 4.8 s from the car's way
  state: Stopped at the kerb, in Park.
  marking: set 9, names Select Drive
clear (stop, right: go) | who: cyclist, 35 m ahead, on Heathfield Road, going the car's way, 0.0 s from the car's way
  state: Still at the kerb.
  marking: set 10, names Select Drive
?? names "Select Drive": not a road in this scene

## 7. heathfield-roundabout (Roundabout, ahead (first exit)) | Heathfield Road at the Heathfield roundabout, ahead on to Heathfield Road
said: "At the roundabout, take the first exit, please." 72 m before the stop
map: Heathfield Road (30) -> Heathfield Road (?), goes ahead -13°; roundabout at 4 m; passes Heathfield Road L 14 m
approach (stop, right: wait) | who: blue car, 14 m ahead right, on Heathfield Roundabout, coming towards it, 1.6 s from the car's way
  state: At the give way line of the roundabout.
  marking: set 37
clear (stop, right: go) | who: blue car, 38 m ahead, on Heathfield Road, going the car's way, 0.0 s from the car's way
  state: Still at the give way line.
  marking: set 38

## 8. boundary-right (Right turn across oncoming traffic) | Heathfield Road, right into Boundary Road
said: "Take the next road on the right, please." 83 m before the stop
map: Heathfield Road (30) -> Boundary Road (?), goes right 95°; ahead goes on: Heathfield Road; passes Boundary Road R 6 m
approach (stop, right: wait) | who: red car, 38 m ahead, on Heathfield Road, coming towards it, 3.2 s from the car's way
  state: Waiting to turn right into Boundary Road.
  marking: set 13, names Heathfield Road
clear (stop, right: go) | who: red car, 21 m behind, on Heathfield Road, coming towards it, no longer meets the car's way
  state: Still waiting to turn right.
  marking: set 14, names Boundary Road, Check Boundary Road
