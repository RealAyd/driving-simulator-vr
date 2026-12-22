# How the Greenford (Horsenden Lane) route was built

Route 1 (22 December 2026, the build-all order, row 78 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`, on the model of the Bradford (Thornbury), Horsforth and Stevenage routes.

## 1. The site, and the evidence (pass 2)

gov.uk's centre finder gives Greenford (London), 96 Horsenden Lane North, Greenford UB6 7QH (read 22 December 2026).
DVSA's position (7,106 tests) is on the building the map names Driving Test Centre at number 96; routepov.com gives the
same address and all 8 of its traces start on Horsenden Lane North in front of it. One source names roads, so every road
is likely. `content/sources/pass2/greenford-horsenden-lane-evidence.json`.

## 2. Choose

South of the centre Horsenden Lane North runs over Horsenden Hill to the signalled canal bridge with no side road, so
every short loop goes north. The traces' four most used roads make a square there: Horsenden Lane North (8 of 8),
Melville Avenue (6), Whitton Avenue East (6) and Greenford Road (8). The route drives that square anticlockwise (every
turn on to and off the main roads is then a left turn, and the Greenford Road and Whitton Avenue lights, a split
junction, are taken by their left slip), after a first, smaller loop east along Whitton Avenue East to the
mini-roundabout at The Rise and back by Rosewood Avenue and Robin Hood Way, which gives the mini-roundabout and the
right turn out of Melville Avenue. A figure of eight, 3.3 km, with no large roundabout, dual carriageway or
grade-separated junction on it. Horsenden Lane North and Melville Avenue north of the centre are driven twice, the same
way, and Horsenden Lane North past the centre a third time coming back.

The order of the eight follows from the 300 m spacing: the way out, the end of Melville Avenue (345 m), the
mini-roundabout (690 m); on the second loop the signal crossing on Whitton Avenue East, the zebra on Greenford Road,
the pull-up on Horsenden Lane North past Sherwood Avenue (no side road on the left from there to Melville Avenue), and
the right turn into the centre, said 339 m after the car moves off. The lights at each end of Greenford Road are driven,
not assessed: each is within 300 m of the zebra.

## 3. Build

`python3 -I tools/centres/fetch_osm.py gf.osm 51.55023 -0.33093 1100 3 --patches content/packs/greenford-horsenden-lane/osm-patches.json`
(OpenStreetMap data fetched 22 December 2026), then
`node tools/scenes/build_scene.mjs greenford-horsenden-lane-route-1 "Greenford (Horsenden Lane)" 51.55189 -0.33288 760 gf.osm 51.549727,-0.33093 51.549844,-0.330439 219091745`.

- One map fix (`osm-patches.json`): the centre's way out, an unnamed service road, is named "Driving Test Centre" so the
  planner can leave and turn back in by it.
- The scene is 760 m each way, not 600: at 600 the next point of Whitton Avenue East beyond the mini-roundabout fell
  outside, the road was cut at the mini-roundabout, and it had three arms, not four.
- The zebra crossing on Horsenden Lane North 70 m north of the centre is on the map at the join of two ways; the scene
  builder places a crossing only inside a way, so the scene has no zebra there (*to fix in the scene builder*; the
  patch tool can move a crossing only on to another mapped point, and the nearest are 18 m and 35 m away). The route
  drives over the place three times and assesses nothing there.

The road users' paths are the roads' own centrelines offset into the left lane, the red car's round the
mini-roundabout's centre, the pedestrians' straight across the crossings, and the cyclist's the car's own line eased
out round the car at the kerb.

## 4. Check and drive

See `ROUTES.md`.

## 5. List

Listed at 6 of 6: the button, the centre's name, the route's evidence entry, the centre's roads file and its entry in
the route list (by hand, in the tool's shape). Details in `ROUTES.md`.
