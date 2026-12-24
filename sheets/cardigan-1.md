# cardigan-1: Cardigan: Aberystwyth Road and North Road
8 scenarios, 4.7 km. Briefing: Cardigan: Aberystwyth Road and North Road: scenarios The car drives itself. At each scenario the scene stops: choose your observations and actions, in order, th

## 1. aberystwyth-right (Emerging, right turn) | The end of Feidr Henffordd, right on to Aberystwyth Road
said: "At the end of the road, turn right, please." 69 m before the stop
map: Feidr Henffordd (20) -> Aberystwyth Road (30), goes right 98°; no road ahead; passes Aberystwyth Road L 8 m, Ger-Y-Meini L 39 m
approach (stop, right: wait) | who: white car, 33 m right, on Aberystwyth Road, going right to left, 3.3 s from the car's way
  state: At the end of Feidr Henffordd, at the edge of Aberystwyth Road.
  marking: set 1, names Aberystwyth Road
clear (stop, right: go) | who: white car, 23 m left, on Aberystwyth Road, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 2, names Aberystwyth Road

## 2. a487-lights (Traffic lights, right turn) | Aberystwyth Road, right at the lights on to A487
said: "At the lights, turn right, please." 25 m before the stop
map: Aberystwyth Road (30) -> A487 (40), goes right 120°; lights at 28 m; no road ahead; passes Heol Felin Newydd L -11 m, A487 R 59 m
approach (moving, right: wait)
  state: Approaching the lights on Aberystwyth Road. They are red.
  marking: set 16
clear (stop, right: go)
  state: At the stop line. The lights have turned green.
  marking: set 17
?? said only 25 m before the stop

## 3. pont-y-cleifion-roundabout (Roundabout, turn right (third exit)) | A487 at the roundabout, right on to Pont-y-Cleifion
said: "At the roundabout, take the third exit, please." 101 m before the stop
map: A487 (60) -> Pont-y-Cleifion (30), goes right 69°; roundabout at 21 m; ahead goes on: A487; passes A487 L 46 m, A484 L 22 m, Pont-y-Cleifion L 62 m
approach (stop, right: wait) | who: grey car, 26 m right, on (unnamed: trunk), going right to left, 3.0 s from the car's way
  state: At the give way line of the roundabout.
  marking: set 36
clear (stop, right: go) | who: grey car, 22 m ahead left, on A484, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 6

## 4. stryd-y-priordy-pull-up (Pulling up on the left) | Stryd y Priordy, on the straight
said: "Pull up on the left at a convenient place, please." 21 m before the stop
map: Stryd y Priordy (20) -> Stryd y Priordy (20), goes ahead -2°; passes Stryd Morgan L -8 m; near: end of Stryd Morgan 8 m
approach (moving, right: approach)
  state: On Stryd y Priordy.
  marking: set 7
stopped (stop, right: approach)
  state: Stopped at the kerb.
  marking: set 8
?? said only 21 m before the stop

## 5. stryd-y-priordy-move-off (Moving off) | Stryd y Priordy, from the kerb
said: "Move off when you're ready, please." 0 m before the stop
map: Stryd y Priordy (20) -> Stryd y Priordy (20), goes ahead 2°
check (stop, right: wait) | who: cyclist, 21 m behind, on Stryd y Priordy, going the car's way, 3.1 s from the car's way
  state: Stopped at the kerb, in Park.
  marking: set 9, names Select Drive
clear (stop, right: go) | who: cyclist, 35 m ahead, on Stryd y Priordy, going the car's way, 0.0 s from the car's way
  state: Still at the kerb.
  marking: set 10, names Select Drive
?? names "Select Drive": not a road in this scene

## 6. north-crossing (Pedestrian crossing) | North Road, the signal crossing
said: "Follow the road ahead, please." 37 m before the stop
map: North Road (20) -> North Road (20), goes ahead 2°; lights at 43 m; signal crossing at 37 m; passes (unnamed: residential) L 32 m
approach (moving, right: wait) | who: pedestrian, 44 m ahead, on (unnamed: residential), going left to right, 2.3 s from the car's way
  state: On North Road, the crossing just ahead.
  marking: set 11
clear (stop, right: go) | who: pedestrian, 11 m ahead right, on North Road, going left to right, no longer meets the car's way
  state: Still at the crossing.
  marking: set 12

## 7. ger-y-meini-right (Right turn across oncoming traffic) | Aberystwyth Road, right into Ger-y-Meini
said: "Take the next road on the right, please." 58 m before the stop
map: Aberystwyth Road (30) -> Ger-y-Meini (5), goes right 172°; no road ahead; passes Ger-Y-Meini L -30 m, Ger-y-Meini L 9 m
approach (stop, right: wait) | who: blue car, 51 m ahead, on Aberystwyth Road, coming towards it, 3.4 s from the car's way
  state: Waiting to turn right into Ger-y-Meini.
  marking: set 13, names Aberystwyth Road
clear (stop, right: go) | who: blue car, 21 m behind, on Aberystwyth Road, coming towards it, no longer meets the car's way
  state: Still waiting to turn right.
  marking: set 14

## 8. north-crossing-2 (Pedestrian crossing) | North Road, the signal crossing
said: "Follow the road ahead, please." 36 m before the stop
map: North Road (20) -> North Road (20), goes ahead 0°; lights at 41 m; signal crossing at 35 m; passes (unnamed: residential) R 55 m, Maes-yr-Haf L -8 m
approach (moving, right: wait) | who: pedestrian, 44 m ahead, on North Road, going left to right, 2.3 s from the car's way
  state: On North Road, the crossing just ahead.
  marking: set 11
clear (stop, right: go) | who: pedestrian, 11 m ahead right, on (unnamed: residential), going left to right, no longer meets the car's way
  state: Still at the crossing.
  marking: set 12
