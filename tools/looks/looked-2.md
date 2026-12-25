# Routes Looked At, Part 2

25 December 2026, `claude/looks-q2`: 50 routes, every question looked at as `tools/looks/README.md` says. "Right": nothing to mend in the route.

| Route | Questions | Found |
| --- | --- | --- |
| banbury-1 | 16 | Mended: 2 and 9, the white and the green car came along the wrong side of the road |
| basingstoke-1 | 16 | Mended: 3 and 13, the pedestrian was still back from the kerb. Left: 8, the black car behind the learner's is the same colour as the one asked about |
| bodmin-1 | 16 | Mended: 2, the orange car on the wrong side; 3-4, the learner's car 1.35 m over the middle at Omaha Road (a `shifts` entry and a parked car, taken out) |
| bodmin-2 | 16 | Mended: 1, the orange car on the wrong side |
| bodmin-3 | 15 | Mended: 1, the orange car; 5-6 and 14-15, the learner's car over the middle (a `shifts` entry; a car parked just before the line) |
| bodmin-4 | 16 | Mended: 1, the orange car; 5, the pedestrian back from the kerb |
| bridlington-1 | 16 | Mended: the pedestrians of Quay Road and Bessingby Road, back from the kerb |
| cheetham-hill-manchester-1 | 16 | Right |
| colchester-1 | 16 | Mended: the leaving car on the wrong side; 3, back from the kerb |
| colchester-2 | 16 | Mended: 13, back from the kerb. 11-12, the car steered round a bus stop in the road (mended in the code) |
| east-kilbride-1 | 16 | Mended: 1 and 13, the words of the answer; 4 and 6, traffic on the roundabout where nothing was said to be coming. Left: 4 and 6 (cause 2) |
| greenford-horsenden-lane-1 | 16 | Mended: 9, back from the kerb |
| kings-lynn-1 | 16 | Mended: 7 and 13, "a left signal is right"; 9, back from the kerb; 11, "with someone crossing", round the corner behind a hedge |
| kings-lynn-2 | 16 | Mended: 6, the learner was told to give way to a car on the left, said to be on the mini-roundabout already, which it never was: it now comes from ahead, turning right across; 4, back from the kerb. 1 stood still once in two in both runs (a knot of cars, known) |
| kirkcaldy-1 | 16 | Mended: 1 and 15, cars on the wrong side; 7, the pedestrian 60 m off behind two parked cars; 9, back from the kerb |
| northwich-1 | 16 | Mended: 5, back from the kerb. Left: 7-8 (cause 3) |
| preston-1 | 16 | Mended: 11, back from the kerb. Left: 11-12 (cause 3) |
| preston-2 | 16 | Mended: 15, back from the kerb. Left: 6 (cause 1), 8 (cause 4) |
| rochdale-manchester-1 | 16 | Right |
| tottenham-1 | 16 | Right |
| tottenham-2 | 16 | Mended: 5 never came (the pedestrian stopped 2 m from the car's way, each waiting for the other). 4 and 12, a trunk and a pole before those asked about (mended in the code) |
| west-wickham-london-1 | 16 | Right |
| west-wickham-london-2 | 16 | Left: 15, the grey car is out of the picture (cause 5) |
| west-wickham-london-3 | 16 | Mended: 5, the car on the wrong side |
| worcester-1 | 16 | 1: the lights were green and said to be red (mended in the code) |
| armagh-1 | 14 | Mended: 3, back from the kerb, behind a wall |
| ballymena-1 | 16 | Mended: 9, back from the kerb. Left: 7 (cause 4) |
| blackpool-1 | 16 | Mended: 3, the red car beside a parked red one, now white; 9 and 13, "with someone crossing", who cannot be seen; 11, back from the kerb |
| bristol-avonmouth-1 | 16 | Left: 15-16, the learner's car 0.3 m over the middle (cause 1) |
| camborne-1 | 16 | Mended: 9, the car on the wrong side; 5, back from the kerb |
| cookstown-1 | 16 | Right |
| dorchester-1 | 16 | Mended: 11, the car on the wrong side; 3, back from the kerb |
| enniskillen-1 | 16 | Mended: 1-2 never came: the car caught a sign's post on a mini-roundabout on the way and stood there |
| gateshead-1 | 16 | Mended: 11, the car on the wrong side |
| hinckley-1 | 16 | Mended: 5, the car on the wrong side; 3, on the grass and said to be on the crossing. Left: 7-8, 0.2 m over (cause 1) |
| irvine-1 | 16 | Right |
| lincoln-1 | 16 | Mended: 7, back from the kerb. Left: 1-2 (cause 6) |
| louth-1 | 16 | Mended: 1, the car on the wrong side |
| melton-mowbray-1 | 16 | Mended: 7, 9 and 13, back from the kerb, one behind a bush |
| newry-1 | 16 | Right |
| peebles-1 | 16 | Mended: 9, the car on the wrong side; 11, back from the kerb |
| plymouth-1 | 16 | Mended: 13, back from the kerb |
| skegness-1 | 16 | Mended: 3 and 5, back from the kerb |
| steeton-1 | 16 | Right |
| tunbridge-wells-1 | 16 | Mended: 1 and 5, back from the kerb |
| wellingborough-1 | 16 | Mended: 9, back from the kerb |
| bristol-avonmouth-2 | 16 | Mended: 1, the white car on the wrong side, and far off when said to be close |
| hawick-1 | 16 | Mended: 3, back from the kerb. Left: 15-16, 0.2 m over (cause 1). Held back, so looked at in a build of its own |
| stranraer-1 | 16 | Mended: 15, back from the kerb. Held back, looked at likewise |
| west-wickham-london-4 | 16 | Mended: 11-12, the car waited 21 m short of the roundabout's line |

## Causes in the code, left

1. **The learner's car up to 0.8 m over the middle, or astride a lane line, before a line.** Preston 2, 6 `pedders-crossing/clear` p(-12.9,-41.6), 0.8 m over the lane line of a one-way road of two lanes: the worst. Hinckley 1, 7-8 `pyeharps-right` p(607.5,352.3), 0.2 m; Bristol Avonmouth 1, 15-16 `merebank-right` p(-1057.8,-1232.4), 0.3 m; Hawick 1, 15-16 `queens-right` p(446.4,-330.5), 0.2 m. `src/decision/inLane.ts` keeps the car to its half of a two-way road only (`road.oneway` is left out), and close to a turn it is let off (`turning`).
2. **With nobody in the question, the picture at a roundabout's line shows the way out, not the right, where the learner is to look.** East Kilbride 1, 4 `mavor-roundabout/line` and 6 `markethill-roundabout/line`. `focus` in `src/decision/runner.ts` takes the car's own way as the place it is about.
3. **Guard rails drawn as garden fences.** A `barrier=fence` on a central reservation or a green island is a short run of close-boarded wood standing alone. Northwich 1, 7-8 `castle-street-lights` p(505.9,96.7); Preston 1, 11-12 `blackpool-crossing` p(-293.4,-502.1). `boundary` in `src/world/streetscapeMesh.ts` draws every fence as boards.
4. **A give way line or triangle across a lane that has the lights, or goes ahead.** Preston 2, 8 `port-way-lights/clear` p(827.3,-29.4); Ballymena 1, 7 `bridge-street-lights/approach` p(-598.1,-655.6). `junctionMouths` in `src/world/junctionControls.ts`.
5. **The "which lane, which signal" panel has its own camera, which leaves out whoever is coming and is half sky on an upright phone.** West Wickham 2, 15 `glebe-crossroads/line` p(62.5,313). `COMMIT_FRAME` in `src/app/main.ts` is not fitted by `framing.ts`.
6. **A bus 1.6 m inside a parked car.** Lincoln 1, 1-2 `sadler-right` p(-369.1,-160.1).
7. **Another car of the colour asked about close by.** Basingstoke 1, 8 `woods-lane-roundabout/clear`: a black car waits behind the learner's as "the black car had gone by". The traffic's colours take no notice of the question's.

## Mended in the code

- The camera sees round tree trunks and telegraph poles, and counts posts as far off as whoever is asked about (`framing.ts`).
- A bus stop mapped where a side road joins stood in the middle of the side road, and the learner's car steered round it (`townscape.ts`): Colchester 2 `blackheath-emerge`, Preston 1 and 2 West Park Avenue.

## Two checks to run on other routes

`node tools/centres/at_kerb.mjs all` lists everyone said to be on a crossing, or stepping off the kerb, who is still back from it. `node tools/centres/own_side.mjs <route ids>` lists the routes' own cars on the wrong side with nothing to pass. Both mend with `--mend`.
