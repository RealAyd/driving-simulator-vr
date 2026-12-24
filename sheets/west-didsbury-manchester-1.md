# west-didsbury-manchester-1: West Didsbury (Manchester): Barlow Moor Road, Palatine Road and Burton Road
8 scenarios, 4.0 km. Briefing: West Didsbury (Manchester), Barlow Moor Road, Palatine Road and Burton Road: scenarios The car drives itself. At each scenario the scene stops: choose your obse

## 1. princess-lights-east (Traffic lights, ahead) | Barlow Moor Road, the lights at Princess Road
said: "Follow the road ahead, please." 48 m before the stop
map: Barlow Moor Road (30) -> Barlow Moor Road (30), goes ahead -5°; lights at 27 m; passes Princess Road R 135 m, Princess Road R 188 m
approach (moving, right: wait)
  state: Approaching the lights on Barlow Moor Road. They are red.
  marking: set 39
clear (stop, right: go)
  state: At the stop line. The lights have turned green.
  marking: set 40

## 2. barlow-moor-crossing (Pedestrian crossing) | Barlow Moor Road, the signal crossing
said: "Follow the road ahead, please." 25 m before the stop
map: Barlow Moor Road (30) -> Barlow Moor Road (30), goes ahead -1°; lights at 42 m; passes Burton Road L 0 m
approach (moving, right: wait) | who: pedestrian, 50 m ahead, on Barlow Moor Road, going left to right, 2.3 s from the car's way
  state: On Barlow Moor Road, the crossing just ahead.
  marking: set 11
clear (stop, right: go) | who: pedestrian, 11 m ahead right, on Barlow Moor Road, going left to right, no longer meets the car's way
  state: Still at the crossing.
  marking: set 12

## 3. palatine-lights (Traffic lights, left turn) | Barlow Moor Road, left at the lights on to Palatine Road
said: "At the lights, turn left, please." 48 m before the stop
map: Barlow Moor Road (30) -> Palatine Road (30), goes left -78°; lights at 27 m; signal crossing at 34 m; ahead goes on: Barlow Moor Road; passes Palatine Road R 47 m
approach (moving, right: wait)
  state: Approaching the lights on Barlow Moor Road. They are red.
  marking: set 45
clear (stop, right: go)
  state: At the stop line. The lights have turned green.
  marking: set 46

## 4. palatine-pull-up (Pulling up on the left) | Palatine Road, on the straight
said: "Pull up on the left at a convenient place, please." 70 m before the stop
map: Palatine Road (30) -> Palatine Road (30), goes ahead -2°; passes Blackburn Gardens R -47 m
approach (moving, right: approach)
  state: On Palatine Road.
  marking: set 7
stopped (stop, right: approach)
  state: Stopped at the kerb.
  marking: set 8

## 5. palatine-move-off (Moving off) | Palatine Road, from the kerb
said: "Move off when you're ready, please." 0 m before the stop
map: Palatine Road (30) -> Palatine Road (30), goes ahead -2°
check (stop, right: wait) | who: cyclist, 21 m behind, on Palatine Road, going the car's way, 4.6 s from the car's way
  state: Stopped at the kerb, in Park.
  marking: set 9, names Select Drive
clear (stop, right: go) | who: cyclist, 38 m ahead, on Palatine Road, going the car's way, no longer meets the car's way
  state: Still at the kerb.
  marking: set 10, names Select Drive
?? names "Select Drive": not a road in this scene

## 6. burton-pedestrian (Pedestrian stepping out) | Burton Road, someone stepping out
said: "Follow the road ahead, please." 20 m before the stop
map: Burton Road (20) -> Kenilworth Avenue (20), goes ahead 0°; passes Stratford Avenue L 28 m
approach (moving, right: wait) | who: pedestrian, 45 m ahead, on Burton Road, going left to right, 3.8 s from the car's way
  state: On Burton Road.
  marking: set 3
held (stop, right: go) | who: pedestrian, 16 m ahead, on Burton Road, going left to right, no longer meets the car's way
  state: Stopped short of where the pedestrian crossed.
  marking: set 4

## 7. barlow-moor-right (Emerging, right turn) | The end of Burton Road, right on to Barlow Moor Road
said: "At the end of the road, turn right, please." 72 m before the stop
map: Burton Road (20) -> Barlow Moor Road (30), goes right 81°; no road ahead; passes The Beeches L 56 m, Barlow Moor Road L 6 m
approach (stop, right: wait) | who: silver car, 33 m right, on Barlow Moor Road, going right to left, 3.3 s from the car's way
  state: At the end of Burton Road, at the edge of Barlow Moor Road.
  marking: set 68, names Barlow Moor Road
clear (stop, right: go) | who: silver car, 33 m left, on Barlow Moor Road, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 69, names Barlow Moor Road

## 8. princess-lights-west (Traffic lights, ahead) | Barlow Moor Road, the lights at Princess Road, on the way back
said: "Follow the road ahead, please." 48 m before the stop
map: Barlow Moor Road (30) -> Barlow Moor Road (30), goes ahead 8°; lights at 33 m; signal crossing at 31 m; passes Princess Road L 47 m, Princess Road L 98 m, Ashwood Avenue L -8 m
approach (moving, right: wait)
  state: Approaching the lights on Barlow Moor Road. They are red.
  marking: set 39
clear (stop, right: go)
  state: At the stop line. The lights have turned green.
  marking: set 40
