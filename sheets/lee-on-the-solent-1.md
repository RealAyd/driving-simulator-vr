# lee-on-the-solent-1: Lee-on-the-Solent: Stubbington Lane and Broom Way
8 scenarios, 5.7 km. Briefing: Lee-on-the-Solent: Stubbington Lane and Broom Way: scenarios The car drives itself. At each scenario the scene stops: choose your observations and actions, in o

## 1. stubbington-lights (Traffic lights, right turn) | Daedalus Drive, right at the lights on to Stubbington Lane
said: "At the traffic lights, turn right, please." 61 m before the stop
map: Daedalus Drive (?) -> Stubbington Lane (30), goes right 96°; lights at 28 m; signal crossing at 32 m; no road ahead; passes Stubbington Lane L 53 m
approach (moving, right: wait)
  state: Approaching the lights on Daedalus Drive. They are red.
  marking: set 16
clear (stop, right: go)
  state: At the stop line. The lights have turned green.
  marking: set 17

## 2. stubbington-pull-up (Pulling up on the left) | Stubbington Lane, on the straight
said: "Pull up on the left at a convenient place, please." 33 m before the stop
map: Stubbington Lane (30) -> Stubbington Lane (30), goes ahead 9°; passes Ashton Way R -6 m; near: end of Ashton Way 6 m
approach (moving, right: approach)
  state: On Stubbington Lane.
  marking: set 7
stopped (stop, right: approach)
  state: Stopped at the kerb.
  marking: set 8

## 3. stubbington-move-off (Moving off) | Stubbington Lane, from the kerb
said: "Move off when you're ready, please." 0 m before the stop
map: Stubbington Lane (30) -> Stubbington Lane (30), goes ahead 1°; near: end of Tamarisk Close 18 m, bus stop Golden Bowler 25 m, end of Tamarisk Close 30 m
check (stop, right: wait) | who: cyclist, 21 m behind, on Stubbington Lane, going the car's way, 4.8 s from the car's way
  state: Stopped at the kerb, in Park.
  marking: set 9, names Select Drive
clear (stop, right: go) | who: cyclist, 35 m ahead, on Stubbington Lane, going the car's way, 0.0 s from the car's way
  state: Still at the kerb.
  marking: set 10, names Select Drive
?? names "Select Drive": not a road in this scene

## 4. stubbington-roundabout (Roundabout, turn right (third exit)) | Stubbington Lane at the Stubbington roundabout, right on to Gosport Road
said: "At the roundabout, take the third exit, please." 81 m before the stop
map: Stubbington Lane (30) -> Gosport Road (30), goes right 132°; roundabout at 3 m; no road ahead; passes Gosport Road L 47 m, (unnamed: unclassified) L 25 m, (unnamed: tertiary) R 6 m
approach (stop, right: wait) | who: white car, 26 m right, on Gosport Road, going right to left, 3.0 s from the car's way
  state: At the give way line of the roundabout.
  marking: set 36
clear (stop, right: go) | who: white car, 24 m ahead, on (unnamed: unclassified), going left to right, 0.4 s from the car's way
  state: Still at the give way line.
  marking: set 6

## 5. gosport-crossing (Pedestrian crossing) | Gosport Road, the signal crossing
said: "Follow the road ahead, please." 49 m before the stop
map: Gosport Road (30) -> Gosport Road (30), goes ahead -3°; lights at 42 m; signal crossing at 36 m; passes Southways R -45 m
approach (moving, right: wait) | who: pedestrian, 49 m ahead, on Gosport Road, going left to right, 2.3 s from the car's way
  state: On Gosport Road, the crossing just ahead.
  marking: set 11
clear (stop, right: go) | who: pedestrian, 15 m ahead right, on Gosport Road, going left to right, no longer meets the car's way
  state: Still at the crossing.
  marking: set 12

## 6. daedalus-way-roundabout (Roundabout, ahead (second exit)) | Gosport Road at the Daedalus Way roundabout, ahead on to Gosport Road
said: "At the roundabout, take the second exit, please." 82 m before the stop
map: Gosport Road (?) -> Gosport Road (?), goes right 86°; roundabout at -6 m; no road ahead; passes Daedalus Way L 52 m
approach (stop, right: wait) | who: grey car, 24 m right, on (unnamed: secondary), going right to left, 3.0 s from the car's way
  state: At the give way line of the roundabout.
  marking: set 37
clear (stop, right: go) | who: grey car, 22 m ahead, on Daedalus Way, going the car's way, no longer meets the car's way
  state: Still at the give way line.
  marking: set 38

## 7. peel-common-lights (Traffic lights, right turn) | Peel Common Roundabout, right at the lights on to Broom Way
said: "At the roundabout, take the third exit, please." 184 m before the stop
map: Gosport Road then Peel Common Roundabout (30) -> Peel Common Roundabout (30), goes right 111°; lights at 26 m; roundabout at -58 m; no road ahead; passes Broom Way R -111 m, Newgate Lane East L 41 m, Peel Common Roundabout R -75 m
approach (moving, right: wait)
  state: Approaching the lights on Peel Common Roundabout. They are red.
  marking: set 16
clear (stop, right: go)
  state: At the stop line. The lights have turned green.
  marking: set 17

## 8. daedalus-lights (Traffic lights, right turn) | Broom Way, right at the lights on to Daedalus Drive
said: "At the traffic lights, turn right, please." 68 m before the stop
map: Broom Way (30) -> Daedalus Drive (30), goes right 86°; lights at 29 m; ahead goes on: Broom Way; passes Cherque Way L 53 m, (unnamed: tertiary-link) L 3 m, Broom Way L 62 m, Daedalus Drive R 41 m
approach (moving, right: wait)
  state: Approaching the lights on Broom Way. They are red.
  marking: set 16
clear (stop, right: go)
  state: At the stop line. The lights have turned green.
  marking: set 17
