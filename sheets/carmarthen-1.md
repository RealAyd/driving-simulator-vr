# carmarthen-1: Carmarthen: Priory Street and Bronwydd Road
8 scenarios, 5.4 km. Briefing: Carmarthen: Priory Street and Bronwydd Road: scenarios The car drives itself. At each scenario the scene stops: choose your observations and actions, in order, 

## 1. station-lights (Traffic lights, left turn) | Old Station Road, left at the lights on to Carmarthen Bridge
said: "At the lights, turn left, please." 31 m before the stop
map: Old Station Road (20) -> Carmarthen Bridge (20), goes left -81°; lights at 28 m; no road ahead; passes Castle Hill L 52 m
approach (moving, right: wait)
  state: Approaching the lights on Old Station Road. They are red.
  marking: set 45
clear (stop, right: go)
  state: At the stop line. The lights have turned green.
  marking: set 46

## 2. priory-crossing (Pedestrian crossing) | Priory Street, the signal crossing
said: "Follow the road ahead, please." 25 m before the stop
map: Priory Street (20) -> Priory Street (20), goes ahead 0°; lights at 42 m; signal crossing at 37 m; passes Rhodfar Gogledd R 38 m
approach (moving, right: wait) | who: pedestrian, 48 m ahead, on Priory Street, going left to right, 2.3 s from the car's way
  state: On Priory Street, the crossing just ahead.
  marking: set 11
clear (stop, right: go) | who: pedestrian, 14 m ahead right, on Priory Street, going left to right, no longer meets the car's way
  state: Still at the crossing.
  marking: set 12

## 3. abbey-pull-up (Pulling up on the left) | Abbey Mead, on the straight
said: "Pull up on the left at a convenient place, please." 45 m before the stop
map: Abbey Mead (20) -> Abbey Mead (20), goes ahead -1°
approach (moving, right: approach)
  state: On Abbey Mead.
  marking: set 7
stopped (stop, right: approach)
  state: Stopped at the kerb.
  marking: set 8

## 4. abbey-move-off (Moving off) | Abbey Mead, from the kerb
said: "Move off when you're ready, please." 0 m before the stop
map: Abbey Mead (20) -> Abbey Mead (20), goes ahead 0°
check (stop, right: wait) | who: cyclist, 21 m behind, on Abbey Mead, going the car's way, 5.1 s from the car's way
  state: Stopped at the kerb, in Park.
  marking: set 9, names Select Drive
clear (stop, right: go) | who: cyclist, 35 m ahead, on Abbey Mead, going the car's way, 0.0 s from the car's way
  state: Still at the kerb.
  marking: set 10, names Select Drive
?? names "Select Drive": not a road in this scene

## 5. tanerdy-roundabout (Roundabout, turn left (first exit)) | Tanerdy at the Abergwili Road roundabout, left on to Bronwydd Road
said: "At the roundabout, take the first exit, please." 74 m before the stop
map: Tanerdy (20) -> Bronwydd Road (30), goes ahead -23°; roundabout at 7 m; passes Bronwydd Road L 25 m, Glantowy L -61 m, (unnamed: a484) R 4 m, (unnamed: primary) L 4 m, A484 R 25 m
approach (stop, right: wait) | who: white car, 15 m ahead right, on (unnamed: a484), coming towards it, 1.8 s from the car's way
  state: At the give way line of the roundabout.
  marking: set 41
clear (stop, right: go) | who: white car, 36 m ahead left, on Bronwydd Road, going right to left, 0.0 s from the car's way
  state: Still at the give way line.
  marking: set 32

## 6. hafod-emerge (Emerging, right turn) | The end of Hafod Cwnin, right on to Bronwydd Road
said: "At the end of the road, turn right, please." 79 m before the stop
map: Hafod Cwnin (20) -> Bronwydd Road (20), goes right 97°; no road ahead; passes (unnamed: residential) L -16 m
approach (stop, right: wait) | who: grey car, 32 m right, on Bronwydd Road, going right to left, 3.2 s from the car's way
  state: At the end of Hafod Cwnin, at the edge of Bronwydd Road.
  marking: set 1, names Bronwydd Road
clear (stop, right: go) | who: grey car, 24 m left, on Bronwydd Road, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 2, names Bronwydd Road
?? says "end of the road": the car turns off before it, at (unnamed: residential)

## 7. bronwydd-roundabout (Roundabout, ahead (second exit)) | Bronwydd Road at the Abergwili Road roundabout, ahead on to Tanerdy
said: "At the roundabout, take the second exit, please." 73 m before the stop
map: Bronwydd Road (30) -> Tanerdy (20), goes right 31°; roundabout at -1 m; no road ahead; passes Tanerdy L 66 m, Abergwili Road L 21 m, (unnamed: primary) R 66 m, (unnamed: primary) R 5 m, A484 L 5 m
approach (stop, right: wait) | who: blue car, 25 m ahead right, on (unnamed: primary), going right to left, 2.6 s from the car's way
  state: At the give way line of the roundabout.
  marking: set 37
clear (stop, right: go) | who: blue car, 24 m ahead left, on Abergwili Road, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 38

## 8. spilman-crossing (Pedestrian crossing) | Spilman Street, the signal crossing
said: "Follow the road ahead, please." 25 m before the stop
map: Spilman Street (20) -> Spilman Street (20), goes ahead -2°; lights at 41 m; signal crossing at 35 m
approach (moving, right: wait) | who: pedestrian, 45 m ahead, on Spilman Street, going left to right, 2.3 s from the car's way
  state: On Spilman Street, the crossing just ahead.
  marking: set 11
clear (stop, right: go) | who: pedestrian, 12 m ahead right, on Spilman Street, going left to right, no longer meets the car's way
  state: Still at the crossing.
  marking: set 12
