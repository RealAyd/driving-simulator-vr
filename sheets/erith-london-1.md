# erith-london-1: Erith: Picardy Manorway and Crabtree Manorway North
8 scenarios, 2.7 km. Briefing: Erith: Picardy Manorway and Crabtree Manorway North: scenarios The car drives itself. At each scenario the scene stops: choose your observations and actions, in

## 1. crabtree-pedestrian (Pedestrian stepping out) | Crabtree Manorway North, someone stepping out
said: "Follow the road ahead, please." 16 m before the stop
map: Crabtree Manorway North (?) -> Crabtree Manorway North (?), goes ahead 1°
approach (moving, right: wait) | who: pedestrian, 50 m ahead, on Crabtree Manorway North, going left to right, 0.0 s from the car's way
  state: On Crabtree Manorway North.
  marking: set 3
held (stop, right: go) | who: pedestrian, 17 m ahead, on Crabtree Manorway North, going left to right, no longer meets the car's way
  state: Stopped short of where the pedestrian crossed.
  marking: set 4

## 2. anderson-roundabout (Roundabout, turn right (third exit)) | Crabtree Manorway North at the Mulberry Way roundabout, right on to Anderson Way
said: "At the roundabout, take the third exit, please." 73 m before the stop
map: Crabtree Manorway North (30) -> Anderson Way (30), goes right 100°; roundabout at 2 m; no road ahead; passes Anderson Way L 41 m, Mulberry Way L 16 m
approach (stop, right: wait) | who: white car, 25 m right, on Anderson Way, going right to left, 3.0 s from the car's way
  state: At the give way line of the roundabout.
  marking: set 36
clear (stop, right: go) | who: white car, 22 m ahead left, on Mulberry Way, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 6

## 3. bronze-age-roundabout (Roundabout, ahead (third exit)) | Anderson Way at the Bronze Age Way roundabout, ahead on to Picardy Manorway
said: "At the roundabout, take the third exit, please." -6 m before the stop
map: Anderson Way (30) -> Anderson Way (30), goes ahead 10°
approach (stop, right: wait) | who: grey car, 52 m behind, on (unnamed: primary), going the car's way, no longer meets the car's way
  state: At the give way line of the roundabout.
  marking: set 37
clear (stop, right: go) | who: grey car, 59 m behind right, on (unnamed: primary), going left to right, no longer meets the car's way
  state: Still at the give way line.
  marking: set 38
?? says roundabout: none found there
?? said only -6 m before the stop
?? approach: waiting is right, but the grey car never comes to the car's way

## 4. norman-lights (Traffic lights, ahead) | Picardy Manorway, the lights at Norman Road
said: "Follow the road ahead, please." -6 m before the stop
map: Anderson Way (30) -> Anderson Way (30), goes ahead 0°
approach (moving, right: wait)
  state: Approaching the lights on Picardy Manorway. They are red.
  marking: set 39
clear (stop, right: go)
  state: At the stop line. The lights have turned green.
  marking: set 40

## 5. picardy-crossing (Pedestrian crossing) | Picardy Manorway, the signal crossing
said: "Follow the road ahead, please." -6 m before the stop
map: Anderson Way (30) -> Anderson Way (30), goes ahead -20°
approach (moving, right: wait) | who: pedestrian, 302 m behind left, on Picardy Manorway, going left to right, no longer meets the car's way
  state: On Picardy Manorway, the crossing just ahead.
  marking: set 11
clear (stop, right: go) | who: pedestrian, 298 m behind left, on Picardy Manorway, going left to right, no longer meets the car's way
  state: Still at the crossing.
  marking: set 12
?? approach: waiting is right, but the pedestrian never comes to the car's way

## 6. anderson-pedestrian (Pedestrian stepping out) | Anderson Way, someone stepping out
said: "Follow the road ahead, please." 12 m before the stop
map: Anderson Way (30) -> Anderson Way (30), goes ahead 23°
approach (moving, right: wait) | who: pedestrian, 50 m ahead, on Anderson Way, going left to right, 0.0 s from the car's way
  state: On Anderson Way.
  marking: set 3
held (stop, right: go) | who: pedestrian, 17 m ahead, on Anderson Way, going left to right, no longer meets the car's way
  state: Stopped short of where the pedestrian crossed.
  marking: set 4

## 7. crabtree-pull-up (Pulling up on the left) | Crabtree Manorway North, on the straight
said: "Pull up on the left at a convenient place, please." 21 m before the stop
map: Crabtree Manorway North (?) -> Crabtree Manorway North (?), goes ahead 9°
approach (moving, right: approach)
  state: On Crabtree Manorway North.
  marking: set 7
stopped (stop, right: approach)
  state: Stopped at the kerb.
  marking: set 8
?? said only 21 m before the stop

## 8. crabtree-move-off (Moving off) | Crabtree Manorway North, from the kerb
said: "Move off when you're ready, please." 0 m before the stop
map: Crabtree Manorway North (?) -> Crabtree Manorway North (?), goes ahead -6°
check (stop, right: wait) | who: cyclist, 21 m behind, on Crabtree Manorway North, going the car's way, 4.3 s from the car's way
  state: Stopped at the kerb, in Park.
  marking: set 9, names Select Drive
clear (stop, right: go) | who: cyclist, 35 m ahead, on Crabtree Manorway North, going the car's way, 0.0 s from the car's way
  state: Still at the kerb.
  marking: set 10, names Select Drive
?? names "Select Drive": not a road in this scene
