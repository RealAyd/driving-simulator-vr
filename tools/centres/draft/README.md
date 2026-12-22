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
   Bollard check (with the spec's `shifts`): the car's box along the planned line against fixed things (`HIT`, and `near` under 0.25 m) and off the carriageway. Do this before placing challenges; a hit on a splitter island means another way round, or the other way round the loop so the roundabout is left by its first exit. `shiftscan.mjs <plan.json> <fromS> <toS> [lefts]` tries sideways shifts on one stretch.
6. `node tools/centres/draft/gen.mjs <spec.json> [--dry]`
   Route generator. Writes `src/decision/routes/<camel>Route<N>.ts` and `...Paths.ts` and `<spec>.out.json` (table rows, marks, ahead keys). `--dry` only prints the gaps between challenges and warnings. The challenge templates are in `templates.mjs`.
7. `node tools/centres/draft/drive.mjs <route-id> [traffic 0|1] [seed|-] [skip]`
   One headless drive with every check of `tests/unit/decisionDrive.centre.test.ts`, each failure on its own line. Quicker than the test for finding what is wrong; the test's 6 of 6 is still the rule for listing.
8. `python3 tools/centres/draft/wire.py <slug> <Name> <CONST> <camel> <colour> <listed 0|1> <spec.out.json> [label]`
   Adds the route to `index.ts`, its ahead keys to `decision.test.ts` and, when listed, the button and the centre name.
9. `tools/centres/draft/finish.sh <slug> <build-dir>`
   Route map PNG, the route's entry merged into `src/decision/routeEvidence.json`, and the ROUTES.md table (`table.py`). Expects `spec.json` and `spec.out.json` in the build dir.

Before the drives: `inview.mjs [--fix] <route-id>...` checks that the road user the learner waits for is in the picture (phone and desktop, clear of the panel) and sets a camera that shows it.

Parked cars in the way: run `KERB=<route-id> OUT=<file> npx vitest run tests/unit/kerbClear.test.ts` and add the places it prints to `src/decision/kerbClear.json`; those cars are then taken away. Moving a path by hand is only for when that is not enough: `parked.mjs <route-id>...` lists every parked car the route's line or a road user's path passes too close, and what is near each pull-up. `roundparked.mjs <camel> <route-id> <actor-id>...` moves a road user's path out round them. Where a pull-up has no clear kerb, cars parked on the other side of the road (`parked` in the spec) keep the kerb opposite clear: the app parks nothing within 12 m of them.

Others: `leg.mjs <leg.json>` drives one stretch with several sets of shifts in seconds a try (the planned line can touch a bollard the driven car clears, and the other way round); `shiftfind.mjs <plan.json> <fromS> <toS>` searches for small shifts that clear a tight place; `evidence.py <ev.json>` writes `content/sources/pass2/<slug>-evidence.json` from a short spec (see its docstring); `sentences.mjs <route-id>...` lists instructions no other route says and whether a voice clip exists; `govuk.py <postcode>` prints the centres gov.uk lists; `lib.mjs` is shared helpers.

## The spec for gen.mjs

Top: `slug, camel, n, id, CONST, name, scene, title, doc, start, through, challenges, shifts`, and `parked` (`[{kind:'car'|'van',x,z,headingDeg}]`) where the route parks its own. See `specs/*.spec.json` for the five routes built with it.

Each challenge has `type` (`emerge`, `right`, `ped`, `zebra`, `crossing`, `lights`, `pullup`, `moveoff`, `mini`, `roundabout`), `id`, and `at` (the `s` of the junction, crossing or stopping place). Options: `I` (the `s` of the instruction), `end`, `dir`, `exit`, `road`, `to`, `from`, `name`, `instruction`, `title`, `run`, `ahead`, `behind`, `all`, `quietMore` (`[[x,z,r],...]` extra quiet circles), `quietAt` and `quietR` (replace the quiet circle), `quietUntilS` (background traffic kept out of the quiet circles until the car is past here), `actorFrom` (`[x,z,hdg]`), `actorFromS`, `actorVia`, `actorExtra`, `pullIn` (metres before a pull-up's stop where the car is in at the kerb; it eases in over the 14 m before that, so keep it past any parked car), `easeFrom` and `easeTo` (metres before a pull-up's stop where the cyclist starts to move out, and past it where the cyclist is back in), `lead` and `onward` (how far before and past the junction a road user met emerging right drives). A `lights` challenge at a signalled roundabout takes its own `title`, `instruction` and `signalMsg`. `shifts`: `[{fromS,toS,left}]`; a negative `left` eases the car to the right off a kerb at a tight corner.

## Things that cost time

- A road user whose points are all on one road turns off at the first junction. Straight-through road users use the road's centreline offset into the left lane (`lane()` in gen.mjs).
- A lights challenge's stop must be about 6.5 m back from the stop line, or the pause never comes.
- Pulling up and pedestrians need both kerbs clear of parked cars; use the stretches `probe.mjs plan` prints.
- A quiet circle that covers another arm's stop line fails Skip ahead. Shrink it with `quietAt`/`quietR`.
- Skip ahead needs one gap of about 260 m between a challenge's end and the next instruction.

## specs/

- `irvine.plan.json`, `maidstone.plan.json`: the loops found for rows 119 and 99 (start and through points only; no challenges yet). Their trial scenes were deleted: rebuild `irvine-route-1` at 55.6060, -4.6400 and `maidstone-route-1` at 51.2640, 0.5250, half 1100, from a fresh download.
- `<centre>.spec.json`: the specs the five listed routes of rows 97 to 120 were generated from.
