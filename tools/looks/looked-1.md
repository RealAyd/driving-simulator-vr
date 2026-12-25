# Fifty Routes Looked At, 1 of 8

25 December 2026, `claude/realism` at `da2b7a87`. 800 questions: 733 right at once, 49 mended, 18 left. Every sheet opened at full size; the mended scenarios taken again. Numbers are the questions on the route's sheets. Six before and after: `examples-1.jpg`.

| Route | Questions | Mended | Left |
| --- | --- | --- | --- |
| barnet-london-1 | 16 | 1: the light was green and called red (runner). 5-6: 1.1 m over the middle at the give way line, for two parked cars |  |
| birmingham-garretts-green-1 | 17 | 2: "the right was clear" with the orange car still coming; the blue car comes later |  |
| birmingham-garretts-green-2 | 16 |  |  |
| birmingham-garretts-green-3 | 14 |  | 1-2 `lea-village-roundabout`: never came, a knot of traffic (known) |
| birmingham-garretts-green-4 | 16 |  |  |
| blackburn-with-darwen-1 | 16 | 9-10: stood 15 m short of its line |  |
| bury-st-edmunds-1 | 16 | 6: a cyclist still crossing in front (runner). 12: "gone off on King's Road" while still on the ring |  |
| erith-london-1 | 16 |  |  |
| farnborough-1 | 16 |  |  |
| farnborough-2 | 16 | 1-2: the silver car 0.9 to 1.2 m over the middle. Pulled up 0.6 m from the kerb, the cyclist passing at 2.0 m: 0.3 m nearer |  |
| grangemouth-1 | 16 |  | 3: a bus 1.3 m over the kerb (cause 2) |
| ipswich-1 | 16 | 12: stopped over the middle beside parked cars | 15: a bus through two parked cars (cause 2) |
| knaresborough-1 | 16 | 1-2: the van up to 1.1 m over the middle |  |
| knaresborough-2 | 16 | 12: "gone off behind you" while the blue car was beside it (words) | 6: a second set of lights beyond the first (known) |
| morden-london-2 | 17 | 2: the blue car from the left comes once the first has gone |  |
| pinner-london-1 | 16 | 1-2: the white car 1.2 m over the middle. 9: the black car clear of the name plate. 15-16: stood 20 m short of the corner, out round a parked car |  |
| salisbury-1 | 16 | 2: traffic crossing the give way line as the answer is to go (runner). 5: "Approaching" while stood at it |  |
| salisbury-2 | 16 |  |  |
| tolworth-london-1 | 16 |  |  |
| tolworth-london-2 | 16 |  |  |
| tolworth-london-3 | 16 | 3-4: "the blue car" was red. 14: the light was red and called green |  |
| tolworth-london-4 | 16 | 5-6: 0.4 m over the middle at the give way line, for a parked car. 16: the light was red and called green |  |
| upton-1 | 16 | 2: "was clear" with a car on the far side; now "your side was clear" |  |
| upton-2 | 15 | 5 `arrowe-crossing`: never came (runner). 2: as Upton 1 |  |
| wednesbury-1 | 16 |  |  |
| worksop-2 | 16 |  |  |
| arbroath-1 | 14 |  |  |
| basildon-1 | 16 |  |  |
| bredbury-manchester-1 | 16 | 5-6: stood 10 m short of its line | 13-14: 0.25 m over the kerb (cause 5) |
| bridgend-1 | 16 |  |  |
| carlisle-1 | 16 |  |  |
| chorley-1 | 16 |  | 3-4: a bus standing 1.3 m over the kerb (cause 2) |
| doncaster-1 | 16 | 1: "close" and 48 m off |  |
| duns-1 | 16 |  |  |
| galashiels-1 | 16 | 13-14: 1.4 m over the middle past parked cars | 15-16: 0.3 m over the kerb (cause 5) |
| hartlepool-1 | 16 | 11-12: vehicles parked on the signal crossing (parking) |  |
| hornchurch-london-1 | 16 |  | 6: a bus crossing in front as the answer is to go (cause 1) |
| lerwick-1 | 16 |  |  |
| loughton-london-1 | 16 |  |  |
| newtownards-1 | 16 | 11-12: a car parked at the stop line, the learner out round it (parking) |  |
| orkney-1 | 16 | 11: SCHOOL KEEP CLEAR was mirrored (road words) |  |
| redhill-aerodrome-1 | 16 |  |  |
| scunthorpe-1 | 16 | 5-6: 1.3 to 1.6 m over the middle, the person half behind a pickup |  |
| southend-on-sea-1 | 16 |  |  |
| stornoway-1 | 16 |  |  |
| trowbridge-1 | 16 | 1: the red car over the middle. 4: 9.4 m short of the stop line |  |
| ballachulish-1 | 16 |  | 4-5, 16-17: about 10 m short of the corner for a left turn (cause 3). 1-3 stood still once, came the second time (knot) |
| bredbury-manchester-2 | 16 | 4: "gone off along Lingard Lane" while the red car was beside it (words). 5: the turn left before the lights was not said. 15-16: 14 m short of the corner |  |
| kingussie-1 | 16 |  |  |
| medway-ambley-road-1 | 16 |  | 7-8 `sovereign-roundabout`: "the give way line", and none is drawn (known) |

Three routes (Ballachulish 1, Kingussie 1, Medway Ambley Road 1) are held back and cannot be opened by the picture tool: their pictures were taken with a local build that listed them, not committed.

## Mended in the code

| What | Where | Test |
| --- | --- | --- |
| Lights called red were green while a bus or car ahead was still short of them; now they are red while it is asked | `runner.ts` `holdLights` | `runnerLights.test.ts` |
| "Nothing more was coming" with traffic still crossing in front: up to 6 s are waited for it | `runner.ts` `trafficAhead` | `runnerLights.test.ts` |
| A question that never came: the car stood back from its line for someone crossing beyond it, who was held until it was there | `runner.ts` `WALKER_CLEAR` | `runnerLights.test.ts` |
| SCHOOL KEEP CLEAR, STOP and the wheelchair of a bay read mirrored | `roadWords.ts` | `roadWords.test.ts` |
| Cars parked at a stop line and on the crossing beyond it | `townscape.ts` `parkAtKerbs` | `parkedAtLights.test.ts` |

## Left in the code, by cause

1. **A bus still crossing as the answer is to go: mended.** Hornchurch 6 `abbs-cross-lights` p(-272.98,-209.94). A bus on the move is waited for until all of it is off the junction, 12 s at most.
2. **Buses over the kerb and through parked cars: mended, and counted by `node tools/centres/buses.mjs`.** All five places were clean when looked at again. Four buses round one question of each of the 411 routes for a minute: wheels over a kerb 325 s before, 35 s after; the body more than 0.6 m over 1324 s and 204 s; in something solid 254 s and 127 s. At 54 of them for ten minutes: 732 and 99, 2571 and 448, 405 and 234. Left: bollards at tight roundabouts (Coupar Angus Road, Dundee; Coseley Road, Wolverhampton; Goring Road, Worthing; Radford Street, Derby), some parked cars and lamps (Long Hill Road and Bradford Road, Huddersfield), and corners too tight for a bus (Stanley Street, Worksop; Largewood Avenue, Tolworth).
3. **A left turn waited for about 10 m before the corner.** Ballachulish 4-5 `village-left` p(-364.58,-145.7), 16-17 `b863-return-left` p(900.18,-359.19). `stopLines.ts` `openingAfter` brings the car up for right turns only.
4. **The app asks earlier than the route says.** Knaresborough 2 12 `chain-lane-mini`, Bredbury 2 4 `essex-mini`: the "clear" question comes as soon as the road user no longer meets the car's way, so words such as "had gone off along ..." are not yet true. Mended in those two by the words.
5. **0.25 to 0.3 m over the kerb, standing.** Bredbury 1 13-14 `ashton-lights` p(-159.17,414.67), Galashiels 15-16 `gala-water-roundabout` p(-148.88,-143.29).
6. **Known, more places.** No line drawn: Medway 7-8 `sovereign-roundabout` p(-414.47,-662.36). Knots: Garretts Green 3 `lea-village-roundabout` p(-730.2,-73.3), never in four tries; Ballachulish `b863-left` p(1110.5,-445.8), once in two. Two sets of lights: Knaresborough 2 6 `king-james-crossing` p(-290,62.79), Hartlepool 11-12 `burn-road-crossing` p(-168.26,148.16), 25 m apart.
7. **Lamp posts across the picture**, the commonest small thing: among others Duns 5-6, Stornoway 4 and 7, Bredbury 2 14. `framing.ts` counts them where they cover the car, not beside it.
