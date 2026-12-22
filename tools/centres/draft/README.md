# Draft tools for building a centre route

Working tools from the build of rows 97 to 120. They are drafts: terse, lightly tested, and not part of the build or the tests. The rules for a route are in `tools/centres/README.md` and `content/packs/BATCH_BUILD_BRIEF.md`; these only make the work quicker. Nothing here calls an outside service except `govuk.py`, which sends a postcode to gov.uk.

Run everything from the repository root. The `.mjs` tools load the engine through vite, so `npm ci` first. `draw.py` needs Pillow.

Positions are scene metres (x east, z south). `s` is metres along the planned route.

## Order of work

1. `python3 tools/centres/draft/osmq.py <file.osm> <lat0> <lon0> [name,name]`
   Roads, signals, crossings and mini-roundabouts in the download, in scene metres, to choose a loop before building a scene.
2. Build the scene (`tools/centres/build_centre.mjs`), then
   `node tools/centres/draft/probe.mjs dump <scene> <out.json>` and `python3 tools/centres/draft/draw.py <out.json> <map.png>` for a map.
3. `node tools/centres/draft/try.mjs <scene> <x,z,hdg> "<x,z;x,z;...>" ["<other list>"]`
   Does each list of through points plan, and how long is it.
4. `node tools/centres/draft/probe.mjs plan <plan.json> [out.json]`
   plan.json: `{scene, start:{x,z,headingDeg}, through:[[x,z],...]}`. Prints the length, the roads by `s`, stop lines, crossings, mini-roundabouts, roundabouts, side roads, and the stretches with both kerbs clear of parked cars (for pulling up and pedestrians). If it cannot plan, it says which through point fails.
5. `node tools/centres/draft/clear.mjs <plan.json or spec.json>`
   Bollard check: the car's box along the planned line against fixed things (`HIT`, and `near` under 0.25 m) and off the carriageway. Do this before placing challenges; a hit on a splitter island means another way round.
6. `node tools/centres/draft/gen.mjs <spec.json> [--dry]`
   Route generator. Writes `src/decision/routes/<camel>Route<N>.ts` and `...Paths.ts` and `<spec>.out.json` (table rows, marks, ahead keys). `--dry` only prints the gaps between challenges and warnings. The challenge templates are in `templates.mjs`.
   Then `node tools/centres/draft/fit_frames.mjs <spec.json> [...]`: gives a pause another camera (`view` in the spec) where the usual one does not show the road user, and generate again. `tools/centres/pause_pictures.mjs` checks the real pictures.
7. `node tools/centres/draft/drive.mjs <route-id> [traffic 0|1] [seed|-] [skip]`
   One headless drive with every check of `tests/unit/decisionDrive.centre.test.ts`, each failure on its own line. Quicker than the test for finding what is wrong; the test's 6 of 6 is still the rule for listing.
8. `python3 tools/centres/draft/wire.py <slug> <Name> <CONST> <camel> <colour> <listed 0|1> <spec.out.json> [label]`
   Adds the route to `index.ts`, its ahead keys to `decision.test.ts` and, when listed, the button and the centre name.
9. `tools/centres/draft/finish.sh <slug> <build-dir>`
   Route map PNG, the route's entry merged into `src/decision/routeEvidence.json`, and the ROUTES.md table (`table.py`). Expects `spec.json` and `spec.out.json` in the build dir.

Others: `evidence.py <ev.json>` writes `content/sources/pass2/<slug>-evidence.json` from a short spec (see its docstring); `sentences.mjs <route-id>...` lists instructions no other route says and whether a voice clip exists; `govuk.py <postcode>` prints the centres gov.uk lists; `lib.mjs` is shared helpers.

## The spec for gen.mjs

Top: `slug, camel, n, id, CONST, name, scene, title, doc, start, through, challenges, shifts`. See `specs/*.spec.json` for the five routes built with it.

Each challenge has `type` (`emerge`, `right`, `sideped` (a left turn with someone crossing the side road; `at` is the turn), `ped`, `zebra`, `crossing`, `lights`, `pullup`, `moveoff`, `mini`, `roundabout`), `id`, and `at` (the `s` of the junction, crossing or stopping place). Options: `I` (the `s` of the instruction), `end`, `dir`, `exit`, `road`, `to`, `from`, `name`, `instruction`, `title`, `run`, `ahead`, `behind`, `all`, `quietMore` (`[[x,z,r],...]` extra quiet circles), `quietAt` and `quietR` (replace the quiet circle), `quietUntilS`, `actorFrom` (`[x,z,hdg]`), `actorFromS`, `look` (`sideped`: `[yaw,pitch]` of the camera, where a corner building hides the mouth), `actorVia`, `actorExtra`. (Where a road user would brush parked cars, give `actorVia`: it is then planned round them, as the car is.) `shifts`: `[{fromS,toS,left}]`; a negative `left` eases the car to the right off a kerb at a tight corner.

## Things that cost time

- Pull-ups are measured by `tools/centres/pullUpPlace.mjs` (10 m from a junction mouth on either side, off bus stops, at the kerb): run `node tools/centres/pull_up_places.mjs <route-id> -v` after moving one.
- On a road with two lanes each way the planner takes the outer one: `lanes` (`[{fromS,toS,left}]` in the spec) keeps the car in the left one.
- A road user whose points are all on one road turns off at the first junction. Straight-through road users use the road's centreline offset into the left lane (`lane()` in gen.mjs).
- A lights challenge's stop must be about 6.5 m back from the stop line, or the pause never comes.
- Pulling up and pedestrians need both kerbs clear of parked cars; use the stretches `probe.mjs plan` prints.
- A quiet circle that covers another arm's stop line fails Skip ahead. Shrink it with `quietAt`/`quietR`.
- Skip ahead needs one gap of about 260 m between a challenge's end and the next instruction.

## specs/

- `<centre>.spec.json`: the specs the listed routes of rows 97 to 120, and Irvine, Maidstone, Gloucester and Borehamwood, were generated from.
