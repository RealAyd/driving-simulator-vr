# skipton-1: Skipton: Keighley Road and Rotary Way
8 scenarios, 5.4 km. Briefing: Skipton, Keighley Road and Rotary Way: scenarios The car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then c

## 1. keighley-lights (Traffic lights, right turn) | Carleton Road, right at the lights on to Keighley Road
said: "At the traffic lights, turn right, please." 25 m before the stop
map: Carleton Road then Skipton Old Road (?) -> Keighley Road (30), goes right 93°; lights at 29 m; no road ahead
approach (moving, right: wait)
  state: Approaching the lights on Carleton Road. They are red.
  marking: set 16
clear (stop, right: go)
  state: At the stop line. The lights have turned green.
  marking: set 17

## 2. keighley-pull-up (Pulling up on the left) | Keighley Road, on the straight
said: "Pull up on the left at a convenient place, please." 75 m before the stop
map: Keighley Road (30) -> Keighley Road (30), goes ahead 0°
approach (moving, right: approach)
  state: On Keighley Road.
  marking: set 7
stopped (stop, right: approach)
  state: Stopped at the kerb.
  marking: set 8

## 3. keighley-move-off (Moving off) | Keighley Road, from the kerb
said: "Move off when you're ready, please." 0 m before the stop
map: Keighley Road (30) -> Keighley Road (30), goes ahead -1°
check (stop, right: wait) | who: cyclist, 18 m behind, on Keighley Road, going the car's way, 4.3 s from the car's way
  state: Stopped at the kerb, in Park.
  marking: set 9, names Select Drive
clear (stop, right: go) | who: cyclist, 32 m ahead, on Keighley Road, going the car's way, 0.0 s from the car's way
  state: Still at the kerb.
  marking: set 10, names Select Drive
?? names "Select Drive": not a road in this scene

## 4. keighley-pedestrian (Pedestrian stepping out) | Keighley Road, someone stepping out
said: "Follow the road ahead, please." 20 m before the stop
map: Keighley Road (30) -> Keighley Road (30), goes ahead 6°
approach (moving, right: wait) | who: pedestrian, 61 m ahead, on Keighley Road, going left to right, 3.1 s from the car's way
  state: On Keighley Road.
  marking: set 3
held (stop, right: go) | who: pedestrian, 20 m ahead, on Keighley Road, going left to right, no longer meets the car's way
  state: Stopped short of where the pedestrian crossed.
  marking: set 4

## 5. rotary-way-roundabout (Roundabout, turn right (second exit)) | The end of Keighley Road, right, the second exit, on to Rotary Way
said: "At the roundabout, take the second exit, please." 75 m before the stop
map: Keighley Road (60) -> Rotary Way (60), goes right 140°; roundabout at -5 m; no road ahead
approach (stop, right: wait) | who: white car, 23 m right, on Rotary Way, going right to left, 2.9 s from the car's way
  state: At the give way line of the roundabout.
  marking: set 15
clear (stop, right: go) | who: white car, 27 m ahead, on Keighley Road, going the car's way, no longer meets the car's way
  state: Still at the give way line.
  marking: set 6

## 6. eller-lane-roundabout (Roundabout, turn right (second exit)) | Rotary Way at Eller Lane, right, the second exit, on to Eller Lane
said: "At the roundabout, take the second exit, please." 75 m before the stop
map: Rotary Way (?) -> (unnamed: tertiary) (?), goes right 107°; roundabout at 9 m; ahead goes on: Rotary Way; passes Rotary Way L 53 m, (unnamed: tertiary) L 65 m
approach (stop, right: wait) | who: blue car, 25 m right, on (unnamed: trunk), going right to left, 2.9 s from the car's way
  state: At the give way line of the roundabout.
  marking: set 15
clear (stop, right: go) | who: blue car, 32 m ahead, on (unnamed: trunk), going the car's way, 0.0 s from the car's way
  state: Still at the give way line.
  marking: set 6

## 7. carleton-mini (Mini-roundabout, left turn) | Eller Lane at the Carleton Road mini-roundabout, left
said: "At the mini-roundabout, turn left, please." 80 m before the stop
map: Eller Lane (?) -> Skipton Old Road (?), goes ahead -29°; mini at 13 m; passes Carleton Road L 13 m
approach (stop, right: wait) | who: black car, 22 m ahead right, on Carleton Road, going right to left, 2.7 s from the car's way
  state: At the give way line of the mini-roundabout.
  marking: set 31
clear (stop, right: go) | who: black car, 27 m ahead left, on Carleton Road, going right to left, 0.0 s from the car's way
  state: Still at the give way line.
  marking: set 32

## 8. carleton-pedestrian (Pedestrian stepping out) | Carleton Road, someone stepping out
said: "Follow the road ahead, please." 20 m before the stop
map: Carleton Road (?) -> Carleton Road (?), goes right 37°; no road ahead
approach (moving, right: wait) | who: pedestrian, 61 m ahead, on Carleton Road, going left to right, 3.8 s from the car's way
  state: On Carleton Road.
  marking: set 3
held (stop, right: go) | who: pedestrian, 21 m ahead, on Carleton Road, going left to right, no longer meets the car's way
  state: Stopped short of where the pedestrian crossed.
  marking: set 4
?? says ahead, the car goes right (37°)
