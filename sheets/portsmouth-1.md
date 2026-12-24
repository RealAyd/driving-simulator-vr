# portsmouth-1: Portsmouth: Southampton Road, Northern Road and Western Road
8 scenarios, 5.2 km. Briefing: Portsmouth: Southampton Road, Northern Road and Western Road: scenarios The car drives itself. At each scenario the scene stops: choose your observations and ac

## 1. compass-road-lights (Traffic lights, right turn) | Leaving the test centre: Southampton Road, right at the lights into Compass Road
said: "At the lights, turn right, please." 21 m before the stop
map: Southampton Road (40) -> Compass Road (?), goes right 94°; lights at 24 m; ahead goes on: Southampton Road; passes Compass Road L 44 m, Southampton Road L 52 m
approach (moving, right: wait)
  state: Approaching the lights on Southampton Road. They are red.
  marking: set 16
clear (stop, right: go)
  state: At the stop line. The lights have turned green.
  marking: set 17

## 2. compass-pedestrian (Pedestrian stepping out) | Compass Road, someone stepping out
said: "Follow the road ahead, please." 12 m before the stop
map: Compass Road (?) -> Compass Road (?), goes ahead 7°
approach (moving, right: wait) | who: pedestrian, 58 m ahead, on Compass Road, going left to right, 0.0 s from the car's way
  state: On Compass Road.
  marking: set 3
held (stop, right: go) | who: pedestrian, 17 m ahead, on Compass Road, going left to right, no longer meets the car's way
  state: Stopped short of where the pedestrian crossed.
  marking: set 4

## 3. southampton-road-lights (Traffic lights, ahead) | Southampton Road, the lights at Allaway Avenue
said: "Follow the road ahead, please." 21 m before the stop
map: Southampton Road (40) -> Southampton Road (40), goes ahead 7°; lights at 24 m; signal crossing at 18 m, signal crossing at 22 m, signal crossing at 34 m; passes Allaway Avenue R 34 m
approach (moving, right: wait)
  state: Approaching the lights on Southampton Road. They are red.
  marking: set 39
clear (stop, right: go)
  state: At the stop line. The lights have turned green.
  marking: set 40

## 4. southampton-crossing (Pedestrian crossing) | Southampton Road, the signal crossing
said: "Follow the road ahead, please." 17 m before the stop
map: Southampton Road (40) -> Southampton Road (40), goes ahead 4°; lights at 38 m; signal crossing at 38 m, signal crossing at 38 m
approach (moving, right: wait) | who: pedestrian, 40 m ahead, on Southampton Road, going left to right, 0.0 s from the car's way
  state: On Southampton Road, the crossing just ahead.
  marking: set 11
clear (stop, right: go) | who: pedestrian, 11 m ahead right, on Southampton Road, going left to right, no longer meets the car's way
  state: Still at the crossing.
  marking: set 12

## 5. northern-pull-up (Pulling up on the left) | Northern Road, on the straight
said: "Pull up on the left at a convenient place, please." 45 m before the stop
map: Northern Road (30) -> Northern Road (30), goes ahead 7°
approach (moving, right: approach)
  state: On Northern Road.
  marking: set 7
stopped (stop, right: approach)
  state: Stopped at the kerb.
  marking: set 8

## 6. northern-move-off (Moving off) | Northern Road, from the kerb
said: "Move off when you're ready, please." 0 m before the stop
map: Northern Road (30) -> Northern Road (30), goes ahead 0°
check (stop, right: wait) | who: cyclist, 22 m behind, on Northern Road, going the car's way, 5.2 s from the car's way
  state: Stopped at the kerb, in Park.
  marking: set 9, names Select Drive
clear (stop, right: go) | who: cyclist, 35 m ahead, on Northern Road, going the car's way, 0.0 s from the car's way
  state: Still at the kerb.
  marking: set 10, names Select Drive
?? names "Select Drive": not a road in this scene

## 7. northern-crossing (Pedestrian crossing) | Northern Road, the signal crossing
said: "Follow the road ahead, please." 7 m before the stop
map: Northern Road (30) -> Northern Road (30), goes ahead -13°; lights at 38 m
approach (moving, right: wait) | who: pedestrian, 43 m ahead, on Northern Road, going left to right, 0.0 s from the car's way
  state: On Northern Road, the crossing just ahead.
  marking: set 11
clear (stop, right: go) | who: pedestrian, 13 m ahead right, on Northern Road, going left to right, no longer meets the car's way
  state: Still at the crossing.
  marking: set 12

## 8. western-road-lights (Traffic lights, left turn) | Western Road, left at the lights on to Southampton Road
said: "At the lights, turn left, please." 21 m before the stop
map: Western Road (40) -> Southampton Road (40), goes ahead -7°; lights at 16 m; passes Southampton Road R 56 m, (unnamed: primary-link) R 47 m
approach (moving, right: wait)
  state: Approaching the lights on Western Road. They are red.
  marking: set 45
clear (stop, right: go)
  state: At the stop line. The lights have turned green.
  marking: set 46
?? says left, the car goes ahead (-7°)
?? said only 21 m before the stop
