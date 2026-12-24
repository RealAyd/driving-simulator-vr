# haddington-1: Haddington: Court Street and Dunbar Road
8 scenarios, 4.9 km. Briefing: Haddington: Court Street and Dunbar Road: scenarios The car drives itself. At each scenario the scene stops: choose your observations and actions, in order, the

## 1. lydgait-emerge (Emerging, right turn) | The end of Lydgait, right on to Hope Park
said: "At the end of the road, turn right, please." 77 m before the stop
map: Lydgait (?) -> Hope Park (20), goes right 88°; no road ahead; passes Lydgait Gardens L -75 m
approach (stop, right: wait) | who: white car, 32 m right, on Hope Park, going right to left, 3.2 s from the car's way
  state: At the end of Lydgait, at the edge of Hope Park.
  marking: set 1
clear (stop, right: go) | who: white car, 24 m left, on Hope Park, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 2

## 2. aberlady-pull-up (Pulling up on the left) | Aberlady Road, on the straight
said: "Pull up on the left at a convenient place, please." 42 m before the stop
map: Aberlady Road (20) -> Aberlady Road (20), goes ahead 5°
approach (moving, right: approach)
  state: On Aberlady Road.
  marking: set 7
stopped (stop, right: approach)
  state: Stopped at the kerb.
  marking: set 8

## 3. aberlady-move-off (Moving off) | Aberlady Road, from the kerb
said: "Move off when you're ready, please." 0 m before the stop
map: Aberlady Road (20) -> Aberlady Road (30), goes ahead -27°
check (stop, right: wait) | who: cyclist, 21 m behind, on Aberlady Road, going the car's way, 5.1 s from the car's way
  state: Stopped at the kerb, in Park.
  marking: set 9, names Select Drive
clear (stop, right: go) | who: cyclist, 33 m ahead, on Aberlady Road, going the car's way, 0.0 s from the car's way
  state: Still at the kerb.
  marking: set 10, names Select Drive
?? names "Select Drive": not a road in this scene

## 4. hospital-zebra (Zebra crossing) | Hospital Road, the zebra crossing
said: "Follow the road ahead, please." 25 m before the stop
map: Hospital Road (30) -> Hospital Road (30), goes ahead -11°; passes Davidson Terrace L 29 m
approach (moving, right: wait) | who: pedestrian, 51 m ahead, on Hospital Road, going left to right, 2.3 s from the car's way
  state: On Hospital Road, the crossing just ahead.
  marking: set 42
clear (stop, right: go) | who: pedestrian, 12 m ahead right, on Hospital Road, going left to right, no longer meets the car's way
  state: Still at the crossing.
  marking: set 43

## 5. beechwood-right (Right turn across oncoming traffic) | Hopetoun Drive, right into Beechwood Road
said: "Take the next road on the right, please." 57 m before the stop
map: Hopetoun Drive (20) -> Beechwood Road (20), goes right 71°; no road ahead; passes Beechwood Road R 30 m, Caponflat Crescent L -36 m
approach (stop, right: wait) | who: grey car, 61 m ahead, on Hopetoun Drive, coming towards it, 3.2 s from the car's way
  state: Waiting to turn right into Beechwood Road.
  marking: set 13, names Hopetoun Drive
clear (stop, right: go) | who: grey car, 21 m behind, on Hopetoun Drive, coming towards it, no longer meets the car's way
  state: Still waiting to turn right.
  marking: set 14, names Beechwood Road, Check Beechwood Road

## 6. court-crossing (Pedestrian crossing) | Court Street, the signal crossing
said: "Follow the road ahead, please." 25 m before the stop
map: Court Street (20) -> Court Street (20), goes ahead 13°; lights at 41 m; signal crossing at 38 m; passes Neilson Park Road R 62 m
approach (moving, right: wait) | who: pedestrian, 46 m ahead, on Court Street, going left to right, 2.3 s from the car's way
  state: On Court Street, the crossing just ahead.
  marking: set 11
clear (stop, right: go) | who: pedestrian, 12 m ahead right, on Court Street, going left to right, no longer meets the car's way
  state: Still at the crossing.
  marking: set 12

## 7. market-lights (Traffic lights, left turn) | Market Street, left at the lights on to Dunbar Road
said: "At the lights, turn left, please." 27 m before the stop
map: Market Street (20) -> Dunbar Road (20), goes left -87°; lights at 27 m; signal crossing at 27 m, signal crossing at 35 m, signal crossing at 36 m, signal crossing at 36 m; ahead goes on: Victoria Terrace; passes Hardgate R 36 m, Dunbar Road L 36 m, Victoria Terrace R 36 m
approach (moving, right: wait)
  state: Approaching the lights on Market Street. They are red.
  marking: set 45
clear (stop, right: go)
  state: At the stop line. The lights have turned green.
  marking: set 46
?? said only 27 m before the stop

## 8. dunbar-roundabout (Roundabout, turn left (first exit)) | Dunbar Road at the A199 roundabout, left on to the A199
said: "At the roundabout, take the first exit, please." 69 m before the stop
map: Dunbar Road (60) -> A199 (60), goes left -83°; roundabout at -16 m; no road ahead; passes (unnamed: unclassified) R -29 m
approach (stop, right: wait) | who: blue car, 20 m right, on (unnamed: primary), going right to left, 2.5 s from the car's way
  state: At the give way line of the roundabout.
  marking: set 41
clear (stop, right: go) | who: blue car, 27 m ahead left, on A199, going right to left, 0.0 s from the car's way
  state: Still at the give way line.
  marking: set 32
