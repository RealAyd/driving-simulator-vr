# Pictures checked at full size

Each picture against the owner's list. "Wait" marks what is being mended in the app: the picture is taken again after that.

| Picture | Learner's car | Other vehicles | People | Road | Buildings | Busy | Light |
|---|---|---|---|---|---|---|---|
| Roundabout first exit at Goring Road | in its lane, clear of the hatching and bollard, nose behind the line, signalling left | each in its lane, none touching | ten, along the pavement or the square; the child beside an adult, away from the kerb | wait: a wedge of grass in the pavement at the near corner | shops with fronts | 7 vehicles, 10 people | clear, shadows |
| Roundabout second exit at Old Oscott Lane | in its lane, clear of the hatching and bollard, nose behind the line, no signal | each in its lane, none touching | eleven, along the pavement; the child beside an adult, away from the kerb | wait: the pavement ends square at the near corner | shops with fronts | 10 vehicles, 11 people | clear, shadows |
| Roundabout third exit at Aerodrome Road | in its lane, between the kerbs, nose behind the line, signalling right | each in its lane, none touching | eight, along the pavement; the child beside an adult, away from the kerb | wait: gaps in the pavement at the near corner and on the island to the right | houses and flats, whole | 8 vehicles, 8 people | clear, shadows |

The table above is for the pictures taken before the poses were put right. All 27 poses pass `check.mjs` and drafts of 24 of
them were looked at (not Ford Road, Park Avenue or Hamlet Road, posed as before); the full-size answers are written when the finals are taken.

## Faults in the app, not in the placing

- worthing-1, near (373, 760): a wedge of grass in the pavement at the corner of Goring Road and the roundabout.
- hendon-london-1, near (-1021, -470) and (-1013, -461): gaps in the pavement at the end of Aerodrome Road.
- redditch-1, windsor-roundabout: `pause.at` (-162.4, -343.1) is past the give way line; the pavement is grass for about 6 m
  before the corner; the splitter island's kerb is broken.
- birmingham-kingstanding-2, old-oscott-roundabout: the way driven has the car 0.2 to 0.3 m over the kerb at the line. In
  the picture it stands 0.35 m further right. worthing-1, george-v-roundabout: the same, 0.35 m.
- oswestry-1, leg-mini, near (-401, -880), and bristol-kingswood-1, bridge-mini, near (-106, -14): no give way line where the
  learner enters the mini-roundabout (the other arms have one); a thin strip of grass across the end of the road.
- winchester-1, romsey-mini, near (338, -620): grass drawn over the outer edge of the pavement on the approach; it ends in a
  slant before the corner.
- ballater-1, Netherley Place, near (66, -424): a patch of grass in the pavement beside the car.
- enfield-innova-1, near (-403, -155), and Capesthorne Road (leave-test-centre): grass across the pavement near the corner; at
  Capesthorne Road a thin green line over the road.
- The car park (practice/forward-bay, practice/reverse-bay): its parked cars are written in
  `content/locations/practice-car-park.json` as the old set's models (one colour all over, a dark slab under each), so
  `useVehicleSet('traffic')` does not change them.
- People look dark because most of the models wear dark clothes (body textures average 40 to 90 of 255): the same person is
  drawn the same near the car and 40 m away. The tool now puts the lighter ones further off.
