# ashford-kent-1: Ashford: Magazine Road and Chart Road
8 scenarios, 5.2 km. Briefing: Ashford: Magazine Road and Chart Road: scenarios The car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then c

## 1. station-lights (Traffic lights, right turn) | Station Approach, right at the lights on to Station Road
said: "At the lights, turn right, please." 31 m before the stop
map: Station Approach (20) -> Station Road (30), goes right 79°; lights at 27 m; signal crossing at 36 m, signal crossing at 32 m; no road ahead; passes Beaver Road L 50 m, Station Road R 66 m, (unnamed: unclassified) R 50 m, (unnamed: unclassified) R 5 m
approach (moving, right: wait)
  state: Approaching the lights on Station Approach. They are red.
  marking: set 16
clear (stop, right: go)
  state: At the stop line. The lights have turned green.
  marking: set 17

## 2. wellesley-crossing (Pedestrian crossing) | Wellesley Road, the signal crossing
said: "Follow the road ahead, please." 25 m before the stop
map: Station Road (30) -> Wellesley Road (30), goes ahead 3°; lights at 42 m; signal crossing at 36 m; passes St. Johns Lane L -22 m
approach (moving, right: wait) | who: pedestrian, 49 m ahead, on Wellesley Road, going left to right, 2.3 s from the car's way
  state: On Wellesley Road, the crossing just ahead.
  marking: set 11
clear (stop, right: go) | who: pedestrian, 15 m ahead right, on Wellesley Road, going left to right, no longer meets the car's way
  state: Still at the crossing.
  marking: set 12

## 3. canterbury-pull-up (Pulling up on the left) | Canterbury Road, on the straight
said: "Pull up on the left at a convenient place, please." 40 m before the stop
map: Canterbury Road (30) -> Canterbury Road (30), goes ahead 11°
approach (moving, right: approach)
  state: On Canterbury Road.
  marking: set 7
stopped (stop, right: approach)
  state: Stopped at the kerb.
  marking: set 8

## 4. canterbury-move-off (Moving off) | Canterbury Road, from the kerb
said: "Move off when you're ready, please." 0 m before the stop
map: Canterbury Road (30) -> Canterbury Road (30), goes ahead 0°
check (stop, right: wait) | who: cyclist, 21 m behind, on Canterbury Road, going the car's way, 4.6 s from the car's way
  state: Stopped at the kerb, in Park.
  marking: set 9, names Select Drive
clear (stop, right: go) | who: cyclist, 35 m ahead, on Canterbury Road, going the car's way, 0.0 s from the car's way
  state: Still at the kerb.
  marking: set 10, names Select Drive
?? names "Select Drive": not a road in this scene

## 5. magazine-roundabout (Roundabout, ahead (third exit)) | Magazine Road at the Chart Road roundabout, ahead on to Chart Road
said: "At the roundabout, take the third exit, please." 62 m before the stop
map: Magazine Road (30) -> Chart Road (30), goes right 96°; roundabout at -10 m; no road ahead; passes Barrow Hill L 65 m, Kent Avenue L -43 m
approach (stop, right: wait) | who: white car, 21 m right, on (unnamed: primary), going right to left, 2.5 s from the car's way
  state: At the give way line of the roundabout.
  marking: set 37
clear (stop, right: go) | who: white car, 26 m ahead left, on New Street, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 38

## 6. chart-lights (Traffic lights, left turn) | Chart Road, left at the lights on to Maidstone Road
said: "At the lights, turn left, please." 20 m before the stop
map: Chart Road (30) -> A292 (30), goes left -51°; lights at 27 m; signal crossing at 29 m; no road ahead
approach (moving, right: wait)
  state: Approaching the lights on Chart Road. They are red.
  marking: set 45
clear (stop, right: go)
  state: At the stop line. The lights have turned green.
  marking: set 46
?? said only 20 m before the stop

## 7. albert-right (Right turn across oncoming traffic) | Magazine Road, right into Albert Road
said: "Take the second road on the right, please." 55 m before the stop
map: Magazine Road (30) -> Albert Road (30), goes right 81°; ahead goes on: Magazine Road; passes Blue Line Lane R -32 m, Downland Court L -51 m, Albert Road R 30 m
approach (stop, right: wait) | who: grey car, 61 m ahead, on Magazine Road, coming towards it, 3.2 s from the car's way
  state: Waiting to turn right into Albert Road.
  marking: set 13, names Magazine Road
clear (stop, right: go) | who: grey car, 21 m behind, on Magazine Road, coming towards it, no longer meets the car's way
  state: Still waiting to turn right.
  marking: set 14, names Albert Road, Check Albert Road

## 8. albert-emerge (Emerging, right turn) | The end of Albert Road, right on to Canterbury Road
said: "At the end of the road, turn right, please." 79 m before the stop
map: Albert Road then Canterbury Road (30) -> Canterbury Road (30), goes right 83°; ahead goes on: Canterbury Road; passes Hardinge Road L -5 m, Canterbury Road L -5 m
approach (stop, right: wait) | who: blue car, 39 m ahead, on Canterbury Road, coming towards it, 1.7 s from the car's way
  state: At the end of Albert Road, at the edge of Canterbury Road.
  marking: set 1, names Canterbury Road
clear (stop, right: go) | who: blue car, 19 m left, on Hardinge Road, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 2, names Canterbury Road
?? says "end of the road": a road goes on ahead (Canterbury Road)
