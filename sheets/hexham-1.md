# hexham-1: Hexham: Haugh Lane and Burnland Terrace
8 scenarios, 3.8 km. Briefing: Hexham: Haugh Lane and Burnland Terrace: scenarios The car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then

## 1. haugh-right (Emerging, right turn) | The end of Haugh Lane Industrial Estate, right on to Haugh Lane
said: "At the end of the road, turn right, please." 54 m before the stop
map: Haugh Lane Industrial Estate (20) -> Haugh Lane (20), goes right 95°; lights at 36 m; signal crossing at 35 m; no road ahead
approach (stop, right: wait) | who: white car, 34 m right, on Haugh Lane, going right to left, 3.3 s from the car's way
  state: At the end of Haugh Lane Industrial Estate, at the edge of Haugh Lane.
  marking: set 1, names Haugh Lane
clear (stop, right: go) | who: white car, 22 m left, on Haugh Lane, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 2, names Haugh Lane

## 2. eilansgate-pull-up (Pulling up on the left) | Eilansgate, on the straight
said: "Pull up on the left at a convenient place, please." 21 m before the stop
map: Eilansgate (30) -> Eilansgate (30), goes right 36°; no road ahead
approach (moving, right: approach)
  state: On Eilansgate.
  marking: set 7
stopped (stop, right: approach)
  state: Stopped at the kerb.
  marking: set 8
?? said only 21 m before the stop
?? approach: needs signal-left, the car goes right
?? stopped: needs signal-off, the car goes right

## 3. eilansgate-move-off (Moving off) | Eilansgate, from the kerb
said: "Move off when you're ready, please." 0 m before the stop
map: Eilansgate (30) -> Eilansgate (30), goes ahead -2°
check (stop, right: wait) | who: cyclist, 21 m behind, on Eilansgate, going the car's way, 5.1 s from the car's way
  state: Stopped at the kerb, in Park.
  marking: set 9, names Select Drive
clear (stop, right: go) | who: cyclist, 35 m ahead, on Eilansgate, going the car's way, 0.0 s from the car's way
  state: Still at the kerb.
  marking: set 10, names Select Drive
?? names "Select Drive": not a road in this scene

## 4. allendale-lights (Traffic lights, ahead) | Burnland Terrace, the lights at Allendale Road
said: "Follow the road ahead, please." 25 m before the stop
map: Burnland Terrace (30) -> Hencotes (30), goes left -32°; lights at 28 m; signal crossing at 36 m, signal crossing at 35 m; no road ahead; passes Allendale Road R 50 m
approach (moving, right: wait)
  state: Approaching the lights on Burnland Terrace. They are red.
  marking: set 39
clear (stop, right: go)
  state: At the stop line. The lights have turned green.
  marking: set 40
?? says ahead, the car goes left (-32°)

## 5. hencotes-crossing (Pedestrian crossing) | Hencotes, the signal crossing
said: "Follow the road ahead, please." 36 m before the stop
map: Hencotes (20) -> Hencotes (20), goes ahead 3°; lights at 41 m; signal crossing at 38 m
approach (moving, right: wait) | who: pedestrian, 44 m ahead, on Hencotes, going left to right, 2.3 s from the car's way
  state: On Hencotes, the crossing just ahead.
  marking: set 11
clear (stop, right: go) | who: pedestrian, 13 m ahead right, on Hencotes, going left to right, no longer meets the car's way
  state: Still at the crossing.
  marking: set 12

## 6. corbridge-mini (Mini-roundabout, ahead) | Corbridge Road at the mini-roundabout, ahead on to Corbridge Road
said: "At the mini-roundabout, follow the road ahead, please." 83 m before the stop
map: Priestpopple then Corbridge Road (20) -> Corbridge Road (20), goes ahead -27°; mini at 13 m; passes Maiden's Walk R 13 m, Corbridge Road L -18 m, (unnamed: service) L 13 m
approach (stop, right: wait) | who: grey car, 30 m ahead right, on Maiden's Walk, going right to left, 2.8 s from the car's way
  state: At the give way line of the mini-roundabout.
  marking: set 76
clear (stop, right: go) | who: grey car, 32 m ahead, on Corbridge Road, going the car's way, 0.0 s from the car's way
  state: Still at the give way line.
  marking: set 38

## 7. station-zebra (Zebra crossing) | Station Road, the zebra crossing
said: "Follow the road ahead, please." 28 m before the stop
map: Station Road (20) -> Station Road (20), goes ahead 3°; mini at -12 m
approach (moving, right: wait) | who: pedestrian, 49 m ahead, on Station Road, going left to right, 2.3 s from the car's way
  state: On Station Road, the crossing just ahead.
  marking: set 42
clear (stop, right: go) | who: pedestrian, 12 m ahead right, on Station Road, going left to right, no longer meets the car's way
  state: Still at the crossing.
  marking: set 43

## 8. haugh-lane-industrial-estate-right (Right turn across oncoming traffic) | Haugh Lane, right into Haugh Lane Industrial Estate
said: "Take the next road on the right, please." 64 m before the stop
map: Haugh Lane (20) -> Haugh Lane Industrial Estate (20), goes right 100°; ahead goes on: Haugh Lane; passes Haugh Lane Industrial Estate R 31 m
approach (stop, right: wait) | who: blue car, 63 m ahead, on Haugh Lane, coming towards it, 3.2 s from the car's way
  state: Waiting to turn right into Haugh Lane Industrial Estate.
  marking: set 13, names Haugh Lane
clear (stop, right: go) | who: blue car, 22 m behind, on Haugh Lane, coming towards it, no longer meets the car's way
  state: Still waiting to turn right.
  marking: set 14, names Haugh Lane, Check Haugh Lane
