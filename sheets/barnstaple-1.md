# barnstaple-1: Barnstaple route 1
8 scenarios, 4.1 km. Briefing: Barnstaple route 1: scenarios The car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are 

## 1. riverside-right (Emerging, right turn) | Leaving the test centre: the end of Benning Court, right on to Riverside Road
said: "At the end of the road, turn right, please." 47 m before the stop
map: Benning Court (?) -> Riverside Road (?), goes right 91°; no road ahead; passes Upcott Avenue L 28 m
approach (stop, right: wait) | who: white car, 32 m right, on Riverside Road, going right to left, 3.1 s from the car's way
  state: At the end of Benning Court, at the edge of Riverside Road.
  marking: set 1, names Riverside Road
clear (stop, right: go) | who: white car, 24 m left, on Riverside Road, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 2, names Riverside Road

## 2. riverside-pull-up (Pulling up on the left) | Riverside Road, on the straight
said: "Pull up on the left at a convenient place, please." 23 m before the stop
map: Riverside Road (?) -> Riverside Road (?), goes ahead 5°
approach (moving, right: approach)
  state: On Riverside Road.
  marking: set 7
stopped (stop, right: approach)
  state: Stopped at the kerb.
  marking: set 8
?? said only 23 m before the stop

## 3. riverside-move-off (Moving off) | Riverside Road, from the kerb
said: "Move off when you're ready, please." 0 m before the stop
map: Riverside Road (?) -> Riverside Road (?), goes ahead -2°; passes Pilland Way L 28 m; near: end of Pilland Way 28 m
check (stop, right: wait) | who: cyclist, 21 m behind, on Riverside Road, going the car's way, 4.6 s from the car's way
  state: Stopped at the kerb, in Park.
  marking: set 9, names Select Drive
clear (stop, right: go) | who: cyclist, 35 m ahead, on Riverside Road, going the car's way, 0.0 s from the car's way
  state: Still at the kerb.
  marking: set 10, names Select Drive
?? names "Select Drive": not a road in this scene

## 4. bypass-lights (Traffic lights, right turn) | the Western Bypass, right at the lights on to Braunton Road
said: "At the lights, turn right, please." 22 m before the stop
map: Barnstaple Western Bypass (30) -> Braunton Road (30), goes right 106°; lights at 17 m; signal crossing at 25 m, signal crossing at 35 m, signal crossing at 28 m, signal crossing at 28 m; no road ahead; passes Braunton Road L 49 m, Barnstaple Western Bypass R 57 m
approach (moving, right: wait)
  state: Approaching the lights on the Western Bypass. They are red.
  marking: set 16
clear (stop, right: go)
  state: At the stop line. The lights have turned green.
  marking: set 17
?? said only 22 m before the stop
?? names "Western Bypass": not a road in this scene

## 5. rolle-roundabout (Roundabout, turn left (first exit)) | Rolle Street at the Rolle Street roundabout, left on to Pilton Causeway
said: "At the roundabout, take the first exit, please." 74 m before the stop
map: Mills Way then Rolle Street (30) -> Pilton Causeway (30), goes left -96°; roundabout at 53 m; no road ahead; passes Pilton Causeway L 8 m, (unnamed: b3149) L 3 m, Rolle's Quay R -49 m
approach (stop, right: wait) | who: grey car, 20 m ahead right, on (unnamed: secondary), coming towards it, 2.3 s from the car's way
  state: At the give way line of the roundabout.
  marking: set 41
clear (stop, right: go) | who: grey car, 27 m left, on Pilton Causeway, going right to left, 0.0 s from the car's way
  state: Still at the give way line.
  marking: set 32

## 6. pilton-pedestrian (Pedestrian stepping out) | Pilton Quay, someone stepping out
said: "Follow the road ahead, please." 12 m before the stop
map: Pilton Quay (?) -> Pilton Quay (?), goes right 63°; no road ahead; passes Reform Street R 38 m
approach (moving, right: wait) | who: pedestrian, 50 m ahead, on Pilton Quay, coming towards it, 0.0 s from the car's way
  state: On Pilton Quay.
  marking: set 3
held (stop, right: go) | who: pedestrian, 15 m ahead right, on Pilton Quay, going left to right, no longer meets the car's way
  state: Stopped short of where the pedestrian crossed.
  marking: set 4
?? says ahead, the car goes right (63°)

## 7. braunton-lights (Traffic lights, right turn) | Fair View, right at the lights on to Braunton Road
said: "At the lights, turn right, please." 22 m before the stop
map: Fair View (?) -> Braunton Road (30), goes right 76°; lights at 27 m; no road ahead; passes Pottington Road L 38 m, Rolle Street L 38 m, Braunton Road R 38 m
approach (moving, right: wait)
  state: Approaching the lights on Fair View. They are red.
  marking: set 16
clear (stop, right: go)
  state: At the stop line. The lights have turned green.
  marking: set 17
?? said only 22 m before the stop

## 8. pilland-right (Emerging, right turn) | The end of Pilland Way, right on to Riverside Road
said: "At the end of the road, turn right, please." 73 m before the stop
map: Pilland Way (?) -> Riverside Road (?), goes right 95°; no road ahead; passes Riverside Road L 8 m
approach (stop, right: wait) | who: blue car, 32 m right, on Riverside Road, going right to left, 3.1 s from the car's way
  state: At the end of Pilland Way, at the edge of Riverside Road.
  marking: set 1, names Riverside Road
clear (stop, right: go) | who: blue car, 24 m left, on Riverside Road, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 2, names Riverside Road
