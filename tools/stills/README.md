# Still pictures of the scenarios

`still.cjs` takes the pictures listed in `set.txt`, from behind the learner's car: 1080 x 1920, JPG, nothing drawn over
them. Its header says how to run it (the app built and served; every picture, or those whose name you give).

- The learner's car is blue, in the pictures as in the Simulator. The other cars are other colours.
- Name each picture after the challenge and the place: "Roundabout first exit at Goring Road".
- Street names stay in the picture. No real shop names: `still.cjs` calls each shop by what it sells ("Bakery").
- Any car that signals has its indicator lit, the learner's and everyone else's.
- A road user just ahead sits close in front of the learner (a cyclist: about 2 m), whole and in view.
- The learner's car stands where the app drives it: on the way of `decisionPath` (src/decision/plan.ts), never at the
  scenario's `pause.at`, which is only a marker. Its nose is at the line, not over it.
- Nobody added to a picture faces or walks towards a road where there is no crossing. People walk along the pavement, in
  the line of the kerb, with room for their next ten steps, or stand at a stop, a window or in a pair talking, or use a
  crossing that is there. The one exception is a scenario about someone in the road (`out`). A child walks beside an adult,
  on the side away from the kerb. No two people the same; the lighter clothes further off.
- The learner's car has clear road to be seen between it and any middle line, hatching or bollard: 0.3 m at least.
- In a manoeuvre (pulling up, parking, moving off) nothing comes at it nearer than 80 m. What keeps the street busy goes the
  same way, or is parked.
- No two cars alike in a picture, the parked ones counted, and from picture to picture as many models and colours as there are, all
  of them colours the streets have; the one the picture is about in a colour that stands out, and not blue. The same for people:
  everybody the app has, nobody near the car in two pictures running, the yellow jacket in three at most. `check.mjs` ends with
  how varied they are.
- At least six vehicles and eight people whole in the picture, none cut off at its edge.
- A busy street: other traffic, people on the pavements, parked cars, shops or houses; nothing in front of what the
  picture is about.
- Dry daylight. Do not put the pictures in the repository.
- Credit with every use: "© OpenStreetMap contributors"; from Sketchfab, CC BY 4.0, recoloured: car by muha692, bicycle by patrakeevasveta, helmet by MR.Sirapop; trees: Meta and World Resources Institute, CC BY 4.0.

## A picture in set.txt

A paragraph: the name, then one line for each thing in it. Metres on the scene's map (x east, z south); headings in
degrees, clockwise from north.

- `route`: the Scenarios route whose streets it is on (`brentwood-1`), or a practice (`practice/reverse-bay`: the car park).
- `seed`: who is about (the people look different with another number).
- `learner`: x z heading, then `left` or `right` if signalling, and `reverse` if in reverse.
- `car`: its model and colour, x z heading, then `left` or `right` if signalling: `tc-hatchback #8e1f1f 12.4 -30 90`. The models are the
  app's own (src/assets/carSpecs.ts), `bus-single`, `bus-double`, `cyclist` and `motorbike`. The drive's own traffic is not in
  the picture.
- `person`: `walk`, `stand`, `childwalk` or `childstand`, x z heading, and how far into their stride. About eleven adults and
  two children are drawn in full; more than that are simple figures.
- `light`: x z of a stop line, and `red`, `red-amber`, `amber` or `green`. With any given, every other light is red.
- `eye` and `look`: where the picture is taken from and looks, in the car's own metres (right, up, back); `fov` in degrees.

- More on `learner` and `car`: `opposite` where it is off its own lane on purpose (a manoeuvre, past a parked car). On
  `person`: `out` as above, and who they are drawn as (`rb-man-5`; without it, whoever comes).

## Before a picture is shown

1. `node tools/stills/check.mjs [part of a name ...]`: the people and vehicles in the list against the rules above.
2. Take it, and look at it at full size against `CHECKED.md`; write the answers there. A picture that fails is mended or
   dropped, never shown.

The parked cars, buildings and trees are the scene's own. Look at every picture at full size before keeping it.
