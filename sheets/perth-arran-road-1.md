# perth-arran-road-1: Perth (Arran Road): Dunkeld Road, Bute Drive and Arran Road
8 scenarios, 4.7 km. Briefing: Perth (Arran Road), Dunkeld Road, Bute Drive and Arran Road: scenarios The car drives itself. At each scenario the scene stops: choose your observations and act

## 1. arran-lights (Traffic lights, right turn) | Arran Road, right at the lights on to Bute Drive
said: "At the lights, turn right, please." 48 m before the stop
map: Arran Road (20) -> Bute Drive (30), goes right 78°; lights at 27 m; signal crossing at 22 m; no road ahead; passes Bute Drive L 37 m
approach (moving, right: wait)
  state: Approaching the lights on Arran Road. They are red.
  marking: set 16
clear (stop, right: go)
  state: At the stop line. The lights have turned green.
  marking: set 17

## 2. gowans-roundabout (Roundabout, left turn) | Dunkeld Road at the Gowans Terrace roundabout, first exit, on to Gowans Terrace
said: "At the roundabout, take the first exit, please." 66 m before the stop
map: Dunkeld Road (30) -> Gowans Terrace (20), goes left -83°; roundabout at -5 m; no road ahead; passes Mclennan Road L -54 m, Gowans Terrace L 12 m, (unnamed: a912) L 1 m
approach (stop, right: wait) | who: grey car, 20 m right, on (unnamed: a912), coming towards it, 2.8 s from the car's way
  state: At the give way line of the Gowans Terrace roundabout.
  marking: set 100, names Gowans Terrace, Dunkeld Road
clear (stop, right: go) | who: grey car, 27 m ahead left, on Gowans Terrace, going right to left, 0.0 s from the car's way
  state: Still at the give way line.
  marking: set 101, names Gowans Terrace

## 3. bute-crossing (Pedestrian crossing) | Bute Drive, the signal crossing
said: "Follow the road ahead, please." 25 m before the stop
map: Bute Drive (20) -> Bute Drive (20), goes ahead 18°; lights at 42 m; signal crossing at 36 m
approach (moving, right: wait) | who: pedestrian, 50 m ahead, on Bute Drive, going left to right, 2.3 s from the car's way
  state: On Bute Drive, the crossing just ahead.
  marking: set 11
clear (stop, right: go) | who: pedestrian, 11 m ahead right, on Bute Drive, going left to right, no longer meets the car's way
  state: Still at the crossing.
  marking: set 12

## 4. bute-zebra (Zebra crossing) | Bute Drive, the zebra crossing
said: "Follow the road ahead, please." 9 m before the stop
map: Bute Drive (20) -> Bute Drive (20), goes ahead -25°; zebra crossing at 37 m
approach (moving, right: wait) | who: pedestrian, 49 m ahead, on Bute Drive, going left to right, 2.3 s from the car's way
  state: On Bute Drive, the crossing just ahead.
  marking: set 42
clear (stop, right: go) | who: pedestrian, 12 m ahead right, on Bute Drive, going left to right, no longer meets the car's way
  state: Still at the crossing.
  marking: set 43

## 5. bute-pull-up (Pulling up on the left) | Bute Drive, on the straight
said: "Pull up on the left at a convenient place, please." 70 m before the stop
map: Bute Drive (20) -> Bute Drive (20), goes ahead 2°; passes Westray Court R -14 m, Stroma Court L -53 m; near: end of Westray Court 14 m
approach (moving, right: approach)
  state: On Bute Drive.
  marking: set 7
stopped (stop, right: approach)
  state: Stopped at the kerb.
  marking: set 8

## 6. bute-move-off (Moving off) | Bute Drive, from the kerb
said: "Move off when you're ready, please." 0 m before the stop
map: Bute Drive (20) -> Bute Drive (20), goes ahead 0°; passes Stronsay Court R 34 m
check (stop, right: wait) | who: cyclist, 21 m behind, on Bute Drive, going the car's way, 4.8 s from the car's way
  state: Stopped at the kerb, in Park.
  marking: set 9, names Select Drive
clear (stop, right: go) | who: cyclist, 38 m ahead, on Bute Drive, going the car's way, no longer meets the car's way
  state: Still at the kerb.
  marking: set 10, names Select Drive
?? names "Select Drive": not a road in this scene

## 7. bute-lights (Traffic lights, right turn) | Bute Drive, right at the lights on to Arran Road
said: "At the lights, turn right, please." 48 m before the stop
map: Bute Drive (20) -> Arran Road (20), goes right 78°; lights at 27 m; signal crossing at 13 m; ahead goes on: Bute Drive; passes Arran Road R 37 m, Argyll Road L -41 m, Cumbrae Place R -9 m
approach (moving, right: wait)
  state: Approaching the lights on Bute Drive. They are red.
  marking: set 16
clear (stop, right: go)
  state: At the stop line. The lights have turned green.
  marking: set 17

## 8. kilda-right (Right turn across oncoming traffic) | Arran Road, right into Kilda Road
said: "Take the next road on the right, please." 72 m before the stop
map: Arran Road (20) -> Kilda Road (?), goes right 97°; ahead goes on: Arran Road; passes Kilda Road R 9 m
approach (stop, right: wait) | who: grey car, 40 m ahead, on Arran Road, coming towards it, 3.1 s from the car's way
  state: Waiting to turn right into Kilda Road.
  marking: set 13, names Arran Road
clear (stop, right: go) | who: grey car, 17 m behind, on Arran Road, coming towards it, no longer meets the car's way
  state: Still waiting to turn right.
  marking: set 14, names Kilda Road, Check Kilda Road
