# bala-1: Bala: Y Stryd Fawr and Heol Pensarn
8 scenarios, 3.1 km. Briefing: Bala: Y Stryd Fawr and Heol Pensarn: scenarios The car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then con

## 1. y-stryd-fawr-right (Emerging, right turn) | The end of Heol Aran, right on to Y Stryd Fawr
said: "At the end of the road, turn right, please." 58 m before the stop
map: Heol Aran (20) -> Y Stryd Fawr (20), goes right 93°; ahead goes on: Heol Arenig; passes Y Stryd Fawr R 8 m, Heol Pensarn L 8 m, Heol Arenig L 8 m
approach (stop, right: wait) | who: white car, 34 m right, on Y Stryd Fawr, going right to left, 3.3 s from the car's way
  state: At the end of Heol Aran, at the edge of Y Stryd Fawr.
  marking: set 1
clear (stop, right: go) | who: white car, 23 m left, on Heol Pensarn, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 2
?? says "end of the road": a road goes on ahead (Heol Arenig)

## 2. y-stryd-fawr-crossing (Pedestrian crossing) | Y Stryd Fawr, the signal crossing
said: "Follow the road ahead, please." 36 m before the stop
map: Y Stryd Fawr (20) -> Heol Yr Orsaf (20), goes ahead 3°; lights at 41 m; signal crossing at 38 m; passes Heol y Domen R 53 m, Heol Ffrydan L 52 m
approach (moving, right: wait) | who: pedestrian, 44 m ahead, on Y Stryd Fawr, going left to right, 2.3 s from the car's way
  state: On Y Stryd Fawr, the crossing just ahead.
  marking: set 11
clear (stop, right: go) | who: pedestrian, 11 m ahead right, on Y Stryd Fawr, going left to right, no longer meets the car's way
  state: Still at the crossing.
  marking: set 12

## 3. ffordd-y-gerddi-right (Right turn across oncoming traffic) | B4391, right into Ffordd y Gerddi
said: "Take the next road on the right, please." 60 m before the stop
map: B4391 (30) -> Ffordd y Gerddi (20), goes right 56°; ahead goes on: B4391; passes (unnamed: unclassified) L -42 m, Ffordd y Gerddi R 30 m
approach (stop, right: wait) | who: grey car, 62 m ahead, on B4391, coming towards it, 3.3 s from the car's way
  state: Waiting to turn right into Ffordd y Gerddi.
  marking: set 13
clear (stop, right: go) | who: grey car, 21 m behind, on B4391, coming towards it, no longer meets the car's way
  state: Still waiting to turn right.
  marking: set 14

## 4. y-stryd-fawr-left (Emerging, left turn) | The end of Heol Tegid, left on to Y Stryd Fawr
said: "At the end of the road, turn left, please." 83 m before the stop
map: Heol Tegid (20) -> Y Stryd Fawr (20), goes left -87°; no road ahead; passes Heol Plasey L -58 m, Heol y Domen R -58 m
approach (stop, right: wait) | who: blue car, 28 m right, on Y Stryd Fawr, going right to left, 3.0 s from the car's way
  state: At the end of Heol Tegid, at the edge of Y Stryd Fawr.
  marking: set 34
clear (stop, right: go) | who: blue car, 31 m left, on Y Stryd Fawr, going right to left, 0.0 s from the car's way
  state: Still at the give way line.
  marking: set 35

## 5. heol-pensarn-pull-up (Pulling up on the left) | Heol Pensarn, on the straight
said: "Pull up on the left at a convenient place, please." 21 m before the stop
map: Heol Pensarn (20) -> Heol Pensarn (20), goes ahead 2°
approach (moving, right: approach)
  state: On Heol Pensarn.
  marking: set 7
stopped (stop, right: approach)
  state: Stopped at the kerb.
  marking: set 8
?? said only 21 m before the stop

## 6. heol-pensarn-move-off (Moving off) | Heol Pensarn, from the kerb
said: "Move off when you're ready, please." 0 m before the stop
map: Heol Pensarn (20) -> Heol Pensarn (20), goes ahead 0°
check (stop, right: wait) | who: cyclist, 21 m behind, on Heol Pensarn, going the car's way, 5.1 s from the car's way
  state: Stopped at the kerb, in Park.
  marking: set 9, names Select Drive
clear (stop, right: go) | who: cyclist, 35 m ahead, on Heol Pensarn, going the car's way, 0.0 s from the car's way
  state: Still at the kerb.
  marking: set 10, names Select Drive
?? names "Select Drive": not a road in this scene

## 7. stryd-y-fron-right (Emerging, right turn) | The end of Cae Croes, right on to Stryd y Fron
said: "At the end of the road, turn right, please." 83 m before the stop
map: Cae Croes (20) -> Stryd y Fron (20), goes right 127°; ahead goes on: Maes Treflyn
approach (stop, right: wait) | who: red car, 51 m right, on Stryd y Fron, going right to left, 5.4 s from the car's way
  state: At the end of Cae Croes, at the edge of Stryd y Fron.
  marking: set 1
clear (stop, right: go) | who: red car, 8 m ahead, on Stryd y Fron, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 2
?? says "end of the road": a road goes on ahead (Maes Treflyn)

## 8. heol-tegid-right (Right turn across oncoming traffic) | Y Stryd Fawr, right into Heol Tegid
said: "Take the next road on the right, please." 64 m before the stop
map: Y Stryd Fawr (20) -> Heol Tegid (20), goes right 89°; ahead goes on: Y Stryd Fawr; passes Heol Tegid R 31 m
approach (stop, right: wait) | who: black car, 62 m ahead, on Y Stryd Fawr, coming towards it, 3.2 s from the car's way
  state: Waiting to turn right into Heol Tegid.
  marking: set 13
clear (stop, right: go) | who: black car, 21 m behind, on Y Stryd Fawr, coming towards it, no longer meets the car's way
  state: Still waiting to turn right.
  marking: set 14
