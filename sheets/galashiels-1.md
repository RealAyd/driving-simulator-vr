# galashiels-1: Galashiels: Abbotsford Road, Melrose Road and Currie Road
8 scenarios, 3.1 km. Briefing: Galashiels, Abbotsford Road, Melrose Road and Currie Road: scenarios The car drives itself. At each scenario the scene stops: choose your observations and actio

## 1. abbotsford-right (Emerging, right turn) | The end of Thornbank Street, right on to Abbotsford Road
said: "At the end of the road, turn right, please." 56 m before the stop
map: Thornbank Street (20) -> Abbotsford Road (20), goes right 88°; no road ahead
approach (stop, right: wait) | who: white car, 32 m right, on Abbotsford Road, going right to left, 3.3 s from the car's way
  state: At the end of Thornbank Street, at the edge of Abbotsford Road.
  marking: set 68, names Abbotsford Road
clear (stop, right: go) | who: white car, 34 m left, on Abbotsford Road, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 69, names Abbotsford Road

## 2. paton-roundabout (Roundabout, ahead (second exit)) | Braw Lads Brae at the Paton Street Roundabout, the second exit, over the bridge towards the Gala Water Roundabout
said: "At the roundabout, take the second exit, please." 66 m before the stop
map: Braw Lads Brae (20) -> A7 (20), goes ahead 13°; roundabout at 2 m; passes A7 L 35 m, Paton Street Roundabout L 2 m, Paton Street L 19 m
approach (stop, right: wait) | who: black car, 24 m right, on Huddersfield Street, going right to left, 2.9 s from the car's way
  state: At the give way line of the Paton Street Roundabout.
  marking: set 87, names Paton Street, Huddersfield Street
clear (stop, right: go) | who: black car, 27 m ahead left, on Paton Street, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 88, names Paton Street

## 3. station-brae-roundabout (Roundabout, turn right (second exit)) | Currie Road at the Station Brae Roundabout, the second exit, on to Station Brae
said: "At the roundabout, take the second exit, please." 66 m before the stop
map: Currie Road (20) -> Station Brae (20), goes right 137°; roundabout at 2 m; no road ahead; passes Station Brae L 50 m, Station Brae Roundabout R 56 m, Currie Road L 32 m, Station Brae Roundabout L 2 m
approach (stop, right: wait) | who: blue car, 23 m right, on Station Brae, going right to left, 2.8 s from the car's way
  state: At the give way line of the Station Brae Roundabout.
  marking: set 89, names Station Brae
clear (stop, right: go) | who: blue car, 26 m ahead, on Currie Road, going the car's way, no longer meets the car's way
  state: Still at the give way line.
  marking: set 90

## 4. melrose-pull-up (Pulling up on the left) | Melrose Road, on the straight
said: "Pull up on the left at a convenient place, please." 70 m before the stop
map: Melrose Road (20) -> Melrose Road (20), goes ahead -1°
approach (moving, right: approach)
  state: On Melrose Road.
  marking: set 7
stopped (stop, right: approach)
  state: Stopped at the kerb.
  marking: set 8

## 5. melrose-move-off (Moving off) | Melrose Road, from the kerb
said: "Move off when you're ready, please." 0 m before the stop
map: Melrose Road (20) -> Melrose Road (20), goes ahead 0°
check (stop, right: wait) | who: cyclist, 21 m behind, on Melrose Road, going the car's way, 4.8 s from the car's way
  state: Stopped at the kerb, in Park.
  marking: set 9, names Select Drive
clear (stop, right: go) | who: cyclist, 38 m ahead, on Melrose Road, going the car's way, no longer meets the car's way
  state: Still at the kerb.
  marking: set 10, names Select Drive
?? names "Select Drive": not a road in this scene

## 6. glenfield-right (Emerging, right turn) | The end of Glenfield Crescent, right on to Glenfield Road West
said: "At the end of the road, turn right, please." 72 m before the stop
map: Glenfield Crescent (20) -> Glenfield Road West (20), goes right 117°; no road ahead; passes Glenfield Avenue L -33 m, Glenfield Road East L 5 m
approach (stop, right: wait) | who: silver car, 45 m right, on Glenfield Road West, going right to left, 2.3 s from the car's way
  state: At the end of Glenfield Crescent, at the edge of Glenfield Road West.
  marking: set 68, names Glenfield Road
clear (stop, right: go) | who: silver car, 21 m ahead left, on Glenfield Road East, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 69, names Glenfield Road
?? names "Glenfield Road": not a road in this scene

## 7. currie-pedestrian (Pedestrian stepping out) | Currie Road, someone stepping out
said: "Follow the road ahead, please." 26 m before the stop
map: Currie Road (20) -> Currie Road (20), goes ahead 2°
approach (moving, right: wait) | who: pedestrian, 45 m ahead, on Currie Road, going right to left, 3.8 s from the car's way
  state: On Currie Road.
  marking: set 3
held (stop, right: go) | who: pedestrian, 17 m ahead, on Currie Road, going right to left, no longer meets the car's way
  state: Stopped short of where the pedestrian crossed.
  marking: set 4

## 8. gala-water-roundabout (Roundabout, left turn) | Currie Road at the Gala Water Roundabout, first exit, over the bridge
said: "At the roundabout, take the first exit, please." 66 m before the stop
map: Currie Road (20) -> A7 (20), goes left -117°; roundabout at 1 m; no road ahead; passes A7 L 15 m
approach (stop, right: wait) | who: grey car, 21 m right, on Gala Water Roundabout, coming towards it, 3.1 s from the car's way
  state: At the give way line of the Gala Water Roundabout.
  marking: set 91, names Currie Road
clear (stop, right: go) | who: grey car, 27 m ahead left, on A7, going right to left, 0.0 s from the car's way
  state: Still at the give way line.
  marking: set 92
