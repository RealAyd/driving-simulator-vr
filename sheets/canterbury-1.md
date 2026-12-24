# canterbury-1: Canterbury: Castle Street and New Dover Road
8 scenarios, 4.0 km. Briefing: Canterbury: Castle Street and New Dover Road: scenarios The car drives itself. At each scenario the scene stops: choose your observations and actions, in order,

## 1. dover-lights (Traffic lights, ahead) | New Dover Road, the lights at St. George's Place
said: "Follow the road ahead, please." 46 m before the stop
map: New Dover Road (30) -> St. George's Place (30), goes ahead -3°; lights at 27 m; signal crossing at 21 m, signal crossing at 27 m; passes (unnamed: a257) R 37 m, Upper Chantry Lane L 37 m
approach (moving, right: wait)
  state: Approaching the lights on New Dover Road. They are red.
  marking: set 39
clear (stop, right: go)
  state: At the stop line. The lights have turned green.
  marking: set 40

## 2. watling-zebra (Zebra crossing) | Watling Street, the zebra crossing
said: "Follow the road ahead, please." 25 m before the stop
map: Rhodaus Town then Watling Street (20) -> Watling Street (20), goes left -30°; no road ahead; passes St George's Lane R 38 m
approach (moving, right: wait) | who: pedestrian, 51 m ahead, on Watling Street, going left to right, 2.3 s from the car's way
  state: On Watling Street, the crossing just ahead.
  marking: set 42
clear (stop, right: go) | who: pedestrian, 11 m ahead right, on Watling Street, going left to right, no longer meets the car's way
  state: Still at the crossing.
  marking: set 43
?? says ahead, the car goes left (-30°)

## 3. castle-emerge (Emerging, left turn) | The end of Castle Row, left on to Pin Hill
said: "At the end of the road, turn left, please." 73 m before the stop
map: Castle Row (20) -> Pin Hill (30), goes left -100°; no road ahead
approach (stop, right: wait) | who: white car, 30 m right, on Pin Hill, going right to left, 3.0 s from the car's way
  state: At the end of Castle Row, at the edge of Pin Hill.
  marking: set 34, names Pin Hill
clear (stop, right: go) | who: white car, 29 m left, on Pin Hill, going right to left, 0.0 s from the car's way
  state: Still at the give way line.
  marking: set 35, names Pin Hill

## 4. rhodaus-roundabout (Roundabout, ahead (second exit)) | Rhodaus Town at the Rhodaus Town roundabout, ahead on to Upper Bridge Street
said: "At the roundabout, take the second exit, please." 66 m before the stop
map: Rhodaus Town (30) -> Upper Bridge Street (30), goes ahead -10°; roundabout at -6 m; passes (unnamed: trunk) R 7 m, Upper Bridge Street L 41 m, Watling Street L 27 m
approach (stop, right: wait) | who: grey car, 22 m right, on (unnamed: trunk), coming towards it, 2.5 s from the car's way
  state: At the give way line of the roundabout.
  marking: set 37
clear (stop, right: go) | who: grey car, 24 m ahead left, on Watling Street, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 38

## 5. georges-crossing (Pedestrian crossing) | St. George's Place, the signal crossing
said: "Follow the road ahead, please." 25 m before the stop
map: St. George's Place (30) -> St. George's Place (30), goes ahead 0°; lights at 41 m; signal crossing at 35 m
approach (moving, right: wait) | who: pedestrian, 45 m ahead, on St. George's Place, going left to right, 2.3 s from the car's way
  state: On St. George's Place, the crossing just ahead.
  marking: set 11
clear (stop, right: go) | who: pedestrian, 12 m ahead right, on St. George's Place, going left to right, no longer meets the car's way
  state: Still at the crossing.
  marking: set 12

## 6. dover-pull-up (Pulling up on the left) | New Dover Road, on the straight
said: "Pull up on the left at a convenient place, please." 43 m before the stop
map: New Dover Road (30) -> New Dover Road (30), goes ahead -1°; passes Stanmore Court L -27 m; near: end of Stanmore Court 27 m
approach (moving, right: approach)
  state: On New Dover Road.
  marking: set 7
stopped (stop, right: approach)
  state: Stopped at the kerb.
  marking: set 8

## 7. dover-move-off (Moving off) | New Dover Road, from the kerb
said: "Move off when you're ready, please." 0 m before the stop
map: New Dover Road (30) -> New Dover Road (30), goes ahead 0°
check (stop, right: wait) | who: cyclist, 21 m behind, on New Dover Road, going the car's way, 4.9 s from the car's way
  state: Stopped at the kerb, in Park.
  marking: set 9, names Select Drive
clear (stop, right: go) | who: cyclist, 35 m ahead, on New Dover Road, going the car's way, 0.0 s from the car's way
  state: Still at the kerb.
  marking: set 10, names Select Drive
?? names "Select Drive": not a road in this scene

## 8. dover-pedestrian (Pedestrian stepping out) | New Dover Road, someone stepping out
said: "Follow the road ahead, please." 12 m before the stop
map: New Dover Road (30) -> New Dover Road (30), goes ahead 2°; passes Portland Square L 76 m, Bellflower Mews L 11 m
approach (moving, right: wait) | who: pedestrian, 50 m ahead, on New Dover Road, going left to right, 0.0 s from the car's way
  state: On New Dover Road.
  marking: set 3
held (stop, right: go) | who: pedestrian, 17 m ahead, on New Dover Road, going left to right, no longer meets the car's way
  state: Stopped short of where the pedestrian crossed.
  marking: set 4
