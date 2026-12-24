# swansea-1: Swansea: Langdon Road and Fabian Way
8 scenarios, 3.5 km. Briefing: Swansea: Langdon Road and Fabian Way: scenarios The car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then co

## 1. langdon-right (Emerging, right turn) | Leaving the test centre: the end of the test centre's road, right on to Langdon Road
said: "At the end of the road, turn right, please." 42 m before the stop
map: (unnamed: unclassified) (?) -> Langdon Road (20), goes right 73°; no road ahead; passes Langdon Road L 8 m
approach (stop, right: wait) | who: white car, 35 m ahead right, on Langdon Road, going right to left, 3.1 s from the car's way
  state: At the end of the test centre's road, at the edge of Langdon Road.
  marking: set 1, names Langdon Road
clear (stop, right: go) | who: white car, 23 m left, on Langdon Road, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 2, names Langdon Road

## 2. langdon-roundabout (Roundabout, turn left (first exit)) | Langdon Road at the Langdon Road roundabout, left on to Fabian Way
said: "At the roundabout, take the first exit, please." 38 m before the stop
map: Langdon Road (20) -> (unnamed: unclassified) (30), goes left -83°; roundabout at -4 m; no road ahead; passes (unnamed: unclassified) L 20 m
approach (stop, right: wait) | who: grey car, 23 m ahead right, on Langdon Road, coming towards it, no longer meets the car's way
  state: At the give way line of the roundabout.
  marking: set 41
clear (stop, right: go) | who: grey car, 21 m behind, on Langdon Road, coming towards it, no longer meets the car's way
  state: Still at the give way line.
  marking: set 32
?? approach: waiting is right, but the grey car never comes to the car's way

## 3. fabian-lights (Traffic lights, ahead) | Fabian Way, the lights at Port Tennant Road
said: "Follow the road ahead, please." 73 m before the stop
map: Fabian Way (30) -> Fabian Way (30), goes ahead 7°; lights at 28 m; signal crossing at 31 m, signal crossing at 32 m; passes Port Tennant Road R 66 m, (unnamed: tertiary) L 54 m, (unnamed: tertiary-link) R 54 m
approach (moving, right: wait)
  state: Approaching the lights on Fabian Way. They are red.
  marking: set 39
clear (stop, right: go)
  state: At the stop line. The lights have turned green.
  marking: set 40

## 4. kings-road-lights (Traffic lights, left turn) | Fabian Way, left at the lights on to King's Road
said: "At the traffic lights, turn left, please." 125 m before the stop
map: Fabian Way (30) -> King's Road (?), goes left -105°; lights at 28 m; ahead goes on: Quay Parade; passes Quay Parade R 54 m
approach (moving, right: wait)
  state: Approaching the lights on Fabian Way. They are red.
  marking: set 45
clear (stop, right: go)
  state: At the stop line. The lights have turned green.
  marking: set 46

## 5. kings-road-roundabout (Roundabout, turn left (first exit)) | King's Road at the King's Road roundabout, left on to Langdon Road
said: "At the roundabout, take the first exit, please." 41 m before the stop
map: King's Road (?) -> Langdon Road (20), goes left -52°; roundabout at 30 m; no road ahead; passes Langdon Road L 98 m
approach (stop, right: wait) | who: blue car, 24 m right, on King's Road, going right to left, 3.0 s from the car's way
  state: At the give way line of the roundabout.
  marking: set 41
clear (stop, right: go) | who: blue car, 22 m ahead, on King's Road, going the car's way, 0.0 s from the car's way
  state: Still at the give way line.
  marking: set 32

## 6. langdon-pull-up (Pulling up on the left) | Langdon Road, on the straight
said: "Pull up on the left at a convenient place, please." 43 m before the stop
map: Langdon Road (?) -> Langdon Road (?), goes ahead 1°; passes Lamberts Road L -25 m; near: end of Lamberts Road 25 m
approach (moving, right: approach)
  state: On Langdon Road.
  marking: set 7
stopped (stop, right: approach)
  state: Stopped at the kerb.
  marking: set 8

## 7. langdon-move-off (Moving off) | Langdon Road, from the kerb
said: "Move off when you're ready, please." 0 m before the stop
map: Langdon Road (?) -> Langdon Road (?), goes ahead 0°
check (stop, right: wait) | who: cyclist, 21 m behind, on Langdon Road, going the car's way, 4.8 s from the car's way
  state: Stopped at the kerb, in Park.
  marking: set 9, names Select Drive
clear (stop, right: go) | who: cyclist, 35 m ahead, on Langdon Road, going the car's way, 0.0 s from the car's way
  state: Still at the kerb.
  marking: set 10, names Select Drive
?? names "Select Drive": not a road in this scene

## 8. centre-right (Right turn across oncoming traffic) | Langdon Road, right into the test centre's road
said: "Take the next road on the right, please." 55 m before the stop
map: Langdon Road (?) -> (unnamed: unclassified) (?), goes right 96°; ahead goes on: Langdon Road; passes (unnamed: unclassified) R 32 m, (unnamed: residential) L -31 m
approach (stop, right: wait) | who: red car, 59 m ahead, on Langdon Road, coming towards it, 3.2 s from the car's way
  state: Waiting to turn right into the test centre's road.
  marking: set 13, names Langdon Road
clear (stop, right: go) | who: red car, 22 m behind, on Langdon Road, coming towards it, no longer meets the car's way
  state: Still waiting to turn right.
  marking: set 74
