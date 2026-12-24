# rhyl-1: Rhyl: Vale Road and Trellewelyn Road
8 scenarios, 4.6 km. Briefing: Rhyl: Vale Road and Trellewelyn Road: scenarios The car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then co

## 1. victoria-emerge (Emerging, right turn) | The end of Victoria Road, right on to Ffordd Las
said: "At the end of the road, turn right, please." 70 m before the stop
map: Victoria Road (?) -> Ffordd Las (?), goes right 99°; no road ahead
approach (stop, right: wait) | who: white car, 31 m right, on Ffordd Las, going right to left, 3.2 s from the car's way
  state: At the end of Victoria Road, at the edge of Ffordd Las.
  marking: set 1
clear (stop, right: go) | who: white car, 25 m left, on Ffordd Las, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 2

## 2. marsh-lights (Traffic lights, right turn) | Marsh Road, right at the lights on to Vale Road
said: "At the lights, turn right, please." 28 m before the stop
map: Marsh Road (?) -> Vale Road (20), goes right 60°; lights at 29 m; signal crossing at 31 m, signal crossing at 24 m, signal crossing at 29 m; no road ahead; passes Vezey Street R -1 m, Greenfield Place L 48 m, (unnamed: tertiary-link) L 18 m, (unnamed: tertiary) R 40 m, (unnamed: tertiary) R 13 m
approach (moving, right: wait)
  state: Approaching the lights on Marsh Road. They are red.
  marking: set 16
clear (stop, right: go)
  state: At the stop line. The lights have turned green.
  marking: set 17
?? said only 28 m before the stop

## 3. vale-crossing (Pedestrian crossing) | Vale Road, the signal crossing
said: "Follow the road ahead, please." 25 m before the stop
map: Vale Road (20) -> Vale Road (20), goes ahead -2°; lights at 42 m; signal crossing at 36 m
approach (moving, right: wait) | who: pedestrian, 45 m ahead, on Vale Road, going left to right, 2.3 s from the car's way
  state: On Vale Road, the crossing just ahead.
  marking: set 11
clear (stop, right: go) | who: pedestrian, 12 m ahead right, on Vale Road, going left to right, no longer meets the car's way
  state: Still at the crossing.
  marking: set 12

## 4. trellewelyn-pull-up (Pulling up on the left) | Trellewelyn Road, on the straight
said: "Pull up on the left at a convenient place, please." 40 m before the stop
map: Trellewelyn Road (20) -> Trellewelyn Road (20), goes ahead 3°
approach (moving, right: approach)
  state: On Trellewelyn Road.
  marking: set 7
stopped (stop, right: approach)
  state: Stopped at the kerb.
  marking: set 8

## 5. trellewelyn-move-off (Moving off) | Trellewelyn Road, from the kerb
said: "Move off when you're ready, please." 0 m before the stop
map: Trellewelyn Road (20) -> Trellewelyn Road (20), goes ahead 0°
check (stop, right: wait) | who: cyclist, 21 m behind, on Trellewelyn Road, going the car's way, 4.9 s from the car's way
  state: Stopped at the kerb, in Park.
  marking: set 9, names Select Drive
clear (stop, right: go) | who: cyclist, 35 m ahead, on Trellewelyn Road, going the car's way, 0.0 s from the car's way
  state: Still at the kerb.
  marking: set 10, names Select Drive
?? names "Select Drive": not a road in this scene

## 6. trellewelyn-zebra (Zebra crossing) | Trellewelyn Road, the zebra crossing
said: "Follow the road ahead, please." 50 m before the stop
map: Trellewelyn Road (20) -> Trellewelyn Road (20), goes ahead 3°; zebra crossing at 38 m; passes Weaver Avenue R -12 m, (unnamed: residential) L 61 m
approach (moving, right: wait) | who: pedestrian, 52 m ahead, on Trellewelyn Road, going left to right, 2.3 s from the car's way
  state: On Trellewelyn Road, the crossing just ahead.
  marking: set 42
clear (stop, right: go) | who: pedestrian, 11 m ahead right, on Trellewelyn Road, going left to right, no longer meets the car's way
  state: Still at the crossing.
  marking: set 43

## 7. trellewelyn-emerge (Emerging, right turn) | The end of Trellewelyn Road, right on to Rhuddlan Road
said: "At the end of the road, turn right, please." 66 m before the stop
map: Trellewelyn Road (20) -> Rhuddlan Road (20), goes right 41°; lights at 35 m; signal crossing at 36 m; no road ahead
approach (stop, right: wait) | who: grey car, 33 m right, on Rhuddlan Road, going right to left, 3.2 s from the car's way
  state: At the end of Trellewelyn Road, at the edge of Rhuddlan Road.
  marking: set 1, names Rhuddlan Road
clear (stop, right: go) | who: grey car, 23 m left, on Rhuddlan Road, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 2, names Rhuddlan Road

## 8. victoria-right (Right turn across oncoming traffic) | Ffordd Las, right into Victoria Road
said: "Take the second road on the right, please." 87 m before the stop
map: Ffordd Las (?) -> Victoria Road (?), goes right 89°; ahead goes on: Ffordd Las; passes Parc Fforddlas R -57 m, Victoria Road R 17 m
approach (stop, right: wait) | who: blue car, 48 m ahead, on Ffordd Las, coming towards it, 3.2 s from the car's way
  state: Waiting to turn right into Victoria Road.
  marking: set 13
clear (stop, right: go) | who: blue car, 21 m behind, on Ffordd Las, coming towards it, no longer meets the car's way
  state: Still waiting to turn right.
  marking: set 14, names Victoria Road, Check Victoria Road
