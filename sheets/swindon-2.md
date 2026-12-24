# swindon-2: Swindon: Sparcells and Purton Road
8 scenarios, 5.5 km. Briefing: Swindon, Sparcells and Purton Road: decisions only The car drives itself. At each challenge the scene stops: choose your observations and actions, in order, the

## 1. leave-test-centre (Leaving the test centre: emerging, left turn) | The end of Fenn Close, left on to Peatmoor Way
said: "When you're ready, drive out of the test centre and turn left, please." 79 m before the stop
map: Driving Test Centre then Fenn Close (30) -> Peatmoor Way (40), goes left -101°; no road ahead
approach (stop, right: wait) | who: white car, 33 m right, on Peatmoor Way, going right to left, 3.1 s from the car's way
  state: At the end of Fenn Close, at the edge of Peatmoor Way.
  marking: set 55, names Fenn Close, Peatmoor Way
clear (stop, right: go) | who: white car, 31 m left, on Peatmoor Way, going right to left, 0.0 s from the car's way
  state: Still at the edge of Peatmoor Way.
  marking: set 56, names Fenn Close, Peatmoor Way

## 2. pepperbox-mini (Mini-roundabout, right turn) | Pepperbox Hill at the mini-roundabout, right into Tower Road
said: "At the mini-roundabout, turn right, please." 36 m before the stop
map: Pepperbox Hill (20) -> Tower Road (20), goes right 83°; mini at 27 m; ahead goes on: Pepperbox Hill; passes Tower Road L 27 m, (unnamed: service) R 27 m
approach (stop, right: wait) | who: yellow car, 17 m right, on Tower Road, going right to left, 2.3 s from the car's way
  state: At the give way line of the mini-roundabout.
  marking: set 57, names Tower Road
clear (stop, right: go) | who: yellow car, 39 m ahead, on Pepperbox Hill, going the car's way, no longer meets the car's way
  state: Still at the give way line.
  marking: set 58, names Tower Road, Pepperbox Hill

## 3. buffer-emerge (Emerging, left turn) | The end of The Buffer, left on to Cowleaze
said: "At the end of the road, turn left, please." 85 m before the stop
map: The Buffer (20) -> Cowleaze (30), goes right 63°; no road ahead; passes Webbs Place L -48 m, Cowleaze L 7 m
approach (stop, right: wait) | who: blue car, 29 m left, on Cowleaze, going left to right, 3.6 s from the car's way
  state: At the end of The Buffer, at the edge of Cowleaze.
  marking: set 59
clear (stop, right: go) | who: blue car, 38 m right, on Cowleaze, going left to right, 0.0 s from the car's way
  state: Still at the end of The Buffer.
  marking: set 60
?? says left, the car goes right (63°)
?? approach: words say from the right, it is left
?? approach: needs signal-left, the car goes right

## 4. sparcells-roundabout (Roundabout, left turn) | Cowleaze at the Sparcells roundabout, first exit, on to Purton Road
said: "At the roundabout, take the first exit, please." 45 m before the stop
map: Cowleaze (40) -> Purton Road (40), goes left -50°; roundabout at -5 m; ahead goes on: Sparcells
approach (stop, right: wait) | who: green car, 20 m right, on Sparcells, going right to left, 3.3 s from the car's way
  state: At the give way line of the Sparcells roundabout.
  marking: set 61, names Purton Road, Mead Way
clear (stop, right: go) | who: green car, 44 m ahead left, on Purton Road, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 62, names Purton Road

## 5. mustang-right (Right turn across oncoming traffic) | Purton Road, right into Mustang Way
said: "Take the next road on the right, please." 65 m before the stop
map: Purton Road (40) -> Mustang Way (20), goes left -92°; no road ahead; passes Eriskay Place L 519 m, Palomino Place L 428 m, Oldenburg Close L 384 m, Bashkir Close L 266 m, Pinto Close L 155 m
approach (stop, right: wait) | who: silver car, 53 m ahead, on Purton Road, coming towards it, 3.9 s from the car's way
  state: Waiting on Purton Road to turn right into Mustang Way.
  marking: set 63, names Purton Road
clear (stop, right: go) | who: silver car, 52 m behind, on Purton Road, coming towards it, no longer meets the car's way
  state: Still waiting to turn right.
  marking: set 64, names Purton Road, Mustang Way
?? says right, the car goes left (-92°)
?? approach: needs signal-right, the car goes left

## 6. mustang-pull-up (Pulling up on the left) | Mustang Way, between Bashkir Close and Oldenburg Close
said: "Pull up on the left at a convenient place, please." 27 m before the stop
map: Mustang Way (20) -> Mustang Way (20), goes ahead -12°
approach (moving, right: approach)
  state: On Mustang Way, past Bashkir Close.
  marking: set 65
stopped (stop, right: approach)
  state: Stopped at the kerb.
  marking: set 8
?? said only 27 m before the stop

## 7. mustang-move-off (Moving off) | Mustang Way, from the kerb
said: "Move off when you're ready, please." 0 m before the stop
map: Mustang Way (20) -> Mustang Way (20), goes ahead -28°
check (stop, right: wait) | who: cyclist, 17 m behind, on Mustang Way, going the car's way, 5.2 s from the car's way
  state: Stopped at the kerb, in Park.
  marking: set 9, names Select Drive
clear (stop, right: go) | who: cyclist, 18 m ahead, on Mustang Way, going the car's way, 0.0 s from the car's way
  state: Still at the kerb.
  marking: set 54, names Mustang Way, Select Drive
?? names "Select Drive": not a road in this scene

## 8. century-roundabout (Roundabout, right turn) | Hillmead Drive at the Century Road roundabout, third exit, on to Peatmoor Way east
said: "At the roundabout, take the third exit, please." 65 m before the stop
map: Hillmead Drive (30) -> Peatmoor Way (40), goes right 124°; roundabout at 2 m; no road ahead; passes Century Road L 33 m, Peatmoor Way L 8 m
approach (stop, right: wait) | who: black car, 32 m right, on Peatmoor Way, going right to left, 3.9 s from the car's way
  state: At the give way line of the Century Road roundabout.
  marking: set 66, names Peatmoor Way
clear (stop, right: go) | who: black car, 35 m ahead left, on Peatmoor Way, going right to left, no longer meets the car's way
  state: Still at the give way line.
  marking: set 67, names Peatmoor Way, Century Road
