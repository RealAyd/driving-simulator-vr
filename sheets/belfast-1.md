# belfast-1: Belfast: Boucher Road and Stockmans Lane
8 scenarios, 3.0 km. Briefing: Belfast: Boucher Road and Stockmans Lane: scenarios The car drives itself. At each scenario the scene stops: choose your observations and actions, in order, the

## 1. balmoral-lights (Traffic lights, left turn) | Balmoral Road, left at the lights on to Boucher Road
said: "At the lights, turn left, please." 28 m before the stop
map: Balmoral Road (30) -> Boucher Road (30), goes left -83°; lights at 28 m; signal crossing at 37 m, signal crossing at 30 m; no road ahead
approach (moving, right: wait)
  state: Approaching the lights on Balmoral Road. They are red.
  marking: set 45
clear (stop, right: go)
  state: At the stop line. The lights have turned green.
  marking: set 46

## 2. boucher-pedestrian (Pedestrian stepping out) | Boucher Road, someone stepping out
said: "Follow the road ahead, please." 14 m before the stop
map: Boucher Road (30) -> Boucher Road (30), goes ahead -9°; lights at 9 m
approach (moving, right: wait) | who: pedestrian, 50 m ahead, on Boucher Road, going left to right, 0.0 s from the car's way
  state: On Boucher Road.
  marking: set 3
held (stop, right: go) | who: pedestrian, 17 m ahead, on Boucher Road, going left to right, no longer meets the car's way
  state: Stopped short of where the pedestrian crossed.
  marking: set 4

## 3. lisburn-road-lights (Traffic lights, ahead) | Stockmans Lane, the lights at Lisburn Road
said: "Follow the road ahead, please." 16 m before the stop
map: Stockmans Lane (30) -> Balmoral Avenue (30), goes ahead -7°; lights at 27 m; signal crossing at 34 m; passes (unnamed: primary-link) R 11 m, Lisburn Road R 46 m
approach (moving, right: wait)
  state: Approaching the lights on Stockmans Lane. They are red.
  marking: set 39
clear (stop, right: go)
  state: At the stop line. The lights have turned green.
  marking: set 40

## 4. residential-pull-up (Pulling up on the left) | the road off Lisburn Road, on the straight
said: "Pull up on the left at a convenient place, please." 25 m before the stop
map: (unnamed: residential) (30) -> (unnamed: residential) (30), goes ahead 3°
approach (moving, right: approach)
  state: On the road off Lisburn Road.
  marking: set 7
stopped (stop, right: approach)
  state: Stopped at the kerb.
  marking: set 8
?? said only 25 m before the stop

## 5. residential-move-off (Moving off) | the road off Lisburn Road, from the kerb
said: "Move off when you're ready, please." 0 m before the stop
map: (unnamed: residential) (30) -> (unnamed: residential) (30), goes left -88°; no road ahead
check (stop, right: wait) | who: cyclist, 21 m behind, on (unnamed: residential), going the car's way, 6.5 s from the car's way
  state: Stopped at the kerb, in Park.
  marking: set 9, names Select Drive
clear (stop, right: go) | who: cyclist, 30 m ahead, on (unnamed: residential), going right to left, 0.0 s from the car's way
  state: Still at the kerb.
  marking: set 10, names Select Drive
?? names "Select Drive": not a road in this scene
?? clear: needs signal-right, the car goes left

## 6. stockmans-pedestrian (Pedestrian stepping out) | Stockmans Lane, someone stepping out
said: "Follow the road ahead, please." 12 m before the stop
map: Stockmans Lane (30) -> Stockmans Lane (30), goes ahead 0°; passes Weston Drive R 0 m
approach (moving, right: wait) | who: pedestrian, 50 m ahead, on Stockmans Lane, going left to right, 0.0 s from the car's way
  state: On Stockmans Lane.
  marking: set 3
held (stop, right: go) | who: pedestrian, 17 m ahead, on Stockmans Lane, going left to right, no longer meets the car's way
  state: Stopped short of where the pedestrian crossed.
  marking: set 4

## 7. boucher-crossing (Pedestrian crossing) | Boucher Road, the signal crossing
said: "Follow the road ahead, please." 31 m before the stop
map: Boucher Road (30) -> Boucher Road (30), goes ahead 7°; lights at 41 m
approach (moving, right: wait) | who: pedestrian, 59 m ahead, on Boucher Road, going left to right, 3.1 s from the car's way
  state: On Boucher Road, the crossing just ahead.
  marking: set 11
clear (stop, right: go) | who: pedestrian, 22 m ahead, on Boucher Road, going left to right, no longer meets the car's way
  state: Still at the crossing.
  marking: set 12

## 8. balmoral-turn (Right turn across oncoming traffic) | Boucher Road, right into Balmoral Road
said: "Take the next road on the right, please." 49 m before the stop
map: Boucher Road (30) -> Balmoral Road (30), goes right 87°; ahead goes on: Boucher Road; passes Balmoral Road R 23 m
approach (stop, right: wait) | who: white car, 54 m ahead, on Boucher Road, coming towards it, 3.2 s from the car's way
  state: Waiting to turn right into Balmoral Road.
  marking: set 13, names Boucher Road
clear (stop, right: go) | who: white car, 22 m behind, on Boucher Road, coming towards it, no longer meets the car's way
  state: Still waiting to turn right.
  marking: set 14, names Balmoral Road, Check Balmoral Road
