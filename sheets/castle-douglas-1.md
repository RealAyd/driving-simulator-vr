# castle-douglas-1: Castle Douglas: King Street and Queen Street
8 scenarios, 4.6 km. Briefing: Castle Douglas: King Street and Queen Street: scenarios The car drives itself. At each scenario the scene stops: choose your observations and actions, in order,

## 1. b736-pull-up (Pulling up on the left) | B736, on the straight
said: "Pull up on the left at a convenient place, please." 21 m before the stop
map: B736 (60) -> B736 (60), goes ahead 2°
approach (moving, right: approach)
  state: On B736.
  marking: set 7
stopped (stop, right: approach)
  state: Stopped at the kerb.
  marking: set 8

## 2. b736-move-off (Moving off) | B736, from the kerb
said: "Move off when you're ready, please." 0 m before the stop
map: B736 (60) -> B736 (60), goes ahead 4°
check (stop, right: wait) | who: cyclist, 21 m behind, on B736, going the car's way, 4.9 s from the car's way
  state: Stopped at the kerb, in Park.
  marking: set 9, names Select Drive
clear (stop, right: go) | who: cyclist, 35 m ahead, on B736, going the car's way, 0.0 s from the car's way
  state: Still at the kerb.
  marking: set 10, names Select Drive
?? names "Select Drive": not a road in this scene

## 3. b736-right (Emerging, right turn) | The end of C3s, right on to B736
said: "At the end of the road, turn right, please." 81 m before the stop
map: C3s (60) -> B736 (60), goes right 65°; no road ahead
approach (stop, right: wait) | who: white car, 33 m right, on B736, going right to left, 3.3 s from the car's way
  state: At the end of C3s, at the edge of B736.
  marking: set 1
clear (stop, right: go) | who: white car, 24 m left, on B736, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 2

## 4. st-andrew-right (Right turn across oncoming traffic) | King Street, right into St Andrew Street
said: "Take the next road on the right, please." 77 m before the stop
map: King Street (30) -> St Andrew Street (30), goes right 92°; ahead goes on: King Street; passes St Andrew Street R 18 m
approach (stop, right: wait) | who: grey car, 49 m ahead, on King Street, coming towards it, 3.2 s from the car's way
  state: Waiting to turn right into St Andrew Street.
  marking: set 13, names King Street
clear (stop, right: go) | who: grey car, 21 m behind, on King Street, coming towards it, no longer meets the car's way
  state: Still waiting to turn right.
  marking: set 14, names St Andrew Street, Check St Andrew Street

## 5. king-right (Emerging, right turn) | The end of Queen Street, right on to King Street
said: "At the end of the road, turn right, please." 81 m before the stop
map: Queen Street (30) -> King Street (?), goes right 58°; no road ahead
approach (stop, right: wait) | who: blue car, 30 m behind right, on King Street, going right to left, 3.3 s from the car's way
  state: At the end of Queen Street, at the edge of King Street.
  marking: set 1, names King Street
clear (stop, right: go) | who: blue car, 26 m ahead left, on King Street, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 2, names King Street

## 6. king-right-3 (Right turn across oncoming traffic) | St Andrew Street, right into King Street
said: "Take the next road on the right, please." 88 m before the stop
map: St Andrew Street (30) -> King Street (20), goes right 87°; ahead goes on: St Andrew Street; passes King Street L 6 m
approach (stop, right: wait) | who: red car, 38 m ahead, on St Andrew Street, coming towards it, 3.2 s from the car's way
  state: Waiting to turn right into King Street.
  marking: set 13, names St Andrew Street
clear (stop, right: go) | who: red car, 21 m behind, on St Andrew Street, coming towards it, no longer meets the car's way
  state: Still waiting to turn right.
  marking: set 14, names King Street, Check King Street

## 7. king-left (Emerging, left turn) | The end of Queen Street, left on to King Street
said: "At the end of the road, turn left, please." 81 m before the stop
map: Queen Street (30) -> King Street (30), goes left -52°; no road ahead
approach (stop, right: wait) | who: black car, 25 m behind right, on King Street, going right to left, 3.0 s from the car's way
  state: At the end of Queen Street, at the edge of King Street.
  marking: set 34, names King Street
clear (stop, right: go) | who: black car, 33 m ahead left, on King Street, going right to left, 0.0 s from the car's way
  state: Still at the give way line.
  marking: set 35, names King Street

## 8. b736-pedestrian (Pedestrian stepping out) | B736, someone stepping out
said: "Follow the road ahead, please." 12 m before the stop
map: B736 (30) -> B736 (30), goes ahead 8°
approach (moving, right: wait) | who: pedestrian, 50 m ahead, on B736, going left to right, 0.0 s from the car's way
  state: On B736.
  marking: set 3
held (stop, right: go) | who: pedestrian, 17 m ahead, on B736, going left to right, no longer meets the car's way
  state: Stopped short of where the pedestrian crossed.
  marking: set 4
