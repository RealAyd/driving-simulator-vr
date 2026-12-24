# cumnock-1: Cumnock: Auchinleck Road and New Bridge Street
8 scenarios, 5.0 km. Briefing: Cumnock: Auchinleck Road and New Bridge Street: scenarios The car drives itself. At each scenario the scene stops: choose your observations and actions, in orde

## 1. ayr-left (Emerging, left turn) | The end of Car Road, left on to Ayr Road
said: "At the end of the road, turn left, please." 83 m before the stop
map: Car Road (?) -> Ayr Road (?), goes left -51°; no road ahead; passes Moorfield Road L -35 m, Market Lane R -53 m
approach (stop, right: wait) | who: white car, 29 m right, on Ayr Road, going right to left, 3.0 s from the car's way
  state: At the end of Car Road, at the edge of Ayr Road.
  marking: set 34, names Ayr Road
clear (stop, right: go) | who: white car, 31 m left, on Ayr Road, going right to left, 0.0 s from the car's way
  state: Still at the give way line.
  marking: set 35, names Ayr Road

## 2. lugar-lights (Traffic lights, right turn) | Tanyard, right at the lights on to Lugar Street
said: "At the lights, turn right, please." 23 m before the stop
map: Tanyard (30) -> Lugar Street (20), goes right 111°; lights at 28 m; no road ahead; passes Lugar Street R 37 m
approach (moving, right: wait)
  state: Approaching the lights on Tanyard. They are red.
  marking: set 16
clear (stop, right: go)
  state: At the stop line. The lights have turned green.
  marking: set 17
?? said only 23 m before the stop

## 3. car-right (Right turn across oncoming traffic) | Ayr Road, right into Car Road
said: "Take the next road on the right, please." 83 m before the stop
map: Ayr Road (?) -> Car Road (?), goes right 46°; ahead goes on: Ayr Road; passes Car Road R 6 m
approach (stop, right: wait) | who: grey car, 37 m ahead, on Ayr Road, coming towards it, 3.2 s from the car's way
  state: Waiting to turn right into Car Road.
  marking: set 13, names Ayr Road
clear (stop, right: go) | who: grey car, 21 m behind, on Ayr Road, coming towards it, no longer meets the car's way
  state: Still waiting to turn right.
  marking: set 14, names Car Road, Check Car Road

## 4. ayr-pull-up (Pulling up on the left) | Ayr Road, on the straight
said: "Pull up on the left at a convenient place, please." 21 m before the stop
map: Ayr Road (?) -> Ayr Road (?), goes ahead 3°
approach (moving, right: approach)
  state: On Ayr Road.
  marking: set 7
stopped (stop, right: approach)
  state: Stopped at the kerb.
  marking: set 8
?? said only 21 m before the stop

## 5. ayr-move-off (Moving off) | Ayr Road, from the kerb
said: "Move off when you're ready, please." 0 m before the stop
map: Ayr Road (?) -> Ayr Road (?), goes ahead 2°
check (stop, right: wait) | who: cyclist, 21 m behind, on Ayr Road, going the car's way, 4.9 s from the car's way
  state: Stopped at the kerb, in Park.
  marking: set 9, names Select Drive
clear (stop, right: go) | who: cyclist, 35 m ahead, on Ayr Road, going the car's way, 0.0 s from the car's way
  state: Still at the kerb.
  marking: set 10, names Select Drive
?? names "Select Drive": not a road in this scene

## 6. auchinleck-crossing (Pedestrian crossing) | Auchinleck Road, the signal crossing
said: "Follow the road ahead, please." 34 m before the stop
map: Lugar Street then B7083 (30) -> Auchinleck Road (30), goes ahead -11°; lights at 42 m; signal crossing at 37 m; passes Warrick Drive R -24 m, Holm L 68 m
approach (moving, right: wait) | who: pedestrian, 45 m ahead, on Auchinleck Road, going left to right, 2.3 s from the car's way
  state: On Auchinleck Road, the crossing just ahead.
  marking: set 11
clear (stop, right: go) | who: pedestrian, 12 m ahead right, on Auchinleck Road, going left to right, no longer meets the car's way
  state: Still at the crossing.
  marking: set 12

## 7. terringzean-view-lights (Traffic lights, ahead) | Auchinleck Road, the lights at Terringzean View
said: "Follow the road ahead, please." 24 m before the stop
map: Auchinleck Road (30) -> (unnamed: b7083) (30), goes ahead -8°; lights at 27 m; signal crossing at 19 m, signal crossing at 35 m; passes Terringzean View L 37 m, Lorimer Crescent R 37 m
approach (moving, right: wait)
  state: Approaching the lights on Auchinleck Road. They are red.
  marking: set 39
clear (stop, right: go)
  state: At the stop line. The lights have turned green.
  marking: set 40

## 8. ayr-mini (Mini-roundabout, turn left) | New Bridge Street at the mini-roundabout, left on to Ayr Road
said: "At the mini-roundabout, turn left, please." 83 m before the stop
map: New Bridge Street (30) -> Ayr Road (?), goes left -97°; mini at 13 m; no road ahead; passes Ayr Road R 13 m
approach (stop, right: wait) | who: blue car, 28 m ahead right, on Ayr Road, going right to left, no longer meets the car's way
  state: At the give way line of the mini-roundabout.
  marking: set 31
clear (stop, right: go) | who: blue car, 12 m behind, on New Bridge Street, coming towards it, no longer meets the car's way
  state: Still at the give way line.
  marking: set 32
?? approach: waiting is right, but the blue car never comes to the car's way
