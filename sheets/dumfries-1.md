# dumfries-1: Dumfries: Annan Road and Lockerbie Road
8 scenarios, 2.3 km. Briefing: Dumfries, Annan Road and Lockerbie Road: scenarios The car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then

## 1. annan-mini (Mini-roundabout, left turn) | Brooms Road at the Annan Road mini-roundabout, left
said: "At the mini-roundabout, turn left, please." 94 m before the stop
map: Brooms Road (30) -> Annan Road (30), goes left -142°; mini at 7 m; no road ahead; passes Annan Road R 7 m
approach (stop, right: wait) | who: white car, 23 m ahead right, on Annan Road, coming towards it, 2.7 s from the car's way
  state: At the give way line of the mini-roundabout.
  marking: set 31
clear (stop, right: go) | who: white car, 23 m left, on Annan Road, going right to left, 0.0 s from the car's way
  state: Still at the give way line.
  marking: set 32

## 2. annan-pull-up (Pulling up on the left) | Annan Road, on the straight
said: "Pull up on the left at a convenient place, please." 75 m before the stop
map: Annan Road (30) -> Annan Road (30), goes ahead 2°; passes Cardoness Street R -14 m, Pleasance Park L -34 m; near: end of Cardoness Street 14 m
approach (moving, right: approach)
  state: On Annan Road.
  marking: set 7
stopped (stop, right: approach)
  state: Stopped at the kerb.
  marking: set 8

## 3. annan-move-off (Moving off) | Annan Road, from the kerb
said: "Move off when you're ready, please." 0 m before the stop
map: Annan Road (30) -> Annan Road (30), goes ahead 0°; passes Ardwall Road R 23 m, (unnamed: residential) L 28 m; near: end of Ardwall Road 23 m, end of (unnamed: residential) 28 m
check (stop, right: wait) | who: cyclist, 18 m behind, on Annan Road, going the car's way, 4.3 s from the car's way
  state: Stopped at the kerb, in Park.
  marking: set 9, names Select Drive
clear (stop, right: go) | who: cyclist, 32 m ahead, on Annan Road, going the car's way, 0.0 s from the car's way
  state: Still at the kerb.
  marking: set 10, names Select Drive
?? names "Select Drive": not a road in this scene

## 4. st-marys-roundabout (Roundabout, turn right) | Cornwall Mount at the St Mary's Street roundabout, right, on to St Mary's Street
said: "At the roundabout, turn right, please." 80 m before the stop
map: Cornwall Mount (30) -> St Mary's Street (30), goes right 138°; roundabout at 3 m; no road ahead; passes St Mary's Street L 28 m
approach (stop, right: wait) | who: blue car, 24 m right, on St Mary's Street, going right to left, 3.0 s from the car's way
  state: At the give way line of the roundabout.
  marking: set 33
clear (stop, right: go) | who: blue car, 31 m ahead, on St Mary's Street, going the car's way, no longer meets the car's way
  state: Still at the give way line.
  marking: set 6

## 5. lockerbie-pedestrian (Pedestrian stepping out) | Lockerbie Road, someone stepping out
said: "Follow the road ahead, please." 20 m before the stop
map: St Mary's Street then Lockerbie Road (30) -> Lockerbie Road (30), goes ahead -20°; mini at -7 m; passes Lockerbie Road L -7 m, Ardwall Road R 36 m, Cardoness Street R 96 m, St Mary's Street R -7 m
approach (moving, right: wait) | who: pedestrian, 60 m ahead, on Lockerbie Road, going left to right, 3.8 s from the car's way
  state: On Lockerbie Road.
  marking: set 3
held (stop, right: go) | who: pedestrian, 21 m ahead, on Lockerbie Road, going left to right, no longer meets the car's way
  state: Stopped short of where the pedestrian crossed.
  marking: set 4

## 6. balmoral-right (Right turn across oncoming traffic) | Lockerbie Road, right into Balmoral Avenue
said: "Take the second road on the right, please." 60 m before the stop
map: Lockerbie Road (30) -> Balmoral Avenue (20), goes right 53°; ahead goes on: Lockerbie Road; passes Balmoral Avenue R 7 m, Balmoral Road R -46 m
approach (stop, right: wait) | who: black car, 37 m ahead, on Lockerbie Road, coming towards it, 2.8 s from the car's way
  state: Waiting on Lockerbie Road to turn right into Balmoral Avenue.
  marking: set 13, names Lockerbie Road
clear (stop, right: go) | who: black car, 21 m behind, on Lockerbie Road, coming towards it, no longer meets the car's way
  state: Still waiting to turn right.
  marking: set 14, names Balmoral Avenue, Check Balmoral Avenue

## 7. annan-left (Emerging, left turn) | The end of Balmoral Road, left on to Annan Road
said: "At the end of the road, turn left, please." 67 m before the stop
map: Braemar Avenue then Balmoral Road (20) -> Annan Road (30), goes left -83°; lights at 33 m; signal crossing at 36 m; no road ahead
approach (stop, right: wait) | who: orange car, 26 m right, on Annan Road, going right to left, 2.8 s from the car's way
  state: At the end of Balmoral Road, at the edge of Annan Road.
  marking: set 34, names Annan Road
clear (stop, right: go) | who: orange car, 25 m left, on Annan Road, going right to left, 0.0 s from the car's way
  state: Still at the give way line.
  marking: set 35, names Annan Road

## 8. brooms-pedestrian (Pedestrian stepping out) | Brooms Road, someone stepping out
said: "Follow the road ahead, please." 20 m before the stop
map: Brooms Road (30) -> Brooms Road (30), goes ahead 4°; passes Millburn Avenue L 14 m
approach (moving, right: wait) | who: pedestrian, 60 m ahead, on Brooms Road, going left to right, 3.8 s from the car's way
  state: On Brooms Road.
  marking: set 3
held (stop, right: go) | who: pedestrian, 21 m ahead, on Brooms Road, going left to right, no longer meets the car's way
  state: Stopped short of where the pedestrian crossed.
  marking: set 4
