# The lanes of the Country roads lessons

Three drives on two lanes north of Lanreath, Cornwall (`src/lessons/syllabus.ts`, lessons with `lane`). Each file here is the
spec of one scene in `public/scenes/`; `tools/scenes/lane_scene.mjs` builds it:

```sh
python3 -I tools/centres/fetch_osm.py lanreath.osm 50.3935 -4.5700 1700 2
node tools/scenes/lane_scene.mjs lanreath.osm
```

| From the map (OpenStreetMap, ODbL, 2 January 2027) | Ours |
|---|---|
| Where the lanes go: ways 43376232 and 43376184, and the lanes and roads that join them; farms and houses, woods, fields | The curve between the map's points (none is moved) |
| | The width: 3 m, room for one car. The map gives none |
| | Banks and hedges on both sides, and the trees in them, as such lanes have; where the map has hedges beside the lane, ours stand instead |
| | Every passing place, lay-by, field gate and patch of mud |
| | The limit of 60: the map has none, so the national one |

`at` is metres along the way, `left` and `right` the learner's. Who is met (`users`) comes on to the lane, out of sight, once
the learner is at `when`; `tests/unit/countryLanes.test.ts` checks that nobody appears in view.
The ground is flat here; the real lanes are not.
