# lerwick-1: Lerwick: South Road and Clickimin Loch
8 scenarios, 2.9 km. Briefing: Lerwick: South Road and Clickimin Loch: scenarios The car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then 

## 1. harald-right (Emerging, right turn) | Leaving the test centre: the end of King Harald Street, right on to Scalloway Road
said: "At the end of the road, turn right, please." 134 m before the stop
map: King Harald Street (30) -> Scalloway Road (30), goes right 99°; ahead goes on: King Harald Street; passes Prince Alfred Street L -57 m, Scalloway Road R 9 m
approach (stop, right: wait) | who: white car, 32 m right, on Scalloway Road, going right to left, 3.3 s from the car's way
  state: At the end of King Harald Street, at the edge of Scalloway Road.
  marking: set 1, names Scalloway Road
clear (stop, right: go) | who: white car, 26 m ahead left, on Scalloway Road, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 2, names Scalloway Road
?? says "end of the road": a road goes on ahead (King Harald Street)

## 2. south-crossing (Pedestrian crossing) | South Road, the signal crossing
said: "Follow the road ahead, please." 25 m before the stop
map: South Road (30) -> South Road (30), goes ahead 11°; lights at 42 m; signal crossing at 36 m; passes Gilbertson Road R 30 m
approach (moving, right: wait) | who: pedestrian, 46 m ahead, on South Road, going left to right, 2.3 s from the car's way
  state: On South Road, the crossing just ahead.
  marking: set 11
clear (stop, right: go) | who: pedestrian, 12 m ahead right, on South Road, going left to right, no longer meets the car's way
  state: Still at the crossing.
  marking: set 12

## 3. south-roundabout (Roundabout, turn right (third exit)) | South Road at the Sea Road roundabout, right on to South Lochside
said: "At the roundabout, take the third exit, please." 165 m before the stop
map: South Road (30) -> South Lochside (30), goes right 145°; roundabout at -4 m; ahead goes on: South Road; passes (unnamed: a970) L 6 m, South Lochside R -69 m, (unnamed: residential) L -85 m, South Road L 51 m, South Lochside L 83 m
approach (stop, right: wait) | who: grey car, 21 m right, on South Lochside, going the car's way, 0.0 s from the car's way
  state: At the give way line of the roundabout.
  marking: set 36
clear (stop, right: go) | who: grey car, 23 m ahead left, on (unnamed: a970), going the car's way, no longer meets the car's way
  state: Still at the give way line.
  marking: set 6

## 4. lochside-pull-up (Pulling up on the left) | South Lochside, on the straight
said: "Pull up on the left at a convenient place, please." 37 m before the stop
map: South Lochside (30) -> South Lochside (30), goes ahead -12°
approach (moving, right: approach)
  state: On South Lochside.
  marking: set 7
stopped (stop, right: approach)
  state: Stopped at the kerb.
  marking: set 8

## 5. lochside-move-off (Moving off) | South Lochside, from the kerb
said: "Move off when you're ready, please." 0 m before the stop
map: South Lochside (30) -> South Lochside (30), goes ahead -20°
check (stop, right: wait) | who: cyclist, 21 m behind, on South Lochside, going the car's way, 4.6 s from the car's way
  state: Stopped at the kerb, in Park.
  marking: set 9, names Select Drive
clear (stop, right: go) | who: cyclist, 34 m ahead, on South Lochside, going the car's way, 0.0 s from the car's way
  state: Still at the kerb.
  marking: set 10, names Select Drive
?? names "Select Drive": not a road in this scene

## 6. lochside-crossing (Pedestrian crossing) | North Lochside, the signal crossing
said: "Follow the road ahead, please." 25 m before the stop
map: South Lochside (30) -> North Lochside (30), goes ahead 7°; lights at 41 m; signal crossing at 35 m; passes Hayfield Lane R 20 m
approach (moving, right: wait) | who: pedestrian, 46 m ahead, on North Lochside, going left to right, 2.3 s from the car's way
  state: On North Lochside, the crossing just ahead.
  marking: set 11
clear (stop, right: go) | who: pedestrian, 12 m ahead right, on North Lochside, going left to right, no longer meets the car's way
  state: Still at the crossing.
  marking: set 12

## 7. north-roundabout (Roundabout, ahead (second exit)) | North Lochside at the North Loch Drive roundabout, ahead on to North Lochside
said: "At the roundabout, take the second exit, please." 95 m before the stop
map: North Lochside (30) -> North Lochside (30), goes right 45°; roundabout at 1 m; no road ahead; passes Anderson Road R -85 m, North Loch Drive L 33 m
approach (stop, right: wait) | who: blue car, 24 m ahead right, on North Lochside, coming towards it, 3.0 s from the car's way
  state: At the give way line of the roundabout.
  marking: set 37
clear (stop, right: go) | who: blue car, 23 m ahead, on North Loch Drive, going the car's way, no longer meets the car's way
  state: Still at the give way line.
  marking: set 38

## 8. harald-into (Right turn across oncoming traffic) | North Road, right into King Harald Street
said: "Take the second road on the right, please." 87 m before the stop
map: Garthspool Road then North Road (30) -> King Harald Street (30), goes right 71°; ahead goes on: Commercial Road; passes Burgh Road R -24 m, King Harald Street R 29 m, Commercial Road L 29 m
approach (stop, right: wait) | who: red car, 60 m ahead, on Commercial Road, coming towards it, 3.2 s from the car's way
  state: Waiting to turn right into King Harald Street.
  marking: set 13, names North Road
clear (stop, right: go) | who: red car, 21 m behind, on North Road, coming towards it, no longer meets the car's way
  state: Still waiting to turn right.
  marking: set 14, names King Harald Street, Check King Harald Street
