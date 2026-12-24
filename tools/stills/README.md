# Still pictures of the scenarios

`still.cjs` takes the pictures listed in `set.txt`, from behind the learner's car: 1080 x 1920, JPG, nothing drawn over
them. Its header says how to run it (the app built and served; every picture, or those whose name you give).

- The learner's car is blue, in the pictures as in the Simulator. The other cars are other colours.
- Name each picture after the challenge and the place: "Roundabout first exit at Goring Road".
- Street names stay in the picture.
- Any car that signals has its indicator lit, the learner's and everyone else's.
- A road user just ahead sits close in front of the learner (a cyclist: about 2 m), whole and in view.
- A busy street: other traffic, people on the pavements, parked cars, shops or houses; nothing in front of what the
  picture is about.
- Dry daylight. Do not put the pictures in the repository.
- Credit with every use: "© OpenStreetMap contributors"; car model by muha692 (Sketchfab, CC BY 4.0), recoloured.

## A picture in set.txt

A paragraph: the name, then one line for each thing in it. Metres on the scene's map (x east, z south); headings in
degrees, clockwise from north.

- `route`: the Scenarios route whose streets it is on (`brentwood-1`), or a practice (`practice/reverse-bay`: the car park).
- `seed`: who is about (the people look different with another number).
- `learner`: x z heading, then `left` or `right` if signalling, and `reverse` if in reverse.
- `car`: which one, x z heading, then `left` or `right` if signalling. `traffic-0` and `traffic-1` are buses, `traffic-2` and
  `traffic-3` cyclists, `traffic-4` to `traffic-29` cars. Traffic not named is not in the picture.
- `person`: `walk`, `stand`, `childwalk` or `childstand`, x z heading, and how far into their stride. About eleven adults and
  two children are drawn in full; more than that are simple figures.
- `light`: x z of a stop line, and `red`, `red-amber`, `amber` or `green`. With any given, every other light is red.
- `eye` and `look`: where the picture is taken from and looks, in the car's own metres (right, up, back); `fov` in degrees.

The parked cars, buildings and trees are the scene's own. Look at every picture at full size before keeping it.
