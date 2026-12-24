# montrose-1: Montrose: Basin View and Wharf Street
8 scenarios, 4.3 km. Briefing: Montrose: Basin View and Wharf Street: scenarios The car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then c

## 1. ferry-right (Emerging, right turn) | The end of Garrison Road, right on to Ferry Road
said: "At the end of the road, turn right, please." 82 m before the stop
map: Garrison Road (20) -> Caledonia Street (20), goes right 44°; no road ahead; passes Provost Reid's Road R 56 m
approach (stop, right: wait) | who: white car, 36 m right, on Ferry Road, going right to left, 3.6 s from the car's way
  state: At the end of Garrison Road, at the edge of Ferry Road.
  marking: set 1, names Ferry Road
clear (stop, right: go) | who: white car, 21 m left, on Ferry Road, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 2, names Ferry Road

## 2. wharf-pull-up (Pulling up on the left) | Wharf Street, on the straight
said: "Pull up on the left at a convenient place, please." 21 m before the stop
map: Wharf Street (20) -> Wharf Street (20), goes ahead 17°; passes (unnamed: unclassified) L 4 m; near: end of (unnamed: unclassified) 5 m
approach (moving, right: approach)
  state: On Wharf Street.
  marking: set 75
stopped (stop, right: approach)
  state: Stopped at the kerb.
  marking: set 8
?? said only 21 m before the stop

## 3. wharf-move-off (Moving off) | Wharf Street, from the kerb
said: "Move off when you're ready, please." 0 m before the stop
map: Wharf Street (20) -> Wharf Street (20), goes ahead 3°; near: end of (unnamed: unclassified) 21 m
check (stop, right: wait) | who: cyclist, 21 m behind, on Wharf Street, going the car's way, 4.8 s from the car's way
  state: Stopped at the kerb, in Park.
  marking: set 9, names Select Drive
clear (stop, right: go) | who: cyclist, 35 m ahead, on Wharf Street, going the car's way, 0.0 s from the car's way
  state: Still at the kerb.
  marking: set 10, names Select Drive
?? names "Select Drive": not a road in this scene

## 4. basin-view-roundabout (Roundabout, ahead (second exit)) | Basin View at the roundabout, ahead on to Basin View
said: "At the roundabout, take the second exit, please." 100 m before the stop
map: Basin View (30) -> Basin View (30), goes ahead 6°; roundabout at -5 m; passes (unnamed: unclassified) L 31 m, Basin View L 35 m, Basin View Roundabout R 7 m
approach (stop, right: wait) | who: grey car, 25 m right, on Western Road, going right to left, 3.0 s from the car's way
  state: At the give way line of the roundabout.
  marking: set 37
clear (stop, right: go) | who: grey car, 22 m ahead, on (unnamed: unclassified), going the car's way, no longer meets the car's way
  state: Still at the give way line.
  marking: set 38

## 5. basin-view-roundabout-2 (Roundabout, turn right (third exit)) | Basin View at the roundabout, right on to Basin View
said: "At the roundabout, take the third exit, please." 102 m before the stop
map: Basin View (30) -> Basin View (30), goes left -167°; roundabout at 28 m; no road ahead; passes Medicine Well Drive L 13 m, Basin View L 40 m
approach (stop, right: wait) | who: blue car, 24 m right, on (unnamed: a92), coming towards it, 0.3 s from the car's way
  state: At the give way line of the roundabout.
  marking: set 36
clear (stop, right: go) | who: blue car, 23 m ahead, on Medicine Well Drive, going the car's way, no longer meets the car's way
  state: Still at the give way line.
  marking: set 6

## 6. hume-mini (Mini-roundabout, turn left) | Western Road at the mini-roundabout, left on to Hume Street
said: "At the mini-roundabout, turn left, please." 83 m before the stop
map: Basin View Roundabout then Western Road (20) -> Hume Street (20), goes left -76°; mini at 12 m; no road ahead; passes Hume Street L 12 m, The Old Printworks L -58 m, Western Road L -80 m
approach (stop, right: wait) | who: red car, 30 m ahead, on Western Road, coming towards it, 2.9 s from the car's way
  state: At the give way line of the mini-roundabout.
  marking: set 31
clear (stop, right: go) | who: red car, 23 m ahead left, on Hume Street, going right to left, 0.0 s from the car's way
  state: Still at the give way line.
  marking: set 32

## 7. george-pedestrian (Pedestrian stepping out) | George Street, someone stepping out
said: "Follow the road ahead, please." 12 m before the stop
map: George Street (20) -> George Street (20), goes ahead 14°; passes South Esk Street R 18 m, Baltic Street L 10 m, Bow Butts L 18 m
approach (moving, right: wait) | who: pedestrian, 50 m ahead, on George Street, going left to right, 0.0 s from the car's way
  state: On George Street.
  marking: set 3
held (stop, right: go) | who: pedestrian, 17 m ahead, on George Street, going left to right, no longer meets the car's way
  state: Stopped short of where the pedestrian crossed.
  marking: set 4

## 8. driving-test-centre-right (Right turn across oncoming traffic) | Garrison Road, right into Driving Test Centre
said: "Take the next road on the right, please." 35 m before the stop
map: Garrison Road (20) -> Driving Test Centre (?), goes right 80°; ahead goes on: Garrison Road; passes Driving Test Centre R 6 m
approach (stop, right: wait) | who: black car, 38 m ahead, on Garrison Road, coming towards it, 3.3 s from the car's way
  state: Waiting to turn right into Driving Test Centre.
  marking: set 13, names Garrison Road
clear (stop, right: go) | who: black car, 21 m behind, on Garrison Road, coming towards it, no longer meets the car's way
  state: Still waiting to turn right.
  marking: set 14
