# stirling-1: Stirling: Newhouse, Randolph Terrace and Wellgreen Road
8 scenarios, 3.3 km. Briefing: Stirling, Newhouse, Randolph Terrace and Wellgreen Road: scenarios The car drives itself. At each scenario the scene stops: choose your observations and actions

## 1. clifford-mini (Mini-roundabout, ahead) | St Ninians Road at the Clifford Road mini-roundabout, ahead on to Newhouse
said: "At the mini-roundabout, follow the road ahead, please." 75 m before the stop
map: St Ninians Road then Newhouse (30) -> Newhouse (30), goes ahead 3°; mini at 5 m
approach (stop, right: wait) | who: white car, 33 m ahead, on Newhouse, coming towards it, 4.0 s from the car's way
  state: At the give way line of the mini-roundabout.
  marking: set 76
clear (stop, right: go) | who: white car, 16 m ahead left, on Clifford Road, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 38

## 2. lennox-right (Right turn across oncoming traffic) | Randolph Terrace, right into Lennox Avenue
said: "Take the next road on the right, please." 65 m before the stop
map: Randolph Terrace (30) -> Lennox Avenue (30), goes right 85°; ahead goes on: Randolph Terrace; passes Bellfield Road L -55 m, Lennox Avenue R 9 m
approach (stop, right: wait) | who: blue car, 53 m ahead, on Randolph Terrace, coming towards it, 4.1 s from the car's way
  state: Waiting on Randolph Terrace to turn right into Lennox Avenue.
  marking: set 13, names Randolph Terrace
clear (stop, right: go) | who: blue car, 4 m behind right, on Randolph Terrace, coming towards it, no longer meets the car's way
  state: Still waiting to turn right.
  marking: set 14, names Lennox Avenue, Check Lennox Avenue

## 3. randolph-left (Emerging, left turn) | The end of Williamfield Avenue, left on to Randolph Terrace
said: "At the end of the road, turn left, please." 65 m before the stop
map: Williamfield Avenue (20) -> Randolph Terrace (30), goes left -84°; no road ahead; passes Randolph Terrace L 5 m, Main Street R 5 m, (unnamed: residential) R -26 m
approach (stop, right: wait) | who: black car, 35 m right, on Main Street, going right to left, 3.4 s from the car's way
  state: At the end of Williamfield Avenue, at the edge of Randolph Terrace.
  marking: set 34, names Randolph Terrace
clear (stop, right: go) | who: black car, 29 m left, on Randolph Terrace, going right to left, 0.0 s from the car's way
  state: Still at the give way line.
  marking: set 35, names Randolph Terrace

## 4. newhouse-pull-up (Pulling up on the left) | Newhouse, on the straight
said: "Pull up on the left at a convenient place, please." 75 m before the stop
map: Newhouse (30) -> Newhouse (30), goes ahead 7°; passes (unnamed: residential) L -13 m; near: end of (unnamed: residential) 13 m, end of Beechwood Gardens 24 m, end of (unnamed: residential) 24 m
approach (moving, right: approach)
  state: On Newhouse.
  marking: set 7
stopped (stop, right: approach)
  state: Stopped at the kerb.
  marking: set 8

## 5. newhouse-move-off (Moving off) | Newhouse, from the kerb
said: "Move off when you're ready, please." 0 m before the stop
map: Newhouse (30) -> Newhouse (30), goes ahead 11°
check (stop, right: wait) | who: cyclist, 17 m behind, on Newhouse, going the car's way, 4.6 s from the car's way
  state: Stopped at the kerb, in Park.
  marking: set 9, names Select Drive
clear (stop, right: go) | who: cyclist, 33 m ahead, on Newhouse, going the car's way, 0.0 s from the car's way
  state: Still at the kerb.
  marking: set 10, names Select Drive
?? names "Select Drive": not a road in this scene

## 6. snowdon-lights (Traffic lights, ahead) | St Ninians Road, ahead at the Snowdon Place lights
said: "At the traffic lights, follow the road ahead, please." 25 m before the stop
map: St Ninians Road (30) -> St Ninians Road (30), goes ahead 0°; lights at 30 m; passes Snowdon Place L 40 m
approach (moving, right: wait)
  state: Approaching the lights on St Ninians Road. They are red.
  marking: set 39
clear (stop, right: go)
  state: At the stop line. The lights have turned green.
  marking: set 40

## 7. wellgreen-lights (Traffic lights, ahead) | St Ninians Road, ahead at the Wellgreen Road lights
said: "At the traffic lights, follow the road ahead, please." 25 m before the stop
map: St Ninians Road (30) -> St Ninians Road (30), goes ahead 5°; lights at 30 m; passes Wellgreen Road R 40 m
approach (moving, right: wait)
  state: Approaching the lights on St Ninians Road. They are red.
  marking: set 39
clear (stop, right: go)
  state: At the stop line. The lights have turned green.
  marking: set 40

## 8. wellgreen-right (Emerging, right turn) | The end of Upper Craigs, right on to Wellgreen
said: "At the end of the road, turn right, please." 65 m before the stop
map: Upper Craigs (20) -> Wellgreen Road (30), goes right 109°; no road ahead; passes Wellgreen Road L 19 m, Wellgreen R 9 m
approach (stop, right: wait) | who: green car, 66 m right, on Wellgreen Road, going right to left, 4.2 s from the car's way
  state: At the end of Upper Craigs, at the edge of Wellgreen.
  marking: set 1
clear (stop, right: go) | who: green car, 15 m ahead left, on Wellgreen, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 2
