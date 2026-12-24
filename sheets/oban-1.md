# oban-1: Oban: Soroba Road and Glenshellach Road
8 scenarios, 2.9 km. Briefing: Oban: Soroba Road and Glenshellach Road: scenarios The car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then

## 1. albany-pull-up (Pulling up on the left) | Albany Street, on the straight
said: "Pull up on the left at a convenient place, please." 40 m before the stop
map: Albany Street (30) -> Albany Street (30), goes ahead 6°
approach (moving, right: approach)
  state: On Albany Street.
  marking: set 7
stopped (stop, right: approach)
  state: Stopped at the kerb.
  marking: set 8

## 2. albany-move-off (Moving off) | Albany Street, from the kerb
said: "Move off when you're ready, please." 0 m before the stop
map: Albany Street (30) -> Albany Street (30), goes ahead -1°
check (stop, right: wait) | who: cyclist, 21 m behind, on Albany Street, going the car's way, 3.2 s from the car's way
  state: Stopped at the kerb, in Park.
  marking: set 9, names Select Drive
clear (stop, right: go) | who: cyclist, 35 m ahead, on Albany Street, going the car's way, 0.0 s from the car's way
  state: Still at the kerb.
  marking: set 10, names Select Drive
?? names "Select Drive": not a road in this scene

## 3. argyll-roundabout (Roundabout, turn right (third exit)) | Shore Street at the Argyll Square roundabout, right on to Combie Street
said: "At the roundabout, take the third exit, please." 102 m before the stop
map: Shore Street (30) -> Argyll Square (30), goes ahead 26°; roundabout at 24 m; passes Station Road L 16 m, Campbell Street R -91 m, Aird's Place L 38 m
approach (stop, right: wait) | who: white car, 27 m ahead right, on Argyll Square, coming towards it, 3.0 s from the car's way
  state: At the give way line of the roundabout.
  marking: set 36
clear (stop, right: go) | who: white car, 19 m left, on Station Road, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 6

## 4. combie-crossing (Pedestrian crossing) | Combie Street, the signal crossing
said: "Follow the road ahead, please." 25 m before the stop
map: Combie Street (30) -> Combie Street (30), goes ahead 21°; lights at 41 m; signal crossing at 38 m; passes Market Street R -16 m
approach (moving, right: wait) | who: pedestrian, 46 m ahead, on Combie Street, going left to right, 2.3 s from the car's way
  state: On Combie Street, the crossing just ahead.
  marking: set 11
clear (stop, right: go) | who: pedestrian, 12 m ahead right, on Combie Street, going left to right, no longer meets the car's way
  state: Still at the crossing.
  marking: set 12

## 5. lynn-lights (Traffic lights, right turn) | Soroba Road, right at the lights on to Lynn Road
said: "At the lights, turn right, please." 20 m before the stop
map: Soroba Road (30) -> Lynn Road (?), goes right 114°; lights at 28 m; no road ahead; passes Lynn Road R 52 m, Miller Road L 1 m
approach (moving, right: wait)
  state: Approaching the lights on Soroba Road. They are red.
  marking: set 16
clear (stop, right: go)
  state: At the stop line. The lights have turned green.
  marking: set 17
?? said only 20 m before the stop

## 6. glenshellach-right (Emerging, right turn) | The end of Lochavullin Road, right on to Glenshellach Road
said: "At the end of the road, turn right, please." 110 m before the stop
map: Lochavullin Road then Lochavulin Road (?) -> Glenshellach Road (?), goes right 56°; no road ahead; passes Lochavulin Road L -13 m, (unnamed: unclassified) L -57 m
approach (stop, right: wait) | who: grey car, 33 m right, on Glenshellach Road, going right to left, 3.3 s from the car's way
  state: At the end of Lochavullin Road, at the edge of Glenshellach Road.
  marking: set 1, names Glenshellach Road
clear (stop, right: go) | who: grey car, 24 m left, on Glenshellach Road, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 2, names Glenshellach Road
?? says "end of the road": the car turns off before it, at Lochavulin Road

## 7. glenshellach-pedestrian (Pedestrian stepping out) | Glenshellach Road, someone stepping out
said: "Follow the road ahead, please." 12 m before the stop
map: Glenshellach Road (?) -> Glenshellach Terrace (?), goes right 70°; no road ahead; passes Dunuaran Road L 55 m, Glenmore Road L 32 m
approach (moving, right: wait) | who: pedestrian, 46 m ahead, on Glenshellach Terrace, coming towards it, 0.0 s from the car's way
  state: On Glenshellach Road.
  marking: set 3
held (stop, right: go) | who: pedestrian, 16 m ahead right, on Glenshellach Terrace, going left to right, no longer meets the car's way
  state: Stopped short of where the pedestrian crossed.
  marking: set 4
?? says ahead, the car goes right (70°)

## 8. high-street-left (Emerging, left turn) | The end of High Street, left on to Argyll Square
said: "At the end of the road, turn left, please." 95 m before the stop
map: High Street (?) -> Argyll Square (30), goes left -113°; roundabout at 35 m; no road ahead; passes Argyll Square R 6 m
approach (stop, right: wait) | who: blue car, 29 m ahead right, on Combie Street, going right to left, 3.0 s from the car's way
  state: At the end of High Street, at the edge of Argyll Square.
  marking: set 34, names Argyll Square
clear (stop, right: go) | who: blue car, 29 m left, on Argyll Square, going right to left, 0.0 s from the car's way
  state: Still at the give way line.
  marking: set 35, names Argyll Square
