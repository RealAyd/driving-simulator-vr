# bromley-london-1: Bromley (London): Burnt Ash Lane and Plaistow Lane
8 scenarios, 3.5 km. Briefing: Bromley (London): Burnt Ash Lane and Plaistow Lane: scenarios The car drives itself. At each scenario the scene stops: choose your observations and actions, in 

## 1. burnt-ash-pull-up (Pulling up on the left) | Burnt Ash Lane, on the straight
said: "Pull up on the left at a convenient place, please." 45 m before the stop
map: Burnt Ash Lane (20) -> Burnt Ash Lane (?), goes ahead -10°; passes Gladwell Road L -42 m, Southover R 7 m; near: end of Southover 7 m
approach (moving, right: approach)
  state: On Burnt Ash Lane.
  marking: set 7
stopped (stop, right: approach)
  state: Stopped at the kerb.
  marking: set 8

## 2. burnt-ash-move-off (Moving off) | Burnt Ash Lane, from the kerb
said: "Move off when you're ready, please." 0 m before the stop
map: Burnt Ash Lane (?) -> Burnt Ash Lane (?), goes ahead -21°; near: end of Southover 18 m
check (stop, right: wait) | who: cyclist, 23 m behind, on Burnt Ash Lane, going the car's way, 5.8 s from the car's way
  state: Stopped at the kerb, in Park.
  marking: set 9, names Select Drive
clear (stop, right: go) | who: cyclist, 34 m ahead, on Burnt Ash Lane, going the car's way, 0.0 s from the car's way
  state: Still at the kerb.
  marking: set 10, names Select Drive
?? names "Select Drive": not a road in this scene

## 3. burnt-ash-pedestrian (Pedestrian stepping out) | Burnt Ash Lane, someone stepping out
said: "Follow the road ahead, please." 12 m before the stop
map: Burnt Ash Lane (?) -> Burnt Ash Lane (?), goes ahead -8°
approach (moving, right: wait) | who: pedestrian, 58 m ahead, on Burnt Ash Lane, going left to right, 0.0 s from the car's way
  state: On Burnt Ash Lane.
  marking: set 3
held (stop, right: go) | who: pedestrian, 17 m ahead, on Burnt Ash Lane, going left to right, no longer meets the car's way
  state: Stopped short of where the pedestrian crossed.
  marking: set 4

## 4. plaistow-pedestrian (Pedestrian stepping out) | Plaistow Lane, someone stepping out
said: "Follow the road ahead, please." 12 m before the stop
map: Plaistow Lane (30) -> Plaistow Lane (30), goes ahead -19°; passes Plaistow Grove R 65 m, Minster Road L 28 m
approach (moving, right: wait) | who: pedestrian, 58 m ahead, on Plaistow Lane, going left to right, 0.0 s from the car's way
  state: On Plaistow Lane.
  marking: set 3
held (stop, right: go) | who: pedestrian, 17 m ahead, on Plaistow Lane, going left to right, no longer meets the car's way
  state: Stopped short of where the pedestrian crossed.
  marking: set 4

## 5. edward-pedestrian (Pedestrian stepping out) | Edward Road, someone stepping out
said: "Follow the road ahead, please." 12 m before the stop
map: Edward Road (?) -> Edward Road (?), goes ahead 2°
approach (moving, right: wait) | who: pedestrian, 58 m ahead, on Edward Road, going left to right, 0.0 s from the car's way
  state: On Edward Road.
  marking: set 3
held (stop, right: go) | who: pedestrian, 17 m ahead, on Edward Road, going left to right, no longer meets the car's way
  state: Stopped short of where the pedestrian crossed.
  marking: set 4

## 6. plaistow-right (Emerging, right turn) | The end of Garden Road, right on to Plaistow Lane
said: "At the end of the road, turn right, please." 71 m before the stop
map: Garden Road (?) -> Plaistow Lane (30), goes right 91°; no road ahead; passes (unnamed: unclassified) L 28 m
approach (stop, right: wait) | who: white car, 28 m right, on Plaistow Lane, going right to left, 3.0 s from the car's way
  state: At the end of Garden Road, at the edge of Plaistow Lane.
  marking: set 68, names Plaistow Lane
clear (stop, right: go) | who: white car, 34 m ahead left, on Plaistow Lane, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 69, names Plaistow Lane

## 7. burnt-ash-north-pedestrian (Pedestrian stepping out) | Burnt Ash Lane, someone stepping out
said: "Follow the road ahead, please." 12 m before the stop
map: College Road then Burnt Ash Lane (?) -> Burnt Ash Lane (?), goes left -50°; no road ahead; passes Plaistow Lane R -4 m, Nichol Lane R 35 m
approach (moving, right: wait) | who: pedestrian, 54 m ahead, on Burnt Ash Lane, going the car's way, 0.0 s from the car's way
  state: On Burnt Ash Lane.
  marking: set 3
held (stop, right: go) | who: pedestrian, 17 m ahead, on Burnt Ash Lane, going left to right, no longer meets the car's way
  state: Stopped short of where the pedestrian crossed.
  marking: set 4
?? says ahead, the car goes left (-50°)

## 8. burnt-ash-hill-pedestrian (Pedestrian stepping out) | Burnt Ash Lane, someone stepping out
said: "Follow the road ahead, please." 12 m before the stop
map: Burnt Ash Lane (?) -> Burnt Ash Lane (?), goes ahead 10°
approach (moving, right: wait) | who: pedestrian, 58 m ahead, on Burnt Ash Lane, going left to right, 0.0 s from the car's way
  state: On Burnt Ash Lane.
  marking: set 3
held (stop, right: go) | who: pedestrian, 17 m ahead, on Burnt Ash Lane, going left to right, no longer meets the car's way
  state: Stopped short of where the pedestrian crossed.
  marking: set 4
