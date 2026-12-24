# macclesfield-1: Macclesfield: Hibel Road and The Silk Road
8 scenarios, 3.6 km. Briefing: Macclesfield: Hibel Road and The Silk Road: scenarios The car drives itself. At each scenario the scene stops: choose your observations and actions, in order, t

## 1. green-left (Emerging, left turn) | Leaving the test centre: the end of Green Street, left on to Buxton Road
said: "At the end of the road, turn left, please." 70 m before the stop
map: Green Street (?) -> Buxton Road (30), goes left -77°; no road ahead
approach (stop, right: wait) | who: white car, 28 m right, on Buxton Road, going right to left, 3.0 s from the car's way
  state: At the end of Green Street, at the edge of Buxton Road.
  marking: set 34, names Buxton Road
clear (stop, right: go) | who: white car, 31 m left, on Buxton Road, going right to left, 0.0 s from the car's way
  state: Still at the give way line.
  marking: set 35, names Buxton Road

## 2. hibel-crossing (Pedestrian crossing) | Hibel Road, the signal crossing
said: "Follow the road ahead, please." 25 m before the stop
map: Hibel Road (30) -> Hibel Road (30), goes ahead -22°; lights at 42 m; signal crossing at 36 m; passes Jordangate L 66 m, Crown Street L -6 m, (unnamed: unclassified) R -6 m
approach (moving, right: wait) | who: pedestrian, 47 m ahead, on Hibel Road, going left to right, 3.1 s from the car's way
  state: On Hibel Road, the crossing just ahead.
  marking: set 11
clear (stop, right: go) | who: pedestrian, 13 m ahead right, on Hibel Road, going left to right, no longer meets the car's way
  state: Still at the crossing.
  marking: set 12

## 3. union-roundabout (Roundabout, turn left (first exit)) | Churchill Way at the Union Street roundabout, left on to Churchill Way
said: "At the roundabout, take the first exit, please." 83 m before the stop
map: Churchill Way (30) -> Churchill Way (30), goes ahead 9°; roundabout at -2 m; passes Churchill Way L 26 m, Samuel Street L 35 m
approach (stop, right: wait) | who: grey car, 25 m right, on Union Street, going right to left, 3.0 s from the car's way
  state: At the give way line of the roundabout.
  marking: set 41
clear (stop, right: go) | who: grey car, 22 m ahead, on (unnamed: b5181), going left to right, 0.0 s from the car's way
  state: Still at the give way line.
  marking: set 32

## 4. park-green-lights (Traffic lights, right turn) | Park Street, right at the lights on to Park Green
said: "At the traffic lights, turn right, please." 24 m before the stop
map: Park Street (30) -> Park Green (30), goes right 104°; lights at 27 m; no road ahead; passes Mill Street L 37 m, Sunderland Street L 37 m, Lowe Street R 11 m, Park Green R 37 m
approach (moving, right: wait)
  state: Approaching the lights on Park Street. They are red.
  marking: set 16
clear (stop, right: go)
  state: At the stop line. The lights have turned green.
  marking: set 17
?? said only 24 m before the stop

## 5. silk-road-lights (Traffic lights, ahead) | The Silk Road, the lights at Brook Street
said: "Follow the road ahead, please." 20 m before the stop
map: The Silk Road (40) -> The Silk Road (40), goes ahead -26°; lights at 27 m; passes Brook Street R 37 m
approach (moving, right: wait)
  state: Approaching the lights on The Silk Road. They are red.
  marking: set 39
clear (stop, right: go)
  state: At the stop line. The lights have turned green.
  marking: set 40
?? names "Silk Road": not a road in this scene

## 6. green-right (Right turn across oncoming traffic) | Buxton Road, right into Green Street
said: "Take the next road on the right, please." 123 m before the stop
map: Buxton Road (30) -> Green Street (?), goes right 86°; ahead goes on: Buxton Road; passes Green Street R 9 m
approach (stop, right: wait) | who: blue car, 41 m ahead, on Buxton Road, coming towards it, 3.2 s from the car's way
  state: Waiting to turn right into Green Street.
  marking: set 13, names Buxton Road
clear (stop, right: go) | who: blue car, 21 m behind, on Buxton Road, coming towards it, no longer meets the car's way
  state: Still waiting to turn right.
  marking: set 14, names Green Street, Check Green Street

## 7. green-pull-up (Pulling up on the left) | Green Street, on the straight
said: "Pull up on the left at a convenient place, please." 17 m before the stop
map: Green Street (?) -> Green Street (?), goes ahead 5°
approach (moving, right: approach)
  state: On Green Street.
  marking: set 7
stopped (stop, right: approach)
  state: Stopped at the kerb.
  marking: set 8
?? said only 17 m before the stop

## 8. green-move-off (Moving off) | Green Street, from the kerb
said: "Move off when you're ready, please." 0 m before the stop
map: Green Street (?) -> Green Street (?), goes ahead -1°; passes Glegg Street L 28 m; near: end of Glegg Street 28 m
check (stop, right: wait) | who: cyclist, 21 m behind, on Green Street, going the car's way, 4.5 s from the car's way
  state: Stopped at the kerb, in Park.
  marking: set 9, names Select Drive
clear (stop, right: go) | who: cyclist, 35 m ahead, on Green Street, going the car's way, 0.0 s from the car's way
  state: Still at the kerb.
  marking: set 10, names Select Drive
?? names "Select Drive": not a road in this scene
