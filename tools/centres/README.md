# Building a centre's decision routes

The steps the pilot centres (Salisbury, Sheffield (Middlewood Road), Morden) took, as commands. The rules are in
`content/packs/ROUTE_TEMPLATE_RULES.md`; the method in `content/packs/*/HOW_WE_BUILT_IT.md`.

1. **Map data.** Tiles merged into one file, with the centre's map fixes applied:

   ```sh
   python3 -I tools/centres/fetch_osm.py <scratch>/<slug>.osm <lat> <lon> <half> 3 --patches content/packs/<slug>/osm-patches.json
   ```

   A fix is needed where the map is right but the engine reads it wrongly (a building on a roundabout's island, a
   signal at a way end). Record each in `content/packs/<slug>/osm-patches.json` with its reason (`patch_osm.py` lists
   the kinds), never by hand-editing the download, so the scene can be rebuilt the same.

2. **Scene.** `node tools/scenes/build_scene.mjs <slug>-route-N "<label>" <lat> <lon> <half> <scratch>/<slug>.osm [start lat,lon] [facing lat,lon] [service way ids]`.
   The scene records the point it is built round, for step 4.

3. **Routes.** `src/decision/routes/<camel>RouteN.ts` and `…Paths.ts`, as `chelmsfordRoute1.ts`; listed in
   `src/decision/routes/index.ts`, its centre in `content/sets/list.json` (its button), then `npm run sets`, and the directions recorded
   (`node tools/voice/make_voice.mjs`). Or a set written as data: `tools/routes/README.md`.

4. **Rules.** `node tools/centres/check_route.mjs <slug>-1`: length, the share on confirmed and likely roads,
   each challenge's kind and the known junction it is at, spacing, and the mix, against
   `content/sources/pass2/<slug>-evidence.json`. Exits 1 when a rule is not met; a rule the area cannot meet is
   explained in `ROUTES.md`.

5. **Drives.** `CENTRE=<slug> npx vitest run tests/unit/decisionDrive.centre.test.ts`: the authoring rules, and each
   route driven with the right answers, with traffic (patterns 4 and 14) and with Skip ahead. A route's own moments
   (the cyclist close behind as the car moves off) can be checked in a test file of the centre's own.

6. **Ways.** Each prints what is wrong; `PART=1/4` splits it, `OUT=<file>` writes it down, `all` takes every route:
   `node tools/centres/car_line.mjs <ids>` (the learner's whole car in its lane; the planner sees to it, `src/decision/inLane.ts`),
   `node tools/centres/lanes.mjs <ids>` (the lane it is in at each line, of two or more: `src/world/roadLanes.ts`; the map's lanes and arrows
   are in `content/roadLanes.json`: run `lane_tags.py` after making a scene); road ends closed to cars are in `content/closedEnds.json`: run `closed_ends.mjs`, `--check` says when there are new ones; those that join a real road, not looked into yet, are in `closed_ends_join.json`, by place,
   `node tools/centres/far_kerb.mjs <ids|all> [--put]` (a parked car that reads as the next one coming where the answer is go; `--put` takes it out of the map, for every set on it) and after it
   `node tools/centres/parked_words.mjs <ids|all>` (words that say a car is parked where none is now: run it over every set on the same map),
   `node tools/centres/banned_turns.mjs <ids|all>` (turns the map says are banned, no way may make one; `--fetch` and then `--app` after making a scene or a centre: `--app` writes what mock tests and the free drive's guide leave out;
   what it finds stays out of the repository, which is public),
   the same as it is really driven: `DRIVEN=<ids> OUT=<folder> … drivenLine.test.ts`, then `car_line.mjs <ids> --driven <folder>`
   (the car cuts inside a corner planned too tight for it: `src/test/drivable.ts`),
   `node tools/centres/reds_seen.mjs <ids|all>` (lights it would go through at red: none),
   `node tools/centres/needless_shifts.mjs <ids|all>` (a route's `shifts` its lane has made needless; `--mend` takes them out),
   `node tools/centres/over_at_line.mjs <ids|all> [--corners]` (where it waits over the middle, or astride two lanes),
   `node tools/centres/right_waits.mjs <ids|all>` (right turns waited for well short of the side road, and what stands in the way),
   `node tools/centres/on_lane_line.mjs <ids|all> [--driven <folder>]` (a question asked on the line between two lanes, on the move too),
   `WAYS=<ids> npx vitest run tests/unit/vehicleWays.test.ts` (no wheel off the road), `KERB=<ids> … kerbClear.test.ts`
   (parked cars clear of everyone), `SOLID=<ids> … solidWays.test.ts` (no wall, tree or post in anyone's way),
   `BRIDGES=<ids> … roadBridges.test.ts`, and `ARRIVALS=<ids> OUT=<file> … arrivals.test.ts` with
   `python3 -I tools/centres/arrivals.py <file>` (road users come on time, and are in the picture).
   `node tools/centres/narrow_roads.mjs <ids>`: where parked cars leave two everyday cars no room to pass, on the ways a set drives (`narrow-roads.md`: all of them).
   `node tools/centres/appear.mjs <ids>`: road users who come into being in plain view; `finish/further_back.mjs` works out where each has to begin.
   `node tools/centres/bollard_signs.mjs`: keep-left bollards at the nose, further back or none (one moved back has to be driven past:
   name it in `src/decision/kerbClear.json` if the car touches it), and `node tools/centres/paved_gaps.mjs`: wedges of grass in paving;
   `node tools/centres/torn_ground.mjs [scene ids] --list`: torn ground on traffic islands and steps in the kerb, seen from above.
   `node tools/centres/crossing_ends.mjs [scene ids] --list`: the ends of crossings with no pavement under them, and which of those are paved as drawn.
   `node tools/centres/stops.mjs <ids>`: where the car stands for each question, and how far behind its line. A route only says
   roughly where: `src/decision/stopLines.ts` puts the front of the car half a metre behind the line, or level with the side
   road it waits to turn right into. `STOPS=all PART=1/4 … stopLines.test.ts` checks every route.
   `node tools/centres/buses.mjs [ids] [--places 54] [--seconds 600] [--part 1/3] [--where]`: how long the traffic's buses are
   over a kerb, in something solid, or standing across a junction, at a question of each route. With `--lorries`: the same for lorries, an ambulance and a
   fire engine, and how long they are on a road too narrow for them.
   `node tools/centres/step_out.mjs [ids] [--patterns 4,14] [--every 10] [--part 1/3] [--where]`: whether people look before
   they step into the road: what was coming that could not stop for them, lights not red, and standing about in the road.
   `node tools/centres/standing.mjs <scenes|all> --list`: odd things standing about (garden fence on paving, water up to a
   pavement or a wall, paths over paving, thin towers of flats).

   `node tools/centres/lay_out.mjs <names|centres|scenes|all> [--part 1/4] [--again] [--solid] [--out <file>]`: every place the app
   can open (the free-drive centres too), laid out as the app does: an error, a number that is none, a place that comes out
   differently a second time, anything solid on a road. All of them, in four parts at once: about 15 minutes. `<files> --table 10`:
   the slowest, and their slowest step.

7. **Review.** `node tools/centres/review_sheet.mjs <ids> --out <dir>`: a page a route with what is said, what is right
   and what is marked, next to what the map shows there; lines starting `??` are where they do not agree. Each different
   marking is written once, in `sets.md`. Someone other than the builder reads them. `node tools/centres/word_checks.mjs
   <ids|all>` looks for what reviewers kept finding by hand (its header lists the kinds): settle every line, or say why it is right.
   `node tools/centres/done_words.mjs` writes what a question shows once part of its direction is done (`src/decision/doneWords.ts`).
   `node tools/centres/traffic_all.mjs all --out <file> --part 1/4` drives 30 vehicles for 5 minutes at every scene and counts
   turns on the spot, jumps, long stands, overlaps, wrong way and wheels off the road; `--sum <files> --than <older files>`: the
   worst places, before and after.
   `node tools/centres/said_late.mjs <ids|all> --out <dir>` drives a route and lists directions that end under 5 s before their
   question; `node tools/centres/said_earlier.mjs <dir>`, once all are driven, writes how much sooner each is said
   (`src/decision/sayEarlier.ts`). `node tools/centres/passed_names.mjs <ids|all>` lists words that name what is behind the car.
   `node tools/centres/word_facts.mjs all --out <dir> --part n/3` drives every route and writes who is where at each question (an hour);
   `node tools/centres/word_reads.mjs <dir>` lists the words that do not fit it.
   `node tools/centres/word_things.mjs all` lists every text (feedback and results too) that names a line, light, crossing, lane, roundabout or road that is not there (no drives: minutes).
   `node tools/centres/lights_seen.mjs all --list` lists the questions about red or green in which no light of the car's own set can be
   seen in that colour, from the driver's seat or in the question's picture (40 minutes).
   `node tools/centres/paint.mjs` counts the metres of one road marking lying on another in every scene (`--list`: where); the
   markings are all in `src/world/roadPaint.ts`.
8. **Docs.** `content/packs/<slug>/ROUTES.md` and `HOW_WE_BUILT_IT.md`, with step 4's numbers. Sources stay in the
   repository (evidence files, ROUTES.md): nothing public names them (`public/legal/credits.html` has map and DVSA
   credits only).

## A mock test on a bigger map

A centre's own map (`public/centres`, 700 m square) can be too small for a mock test. `content/centreMaps.json` says which of its
sets' scenes its mock test and free drive are on instead, and where they start (`src/generator/centreMaps.ts`), or, with no scene, only another start on its own; lessons stay on its own.
`node tools/centres/centre_maps.mjs --short` lists centres still short; `… centre_maps.mjs "<name>" --out <file>`, then
`--merge <file>`, works one out. After changing one of those scenes, or how a mock test is planned: `centreMaps.test.ts`.
Then drive it whole: `MOCK="<name>" SEEDS=1,2,3 … vitest.stress.config.ts tests/stress/mockTests.test.ts`. Left on their own maps on
purpose: Norwich (Peachman Way) (on its set's scene cars stand face to face in one-lane streets that branch, Palgrave Road, for a minute; Lairg's,
which do not branch, are free since nobody goes in while the learner comes out: Traffic.learnerComesThrough) and Nottingham (Colwick) (its nearest start for a whole test is half a kilometre off).
