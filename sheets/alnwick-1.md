# alnwick-1: Alnwick: Bondgate Without and Green Batt
8 scenarios, 4.4 km. Briefing: Alnwick: Bondgate Without and Green Batt: scenarios The car drives itself. At each scenario the scene stops: choose your observations and actions, in order, the

## 1. hotspur-left (Emerging, left turn) | The end of Roxbro Place, left on to Hotspur Street
said: "At the end of the road, turn left, please." 56 m before the stop
map: Driving Test Centre then Roxbro Place (?) -> Hotspur Street (?), goes left -125°; no road ahead; passes Green Batt R 6 m, Hotspur Street L 6 m, Roxbro Place L -23 m
approach (stop, right: wait) | who: white car, 29 m right, on Green Batt, going right to left, 3.0 s from the car's way
  state: At the end of Roxbro Place, at the edge of Hotspur Street.
  marking: set 34, names Hotspur Street
clear (stop, right: go) | who: white car, 29 m left, on Hotspur Street, going right to left, 0.0 s from the car's way
  state: Still at the give way line.
  marking: set 35, names Hotspur Street

## 2. bondgate-without-zebra (Zebra crossing) | Bondgate Without, the zebra crossing
said: "Follow the road ahead, please." 26 m before the stop
map: Bondgate Without (30) -> (unnamed: a1068) (30), goes ahead -16°; zebra crossing at 37 m; roundabout at 59 m; passes (unnamed: a1068) L 63 m
approach (moving, right: wait) | who: pedestrian, 51 m ahead, on Bondgate Without, going left to right, 3.1 s from the car's way
  state: On Bondgate Without, the crossing just ahead.
  marking: set 42
clear (stop, right: go) | who: pedestrian, 11 m ahead right, on Bondgate Without, going left to right, no longer meets the car's way
  state: Still at the crossing.
  marking: set 43

## 3. west-acres-right (Emerging, right turn) | The end of Ravensmede, right on to West Acres
said: "At the end of the road, turn right, please." 82 m before the stop
map: Ravensmede (30) -> West Acres (30), goes right 90°; no road ahead
approach (stop, right: wait) | who: grey car, 34 m right, on West Acres, going right to left, 3.3 s from the car's way
  state: At the end of Ravensmede, at the edge of West Acres.
  marking: set 1
clear (stop, right: go) | who: grey car, 23 m left, on West Acres, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 2

## 4. bondgate-without-roundabout (Roundabout, ahead (third exit)) | Alnmouth Road at the roundabout, ahead on to Bondgate Without
said: "At the roundabout, take the third exit, please." 102 m before the stop
map: Alnmouth Road (30) -> Bondgate Without (30), goes ahead 17°; zebra crossing at 35 m; roundabout at 2 m; passes Bondgate Without L 35 m, South Road L 8 m, Abbeyfield L 24 m
approach (stop, right: wait) | who: blue car, 26 m right, on Springfield Park, going right to left, 3.0 s from the car's way
  state: At the give way line of the roundabout.
  marking: set 37
clear (stop, right: go) | who: blue car, 19 m left, on South Road, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 38

## 5. bondgate-without-pull-up (Pulling up on the left) | Bondgate Without, on the straight
said: "Pull up on the left at a convenient place, please." 21 m before the stop
map: Bondgate Without (30) -> Bondgate Without (30), goes ahead -2°; passes Aydon Gardens L 2 m; near: end of Aydon Gardens 2 m, end of Aydon Gardens 16 m, end of Aydon Gardens 16 m
approach (moving, right: approach)
  state: On Bondgate Without.
  marking: set 75
stopped (stop, right: approach)
  state: Stopped at the kerb.
  marking: set 8
?? said only 21 m before the stop

## 6. bondgate-without-move-off (Moving off) | Bondgate Without, from the kerb
said: "Move off when you're ready, please." 0 m before the stop
map: Bondgate Without (30) -> Bondgate Without (30), goes ahead -1°; near: end of Aydon Gardens 23 m, end of Aydon Gardens 29 m, end of Aydon Gardens 29 m
check (stop, right: wait) | who: cyclist, 21 m behind, on Bondgate Without, going the car's way, 5.1 s from the car's way
  state: Stopped at the kerb, in Park.
  marking: set 9, names Select Drive
clear (stop, right: go) | who: cyclist, 35 m ahead, on Bondgate Without, going the car's way, 0.0 s from the car's way
  state: Still at the kerb.
  marking: set 10, names Select Drive
?? names "Select Drive": not a road in this scene

## 7. bondgate-without-crossing (Pedestrian crossing) | Bondgate Without, the signal crossing
said: "Follow the road ahead, please." 36 m before the stop
map: Bondgate Without (30) -> Bondgate Within (30), goes ahead -4°; lights at 41 m; signal crossing at 35 m; passes Greenwell Road R 67 m
approach (moving, right: wait) | who: pedestrian, 45 m ahead, on Bondgate Without, going left to right, 2.3 s from the car's way
  state: On Bondgate Without, the crossing just ahead.
  marking: set 11
clear (stop, right: go) | who: pedestrian, 12 m ahead right, on Bondgate Without, going left to right, no longer meets the car's way
  state: Still at the crossing.
  marking: set 12

## 8. clayport-crossing (Pedestrian crossing) | Clayport Street, the signal crossing
said: "Follow the road ahead, please." 36 m before the stop
map: Market Street (30) -> Clayport Street (30), goes ahead -8°; lights at 41 m; signal crossing at 35 m; passes St. Michael's Lane L -18 m, Fenkle Street R 7 m
approach (moving, right: wait) | who: pedestrian, 46 m ahead, on Clayport Street, going left to right, 2.3 s from the car's way
  state: On Clayport Street, the crossing just ahead.
  marking: set 11
clear (stop, right: go) | who: pedestrian, 12 m ahead right, on Clayport Street, going left to right, no longer meets the car's way
  state: Still at the crossing.
  marking: set 12
