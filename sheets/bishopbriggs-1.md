# bishopbriggs-1: Bishopbriggs: Crosshill Road and Kirkintilloch Road
8 scenarios, 3.9 km. Briefing: Bishopbriggs: Crosshill Road and Kirkintilloch Road: scenarios The car drives itself. At each scenario the scene stops: choose your observations and actions, in

## 1. crosshill-crossing (Pedestrian crossing) | Crosshill Road, the signal crossing
said: "Follow the road ahead, please." 30 m before the stop
map: Crosshill Road (40) -> Crosshill Road (40), goes ahead -15°; lights at 41 m; signal crossing at 38 m
approach (moving, right: wait) | who: pedestrian, 45 m ahead, on Crosshill Road, going left to right, 2.3 s from the car's way
  state: On Crosshill Road, the crossing just ahead.
  marking: set 11
clear (stop, right: go) | who: pedestrian, 12 m ahead right, on Crosshill Road, going left to right, no longer meets the car's way
  state: Still at the crossing.
  marking: set 12

## 2. crosshill-pull-up (Pulling up on the left) | Crosshill Road, on the straight
said: "Pull up on the left at a convenient place, please." 35 m before the stop
map: Crosshill Road (60) -> Crosshill Road (60), goes ahead 1°
approach (moving, right: approach)
  state: On Crosshill Road.
  marking: set 7
stopped (stop, right: approach)
  state: Stopped at the kerb.
  marking: set 8

## 3. crosshill-move-off (Moving off) | Crosshill Road, from the kerb
said: "Move off when you're ready, please." 0 m before the stop
map: Crosshill Road (60) -> Crosshill Road (60), goes ahead 0°
check (stop, right: wait) | who: cyclist, 21 m behind, on Crosshill Road, going the car's way, 4.8 s from the car's way
  state: Stopped at the kerb, in Park.
  marking: set 9, names Select Drive
clear (stop, right: go) | who: cyclist, 35 m ahead, on Crosshill Road, going the car's way, 0.0 s from the car's way
  state: Still at the kerb.
  marking: set 10, names Select Drive
?? names "Select Drive": not a road in this scene

## 4. cole-road-roundabout (Roundabout, ahead (first exit)) | Crosshill Road at the Cole Road roundabout, ahead on to Crosshill Road
said: "At the roundabout, take the first exit, please." 90 m before the stop
map: Crosshill Road (40) -> Crosshill Road (40), goes ahead -25°; roundabout at -3 m; passes Crosshill Road L 31 m
approach (stop, right: wait) | who: white car, 25 m right, on Cole Road, going right to left, 3.1 s from the car's way
  state: At the give way line of the roundabout.
  marking: set 37
clear (stop, right: go) | who: white car, 23 m ahead left, on (unnamed: secondary), going the car's way, 0.0 s from the car's way
  state: Still at the give way line.
  marking: set 38

## 5. crosshill-lights (Traffic lights, ahead) | Crosshill Road, the lights at the works entrance
said: "Follow the road ahead, please." 12 m before the stop
map: Crosshill Road (40) -> Crosshill Road (40), goes ahead 1°; lights at 27 m
approach (moving, right: wait)
  state: Approaching the lights on Crosshill Road. They are red.
  marking: set 39
clear (stop, right: go)
  state: At the stop line. The lights have turned green.
  marking: set 40

## 6. cadder-roundabout (Roundabout, turn right (second exit)) | Crosshill Road at the Cadder Roundabout, right on to Kirkintilloch Road
said: "At the roundabout, take the second exit, please." 94 m before the stop
map: Crosshill Road (40) -> Kirkintilloch Road (40), goes right 152°; roundabout at 9 m; ahead goes on: Kirkintilloch Road; passes Kirkintilloch Road L 73 m
approach (stop, right: wait) | who: grey car, 24 m right, on Kirkintilloch Road, going right to left, 3.0 s from the car's way
  state: At the give way line of the roundabout.
  marking: set 72
clear (stop, right: go) | who: grey car, 23 m ahead, on Cadder Roundabout, going the car's way, no longer meets the car's way
  state: Still at the give way line.
  marking: set 6

## 7. kirkintilloch-pedestrian (Pedestrian stepping out) | Kirkintilloch Road, someone stepping out
said: "Follow the road ahead, please." 12 m before the stop
map: Kirkintilloch Road (60) -> Kirkintilloch Road (60), goes ahead 0°
approach (moving, right: wait) | who: pedestrian, 50 m ahead, on Kirkintilloch Road, going left to right, 0.0 s from the car's way
  state: On Kirkintilloch Road.
  marking: set 3
held (stop, right: go) | who: pedestrian, 17 m ahead, on Kirkintilloch Road, going left to right, no longer meets the car's way
  state: Stopped short of where the pedestrian crossed.
  marking: set 4

## 8. torrance-roundabout (Roundabout, turn right (third exit)) | Kirkintilloch Road at the Torrance Roundabout, right on to Cole Road
said: "At the roundabout, take the third exit, please." 107 m before the stop
map: Kirkintilloch Road (60) -> Cole Road (60), goes right 144°; roundabout at 9 m; no road ahead; passes Kirkintilloch Road L 50 m, Cole Road L 62 m, Torrance Road L 16 m
approach (stop, right: wait) | who: blue car, 25 m right, on Torrance Roundabout, going right to left, 3.0 s from the car's way
  state: At the give way line of the roundabout.
  marking: set 36
clear (stop, right: go) | who: blue car, 23 m ahead, on Torrance Road, going the car's way, no longer meets the car's way
  state: Still at the give way line.
  marking: set 6
