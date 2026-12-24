# slough-london-1: Slough: Langley Road and London Road
8 scenarios, 6.0 km. Briefing: Slough: Langley Road and London Road: scenarios The car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then co

## 1. station-right (Emerging, right turn) | Leaving the test centre: the end of Waterside Drive, right on to Station Road
said: "At the end of the road, turn right, please." 72 m before the stop
map: Waterside Drive (?) -> Station Road (30), goes right 80°; no road ahead; passes Waterside Drive R 36 m
approach (stop, right: wait) | who: white car, 35 m right, on Station Road, going right to left, 3.3 s from the car's way
  state: At the end of Waterside Drive, at the edge of Station Road.
  marking: set 1, names Station Road
clear (stop, right: go) | who: white car, 23 m left, on Station Road, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 2, names Station Road

## 2. langley-lights (Traffic lights, right turn) | Station Road, right at the lights on to Langley Road
said: "At the traffic lights, turn right, please." 71 m before the stop
map: Station Road (20) -> Langley Road (20), goes right 89°; lights at 27 m; signal crossing at 30 m, signal crossing at 32 m; no road ahead; passes High Street L 52 m, Langley Road R 47 m, Langley Road R 22 m
approach (moving, right: wait)
  state: Approaching the lights on Station Road. They are red.
  marking: set 16
clear (stop, right: go)
  state: At the stop line. The lights have turned green.
  marking: set 17

## 3. spencer-roundabout (Roundabout, ahead (second exit)) | Langley Road at the Spencer Road roundabout, ahead on to Langley Road
said: "At the roundabout, take the second exit, please." 64 m before the stop
map: Langley Road (20) -> Langley Road (20), goes ahead 2°; zebra crossing at -12 m; roundabout at 1 m; passes Spencer Road L 19 m, Langley Road L 32 m, (unnamed: tertiary) R 5 m
approach (stop, right: wait) | who: grey car, 26 m ahead right, on Kenyon Way, going right to left, 3.0 s from the car's way
  state: At the give way line of the roundabout.
  marking: set 37
clear (stop, right: go) | who: grey car, 23 m ahead left, on Spencer Road, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 38

## 4. langley-pull-up (Pulling up on the left) | Langley Road, on the straight
said: "Pull up on the left at a convenient place, please." 45 m before the stop
map: Langley Road (?) -> Langley Road (?), goes ahead -6°; near: bus stop St Mary's Road 7 m
approach (moving, right: approach)
  state: On Langley Road.
  marking: set 7
stopped (stop, right: approach)
  state: Stopped at the kerb.
  marking: set 8

## 5. langley-move-off (Moving off) | Langley Road, from the kerb
said: "Move off when you're ready, please." 0 m before the stop
map: Langley Road (?) -> Langley Road (?), goes ahead 7°; near: bus stop St Mary's Road 26 m
check (stop, right: wait) | who: cyclist, 21 m behind, on Langley Road, going the car's way, 4.9 s from the car's way
  state: Stopped at the kerb, in Park.
  marking: set 9, names Select Drive
clear (stop, right: go) | who: cyclist, 35 m ahead, on Langley Road, going the car's way, 0.0 s from the car's way
  state: Still at the kerb.
  marking: set 10, names Select Drive
?? names "Select Drive": not a road in this scene

## 6. trelawney-zebra (Zebra crossing) | Trelawney Avenue, the zebra crossing
said: "Follow the road ahead, please." 25 m before the stop
map: Trelawney Avenue (?) -> Trelawney Avenue (?), goes ahead -1°; zebra crossing at 37 m; passes Mortimer Road L 62 m
approach (moving, right: wait) | who: pedestrian, 51 m ahead, on Trelawney Avenue, going left to right, 2.3 s from the car's way
  state: On Trelawney Avenue, the crossing just ahead.
  marking: set 42
clear (stop, right: go) | who: pedestrian, 12 m ahead right, on Trelawney Avenue, going left to right, no longer meets the car's way
  state: Still at the crossing.
  marking: set 43

## 7. high-street-lights (Traffic lights, left turn) | London Road, left at the lights on to High Street
said: "At the traffic lights, turn left, please." 64 m before the stop
map: London Road (30) -> High Street (30), goes left -100°; lights at 28 m; signal crossing at 12 m; ahead goes on: London Road; passes High Street R 34 m
approach (moving, right: wait)
  state: Approaching the lights on London Road. They are red.
  marking: set 45
clear (stop, right: go)
  state: At the stop line. The lights have turned green.
  marking: set 46

## 8. waterside-left (Left turn, someone crossing the side road) | Station Road, left into Waterside Drive
said: "Take the next road on the left, please." 34 m before the stop
map: Station Road (30) -> Waterside Drive (?), goes left -84°; ahead goes on: Station Road; passes Waterside Drive L 9 m, Waterside Drive L -17 m
approach (stop, right: wait) | who: pedestrian, 16 m ahead left, on Waterside Drive, coming towards it, 0.0 s from the car's way
  state: Waiting to turn left into Waterside Drive.
  marking: set 44, names Waterside Drive
clear (stop, right: go) | who: pedestrian, 14 m ahead left, on Waterside Drive, coming towards it, no longer meets the car's way
  state: Still waiting to turn left.
  marking: set 103, names Waterside Drive
