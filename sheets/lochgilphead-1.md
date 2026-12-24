# lochgilphead-1: Lochgilphead: Manse Brae and Bishopton Road
8 scenarios, 3.0 km. Briefing: Lochgilphead: Manse Brae and Bishopton Road: scenarios The car drives itself. At each scenario the scene stops: choose your observations and actions, in order, 

## 1. manse-pull-up (Pulling up on the left) | Manse Brae, on the straight
said: "Pull up on the left at a convenient place, please." 37 m before the stop
map: Manse Brae (?) -> Manse Brae (?), goes ahead 2°
approach (moving, right: approach)
  state: On Manse Brae.
  marking: set 7
stopped (stop, right: approach)
  state: Stopped at the kerb.
  marking: set 8

## 2. manse-move-off (Moving off) | Manse Brae, from the kerb
said: "Move off when you're ready, please." 0 m before the stop
map: Manse Brae (?) -> Manse Brae (?), goes ahead 2°
check (stop, right: wait) | who: cyclist, 21 m behind, on Manse Brae, going the car's way, 4.6 s from the car's way
  state: Stopped at the kerb, in Park.
  marking: set 9, names Select Drive
clear (stop, right: go) | who: cyclist, 35 m ahead, on Manse Brae, going the car's way, 0.0 s from the car's way
  state: Still at the kerb.
  marking: set 10, names Select Drive
?? names "Select Drive": not a road in this scene

## 3. manse-right (Emerging, right turn) | The end of Manse Brae, right on to Lochnell Street
said: "At the end of the road, turn right, please." 98 m before the stop
map: Manse Brae (?) -> Lochnell Street (30), goes right 93°; ahead goes on: Peddie Bank; passes Cossack Street L 9 m, Lochnell Street R 9 m, Union Street R -87 m, Peddie Bank R 12 m
approach (stop, right: wait) | who: white car, 34 m right, on Lochnell Street, going right to left, 3.3 s from the car's way
  state: At the end of Manse Brae, at the edge of Lochnell Street.
  marking: set 1, names Lochnell Street
clear (stop, right: go) | who: white car, 22 m left, on Cossack Street, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 2, names Lochnell Street
?? says "end of the road": a road goes on ahead (Peddie Bank)

## 4. argyll-mini (Mini-roundabout, ahead) | Lochnell Street at Argyll Street, ahead on to Poltalloch Street
said: "At the mini-roundabout, follow the road ahead, please." 68 m before the stop
map: Lochnell Street (30) -> Poltalloch Street (30), goes ahead -14°; mini at 8 m; passes Colchester Square R 8 m
approach (stop, right: wait) | who: grey car, 27 m right, on Colchester Square, going right to left, 3.0 s from the car's way
  state: At the give way line of the mini-roundabout.
  marking: set 76
clear (stop, right: go) | who: grey car, 26 m ahead, on Poltalloch Street, going the car's way, 0.0 s from the car's way
  state: Still at the give way line.
  marking: set 38

## 5. a816-mini (Mini-roundabout, turn right) | the A83 at the A816, right on to the A816
said: "At the mini-roundabout, turn right, please." 66 m before the stop
map: A83 (40) -> (unnamed: a816) (40), goes right 99°; mini at 24 m; no road ahead; passes (unnamed: a83) L 16 m, (unnamed: a816) L 24 m
approach (stop, right: wait) | who: blue car, 39 m ahead right, on (unnamed: a816), going right to left, 4.4 s from the car's way
  state: At the give way line of the mini-roundabout.
  marking: set 77
clear (stop, right: go) | who: blue car, 14 m ahead, on A83, going right to left, 0.0 s from the car's way
  state: Still at the give way line.
  marking: set 6

## 6. bishopton-right (Right turn across oncoming traffic) | the A816, right into Bishopton Road
said: "Take the next road on the right, please." 111 m before the stop
map: (unnamed: a816) (40) -> Bishopton Road (30), goes right 100°; ahead goes on: (unnamed: a816); passes Bishopton Road R 7 m
approach (stop, right: wait) | who: red car, 37 m ahead, on (unnamed: a816), coming towards it, 3.2 s from the car's way
  state: Waiting to turn right into Bishopton Road.
  marking: set 94
clear (stop, right: go) | who: red car, 21 m behind, on (unnamed: a816), coming towards it, no longer meets the car's way
  state: Still waiting to turn right.
  marking: set 14, names Bishopton Road, Check Bishopton Road

## 7. bishopton-pedestrian (Pedestrian stepping out) | Bishopton Road, someone stepping out
said: "Follow the road ahead, please." 12 m before the stop
map: Bishopton Road (30) -> Bishopton Road (30), goes ahead 9°
approach (moving, right: wait) | who: pedestrian, 50 m ahead, on Bishopton Road, going left to right, 0.0 s from the car's way
  state: On Bishopton Road.
  marking: set 3
held (stop, right: go) | who: pedestrian, 17 m ahead, on Bishopton Road, going left to right, no longer meets the car's way
  state: Stopped short of where the pedestrian crossed.
  marking: set 4

## 8. oban-mini (Mini-roundabout, ahead) | Oban Road at Argyll Street, ahead on to Manse Brae
said: "At the mini-roundabout, follow the road ahead, please." 96 m before the stop
map: Oban Road (30) -> Manse Brae (?), goes ahead -29°; mini at 15 m; passes Manse Brae L 15 m, Argyll Street R 15 m
approach (stop, right: wait) | who: black car, 29 m ahead right, on Argyll Street, going right to left, no longer meets the car's way
  state: At the give way line of the mini-roundabout.
  marking: set 76
clear (stop, right: go) | who: black car, 14 m behind, on Oban Road, coming towards it, no longer meets the car's way
  state: Still at the give way line.
  marking: set 38
?? approach: waiting is right, but the black car never comes to the car's way
