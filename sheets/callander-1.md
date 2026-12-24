# callander-1: Callander: Main Street and Stirling Road
8 scenarios, 2.9 km. Briefing: Callander: Main Street and Stirling Road: scenarios The car drives itself. At each scenario the scene stops: choose your observations and actions, in order, the

## 1. bridge-lights (Traffic lights, right turn) | Bridge Street, right at the lights on to Main Street
said: "At the lights, turn right, please." 20 m before the stop
map: Bridge Street (20) -> Main Street (20), goes right 76°; lights at 27 m; no road ahead; passes Main Street L 38 m, Cross Street L 38 m
approach (moving, right: wait)
  state: Approaching the lights on Bridge Street. They are red.
  marking: set 16
clear (stop, right: go)
  state: At the stop line. The lights have turned green.
  marking: set 17

## 2. main-pull-up (Pulling up on the left) | Main Street, on the straight
said: "Pull up on the left at a convenient place, please." 40 m before the stop
map: Main Street (20) -> Main Street (20), goes ahead 2°
approach (moving, right: approach)
  state: On Main Street.
  marking: set 7
stopped (stop, right: approach)
  state: Stopped at the kerb.
  marking: set 8

## 3. main-move-off (Moving off) | Main Street, from the kerb
said: "Move off when you're ready, please." 0 m before the stop
map: Main Street (20) -> Main Street (20), goes ahead -1°
check (stop, right: wait) | who: cyclist, 21 m behind, on Main Street, going the car's way, 4.5 s from the car's way
  state: Stopped at the kerb, in Park.
  marking: set 9, names Select Drive
clear (stop, right: go) | who: cyclist, 35 m ahead, on Main Street, going the car's way, 0.0 s from the car's way
  state: Still at the kerb.
  marking: set 10, names Select Drive
?? names "Select Drive": not a road in this scene

## 4. stirling-pedestrian (Pedestrian stepping out) | Stirling Road, someone stepping out
said: "Follow the road ahead, please." 12 m before the stop
map: Stirling Road (30) -> Stirling Road (30), goes ahead 2°
approach (moving, right: wait) | who: pedestrian, 50 m ahead, on Stirling Road, going left to right, 0.0 s from the car's way
  state: On Stirling Road.
  marking: set 3
held (stop, right: go) | who: pedestrian, 17 m ahead, on Stirling Road, going left to right, no longer meets the car's way
  state: Stopped short of where the pedestrian crossed.
  marking: set 4

## 5. glen-left (Emerging, left turn) | The end of Glen Gardens, left on to Livingstone Avenue
said: "At the end of the road, turn left, please." 104 m before the stop
map: Glen Gardens (20) -> Livingstone Avenue (20), goes left -95°; ahead goes on: Balgibbon Drive; passes Balgibbon Drive R 6 m, Drummond Place L -49 m, Waverley Drive R -102 m, Livingstone Avenue L 6 m
approach (stop, right: wait) | who: white car, 33 m ahead, on Balgibbon Drive, coming towards it, 3.0 s from the car's way
  state: At the end of Glen Gardens, at the edge of Livingstone Avenue.
  marking: set 34, names Livingstone Avenue
clear (stop, right: go) | who: white car, 31 m left, on Livingstone Avenue, going right to left, 0.0 s from the car's way
  state: Still at the give way line.
  marking: set 35, names Livingstone Avenue
?? says "end of the road": a road goes on ahead (Balgibbon Drive)

## 6. murdiston-pedestrian (Pedestrian stepping out) | Murdiston Avenue, someone stepping out
said: "Follow the road ahead, please." 12 m before the stop
map: Murdiston Avenue (20) -> Murdiston Avenue (20), goes ahead 13°
approach (moving, right: wait) | who: pedestrian, 50 m ahead, on Murdiston Avenue, going left to right, 0.0 s from the car's way
  state: On Murdiston Avenue.
  marking: set 3
held (stop, right: go) | who: pedestrian, 17 m ahead, on Murdiston Avenue, going left to right, no longer meets the car's way
  state: Stopped short of where the pedestrian crossed.
  marking: set 4

## 7. bracklinn-right (Emerging, right turn) | The end of Bracklinn Road, right on to Main Street
said: "At the end of the road, turn right, please." 97 m before the stop
map: Murdiston Avenue then Bracklinn Road (20) -> Main Street (20), goes right 92°; no road ahead
approach (stop, right: wait) | who: grey car, 34 m right, on Main Street, going right to left, 3.3 s from the car's way
  state: At the end of Bracklinn Road, at the edge of Main Street.
  marking: set 1, names Main Street
clear (stop, right: go) | who: grey car, 22 m left, on Main Street, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 2, names Main Street

## 8. main-lights (Traffic lights, left turn) | Main Street, left at the lights on to Bridge Street
said: "At the lights, turn left, please." 20 m before the stop
map: Main Street (20) -> Bridge Street (20), goes left -82°; lights at 27 m; ahead goes on: Main Street; passes Bridge Street L 36 m, Cross Street R 36 m
approach (moving, right: wait)
  state: Approaching the lights on Main Street. They are red.
  marking: set 45
clear (stop, right: go)
  state: At the stop line. The lights have turned green.
  marking: set 46
?? said only 20 m before the stop
