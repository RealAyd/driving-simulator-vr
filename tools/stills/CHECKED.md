# Pictures checked at full size

Every picture in `set.txt`, taken at 1080 x 1920 from the app at realism aabdc877 and looked at against the rules in
README.md. In all of them: markings whole, no gap or grass wedge in the pavement, shops with fronts and doors, shadows
under everything, nobody walking at a road without a crossing.

| Picture | Learner's car | Other vehicles | People |
|---|---|---|---|
| Roundabout first exit at Wellesley Road | clear of both kerbs, nose at the line, signalling left | one crossing in front, one on the ring, the rest in their lanes | 10, along the pavement |
| Roundabout second exit at Risley Avenue | clear of the hatching and the bollard, nose at the line, no signal | two on the ring, the rest in their lanes | 10, along the pavement |
| Roundabout third exit at Dyas Road | clear of the hatching and the bollard, nose at the line, signalling right | two on the ring, the rest in their lanes | 9; child beside an adult, away from the kerb |
| Roundabout fourth exit at Weir Hall Road | clear of the hatching and the bollard, nose at the line, signalling right | two on the ring, the rest in their lanes | 9; child beside an adult, away from the kerb |
| Mini-roundabout left turn at High Street | nose at the line, clear of the kerb, signalling left | one on the roundabout, the rest in their lanes | 10; child beside an adult |
| Mini-roundabout ahead at Station Road | nose at the line, clear of the kerb, no signal | one on the roundabout, the rest in their lanes | 11; child beside an adult |
| Mini-roundabout right turn at Leg Street | nose at the line, clear of the kerb, signalling right | two on the roundabout, the rest in their lanes | 10; child beside an adult |
| Left turn from a side road at High Street | past the triangle, nose at the line, signalling left | passing both ways, one cyclist | 10; child beside an adult |
| Right turn from a side road at Warley Hill | past the triangle, nose at the line, signalling right | passing both ways, two cyclists | 8; child beside an adult |
| Right turn across oncoming traffic at Guildford Street | close to the middle line (0.1 m), not on it, signalling right | oncoming queue in its lane | 12; child beside an adult |
| Traffic lights ahead at London Road | behind the stop line at red | one waiting opposite, one turning out with its indicator lit | 9, along the pavement |
| Traffic lights left turn behind a cyclist at Easterhouse Road | behind the cyclist (about 2 m), signalling left | bus and cars in their lanes | 8, along the pavement |
| Traffic lights right turn at Ford Road | behind the stop line at red, signalling right | crossing on green | 9; two on the crossing, child beside an adult |
| Zebra crossing at Station Road | behind the give way line of the crossing | oncoming queue in its lane; one parked | 9; two on the crossing |
| Pedestrian crossing with lights at East High Street | behind the stop line at red | oncoming waiting at red | 11; three on the crossing, the child beside an adult |
| Pedestrian stepping out at Netherley Place | in its lane | in their lanes | 13; one steps out (the scenario), child beside an adult |
| Left turn with someone crossing at Penrhyn Road | clear of the kerb, signalling left | in their lanes | 12; one crosses the side road (the scenario) |
| Meeting traffic between parked cars at Lyons Lane | in its lane, behind the parked cars | parked cars at both kerbs, the oncoming one between them | 9; child beside an adult |
| Moving off with a cyclist coming past at Park Avenue | by the kerb, signalling right | cyclist passing, clear of the car | 9; child beside an adult |
| Pulling up on the left at Hamlet Road | in its lane, signalling left | parked ahead, oncoming in their lane | 9; child beside an adult |
| Crossroads straight across at Hertford Road | past the triangle, nose at the line, no signal | crossing both ways, two cyclists | 10; child beside an adult |
| Leaving the test centre at Capesthorne Road | nose at the line, signalling left | passing both ways, two cyclists | 12; child beside an adult |
| Right turn into the test centre at Douglas Road | in its lane, signalling right | oncoming queue in its lane | 9; child beside an adult |
| Forward bay parking at the supermarket car park | clear of the parked cars, signalling right | parked in their bays | 9, on the paths |
| Reverse bay parking at the supermarket car park | reversing lamps lit, lined up on the empty bay | parked in their bays; the two beside the bay run off the edge | 8, on the paths |
| Parallel parking at Upper Brownhill Road | beside and behind the parked car, reversing, signalling left | oncoming in their lane | 9; child beside an adult |
| Pulling up on the right at Drove Road | by the right-hand kerb, signalling right | in their lanes | 8; child beside an adult |

## Places given up

- Goring Road (worthing-1, first exit): a wedge of grass is still in the pavement near (373, 760).
- Old Oscott Lane (birmingham-kingstanding-2, second exit): the splitter's bollard has no keep-left sign, see below.

## Faults in the app, not in the placing

- birmingham-kingstanding-2, old-oscott-roundabout, bollard at (114.4, -230.0): its keep-left sign is taken away and the
  bollard is left. `layoutSignage` drops the signs near `kerbClear` points; `buildWorld` still draws the bollard.
- worthing-1, near (373, 760): the wedge of grass, between the paved square and the pavement of Goring Road.
- The car park (practice/forward-bay, practice/reverse-bay): its parked cars are written in
  `content/locations/practice-car-park.json` as the old set's models, so they are one colour all over, bumpers and all.
