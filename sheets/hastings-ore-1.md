# hastings-ore-1: Hastings (Ore): The Ridge and Elphinstone Road
8 scenarios, 3.5 km. Briefing: Hastings (Ore), The Ridge and Elphinstone Road: scenarios The car drives itself. At each scenario the scene stops: choose your observations and actions, in orde

## 1. ridge-right (Emerging, right turn) | The end of Ivyhouse Lane, right on to The Ridge
said: "At the end of the road, turn right, please." 67 m before the stop
map: Ivyhouse Lane (30) -> The Ridge (30), goes right 95°; no road ahead; passes The Ridge R 11 m
approach (stop, right: wait) | who: white car, 32 m right, on The Ridge, going right to left, 2.9 s from the car's way
  state: At the end of Ivyhouse Lane, at the edge of The Ridge.
  marking: set 1
clear (stop, right: go) | who: white car, 24 m left, on The Ridge, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 2

## 2. ridge-zebra (Zebra crossing) | The Ridge, the zebra crossing
said: "Follow the road ahead, please." 30 m before the stop
map: The Ridge (30) -> The Ridge (30), goes ahead -2°; zebra crossing at 37 m; passes Norcross Close R -19 m
approach (moving, right: wait) | who: pedestrian, 43 m ahead, on The Ridge, going left to right, 2.3 s from the car's way
  state: On The Ridge, the crossing just ahead.
  marking: set 42
clear (stop, right: go) | who: pedestrian, 12 m ahead right, on The Ridge, going left to right, no longer meets the car's way
  state: Still at the crossing.
  marking: set 43

## 3. elphinstone-pull-up (Pulling up on the left) | Elphinstone Road, on the straight
said: "Pull up on the left at a convenient place, please." 75 m before the stop
map: Elphinstone Road (30) -> Elphinstone Road (30), goes ahead -2°
approach (moving, right: approach)
  state: On Elphinstone Road.
  marking: set 7
stopped (stop, right: approach)
  state: Stopped at the kerb.
  marking: set 8

## 4. elphinstone-move-off (Moving off) | Elphinstone Road, from the kerb
said: "Move off when you're ready, please." 0 m before the stop
map: Elphinstone Road (30) -> Elphinstone Road (30), goes ahead -5°
check (stop, right: wait) | who: cyclist, 18 m behind, on Elphinstone Road, going the car's way, 4.5 s from the car's way
  state: Stopped at the kerb, in Park.
  marking: set 9, names Select Drive
clear (stop, right: go) | who: cyclist, 32 m ahead, on Elphinstone Road, going the car's way, 0.0 s from the car's way
  state: Still at the kerb.
  marking: set 10, names Select Drive
?? names "Select Drive": not a road in this scene

## 5. ochiltree-pedestrian (Pedestrian stepping out) | Ochiltree Road, someone stepping out
said: "Follow the road ahead, please." 20 m before the stop
map: Ochiltree Road (?) -> Ochiltree Road (?), goes ahead 15°
approach (moving, right: wait) | who: pedestrian, 60 m ahead, on Ochiltree Road, going left to right, 3.1 s from the car's way
  state: On Ochiltree Road.
  marking: set 3
held (stop, right: go) | who: pedestrian, 21 m ahead, on Ochiltree Road, going left to right, no longer meets the car's way
  state: Stopped short of where the pedestrian crossed.
  marking: set 4

## 6. pilot-right (Emerging, right turn) | The end of Pilot Road, right on to The Ridge
said: "At the end of the road, turn right, please." 67 m before the stop
map: Pilot Road (?) -> The Ridge (30), goes right 129°; no road ahead
approach (stop, right: wait) | who: blue car, 27 m right, on The Ridge, going right to left, 2.9 s from the car's way
  state: At the end of Pilot Road, at the edge of The Ridge.
  marking: set 1
clear (stop, right: go) | who: blue car, 27 m ahead left, on The Ridge, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 2

## 7. ridge-pedestrian (Pedestrian stepping out) | The Ridge, someone stepping out
said: "Follow the road ahead, please." 20 m before the stop
map: Harkness Drive then The Ridge (30) -> The Ridge (30), goes ahead -6°; passes Seacrest View R 51 m
approach (moving, right: wait) | who: pedestrian, 60 m ahead, on The Ridge, going left to right, 3.1 s from the car's way
  state: On The Ridge.
  marking: set 3
held (stop, right: go) | who: pedestrian, 21 m ahead, on The Ridge, going left to right, no longer meets the car's way
  state: Stopped short of where the pedestrian crossed.
  marking: set 4

## 8. ivyhouse-left (Left turn, someone crossing the side road) | The Ridge, left into Ivyhouse Lane
said: "Take the next road on the left, please." 68 m before the stop
map: The Ridge (30) -> Ivyhouse Lane (30), goes left -69°; ahead goes on: The Ridge; passes Pine Avenue R -42 m, Ivyhouse Lane L 8 m
approach (stop, right: wait) | who: pedestrian, 12 m ahead left, on Ivyhouse Lane, going the car's way, 0.0 s from the car's way
  state: Waiting to turn left into Ivyhouse Lane.
  marking: set 44, names Ivyhouse Lane
clear (stop, right: go) | who: pedestrian, 16 m ahead, on Ivyhouse Lane, going the car's way, no longer meets the car's way
  state: Still waiting to turn left.
  marking: set 21, names Ivyhouse Lane
