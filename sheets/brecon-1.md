# brecon-1: Brecon: Camden Road and Heol Gouesnou
8 scenarios, 4.4 km. Briefing: Brecon: Camden Road and Heol Gouesnou: scenarios The car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then c

## 1. camden-right (Emerging, right turn) | The end of Driving Test Centre, right on to Camden Road
said: "At the end of the road, turn right, please." 49 m before the stop
map: Driving Test Centre (?) -> Camden Road (?), goes right 103°; no road ahead
approach (stop, right: wait) | who: white car, 34 m right, on Camden Road, going right to left, 0.0 s from the car's way
  state: At the end of Driving Test Centre, at the edge of Camden Road.
  marking: set 1, names Camden Road
clear (stop, right: go) | who: white car, 21 m left, on Camden Road, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 2, names Camden Road

## 2. camden-pull-up (Pulling up on the left) | Camden Road, on the straight
said: "Pull up on the left at a convenient place, please." 21 m before the stop
map: Camden Road (?) -> Camden Road (?), goes ahead 7°
approach (moving, right: approach)
  state: On Camden Road.
  marking: set 7
stopped (stop, right: approach)
  state: Stopped at the kerb.
  marking: set 8
?? said only 21 m before the stop

## 3. camden-move-off (Moving off) | Camden Road, from the kerb
said: "Move off when you're ready, please." 0 m before the stop
map: Camden Road (?) -> Camden Road (?), goes ahead 2°
check (stop, right: wait) | who: cyclist, 21 m behind, on Camden Road, going the car's way, 4.2 s from the car's way
  state: Stopped at the kerb, in Park.
  marking: set 9, names Select Drive
clear (stop, right: go) | who: cyclist, 35 m ahead, on Camden Road, going the car's way, 0.0 s from the car's way
  state: Still at the kerb.
  marking: set 10, names Select Drive
?? names "Select Drive": not a road in this scene

## 4. heol-gouesnou-mini (Mini-roundabout, turn left) | Heol Gouesnou at the mini-roundabout, left on to Heol Gouesnou
said: "At the mini-roundabout, turn left, please." 82 m before the stop
map: Heol Gouesnou (20) -> Heol Gouesnou (20), goes left -54°; mini at 12 m; no road ahead; passes Heol Gouesnou L 12 m
approach (stop, right: wait) | who: grey car, 23 m right, on (unnamed: service), going right to left, 2.9 s from the car's way
  state: At the give way line of the mini-roundabout.
  marking: set 31
clear (stop, right: go) | who: grey car, 20 m left, on (unnamed: service), going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 32

## 5. heol-gouesnou-zebra (Zebra crossing) | Heol Gouesnou, the zebra crossing
said: "Follow the road ahead, please." 27 m before the stop
map: Heol Gouesnou (20) -> Heol Gouesnou (20), goes left -37°; no road ahead
approach (moving, right: wait) | who: pedestrian, 51 m ahead, on Heol Gouesnou, going left to right, 2.3 s from the car's way
  state: On Heol Gouesnou, the crossing just ahead.
  marking: set 42
clear (stop, right: go) | who: pedestrian, 12 m ahead right, on Heol Gouesnou, going left to right, no longer meets the car's way
  state: Still at the crossing.
  marking: set 43
?? says ahead, the car goes left (-37°)

## 6. north-right (Right turn across oncoming traffic) | St. John's Road, right into North Road
said: "Take the next road on the right, please." 63 m before the stop
map: St. John's Road (20) -> North Road (20), goes right 91°; ahead goes on: St. John's Road; passes North Road R 31 m
approach (stop, right: wait) | who: blue car, 62 m ahead, on St. John's Road, coming towards it, 3.2 s from the car's way
  state: Waiting to turn right into North Road.
  marking: set 13, names St. John's Road
clear (stop, right: go) | who: blue car, 21 m behind, on St. John's Road, coming towards it, no longer meets the car's way
  state: Still waiting to turn right.
  marking: set 14, names North Road, Check North Road

## 7. heol-gouesnou-lights (Traffic lights, left turn) | The Struet, left at the lights on to Heol Gouesnou
said: "At the lights, turn left, please." 25 m before the stop
map: The Struet (20) -> Heol Gouesnou (20), goes left -71°; lights at 28 m; signal crossing at 34 m; ahead goes on: The Struet; passes Market Street R 46 m, Heol Gouesnou L 46 m
approach (moving, right: wait)
  state: Approaching the lights on The Struet. They are red.
  marking: set 45
clear (stop, right: go)
  state: At the stop line. The lights have turned green.
  marking: set 46
?? said only 25 m before the stop

## 8. cerrigcochion-lights (Traffic lights, left turn) | Heol Gouesnou, left at the lights on to Cerrigcochion Road
said: "At the lights, turn left, please." 25 m before the stop
map: Heol Gouesnou (20) -> Cerrigcochion Road (20), goes left -106°; lights at 27 m; signal crossing at 31 m; ahead goes on: Heol Gouesnou; passes Free Street R 52 m, (unnamed: service) R -8 m, Cerrigcochion Road L 52 m
approach (moving, right: wait)
  state: Approaching the lights on Heol Gouesnou. They are red.
  marking: set 45
clear (stop, right: go)
  state: At the stop line. The lights have turned green.
  marking: set 46
?? said only 25 m before the stop
