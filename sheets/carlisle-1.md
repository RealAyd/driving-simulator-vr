# carlisle-1: Carlisle route 1
8 scenarios, 3.1 km. Briefing: Carlisle route 1: scenarios The car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are ma

## 1. caldcotes-lights (Traffic lights, right turn) | Caldcotes, right at the lights on to Wigton Road
said: "At the roundabout, turn right, please." 37 m before the stop
map: Caldcotes (30) -> Wigton Road (30), goes right 135°; lights at 27 m; roundabout at 59 m; no road ahead; passes Church Street L 67 m, (unnamed: primary) R 65 m, Morton Street L 90 m, Hawick Street L 139 m
approach (moving, right: wait)
  state: Approaching the lights on Caldcotes. They are red.
  marking: set 16
clear (stop, right: go)
  state: At the stop line. The lights have turned green.
  marking: set 17

## 2. wigton-crossing (Pedestrian crossing) | Wigton Road, the signal crossing
said: "Follow the road ahead, please." 25 m before the stop
map: Wigton Road (30) -> Wigton Road (30), goes ahead 4°; lights at 42 m; signal crossing at 36 m; passes Ashley Street R 36 m
approach (moving, right: wait) | who: pedestrian, 45 m ahead, on Wigton Road, going left to right, 2.3 s from the car's way
  state: On Wigton Road, the crossing just ahead.
  marking: set 11
clear (stop, right: go) | who: pedestrian, 13 m ahead right, on Wigton Road, going left to right, no longer meets the car's way
  state: Still at the crossing.
  marking: set 12

## 3. wigton-pull-up (Pulling up on the left) | Wigton Road, on the straight
said: "Pull up on the left at a convenient place, please." 16 m before the stop
map: Wigton Road (30) -> Wigton Road (30), goes ahead 2°; passes Crummock Street L 4 m, Bower Street R 4 m; near: end of Crummock Street 4 m, end of Bower Street 4 m
approach (moving, right: approach)
  state: On Wigton Road.
  marking: set 75
stopped (stop, right: approach)
  state: Stopped at the kerb.
  marking: set 8
?? said only 16 m before the stop

## 4. wigton-move-off (Moving off) | Wigton Road, from the kerb
said: "Move off when you're ready, please." 0 m before the stop
map: Wigton Road (30) -> Wigton Road (30), goes ahead 7°; passes Bassenthwaite Street L 21 m; near: end of Crummock Street 21 m, end of Bower Street 21 m, end of Bassenthwaite Street 21 m
check (stop, right: wait) | who: cyclist, 21 m behind, on Crummock Street, going the car's way, 4.8 s from the car's way
  state: Stopped at the kerb, in Park.
  marking: set 9, names Select Drive
clear (stop, right: go) | who: cyclist, 35 m ahead, on Wigton Road, going the car's way, 0.0 s from the car's way
  state: Still at the kerb.
  marking: set 10, names Select Drive
?? names "Select Drive": not a road in this scene

## 5. balfour-turn (Right turn across oncoming traffic) | Wigton Road, right into Balfour Road
said: "Take the next road on the right, please." 35 m before the stop
map: Wigton Road (30) -> Balfour Road (?), goes right 83°; ahead goes on: Wigton Road; passes Balfour Road R 22 m
approach (stop, right: wait) | who: white car, 52 m ahead, on Wigton Road, coming towards it, 3.1 s from the car's way
  state: Waiting to turn right into Balfour Road.
  marking: set 13, names Wigton Road
clear (stop, right: go) | who: white car, 21 m behind, on Wigton Road, coming towards it, no longer meets the car's way
  state: Still waiting to turn right.
  marking: set 14, names Balfour Road, Check Balfour Road

## 6. raffles-pedestrian (Pedestrian stepping out) | Raffles Avenue, someone stepping out
said: "Follow the road ahead, please." 12 m before the stop
map: Raffles Avenue (?) -> Raffles Avenue (?), goes ahead -13°; passes (unnamed: residential) R 80 m, Ivory Close L 41 m, Creighton Avenue R 20 m
approach (moving, right: wait) | who: pedestrian, 50 m ahead, on Raffles Avenue, going left to right, 0.0 s from the car's way
  state: On Raffles Avenue.
  marking: set 3
held (stop, right: go) | who: pedestrian, 17 m ahead right, on Raffles Avenue, going left to right, no longer meets the car's way
  state: Stopped short of where the pedestrian crossed.
  marking: set 4

## 7. newtown-right (Emerging, right turn) | The end of Raffles Avenue, right on to Newtown Road
said: "At the end of the road, turn right, please." 70 m before the stop
map: Raffles Avenue (?) -> Newtown Road (30), goes right 91°; no road ahead; passes Newtown Road L 7 m, (unnamed: residential) L 48 m
approach (stop, right: wait) | who: grey car, 33 m right, on Newtown Road, going right to left, 3.0 s from the car's way
  state: At the end of Raffles Avenue, at the edge of Newtown Road.
  marking: set 1, names Newtown Road
clear (stop, right: go) | who: grey car, 24 m left, on Newtown Road, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 2, names Newtown Road

## 8. newtown-crossing (Pedestrian crossing) | Newtown Road, the signal crossing
said: "Follow the road ahead, please." 25 m before the stop
map: Newtown Road (30) -> Newtown Road (30), goes ahead 1°; lights at 41 m; signal crossing at 35 m; passes Granville Road R 32 m, (unnamed: secondary-link) L -16 m
approach (moving, right: wait) | who: pedestrian, 46 m ahead, on Newtown Road, going left to right, 2.3 s from the car's way
  state: On Newtown Road, the crossing just ahead.
  marking: set 11
clear (stop, right: go) | who: pedestrian, 12 m ahead right, on Newtown Road, going left to right, no longer meets the car's way
  state: Still at the crossing.
  marking: set 12
