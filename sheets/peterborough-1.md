# peterborough-1: Peterborough: Fengate, Bishop's Road and Boongate
8 scenarios, 3.9 km. Briefing: Peterborough: Fengate, Bishop's Road and Boongate: scenarios The car drives itself. At each scenario the scene stops: choose your observations and actions, in o

## 1. fengate-pedestrian (Pedestrian stepping out) | Fengate, someone stepping out
said: "Follow the road ahead, please." 12 m before the stop
map: Fengate (30) -> Fengate (30), goes ahead 9°
approach (moving, right: wait) | who: pedestrian, 58 m ahead, on Fengate, going left to right, 0.0 s from the car's way
  state: On Fengate.
  marking: set 3
held (stop, right: go) | who: pedestrian, 17 m ahead, on Fengate, going left to right, no longer meets the car's way
  state: Stopped short of where the pedestrian crossed.
  marking: set 4

## 2. bishops-crossing (Pedestrian crossing) | Bishop's Road, the signal crossing
said: "Follow the road ahead, please." 17 m before the stop
map: Bishop's Road (30) -> Bishop's Road (30), goes ahead -4°; lights at 38 m; signal crossing at 37 m; passes Wake Road R 52 m
approach (moving, right: wait) | who: pedestrian, 40 m ahead, on Bishop's Road, going left to right, 0.0 s from the car's way
  state: On Bishop's Road, the crossing just ahead.
  marking: set 11
clear (stop, right: go) | who: pedestrian, 11 m ahead right, on Bishop's Road, going left to right, no longer meets the car's way
  state: Still at the crossing.
  marking: set 12

## 3. vineyard-mini (Mini-roundabout, right turn) | Bishop's Road at the Vineyard Road mini-roundabout, right into Vineyard Road
said: "At the mini-roundabout, turn right, please." 80 m before the stop
map: Bishop's Road (30) -> Vineyard Road (30), goes right 114°; mini at 8 m; no road ahead; passes Gravel Walk R 8 m
approach (stop, right: wait) | who: black car, 27 m right, on Vineyard Road, going right to left, 3.9 s from the car's way
  state: At the give way line of the mini-roundabout.
  marking: set 73
clear (stop, right: go) | who: black car, 36 m ahead, on Bishop's Road, going the car's way, no longer meets the car's way
  state: Still at the give way line.
  marking: set 6

## 4. st-johns-pull-up (Pulling up on the left) | St. John's Street, on the straight
said: "Pull up on the left at a convenient place, please." 45 m before the stop
map: St. John's Street (30) -> St. John's Street (30), goes ahead -4°
approach (moving, right: approach)
  state: On St. John's Street.
  marking: set 7
stopped (stop, right: approach)
  state: Stopped at the kerb.
  marking: set 8

## 5. st-johns-move-off (Moving off) | St. John's Street, from the kerb
said: "Move off when you're ready, please." 0 m before the stop
map: St. John's Street (30) -> St. John's Street (30), goes ahead -5°
check (stop, right: wait) | who: cyclist, 22 m behind, on St. John's Street, going the car's way, 5.1 s from the car's way
  state: Stopped at the kerb, in Park.
  marking: set 9, names Select Drive
clear (stop, right: go) | who: cyclist, 34 m ahead, on St. John's Street, going the car's way, 0.0 s from the car's way
  state: Still at the kerb.
  marking: set 10, names Select Drive
?? names "Select Drive": not a road in this scene

## 6. boongate-pedestrian (Pedestrian stepping out) | Boongate, someone stepping out
said: "Follow the road ahead, please." 12 m before the stop
map: Boongate (30) -> Boongate (40), goes ahead -16°
approach (moving, right: wait) | who: pedestrian, 58 m ahead, on Boongate, going left to right, 0.0 s from the car's way
  state: On Boongate.
  marking: set 3
held (stop, right: go) | who: pedestrian, 17 m ahead, on Boongate, going left to right, no longer meets the car's way
  state: Stopped short of where the pedestrian crossed.
  marking: set 4

## 7. newark-pedestrian (Pedestrian stepping out) | Boongate, someone stepping out
said: "Follow the road ahead, please." 12 m before the stop
map: Boongate (40) -> Boongate (30), goes ahead -26°
approach (moving, right: wait) | who: pedestrian, 58 m ahead, on Boongate, going left to right, 0.0 s from the car's way
  state: On Boongate.
  marking: set 3
held (stop, right: go) | who: pedestrian, 17 m ahead, on Boongate, going left to right, no longer meets the car's way
  state: Stopped short of where the pedestrian crossed.
  marking: set 4

## 8. fengate-lights (Traffic lights, right turn) | Fengate, right at the lights back towards the test centre
said: "At the lights, turn right, please." 21 m before the stop
map: Fengate (30) -> Fengate (30), goes right 87°; lights at 25 m; no road ahead
approach (moving, right: wait)
  state: Approaching the lights on Fengate. They are red.
  marking: set 16
clear (stop, right: go)
  state: At the stop line. The lights have turned green.
  marking: set 17
?? said only 21 m before the stop
