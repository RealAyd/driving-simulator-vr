# ballymena-1: Ballymena: Larne Road Link and Larne Road
8 scenarios, 3.7 km. Briefing: Ballymena: Larne Road Link and Larne Road: scenarios The car drives itself. At each scenario the scene stops: choose your observations and actions, in order, th

## 1. pennybridge-roundabout (Roundabout, turn left (first exit)) | Larne Road at the Larne Road roundabout, left on to Larne Road Link
said: "At the roundabout, take the first exit, please." 89 m before the stop
map: Pennybridge Industrial Estate then Larne Road (50) -> Larne Road Link (50), goes left -73°; lights at 40 m; signal crossing at 37 m; roundabout at -4 m; no road ahead; passes Larne Road Link L 15 m, (unnamed: tertiary) L -49 m, (unnamed: unclassified) R -71 m
approach (stop, right: wait) | who: white car, 25 m right, on Larne Road Link, going right to left, 3.0 s from the car's way
  state: At the give way line of the roundabout.
  marking: set 41
clear (stop, right: go) | who: white car, 22 m ahead, on Larne Road Link, going right to left, 0.0 s from the car's way
  state: Still at the give way line.
  marking: set 32

## 2. ballykeel-roundabout (Roundabout, ahead (first exit)) | Larne Road Link at the Ballykeel Roundabout, ahead on to Larne Road Link
said: "At the roundabout, take the first exit, please." 88 m before the stop
map: Larne Road Link (50) -> Larne Road Link (40), goes ahead 16°; roundabout at -9 m
approach (stop, right: wait) | who: grey car, 24 m right, on Ballykeel Roundabout, going right to left, 3.0 s from the car's way
  state: At the give way line of the roundabout.
  marking: set 37
clear (stop, right: go) | who: grey car, 22 m ahead, on Ballykeel Roundabout, going the car's way, 0.0 s from the car's way
  state: Still at the give way line.
  marking: set 38

## 3. link-lights (Traffic lights, ahead) | Larne Road Link, the lights at the retail park
said: "Follow the road ahead, please." 17 m before the stop
map: Larne Road Link (40) -> Larne Road Link (40), goes ahead -6°; lights at 27 m; passes (unnamed: unclassified) R 39 m
approach (moving, right: wait)
  state: Approaching the lights on Larne Road Link. They are red.
  marking: set 39
clear (stop, right: go)
  state: At the stop line. The lights have turned green.
  marking: set 40

## 4. bridge-street-lights (Traffic lights, ahead) | Bridge Street, the lights at North Road
said: "Follow the road ahead, please." 15 m before the stop
map: Larne Road Link (30) -> Bridge Street (30), goes left -61°; lights at 27 m; signal crossing at 31 m; ahead goes on: (unnamed: a26)
approach (moving, right: wait)
  state: Approaching the lights on Bridge Street. They are red.
  marking: set 39
clear (stop, right: go)
  state: At the stop line. The lights have turned green.
  marking: set 40
?? says ahead, the car goes left (-61°)

## 5. larne-road-crossing (Pedestrian crossing) | Larne Road, the signal crossing
said: "Follow the road ahead, please." 20 m before the stop
map: Larne Road (30) -> Larne Road (30), goes ahead -4°; lights at 42 m; signal crossing at 36 m; passes Casement Street L 35 m, Douglas Terrace R -11 m
approach (moving, right: wait) | who: pedestrian, 46 m ahead, on Larne Road, going left to right, 2.3 s from the car's way
  state: On Larne Road, the crossing just ahead.
  marking: set 11
clear (stop, right: go) | who: pedestrian, 12 m ahead right, on Larne Road, going left to right, no longer meets the car's way
  state: Still at the crossing.
  marking: set 12

## 6. larne-road-pull-up (Pulling up on the left) | Larne Road, on the straight
said: "Pull up on the left at a convenient place, please." 35 m before the stop
map: Larne Road (30) -> Larne Road (30), goes ahead -1°
approach (moving, right: approach)
  state: On Larne Road.
  marking: set 7
stopped (stop, right: approach)
  state: Stopped at the kerb.
  marking: set 8

## 7. larne-road-move-off (Moving off) | Larne Road, from the kerb
said: "Move off when you're ready, please." 0 m before the stop
map: Larne Road (30) -> Larne Road (30), goes ahead -2°
check (stop, right: wait) | who: cyclist, 21 m behind, on Larne Road, going the car's way, 4.9 s from the car's way
  state: Stopped at the kerb, in Park.
  marking: set 9, names Select Drive
clear (stop, right: go) | who: cyclist, 34 m ahead, on Larne Road, going the car's way, 0.0 s from the car's way
  state: Still at the kerb.
  marking: set 10, names Select Drive
?? names "Select Drive": not a road in this scene

## 8. pennybridge-turn (Right turn across oncoming traffic) | Larne Road, right into Pennybridge Industrial Estate
said: "Take the next road on the right, please." 37 m before the stop
map: Larne Road then (unnamed: tertiary) (30) -> Pennybridge Industrial Estate (30), goes right 82°; ahead goes on: (unnamed: tertiary); passes Pennybridge Industrial Estate R 28 m, Larne Road L 29 m, (unnamed: unclassified) L 49 m
approach (stop, right: wait) | who: blue car, 60 m ahead, on (unnamed: tertiary), coming towards it, 3.3 s from the car's way
  state: Waiting to turn right into Pennybridge Industrial Estate.
  marking: set 13, names Larne Road
clear (stop, right: go) | who: blue car, 21 m behind, on Larne Road, coming towards it, no longer meets the car's way
  state: Still waiting to turn right.
  marking: set 14
