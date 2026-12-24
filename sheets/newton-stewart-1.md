# newton-stewart-1: Newton Stewart: the bypass and Station Road
8 scenarios, 3.9 km. Briefing: Newton Stewart: the bypass and Station Road: scenarios The car drives itself. At each scenario the scene stops: choose your observations and actions, in order, 

## 1. wigtown-roundabout (Roundabout, turn right (third exit)) | Wigtown Road at the Wigtown Road roundabout, right on to the bypass
said: "At the roundabout, take the third exit, please." 97 m before the stop
map: Wigtown Road (?) -> Newton Stewart Bypass (60), goes right 151°; roundabout at 10 m; ahead goes on: (unnamed: trunk); passes Newton Stewart Bypass L 38 m, Wigtown Road L 68 m, Barrhill Avenue R -68 m, Newton Stewart Bypass L 112 m
approach (stop, right: wait) | who: white car, 24 m right, on Newton Stewart Bypass, going right to left, 3.0 s from the car's way
  state: At the give way line of the roundabout.
  marking: set 36
clear (stop, right: go) | who: white car, 22 m ahead, on Newton Stewart Bypass, going the car's way, no longer meets the car's way
  state: Still at the give way line.
  marking: set 6

## 2. bypass-right (Right turn across oncoming traffic) | the bypass, right into the road to St Couan's Road
said: "Take the next road on the right, please." 123 m before the stop
map: Newton Stewart Bypass (60) -> (unnamed: tertiary) (60), goes right 89°; ahead goes on: (unnamed: a75); passes (unnamed: tertiary) R 7 m, (unnamed: a75) L 7 m
approach (stop, right: wait) | who: grey car, 38 m ahead, on (unnamed: a75), coming towards it, 3.2 s from the car's way
  state: Waiting to turn right into the road to St Couan's Road.
  marking: set 98
clear (stop, right: go) | who: grey car, 21 m behind, on Newton Stewart Bypass, coming towards it, no longer meets the car's way
  state: Still waiting to turn right.
  marking: set 99, names St Couan's Road

## 3. couan-mini (Mini-roundabout, ahead) | St Couan's Road at Georgewell Drive, ahead on to St Couan's Road
said: "At the mini-roundabout, follow the road ahead, please." 79 m before the stop
map: St Couan's Road (30) -> St Couan's Road (30), goes ahead -2°; mini at 8 m
approach (stop, right: wait) | who: blue car, 26 m right, on Georgewell Drive, going right to left, 3.0 s from the car's way
  state: At the give way line of the mini-roundabout.
  marking: set 76
clear (stop, right: go) | who: blue car, 22 m ahead left, on Old Station View, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 38

## 4. couan-pull-up (Pulling up on the left) | St Couan's Road, on the straight
said: "Pull up on the left at a convenient place, please." 38 m before the stop
map: St Couan's Road (30) -> St Couan's Road (30), goes ahead 3°; passes St Couan's Place R 0 m; near: end of St Couan's Place 2 m, end of St Couan's Place 18 m
approach (moving, right: approach)
  state: On St Couan's Road.
  marking: set 7
stopped (stop, right: approach)
  state: Stopped at the kerb.
  marking: set 8

## 5. couan-move-off (Moving off) | St Couan's Road, from the kerb
said: "Move off when you're ready, please." 0 m before the stop
map: St Couan's Road (30) -> Drew Avenue (?), goes ahead -4°; passes Drew Avenue L 34 m; near: end of St Couan's Place 22 m, bus stop St Couans Rd 22 m, end of St Couan's Place 25 m
check (stop, right: wait) | who: cyclist, 21 m behind, on St Couan's Road, going the car's way, 4.9 s from the car's way
  state: Stopped at the kerb, in Park.
  marking: set 9, names Select Drive
clear (stop, right: go) | who: cyclist, 35 m ahead, on Drew Avenue, going the car's way, 0.0 s from the car's way
  state: Still at the kerb.
  marking: set 10, names Select Drive
?? names "Select Drive": not a road in this scene

## 6. station-left (Emerging, left turn) | The end of Station Road, left on to Queen Street
said: "At the end of the road, turn left, please." 105 m before the stop
map: Station Road (30) -> Queen Street (30), goes left -84°; no road ahead; passes Queen Street L 6 m, Wigtown Road R 6 m
approach (stop, right: wait) | who: red car, 28 m right, on Wigtown Road, going right to left, 3.0 s from the car's way
  state: At the end of Station Road, at the edge of Queen Street.
  marking: set 34, names Queen Street
clear (stop, right: go) | who: red car, 31 m left, on Queen Street, going right to left, 0.0 s from the car's way
  state: Still at the give way line.
  marking: set 35, names Queen Street

## 7. victoria-crossing (Pedestrian crossing) | Victoria Street, the signal crossing
said: "Follow the road ahead, please." 25 m before the stop
map: Victoria Street (30) -> Mortons Entry (?), goes right 76°; lights at 40 m; signal crossing at 37 m; ahead goes on: Victoria Street; passes Church Lane L -9 m, Mortons Entry R 66 m
approach (moving, right: wait) | who: pedestrian, 46 m ahead, on Victoria Street, going left to right, 2.3 s from the car's way
  state: On Victoria Street, the crossing just ahead.
  marking: set 11
clear (stop, right: go) | who: pedestrian, 12 m ahead right, on Victoria Street, going left to right, no longer meets the car's way
  state: Still at the crossing.
  marking: set 12
?? says ahead, the car goes right (76°)

## 8. goods-left (Emerging, left turn) | The end of Goods Lane, left on to Albert Street
said: "At the end of the road, turn left, please." 102 m before the stop
map: Goods Lane (30) -> Albert Street (30), goes left -89°; no road ahead; passes Albert Street L 7 m, Victoria Street R 7 m
approach (stop, right: wait) | who: black car, 29 m right, on Victoria Street, going right to left, 3.0 s from the car's way
  state: At the end of Goods Lane, at the edge of Albert Street.
  marking: set 34, names Albert Street
clear (stop, right: go) | who: black car, 32 m left, on Albert Street, going right to left, 0.0 s from the car's way
  state: Still at the give way line.
  marking: set 35, names Albert Street
