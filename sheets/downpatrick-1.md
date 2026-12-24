# downpatrick-1: Downpatrick: Killough Road and Ardglass Road
8 scenarios, 3.7 km. Briefing: Downpatrick: Killough Road and Ardglass Road: scenarios The car drives itself. At each scenario the scene stops: choose your observations and actions, in order,

## 1. cloonagh-left (Emerging, left turn) | The end of Cloonagh Road, left on to Flying Horse Road
said: "At the end of the road, turn left, please." 46 m before the stop
map: Cloonagh Road (?) -> Flying Horse Road (40), goes left -97°; no road ahead; passes (unnamed: residential) R 41 m
approach (stop, right: wait) | who: white car, 29 m right, on Flying Horse Road, going right to left, 3.0 s from the car's way
  state: At the end of Cloonagh Road, at the edge of Flying Horse Road.
  marking: set 34, names Flying Horse Road
clear (stop, right: go) | who: white car, 30 m left, on Flying Horse Road, going right to left, 0.0 s from the car's way
  state: Still at the give way line.
  marking: set 35, names Flying Horse Road

## 2. flying-horse-right (Emerging, right turn) | The end of Flying Horse Road, right on to Killough Road
said: "At the end of the road, turn right, please." 81 m before the stop
map: Flying Horse Road (40) -> Glebetown Drive (?), goes right 109°; no road ahead; passes Ballynoe Road L 30 m
approach (stop, right: wait) | who: grey car, 33 m right, on Killough Road, going right to left, 3.3 s from the car's way
  state: At the end of Flying Horse Road, at the edge of Killough Road.
  marking: set 1, names Killough Road
clear (stop, right: go) | who: grey car, 24 m ahead left, on Killough Road, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 2, names Killough Road

## 3. glebetown-mini (Mini-roundabout, ahead) | Killough Road at Glebetown Drive, ahead on to Killough Road
said: "At the mini-roundabout, follow the road ahead, please." 39 m before the stop
map: Killough Road (30) -> Killough Road (30), goes ahead -11°; mini at 12 m
approach (stop, right: wait) | who: blue car, 34 m ahead, on Killough Road, coming towards it, 2.9 s from the car's way
  state: At the give way line of the mini-roundabout.
  marking: set 76
clear (stop, right: go) | who: blue car, 24 m ahead left, on Glebetown Drive, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 38

## 4. killough-pull-up (Pulling up on the left) | Killough Road, on the straight
said: "Pull up on the left at a convenient place, please." 35 m before the stop
map: Killough Road (30) -> Killough Road (30), goes ahead 13°
approach (moving, right: approach)
  state: On Killough Road.
  marking: set 7
stopped (stop, right: approach)
  state: Stopped at the kerb.
  marking: set 8

## 5. killough-move-off (Moving off) | Killough Road, from the kerb
said: "Move off when you're ready, please." 0 m before the stop
map: Killough Road (30) -> Killough Road (30), goes ahead 3°
check (stop, right: wait) | who: cyclist, 21 m behind, on Killough Road, going the car's way, 5.1 s from the car's way
  state: Stopped at the kerb, in Park.
  marking: set 9, names Select Drive
clear (stop, right: go) | who: cyclist, 35 m ahead, on Killough Road, going the car's way, 0.0 s from the car's way
  state: Still at the kerb.
  marking: set 10, names Select Drive
?? names "Select Drive": not a road in this scene

## 6. killough-pedestrian (Pedestrian stepping out) | Killough Road, someone stepping out
said: "Follow the road ahead, please." 12 m before the stop
map: Killough Road (30) -> Killough Road (30), goes ahead -11°; passes Racecourse Hill R 21 m, Ardpatrick Avenue L 50 m, Racecourse Hill L 48 m
approach (moving, right: wait) | who: pedestrian, 50 m ahead, on Racecourse Hill, going left to right, 0.0 s from the car's way
  state: On Killough Road.
  marking: set 3
held (stop, right: go) | who: pedestrian, 17 m ahead, on Killough Road, going left to right, no longer meets the car's way
  state: Stopped short of where the pedestrian crossed.
  marking: set 4

## 7. ardglass-pedestrian (Pedestrian stepping out) | Ardglass Road, someone stepping out
said: "Follow the road ahead, please." 12 m before the stop
map: Ardglass Road (?) -> Ardglass Road (30), goes ahead 30°
approach (moving, right: wait) | who: pedestrian, 45 m ahead left, on Ardglass Road, going the car's way, 0.0 s from the car's way
  state: On Ardglass Road.
  marking: set 3
held (stop, right: go) | who: pedestrian, 17 m ahead, on Ardglass Road, going left to right, no longer meets the car's way
  state: Stopped short of where the pedestrian crossed.
  marking: set 4

## 8. flying-horse-turn (Right turn across oncoming traffic) | Ardglass Road, right into Flying Horse Road
said: "Take the next road on the right, please." 74 m before the stop
map: Ardglass Road (40) -> Flying Horse Road (40), goes right 102°; ahead goes on: Ardglass Road; passes Flying Horse Road R 6 m
approach (stop, right: wait) | who: red car, 37 m ahead, on Ardglass Road, coming towards it, 3.2 s from the car's way
  state: Waiting to turn right into Flying Horse Road.
  marking: set 13, names Ardglass Road
clear (stop, right: go) | who: red car, 21 m behind, on Ardglass Road, coming towards it, no longer meets the car's way
  state: Still waiting to turn right.
  marking: set 14, names Flying Horse Road, Check Flying Horse Road
