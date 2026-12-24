# pwllheli-1: Pwllheli: Yr Ala and Ffordd Caerdydd
8 scenarios, 4.3 km. Briefing: Pwllheli: Yr Ala and Ffordd Caerdydd: scenarios The car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then co

## 1. ffordd-caerdydd-pull-up (Pulling up on the left) | Ffordd Caerdydd, on the straight
said: "Pull up on the left at a convenient place, please." 21 m before the stop
map: Ffordd Caerdydd (20) -> Ffordd Caerdydd (20), goes ahead 2°; near: bus stop Ysgol Glan-y-mor 10 m
approach (moving, right: approach)
  state: On Ffordd Caerdydd.
  marking: set 7
stopped (stop, right: approach)
  state: Stopped at the kerb.
  marking: set 8

## 2. ffordd-caerdydd-move-off (Moving off) | Ffordd Caerdydd, from the kerb
said: "Move off when you're ready, please." 0 m before the stop
map: Ffordd Caerdydd (20) -> Ffordd Caerdydd (20), goes ahead -5°
check (stop, right: wait) | who: cyclist, 21 m behind, on Ffordd Caerdydd, going the car's way, 5.1 s from the car's way
  state: Stopped at the kerb, in Park.
  marking: set 9, names Select Drive
clear (stop, right: go) | who: cyclist, 35 m ahead, on Ffordd Caerdydd, going the car's way, 0.0 s from the car's way
  state: Still at the kerb.
  marking: set 10, names Select Drive
?? names "Select Drive": not a road in this scene

## 3. ffordd-caerdydd-mini (Mini-roundabout, ahead) | Ffordd Caerdydd at the mini-roundabout, ahead on to Ffordd Caerdydd
said: "At the mini-roundabout, follow the road ahead, please." 82 m before the stop
map: Ffordd Caerdydd (20) -> Ffordd Caerdydd (20), goes ahead -17°; mini at 13 m
approach (stop, right: wait) | who: white car, 24 m ahead, on Penrhydlyniog, coming towards it, 3.0 s from the car's way
  state: At the give way line of the mini-roundabout.
  marking: set 76
clear (stop, right: go) | who: white car, 21 m ahead, on Ffordd Caerdydd, going the car's way, 0.0 s from the car's way
  state: Still at the give way line.
  marking: set 38

## 4. yr-ala-left (Emerging, left turn) | The end of Ffordd Caerdydd, left on to Yr Ala
said: "At the end of the road, turn left, please." 83 m before the stop
map: Ffordd Caerdydd (20) -> Yr Ala (20), goes left -99°; no road ahead
approach (stop, right: wait) | who: grey car, 31 m ahead right, on Yr Ala, going right to left, 3.0 s from the car's way
  state: At the end of Ffordd Caerdydd, at the edge of Yr Ala.
  marking: set 34
clear (stop, right: go) | who: grey car, 30 m left, on Yr Ala, going right to left, 0.0 s from the car's way
  state: Still at the give way line.
  marking: set 35

## 5. bro-llwyn-right (Right turn across oncoming traffic) | Yr Ala, right into Bro Llwyn
said: "Take the next road on the right, please." 70 m before the stop
map: Yr Ala (40) -> Bro Llwyn (20), goes right 93°; ahead goes on: Yr Ala; passes Bro Llwyn R 24 m
approach (stop, right: wait) | who: blue car, 55 m ahead, on Yr Ala, coming towards it, 3.2 s from the car's way
  state: Waiting to turn right into Bro Llwyn.
  marking: set 13
clear (stop, right: go) | who: blue car, 21 m behind, on Yr Ala, coming towards it, no longer meets the car's way
  state: Still waiting to turn right.
  marking: set 14

## 6. yr-ala-crossing (Pedestrian crossing) | Yr Ala, the signal crossing
said: "Follow the road ahead, please." 35 m before the stop
map: Yr Ala (20) -> Stryd Moch (20), goes left -55°; lights at 42 m; signal crossing at 36 m; no road ahead; passes Ffordd Caerdydd R 11 m, Lôn Dywod R 63 m
approach (moving, right: wait) | who: pedestrian, 43 m ahead, on Yr Ala, going left to right, 2.3 s from the car's way
  state: On Yr Ala, the crossing just ahead.
  marking: set 11
clear (stop, right: go) | who: pedestrian, 11 m ahead right, on Yr Ala, going left to right, no longer meets the car's way
  state: Still at the crossing.
  marking: set 12
?? says ahead, the car goes left (-55°)

## 7. ffordd-y-cob-zebra (Zebra crossing) | Ffordd y Cob, the zebra crossing
said: "Follow the road ahead, please." 27 m before the stop
map: Ffordd y Cob (20) -> Ffordd y Cob (20), goes ahead -3°
approach (moving, right: wait) | who: pedestrian, 51 m ahead, on Ffordd y Cob, going left to right, 2.3 s from the car's way
  state: On Ffordd y Cob, the crossing just ahead.
  marking: set 42
clear (stop, right: go) | who: pedestrian, 12 m ahead right, on Ffordd y Cob, going left to right, no longer meets the car's way
  state: Still at the crossing.
  marking: set 43

## 8. y-prom-pedestrian (Pedestrian stepping out) | Y Prom, someone stepping out
said: "Follow the road ahead, please." 12 m before the stop
map: Y Prom (20) -> Y Prom (20), goes ahead 1°; passes Stryd Potts R 13 m
approach (moving, right: wait) | who: pedestrian, 50 m ahead, on Y Prom, going left to right, 0.0 s from the car's way
  state: On Y Prom.
  marking: set 3
held (stop, right: go) | who: pedestrian, 17 m ahead, on Y Prom, going left to right, no longer meets the car's way
  state: Stopped short of where the pedestrian crossed.
  marking: set 4
