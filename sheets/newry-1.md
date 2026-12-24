# newry-1: Newry: Crieve Road and Windsor Hill
8 scenarios, 4.2 km. Briefing: Newry: Crieve Road and Windsor Hill: scenarios The car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then con

## 1. hilltown-roundabout (Roundabout, ahead (second exit)) | Rathfriland Road at the Hilltown Road roundabout, ahead on to Hilltown Road
said: "At the roundabout, take the second exit, please." 70 m before the stop
map: Rathfriland Road (40) -> Hilltown Road (40), goes ahead -2°; roundabout at 1 m; passes (unnamed: a25) R 5 m, Rathfriland Road L 20 m, Hilltown Road L 37 m
approach (stop, right: wait) | who: white car, 27 m ahead right, on Ardfreelin, going right to left, 3.0 s from the car's way
  state: At the give way line of the roundabout.
  marking: set 37
clear (stop, right: go) | who: white car, 22 m ahead left, on Rathfriland Road, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 38

## 2. crieve-turn (Right turn across oncoming traffic) | the B8, right into Crieve Road
said: "Take the next road on the right, please." 66 m before the stop
map: (unnamed: b8) (60) -> Crieve Road (?), goes right 135°; no road ahead; passes Crieve Road R 23 m
approach (stop, right: wait) | who: grey car, 54 m ahead, on (unnamed: b8), coming towards it, 3.2 s from the car's way
  state: Waiting to turn right into Crieve Road.
  marking: set 97
clear (stop, right: go) | who: grey car, 21 m behind, on (unnamed: b8), coming towards it, no longer meets the car's way
  state: Still waiting to turn right.
  marking: set 14, names Crieve Road, Check Crieve Road

## 3. crieve-roundabout (Roundabout, ahead (second exit)) | Crieve Road at the Monkshill Road roundabout, ahead on to Crieve Road
said: "At the roundabout, take the second exit, please." 79 m before the stop
map: Crieve Road (?) -> Crieve Road (30), goes ahead -20°; roundabout at 0 m; passes Monkshill Road L 15 m, Fort Hill Road L -64 m, (unnamed: unclassified) L 6 m, Cairn Hill R 250 m
approach (stop, right: wait) | who: blue car, 26 m ahead right, on (unnamed: residential), going right to left, 3.0 s from the car's way
  state: At the give way line of the roundabout.
  marking: set 37
clear (stop, right: go) | who: blue car, 21 m ahead left, on Monkshill Road, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 38

## 4. crieve-pull-up (Pulling up on the left) | Crieve Road, on the straight
said: "Pull up on the left at a convenient place, please." 30 m before the stop
map: Crieve Road (30) -> Crieve Road (30), goes right 31°; no road ahead
approach (moving, right: approach)
  state: On Crieve Road.
  marking: set 7
stopped (stop, right: approach)
  state: Stopped at the kerb.
  marking: set 8
?? approach: needs signal-left, the car goes right
?? stopped: needs signal-off, the car goes right

## 5. crieve-move-off (Moving off) | Crieve Road, from the kerb
said: "Move off when you're ready, please." 0 m before the stop
map: Crieve Road (30) -> Crieve Road (30), goes ahead 26°
check (stop, right: wait) | who: cyclist, 21 m behind, on Crieve Road, going the car's way, 3.1 s from the car's way
  state: Stopped at the kerb, in Park.
  marking: set 9, names Select Drive
clear (stop, right: go) | who: cyclist, 35 m ahead, on Crieve Road, going the car's way, 0.0 s from the car's way
  state: Still at the kerb.
  marking: set 10, names Select Drive
?? names "Select Drive": not a road in this scene

## 6. rathfriland-pedestrian (Pedestrian stepping out) | Rathfriland Road, someone stepping out
said: "Follow the road ahead, please." 12 m before the stop
map: Rathfriland Road (30) -> Windsor Hill (30), goes ahead 18°; passes Fullerton Road L 195 m, Dora Avenue R 69 m
approach (moving, right: wait) | who: pedestrian, 50 m ahead, on Rathfriland Road, going left to right, 0.0 s from the car's way
  state: On Rathfriland Road.
  marking: set 3
held (stop, right: go) | who: pedestrian, 17 m ahead, on Rathfriland Road, going left to right, no longer meets the car's way
  state: Stopped short of where the pedestrian crossed.
  marking: set 4

## 7. talbot-right (Emerging, right turn) | The end of Talbot Street, right on to Windsor Hill
said: "At the end of the road, turn right, please." 60 m before the stop
map: Talbot Street (30) -> Windsor Hill (30), goes right 93°; no road ahead; passes Windsor Hill R 8 m, Sandys Street L 8 m
approach (stop, right: wait) | who: red car, 35 m right, on Windsor Hill, going right to left, 3.6 s from the car's way
  state: At the end of Talbot Street, at the edge of Windsor Hill.
  marking: set 1, names Windsor Hill
clear (stop, right: go) | who: red car, 25 m ahead, on Sandys Street, going the car's way, no longer meets the car's way
  state: Still at the give way line.
  marking: set 2, names Windsor Hill

## 8. rathfriland-lights (Traffic lights, ahead) | Rathfriland Road, the lights at the school
said: "Follow the road ahead, please." 18 m before the stop
map: Rathfriland Road (30) -> Rathfriland Road (30), goes ahead 8°; lights at 28 m; signal crossing at 30 m; passes Upper Damolly Road L 46 m
approach (moving, right: wait)
  state: Approaching the lights on Rathfriland Road. They are red.
  marking: set 39
clear (stop, right: go)
  state: At the stop line. The lights have turned green.
  marking: set 40
