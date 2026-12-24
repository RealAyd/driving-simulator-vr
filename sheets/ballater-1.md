# ballater-1: Ballater: Hawthorn Place and Bridge Street
8 scenarios, 3.0 km. Briefing: Ballater: Hawthorn Place and Bridge Street: scenarios The car drives itself. At each scenario the scene stops: choose your observations and actions, in order, t

## 1. victoria-right (Right turn across oncoming traffic) | Braichlie Road, right into Victoria Road
said: "Take the second road on the right, please." 64 m before the stop
map: Braichlie Road (?) -> Victoria Road (?), goes right 94°; ahead goes on: Braichlie Road; passes Albert Road L -31 m, Victoria Road L 30 m
approach (stop, right: wait) | who: white car, 61 m ahead, on Braichlie Road, coming towards it, 3.2 s from the car's way
  state: Waiting to turn right into Victoria Road.
  marking: set 13, names Braichlie Road
clear (stop, right: go) | who: white car, 21 m behind, on Braichlie Road, coming towards it, no longer meets the car's way
  state: Still waiting to turn right.
  marking: set 14, names Victoria Road, Check Victoria Road

## 2. hawthorn-pull-up (Pulling up on the left) | Hawthorn Place, on the straight
said: "Pull up on the left at a convenient place, please." 35 m before the stop
map: Hawthorn Place (?) -> Hawthorn Place (?), goes ahead 3°; passes Hawthorn Crescent L 0 m; near: end of Hawthorn Crescent 2 m
approach (moving, right: approach)
  state: On Hawthorn Place.
  marking: set 75
stopped (stop, right: approach)
  state: Stopped at the kerb.
  marking: set 8

## 3. hawthorn-move-off (Moving off) | Hawthorn Place, from the kerb
said: "Move off when you're ready, please." 0 m before the stop
map: Hawthorn Place (?) -> Hawthorn Place (?), goes ahead 2°; passes Hawthorn Grove L 22 m; near: end of Hawthorn Grove 22 m, end of Hawthorn Crescent 25 m
check (stop, right: wait) | who: cyclist, 21 m behind, on Hawthorn Place, going the car's way, 5.1 s from the car's way
  state: Stopped at the kerb, in Park.
  marking: set 9, names Select Drive
clear (stop, right: go) | who: cyclist, 35 m ahead, on Hawthorn Place, going the car's way, 0.0 s from the car's way
  state: Still at the kerb.
  marking: set 10, names Select Drive
?? names "Select Drive": not a road in this scene

## 4. craigview-right (Emerging, right turn) | The end of Craigview Road, right on to Tullich Road
said: "At the end of the road, turn right, please." 106 m before the stop
map: Craigview Road (?) -> Tullich Road (30), goes right 89°; no road ahead; passes Tullich Road R 8 m, Pannanich Road L -65 m, (unnamed: residential) R -35 m
approach (stop, right: wait) | who: grey car, 34 m right, on Tullich Road, going right to left, 3.3 s from the car's way
  state: At the end of Craigview Road, at the edge of Tullich Road.
  marking: set 1, names Tullich Road
clear (stop, right: go) | who: grey car, 22 m left, on Tullich Road, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 2, names Tullich Road

## 5. bridge-right (Emerging, right turn) | The end of Bridge Square, right on to Bridge Street
said: "At the end of the road, turn right, please." 102 m before the stop
map: Tullich Road then Bridge Square (30) -> Bridge Street (30), goes right 115°; no road ahead; passes Bridge Square R 34 m, Bridge Road L 7 m, Monaltrie Road R -96 m, Dee Bank Road L 34 m, Bridge Street R 7 m
approach (stop, right: wait) | who: blue car, 35 m right, on Bridge Street, going right to left, 3.3 s from the car's way
  state: At the end of Bridge Square, at the edge of Bridge Street.
  marking: set 1, names Bridge Street
clear (stop, right: go) | who: blue car, 23 m ahead left, on Bridge Road, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 2, names Bridge Street

## 6. bridge-pedestrian (Pedestrian stepping out) | Bridge Street, someone stepping out
said: "Follow the road ahead, please." 12 m before the stop
map: Bridge Street (30) -> Bridge Street (30), goes ahead -16°; passes Netherley Place R 35 m, Golf Road L 35 m
approach (moving, right: wait) | who: pedestrian, 50 m ahead, on Bridge Street, going left to right, 0.0 s from the car's way
  state: On Bridge Street.
  marking: set 3
held (stop, right: go) | who: pedestrian, 17 m ahead, on Bridge Street, going left to right, no longer meets the car's way
  state: Stopped short of where the pedestrian crossed.
  marking: set 4

## 7. invercauld-pedestrian (Pedestrian stepping out) | Invercauld Road, someone stepping out
said: "Follow the road ahead, please." 12 m before the stop
map: Invercauld Road (?) -> Invercauld Road (?), goes ahead -7°; passes Dundarroch Road R 84 m
approach (moving, right: wait) | who: pedestrian, 50 m ahead, on Invercauld Road, going left to right, 0.0 s from the car's way
  state: On Invercauld Road.
  marking: set 3
held (stop, right: go) | who: pedestrian, 17 m ahead, on Invercauld Road, going left to right, no longer meets the car's way
  state: Stopped short of where the pedestrian crossed.
  marking: set 4

## 8. queens-right (Emerging, right turn) | The end of Queen's Road, right on to Viewfield Road
said: "At the end of the road, turn right, please." 104 m before the stop
map: Queen's Road (?) -> Viewfield Road (?), goes right 144°; no road ahead; passes Viewfield Road R 7 m, Dee Street L 45 m
approach (stop, right: wait) | who: red car, 30 m behind right, on Viewfield Road, going right to left, 3.2 s from the car's way
  state: At the end of Queen's Road, at the edge of Viewfield Road.
  marking: set 1, names Viewfield Road
clear (stop, right: go) | who: red car, 26 m ahead left, on Viewfield Road, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 2, names Viewfield Road
