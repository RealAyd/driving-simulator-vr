# penzance-1: Penzance: Alverton Road and New Road
8 scenarios, 4.5 km. Briefing: Penzance: Alverton Road and New Road: scenarios The car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then co

## 1. alverton-zebra (Zebra crossing) | Alverton Road, the zebra crossing
said: "Follow the road ahead, please." 28 m before the stop
map: Alverton Road (?) -> Buriton Row (?), goes right 80°; no road ahead; passes Buriton Row R 61 m
approach (moving, right: wait) | who: pedestrian, 51 m ahead, on Alverton Road, going left to right, 3.8 s from the car's way
  state: On Alverton Road, the crossing just ahead.
  marking: set 42
clear (stop, right: go) | who: pedestrian, 11 m ahead right, on Alverton Road, going left to right, no longer meets the car's way
  state: Still at the crossing.
  marking: set 43
?? says ahead, the car goes right (80°)

## 2. alverton-mini (Mini-roundabout, ahead) | Alverton Road at the mini-roundabout, ahead on to Alverton Road
said: "At the mini-roundabout, follow the road ahead, please." 83 m before the stop
map: Alverton Road (?) -> Alverton Road (?), goes ahead 14°; mini at 13 m
approach (stop, right: wait) | who: white car, 33 m ahead, on Alverton Road, coming towards it, 3.0 s from the car's way
  state: At the give way line of the mini-roundabout.
  marking: set 76
clear (stop, right: go) | who: white car, 23 m ahead left, on Alexandra Road, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 38

## 3. alverton-pull-up (Pulling up on the left) | Alverton Road, on the straight
said: "Pull up on the left at a convenient place, please." 21 m before the stop
map: Alverton Road (?) -> Alverton Road (?), goes ahead -19°; near: end of Castle Horneck Road 28 m
approach (moving, right: approach)
  state: On Alverton Road.
  marking: set 7
stopped (stop, right: approach)
  state: Stopped at the kerb.
  marking: set 8
?? said only 21 m before the stop

## 4. alverton-move-off (Moving off) | Alverton Road, from the kerb
said: "Move off when you're ready, please." 0 m before the stop
map: Alverton Road (?) -> Alverton Road (?), goes ahead 8°
check (stop, right: wait) | who: cyclist, 21 m behind, on Alverton Road, going the car's way, 5.1 s from the car's way
  state: Stopped at the kerb, in Park.
  marking: set 9, names Select Drive
clear (stop, right: go) | who: cyclist, 35 m ahead, on Alverton Road, going the car's way, 0.0 s from the car's way
  state: Still at the kerb.
  marking: set 10, names Select Drive
?? names "Select Drive": not a road in this scene

## 5. new-right (Emerging, right turn) | The end of Lidden Road, right on to New Road
said: "At the end of the road, turn right, please." 82 m before the stop
map: Lidden Road (20) -> New Road (30), goes right 89°; no road ahead; passes New Road R 7 m
approach (stop, right: wait) | who: grey car, 35 m right, on New Road, going right to left, 3.3 s from the car's way
  state: At the end of Lidden Road, at the edge of New Road.
  marking: set 1, names New Road
clear (stop, right: go) | who: grey car, 22 m left, on New Road, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 2, names New Road

## 6. new-lights (Traffic lights, left turn) | Carne Road, left at the lights on to New Road
said: "At the lights, turn left, please." 24 m before the stop
map: Carne Road (?) -> New Road (30), goes left -76°; lights at 27 m; signal crossing at 34 m; no road ahead; passes (unnamed: tertiary) R 36 m, (unnamed: residential) R 8 m, New Road L 36 m
approach (moving, right: wait)
  state: Approaching the lights on Carne Road. They are red.
  marking: set 45
clear (stop, right: go)
  state: At the stop line. The lights have turned green.
  marking: set 46
?? said only 24 m before the stop

## 7. alexandra-roundabout (Roundabout, turn left (first exit)) | Western Promenade Road at the roundabout, left on to Alexandra Road
said: "At the roundabout, take the first exit, please." 99 m before the stop
map: Western Promenade Road (20) -> Alexandra Road (?), goes left -92°; zebra crossing at 28 m; roundabout at 3 m; no road ahead; passes Alexandra Road L 13 m, (unnamed: tertiary) R 3 m
approach (stop, right: wait) | who: blue car, 27 m ahead right, on Marine Terrace, coming towards it, 3.1 s from the car's way
  state: At the give way line of the roundabout.
  marking: set 41
clear (stop, right: go) | who: blue car, 24 m ahead left, on Alexandra Road, going right to left, 0.0 s from the car's way
  state: Still at the give way line.
  marking: set 32

## 8. trewithen-right (Right turn across oncoming traffic) | Alexandra Road, right into Trewithen Road
said: "Take the next road on the right, please." 82 m before the stop
map: Alexandra Road (?) -> Trewithen Road (?), goes right 49°; ahead goes on: Alexandra Road
approach (stop, right: wait) | who: red car, 42 m ahead, on Alexandra Road, coming towards it, 3.2 s from the car's way
  state: Waiting to turn right into Trewithen Road.
  marking: set 13, names Alexandra Road
clear (stop, right: go) | who: red car, 21 m behind, on Alexandra Road, coming towards it, no longer meets the car's way
  state: Still waiting to turn right.
  marking: set 14, names Trewithen Road, Check Trewithen Road
