# fraserburgh-1: Fraserburgh: South Harbour Road and Commerce Street
8 scenarios, 5.4 km. Briefing: Fraserburgh: South Harbour Road and Commerce Street: scenarios The car drives itself. At each scenario the scene stops: choose your observations and actions, in

## 1. mid-lights (Traffic lights, ahead) | Broad Street, the lights at Mid Street
said: "Follow the road ahead, please." 128 m before the stop
map: Kirk Brae then Broad Street (30) -> Broad Street (30), goes ahead -12°; lights at 27 m; passes Broad Street L -37 m, High Street R -37 m, Mid Street R 37 m, North Braeheads R -94 m
approach (moving, right: wait)
  state: Approaching the lights on Broad Street. They are red.
  marking: set 39
clear (stop, right: go)
  state: At the stop line. The lights have turned green.
  marking: set 40

## 2. commerce-pull-up (Pulling up on the left) | Commerce Street, on the straight
said: "Pull up on the left at a convenient place, please." 21 m before the stop
map: Commerce Street (30) -> Commerce Street (30), goes ahead 1°
approach (moving, right: approach)
  state: On Commerce Street.
  marking: set 7
stopped (stop, right: approach)
  state: Stopped at the kerb.
  marking: set 8
?? said only 21 m before the stop

## 3. commerce-move-off (Moving off) | Commerce Street, from the kerb
said: "Move off when you're ready, please." 0 m before the stop
map: Commerce Street (30) -> Commerce Street (30), goes ahead 3°
check (stop, right: wait) | who: cyclist, 21 m behind, on Commerce Street, going the car's way, 5.1 s from the car's way
  state: Stopped at the kerb, in Park.
  marking: set 9, names Select Drive
clear (stop, right: go) | who: cyclist, 35 m ahead, on Commerce Street, going the car's way, 0.0 s from the car's way
  state: Still at the kerb.
  marking: set 10, names Select Drive
?? names "Select Drive": not a road in this scene

## 4. dalrymple-right (Emerging, right turn) | The end of Commerce Street, right on to Dalrymple Street
said: "At the end of the road, turn right, please." 68 m before the stop
map: Commerce Street (30) -> Dalrymple Street (30), goes right 80°; no road ahead; passes Seaforth Street R -51 m, Shore Street L 7 m, Harbour Road L 19 m, Dalrymple Street R 7 m, Broad Street L -51 m
approach (stop, right: wait) | who: white car, 35 m right, on Dalrymple Street, going right to left, 3.3 s from the car's way
  state: At the end of Commerce Street, at the edge of Dalrymple Street.
  marking: set 1, names Dalrymple Street
clear (stop, right: go) | who: white car, 22 m left, on Shore Street, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 2, names Dalrymple Street

## 5. seaforth-left (Emerging, left turn) | The end of Station Brae, left on to Seaforth Street
said: "At the end of the road, turn left, please." 48 m before the stop
map: Station Brae (30) -> Victoria Street (30), goes ahead -7°; passes Seaforth Street R 6 m
approach (stop, right: wait) | who: grey car, 29 m right, on Seaforth Street, going right to left, 3.0 s from the car's way
  state: At the end of Station Brae, at the edge of Seaforth Street.
  marking: set 34, names Seaforth Street
clear (stop, right: go) | who: grey car, 30 m left, on Seaforth Street, going right to left, 0.0 s from the car's way
  state: Still at the give way line.
  marking: set 35, names Seaforth Street
?? says left, the car goes ahead (-7°)

## 6. moray-right (Right turn across oncoming traffic) | Gallowhill Road, right into Moray Road
said: "Take the next road on the right, please." 88 m before the stop
map: Gallowhill Road (30) -> Moray Road (?), goes right 90°; ahead goes on: Gallowhill Road; passes Moray Road R 6 m, Viewfield Road L 6 m
approach (stop, right: wait) | who: blue car, 38 m ahead, on Gallowhill Road, coming towards it, 3.2 s from the car's way
  state: Waiting to turn right into Moray Road.
  marking: set 13, names Gallowhill Road
clear (stop, right: go) | who: blue car, 21 m behind, on Gallowhill Road, coming towards it, no longer meets the car's way
  state: Still waiting to turn right.
  marking: set 14, names Moray Road, Check Moray Road

## 7. high-crossing (Pedestrian crossing) | High Street, the signal crossing
said: "Follow the road ahead, please." 34 m before the stop
map: College Bounds (30) -> High Street (30), goes ahead 9°; lights at 40 m; signal crossing at 35 m; passes Charlotte Lane R -27 m, Charlotte Street R 31 m, Denmark Street L 57 m
approach (moving, right: wait) | who: pedestrian, 45 m ahead, on High Street, going left to right, 2.3 s from the car's way
  state: On High Street, the crossing just ahead.
  marking: set 11
clear (stop, right: go) | who: pedestrian, 12 m ahead right, on High Street, going left to right, no longer meets the car's way
  state: Still at the crossing.
  marking: set 12

## 8. broad-lights (Traffic lights, right turn) | Mid Street, right at the lights on to Broad Street
said: "At the lights, turn right, please." 23 m before the stop
map: Mid Street (30) -> Broad Street (30), goes right 85°; lights at 28 m; no road ahead; passes Broad Street L 37 m
approach (moving, right: wait)
  state: Approaching the lights on Mid Street. They are red.
  marking: set 16
clear (stop, right: go)
  state: At the stop line. The lights have turned green.
  marking: set 17
?? said only 23 m before the stop
