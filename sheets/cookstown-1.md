# cookstown-1: Cookstown: Drum Road and Dungannon Road
8 scenarios, 3.2 km. Briefing: Cookstown: Drum Road and Dungannon Road: scenarios The car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then

## 1. sandholes-pull-up (Pulling up on the left) | Sandholes Road, on the straight
said: "Pull up on the left at a convenient place, please." 30 m before the stop
map: Sandholes Road (40) -> Sandholes Road (40), goes ahead -6°
approach (moving, right: approach)
  state: On Sandholes Road.
  marking: set 7
stopped (stop, right: approach)
  state: Stopped at the kerb.
  marking: set 8

## 2. sandholes-move-off (Moving off) | Sandholes Road, from the kerb
said: "Move off when you're ready, please." 0 m before the stop
map: Sandholes Road (40) -> Sandholes Road (40), goes ahead -7°
check (stop, right: wait) | who: cyclist, 21 m behind, on Sandholes Road, going the car's way, 5.1 s from the car's way
  state: Stopped at the kerb, in Park.
  marking: set 9, names Select Drive
clear (stop, right: go) | who: cyclist, 35 m ahead, on Sandholes Road, going the car's way, 0.0 s from the car's way
  state: Still at the kerb.
  marking: set 10, names Select Drive
?? names "Select Drive": not a road in this scene

## 3. drum-road-pedestrian (Pedestrian stepping out) | Drum Road, someone stepping out
said: "Follow the road ahead, please." 15 m before the stop
map: (unnamed: unclassified) then Sandholes Road (30) -> Drum Road (30), goes right 39°; no road ahead; passes Drum Road L 19 m
approach (moving, right: wait) | who: pedestrian, 49 m ahead, on Drum Road, going left to right, 0.0 s from the car's way
  state: On Drum Road.
  marking: set 3
held (stop, right: go) | who: pedestrian, 17 m ahead, on Drum Road, going left to right, no longer meets the car's way
  state: Stopped short of where the pedestrian crossed.
  marking: set 4
?? says ahead, the car goes right (39°)

## 4. westland-mini (Mini-roundabout, ahead) | Drum Road at Westland Road South, ahead on to Drum Road
said: "At the mini-roundabout, follow the road ahead, please." 93 m before the stop
map: Drum Road (30) -> Drum Road (30), goes ahead 6°; mini at 19 m; passes Drum Road L 19 m, Drumvale Park L -76 m, (unnamed: tertiary-link) R -76 m, Sweep Road R -48 m
approach (stop, right: wait) | who: white car, 39 m ahead, on Drum Road, coming towards it, 4.5 s from the car's way
  state: At the give way line of the mini-roundabout.
  marking: set 76
clear (stop, right: go) | who: white car, 22 m ahead left, on Westland Road South, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 38
?? names "Westland Road": not a road in this scene

## 5. drum-road-pedestrian-two (Pedestrian stepping out) | Drum Road, someone stepping out
said: "Follow the road ahead, please." 12 m before the stop
map: Drum Road (30) -> Drum Road (30), goes ahead 1°; passes Chapel Road L 72 m
approach (moving, right: wait) | who: pedestrian, 50 m ahead, on Drum Road, going left to right, 0.0 s from the car's way
  state: On Drum Road.
  marking: set 3
held (stop, right: go) | who: pedestrian, 17 m ahead, on Drum Road, going left to right, no longer meets the car's way
  state: Stopped short of where the pedestrian crossed.
  marking: set 4

## 6. killymoon-lights (Traffic lights, ahead) | Killymoon Street, the lights at Dungannon Road
said: "Follow the road ahead, please." 14 m before the stop
map: Killymoon Street (30) -> Dungannon Road (30), goes ahead 1°; lights at 28 m; signal crossing at 38 m, signal crossing at 30 m; passes Sweep Road R 47 m, Castle Road L 47 m
approach (moving, right: wait)
  state: Approaching the lights on Killymoon Street. They are red.
  marking: set 39
clear (stop, right: go)
  state: At the stop line. The lights have turned green.
  marking: set 40

## 7. dungannon-pedestrian (Pedestrian stepping out) | Dungannon Road, someone stepping out
said: "Follow the road ahead, please." 12 m before the stop
map: Dungannon Road (30) -> Dungannon Road (30), goes ahead 3°
approach (moving, right: wait) | who: pedestrian, 50 m ahead, on Dungannon Road, going left to right, 0.0 s from the car's way
  state: On Dungannon Road.
  marking: set 3
held (stop, right: go) | who: pedestrian, 17 m ahead, on Dungannon Road, going left to right, no longer meets the car's way
  state: Stopped short of where the pedestrian crossed.
  marking: set 4

## 8. sandholes-pedestrian (Pedestrian stepping out) | Sandholes Road, someone stepping out
said: "Follow the road ahead, please." 12 m before the stop
map: Sandholes Road (?) -> Sandholes Road (?), goes ahead 1°
approach (moving, right: wait) | who: pedestrian, 50 m ahead, on Sandholes Road, going left to right, 0.0 s from the car's way
  state: On Sandholes Road.
  marking: set 3
held (stop, right: go) | who: pedestrian, 17 m ahead, on Sandholes Road, going left to right, no longer meets the car's way
  state: Stopped short of where the pedestrian crossed.
  marking: set 4
