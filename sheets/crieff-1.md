# crieff-1: Crieff: Box Road and High Street
8 scenarios, 3.4 km. Briefing: Crieff: Box Road and High Street: scenarios The car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confir

## 1. broich-pull-up (Pulling up on the left) | Broich Road, on the straight
said: "Pull up on the left at a convenient place, please." 39 m before the stop
map: Broich Road (30) -> Broich Road (30), goes ahead 1°
approach (moving, right: approach)
  state: On Broich Road.
  marking: set 7
stopped (stop, right: approach)
  state: Stopped at the kerb.
  marking: set 8

## 2. broich-move-off (Moving off) | Broich Road, from the kerb
said: "Move off when you're ready, please." 0 m before the stop
map: Broich Road (30) -> Broich Road (30), goes ahead 0°
check (stop, right: wait) | who: cyclist, 21 m behind, on Broich Road, going the car's way, 4.9 s from the car's way
  state: Stopped at the kerb, in Park.
  marking: set 9, names Select Drive
clear (stop, right: go) | who: cyclist, 35 m ahead, on Broich Road, going the car's way, 0.0 s from the car's way
  state: Still at the kerb.
  marking: set 10, names Select Drive
?? names "Select Drive": not a road in this scene

## 3. broich-pedestrian (Pedestrian stepping out) | Broich Road, someone stepping out
said: "Follow the road ahead, please." 12 m before the stop
map: Broich Road (30) -> Broich Road (30), goes ahead 0°
approach (moving, right: wait) | who: pedestrian, 50 m ahead, on Broich Road, going left to right, 0.0 s from the car's way
  state: On Broich Road.
  marking: set 3
held (stop, right: go) | who: pedestrian, 17 m ahead, on Broich Road, going left to right, no longer meets the car's way
  state: Stopped short of where the pedestrian crossed.
  marking: set 4

## 4. box-mini (Mini-roundabout, ahead) | Box Road at Hebridean Gardens, ahead on to Box Road
said: "At the mini-roundabout, follow the road ahead, please." 95 m before the stop
map: Box Road (30) -> Box Road (30), goes ahead -11°; mini at 20 m; passes Box Road L 20 m
approach (stop, right: wait) | who: white car, 27 m ahead right, on Hebridean Gardens, going right to left, 2.9 s from the car's way
  state: At the give way line of the mini-roundabout.
  marking: set 76
clear (stop, right: go) | who: white car, 19 m left, on (unnamed: service), going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 38

## 5. terrace-left (Emerging, left turn) | The end of Box Road, left on to Broich Terrace
said: "At the end of the road, turn left, please." 106 m before the stop
map: Box Road (30) -> Broich Terrace (30), goes left -54°; ahead goes on: Pittenzie Road; passes Broich Terrace L 6 m, (unnamed: unclassified) R 6 m, Monteath Street L -45 m
approach (stop, right: wait) | who: grey car, 26 m right, on (unnamed: unclassified), going right to left, 3.0 s from the car's way
  state: At the end of Box Road, at the edge of Broich Terrace.
  marking: set 34, names Broich Terrace
clear (stop, right: go) | who: grey car, 32 m ahead left, on Broich Terrace, going right to left, 0.0 s from the car's way
  state: Still at the give way line.
  marking: set 35, names Broich Terrace
?? says "end of the road": a road goes on ahead (Pittenzie Road)

## 6. king-right (Emerging, right turn) | The end of Commissioner Street, right on to King Street
said: "At the end of the road, turn right, please." 103 m before the stop
map: Commissioner Street (30) -> King Street (30), goes right 91°; ahead goes on: Commissioner Street; passes King Street L 8 m
approach (stop, right: wait) | who: blue car, 34 m right, on King Street, going right to left, 3.3 s from the car's way
  state: At the end of Commissioner Street, at the edge of King Street.
  marking: set 1, names King Street
clear (stop, right: go) | who: blue car, 22 m left, on King Street, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 2, names King Street
?? says "end of the road": a road goes on ahead (Commissioner Street)

## 7. high-left (Emerging, left turn) | The end of Church Street, left on to High Street
said: "At the end of the road, turn left, please." 98 m before the stop
map: Church Street (30) -> High Street (30), goes left -91°; lights at 29 m; signal crossing at 32 m; no road ahead; passes East High Street R 6 m, Bank Street R -54 m, Tibbertreoch L 52 m, High Street L 6 m
approach (stop, right: wait) | who: red car, 30 m right, on East High Street, going right to left, 3.0 s from the car's way
  state: At the end of Church Street, at the edge of High Street.
  marking: set 34, names High Street
clear (stop, right: go) | who: red car, 29 m left, on High Street, going right to left, 0.0 s from the car's way
  state: Still at the give way line.
  marking: set 35, names High Street

## 8. burrell-crossing (Pedestrian crossing) | Burrell Street, the signal crossing
said: "Follow the road ahead, please." 25 m before the stop
map: Burrell Street (30) -> Burrell Street (30), goes ahead 1°; lights at 42 m; signal crossing at 37 m; passes Union Terrace L 51 m, Carrington Terrace R 35 m, Meadow Place L 8 m
approach (moving, right: wait) | who: pedestrian, 46 m ahead, on Burrell Street, going left to right, 2.3 s from the car's way
  state: On Burrell Street, the crossing just ahead.
  marking: set 11
clear (stop, right: go) | who: pedestrian, 12 m ahead right, on Burrell Street, going left to right, no longer meets the car's way
  state: Still at the crossing.
  marking: set 12
