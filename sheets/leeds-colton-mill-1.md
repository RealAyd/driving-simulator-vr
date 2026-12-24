# leeds-colton-mill-1: Colton Mill: Stile Hill Way and Colton Lane
8 scenarios, 3.3 km. Briefing: Colton Mill: Stile Hill Way and Colton Lane: scenarios The car drives itself. At each scenario the scene stops: choose your observations and actions, in order, 

## 1. stile-hill-roundabout (Roundabout, ahead (second exit)) | Bullerthorpe Lane at the Stile Hill Way roundabout, ahead on to Stile Hill Way
said: "At the roundabout, take the second exit, please." 86 m before the stop
map: Bullerthorpe Lane (30) -> Stile Hill Way (30), goes right 101°; roundabout at -2 m; no road ahead; passes Bullerthorpe Lane L -32 m, Stile Hill Way L 52 m, Bullerthorpe Lane L 30 m
approach (stop, right: wait) | who: white car, 27 m right, on Stile Hill Way, going right to left, 3.0 s from the car's way
  state: At the give way line of the roundabout.
  marking: set 37
clear (stop, right: go) | who: white car, 23 m ahead left, on Bullerthorpe Lane, going the car's way, no longer meets the car's way
  state: Still at the give way line.
  marking: set 38

## 2. cracked-egg-lights (Traffic lights, left turn) | Stile Hill Way, left at the lights on to Selby Road
said: "At the roundabout, take the first exit, please." 65 m before the stop
map: Stile Hill Way (30) -> Selby Road (40), goes left -45°; lights at 28 m; signal crossing at 33 m; roundabout at 9 m; no road ahead; passes Cracked Egg R 48 m
approach (moving, right: wait)
  state: Approaching the lights on Stile Hill Way. They are red.
  marking: set 45
clear (stop, right: go)
  state: At the stop line. The lights have turned green.
  marking: set 46

## 3. skyliner-roundabout (Roundabout, turn left (first exit)) | Selby Road at Skyliner Roundabout, left on to Colton Lane
said: "At the roundabout, take the first exit, please." 49 m before the stop
map: Selby Road (40) -> Colton Lane (20), goes left -93°; roundabout at -8 m; no road ahead; passes Colton Lane L 32 m
approach (stop, right: wait) | who: grey car, 24 m behind right, on Skyliner Roundabout, going right to left, 3.0 s from the car's way
  state: At the give way line of the roundabout.
  marking: set 41
clear (stop, right: go) | who: grey car, 22 m ahead, on Skyliner Roundabout, going the car's way, 0.0 s from the car's way
  state: Still at the give way line.
  marking: set 32

## 4. colton-pull-up (Pulling up on the left) | Colton Lane, on the straight
said: "Pull up on the left at a convenient place, please." 45 m before the stop
map: Colton Lane (20) -> Colton Lane (20), goes ahead 4°; passes Chantry Garth R -17 m, Colton Croft L 1 m; near: end of Colton Croft 2 m, end of Chantry Garth 17 m, end of Colton Croft 22 m
approach (moving, right: approach)
  state: On Colton Lane.
  marking: set 75
stopped (stop, right: approach)
  state: Stopped at the kerb.
  marking: set 8

## 5. colton-move-off (Moving off) | Colton Lane, from the kerb
said: "Move off when you're ready, please." 0 m before the stop
map: Colton Lane (20) -> Colton Court (20), goes ahead 0°; near: end of Colton Croft 24 m
check (stop, right: wait) | who: cyclist, 21 m behind, on Colton Lane, going the car's way, 5.1 s from the car's way
  state: Stopped at the kerb, in Park.
  marking: set 9, names Select Drive
clear (stop, right: go) | who: cyclist, 35 m ahead, on Colton Lane, going the car's way, 0.0 s from the car's way
  state: Still at the kerb.
  marking: set 10, names Select Drive
?? names "Select Drive": not a road in this scene

## 6. colton-pedestrian (Pedestrian stepping out) | Colton Lane, someone stepping out
said: "Follow the road ahead, please." 32 m before the stop
map: Colton Lane (20) -> Colton Lane (20), goes left -38°; no road ahead
approach (moving, right: wait) | who: pedestrian, 37 m ahead, on Colton Lane, going left to right, 0.0 s from the car's way
  state: On Colton Lane.
  marking: set 3
held (stop, right: go) | who: pedestrian, 17 m ahead, on Colton Lane, going left to right, no longer meets the car's way
  state: Stopped short of where the pedestrian crossed.
  marking: set 4
?? says ahead, the car goes left (-38°)

## 7. school-lane-mini (Mini-roundabout, ahead) | Colton Lane at the School Lane mini-roundabout, ahead on to Colton Road East
said: "At the mini-roundabout, follow the road ahead, please." 78 m before the stop
map: Colton Lane (20) -> Colton Road East (20), goes ahead -15°; mini at 12 m
approach (stop, right: wait) | who: blue car, 32 m ahead, on Colton Road East, coming towards it, 2.9 s from the car's way
  state: At the give way line of the mini-roundabout.
  marking: set 76
clear (stop, right: go) | who: blue car, 27 m ahead left, on School Lane, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 38

## 8. stile-hill-right (Emerging, right turn) | The end of Colton Road East, right on to Stile Hill Way
said: "At the end of the road, turn right, please." 82 m before the stop
map: Yew Tree Lane then Colton Road East (20) -> Stile Hill Way (30), goes right 66°; no road ahead; passes Stile Hill Way L 8 m
approach (stop, right: wait) | who: red car, 36 m right, on Stile Hill Way, going right to left, 3.3 s from the car's way
  state: At the end of Colton Road East, at the edge of Stile Hill Way.
  marking: set 1, names Stile Hill Way
clear (stop, right: go) | who: red car, 21 m left, on Stile Hill Way, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 2, names Stile Hill Way
