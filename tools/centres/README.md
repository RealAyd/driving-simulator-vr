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

   One tag of our own: `driving_practice:splitter=no` on a two-way road that meets a roundabout, where the map has no
   splitter island and the one the engine makes up by rule leaves the car no room to turn past its bollard (Paisley,
   West Avenue). No splitter is made there; every other arm keeps its own. `no:start` or `no:end` takes it off only the
   end at the way's first or last node, where the way meets a roundabout at both. Set it one arm at a time, with the
   reason.

2. **Scene.** `node tools/scenes/build_scene.mjs <slug>-route-N "<label>" <lat> <lon> <half> <scratch>/<slug>.osm [start lat,lon] [facing lat,lon] [service way ids]`.
   The scene records the point it is built round, for step 4.

3. **Routes.** `src/decision/routes/<camel>RouteN.ts` and `…Paths.ts`, as `chelmsfordRoute1.ts`; listed in
   `src/decision/routes/index.ts`, with a button in `sim/index.html` and the directions recorded
   (`node tools/voice/make_voice.mjs`).

4. **Rules.** `node tools/centres/check_route.mjs <slug>-1`: length, the share on confirmed and likely roads,
   each challenge's kind and the known junction it is at, spacing, and the mix, against
   `content/sources/pass2/<slug>-evidence.json`. Eight challenges, or seven for the routes the owner has allowed
   (named in `challengeCount.mjs`). Exits 1 when a rule is not met; a rule the area cannot meet is
   explained in `ROUTES.md`.
   Pull-ups are measured too (`pullUpPlace.mjs`): 10 m from the mouth of any junction on either side, off bus stops, and
   within 0.6 m of the kerb. `node tools/centres/pull_up_places.mjs [<route-id> …] [-v]` lists them on their own.
   Then the pauses: can the learner see the road user each question is about? `node tools/centres/pause_views.mjs
   [<route-id> …]` works it out from the scene in seconds, and `npm run build && node tools/centres/pause_pictures.mjs
   <folder outside the repository> <route-id> … [--only <challenge>]` photographs every pause in the app and measures it.
   A fault is a road user hidden behind something, too small to see, or outside the first view with no marker and no
   look that shows it. Look at the picture before believing either.
   Last, the cars parked in the way: `KERB=<route-id> OUT=<file> npx vitest run tests/unit/kerbClear.test.ts` prints them;
   put them in `src/decision/kerbClear.json` by scene, then drive again (a car at the start counts too).

5. **Drives.** `CENTRE=<slug> npx vitest run tests/unit/decisionDrive.centre.test.ts`: the authoring rules, and each
   route driven with the right answers, with traffic (patterns 4 and 14) and with Skip ahead. A route's own moments
   (the cyclist close behind as the car moves off) can be checked in a test file of the centre's own.

6. **Docs.** `content/packs/<slug>/ROUTES.md` and `HOW_WE_BUILT_IT.md`, with step 4's numbers. Sources stay in the
   repository (evidence files, ROUTES.md): nothing public names them (`public/legal/credits.html` has map and DVSA
   credits only).
