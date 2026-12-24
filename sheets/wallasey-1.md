# wallasey-1: Wallasey: King Street and Brighton Street
8 scenarios, 4.3 km. Briefing: Wallasey: King Street and Brighton Street: scenarios The car drives itself. At each scenario the scene stops: choose your observations and actions, in order, th

## 1. king-pull-up (Pulling up on the left) | King Street, on the straight
said: "Pull up on the left at a convenient place, please." 21 m before the stop
map: Rudgrave Place then King Street (30) -> King Street (30), goes ahead 7°; passes St. Elmo Road R 4 m; near: end of St. Elmo Road 4 m, end of Rudgrave Place 21 m
approach (moving, right: approach)
  state: On King Street.
  marking: set 7
stopped (stop, right: approach)
  state: Stopped at the kerb.
  marking: set 8

## 2. king-move-off (Moving off) | King Street, from the kerb
said: "Move off when you're ready, please." 0 m before the stop
map: King Street (30) -> King Street (30), goes ahead -2°; passes St. Bride's Road R 27 m; near: end of St. Elmo Road 21 m, end of St. Bride's Road 27 m
check (stop, right: wait) | who: cyclist, 21 m behind, on King Street, going the car's way, 4.8 s from the car's way
  state: Stopped at the kerb, in Park.
  marking: set 9, names Select Drive
clear (stop, right: go) | who: cyclist, 35 m ahead, on King Street, going the car's way, 0.0 s from the car's way
  state: Still at the kerb.
  marking: set 10, names Select Drive
?? names "Select Drive": not a road in this scene

## 3. seabank-left (Emerging, left turn) | The end of Maddock Road, left on to Seabank Road
said: "At the end of the road, turn left, please." 52 m before the stop
map: Maddock Road (?) -> Seabank Road (30), goes left -102°; no road ahead
approach (stop, right: wait) | who: white car, 31 m ahead right, on Seabank Road, going right to left, 3.0 s from the car's way
  state: At the end of Maddock Road, at the edge of Seabank Road.
  marking: set 34, names Seabank Road
clear (stop, right: go) | who: white car, 29 m left, on Seabank Road, going right to left, 0.0 s from the car's way
  state: Still at the give way line.
  marking: set 35, names Seabank Road

## 4. brighton-lights (Traffic lights, ahead) | King Street, the lights at Brighton Street
said: "Follow the road ahead, please." 24 m before the stop
map: King Street (30) -> Brighton Street (30), goes ahead 1°; lights at 27 m; passes Tobin Street L 37 m, Church Street R 37 m
approach (moving, right: wait)
  state: Approaching the lights on King Street. They are red.
  marking: set 39
clear (stop, right: go)
  state: At the stop line. The lights have turned green.
  marking: set 40

## 5. brighton-crossing (Pedestrian crossing) | Brighton Street, the signal crossing
said: "Follow the road ahead, please." 35 m before the stop
map: Brighton Street (30) -> Brighton Street (30), goes ahead 2°; lights at 42 m; signal crossing at 36 m; passes Bell Road R 28 m, Buchanan Road R -21 m, (unnamed: unclassified) L 69 m, Queens Road L 4 m
approach (moving, right: wait) | who: pedestrian, 46 m ahead, on Brighton Street, going left to right, 2.3 s from the car's way
  state: On Brighton Street, the crossing just ahead.
  marking: set 11
clear (stop, right: go) | who: pedestrian, 13 m ahead right, on Brighton Street, going left to right, no longer meets the car's way
  state: Still at the crossing.
  marking: set 12

## 6. leopold-right (Right turn across oncoming traffic) | Brighton Street, right into Leopold Street
said: "Take the next road on the right, please." 87 m before the stop
map: Brighton Street (30) -> Leopold Street (20), goes right 89°; ahead goes on: Brighton Street; passes Toronto Street L -57 m, Shirley Street L -17 m, Leopold Street R 5 m
approach (stop, right: wait) | who: grey car, 38 m ahead, on Brighton Street, coming towards it, 3.4 s from the car's way
  state: Waiting to turn right into Leopold Street.
  marking: set 13, names Brighton Street
clear (stop, right: go) | who: grey car, 21 m behind, on Brighton Street, coming towards it, no longer meets the car's way
  state: Still waiting to turn right.
  marking: set 14, names Leopold Street, Check Leopold Street

## 7. borough-right (Emerging, right turn) | The end of Edith Road, right on to Borough Road
said: "At the end of the road, turn right, please." 80 m before the stop
map: Edith Road (20) -> Borough Road (30), goes right 88°; no road ahead; passes Ethel Road R -41 m, Gladstone Road L 49 m
approach (stop, right: wait) | who: blue car, 34 m right, on Borough Road, going right to left, 3.3 s from the car's way
  state: At the end of Edith Road, at the edge of Borough Road.
  marking: set 1, names Borough Road
clear (stop, right: go) | who: blue car, 23 m left, on Borough Road, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 2, names Borough Road
?? says "end of the road": the car turns off before it, at Ethel Road

## 8. king-lights (Traffic lights, ahead) | Brighton Street, the lights at King Street
said: "Follow the road ahead, please." 24 m before the stop
map: Brighton Street (30) -> King Street (30), goes ahead 0°; lights at 27 m; passes Tobin Street R 37 m, Church Street L 37 m
approach (moving, right: wait)
  state: Approaching the lights on Brighton Street. They are red.
  marking: set 39
clear (stop, right: go)
  state: At the stop line. The lights have turned green.
  marking: set 40
