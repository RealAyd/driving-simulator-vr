# Multi-country plan

Order (the owner, 22 December 2026): Ireland, then South Africa, then Australia. All three drive on the left, as
Great Britain does, so the car, the roads, the roundabouts' direction and the cockpit carry over unchanged.

Sources: the marking guides pack (21 December 2026). Put rules and thresholds in as facts and write every on-screen
word in our own words: none of the publishers grants commercial reuse of its text (the NSW guide is non-commercial
only; the RSA, K53 and VicRoads documents state no terms).

## Phase 0: one country seam (needed before any second country)

| Step | What | Where | Size |
|---|---|---|---|
| 0.1 | A `Country` config: units, light sequence, sign set, voice, currency, time zone, geocoder, marking scheme, wording | new `src/contracts/country.ts`, seeded from `src/migration/countries.mjs` | small |
| 0.2 | A `country` on centres, locations, scenes and routes (default `gb`) | `content/centres/*.json`, `src/contracts/location.ts`, `src/decision/route.ts`, `routeCentres.ts` | small |
| 0.3 | Speed limits stored unit-free (m/s or km/h), shown in the country's unit | `speedLimitMph` in `location.ts`; HUD, speedometer, place label, sign faces | medium |
| 0.4 | Thresholds in m/s; text that says a speed goes through one formatter | `rubric.ts`, `mockTest.ts`, `instructor.ts`, `assessor.ts`, `runner.ts`, route `state` text (about 170 files) | medium |
| 0.5 | Marking as data: a scheme gives the levels, the headings and the verdict | `src/examiner/rules.ts` `verdict()`, `src/ui/markSheet.ts`, and the copy in `server/src/board.ts` | medium |
| 0.6 | Copy from the country: "DVSA", "UK", "Highway Code", "test centre" | `sim/index.html`, `src/app/main.ts`, `tutorial.ts`, `glossary.ts` | medium |

GB keeps working at every step: the GB config reproduces today's values, and the existing tests must pass unchanged.

### Phase 0 status (branch `claude/country-seam`)

Landed:
- `src/contracts/country.ts`: `COUNTRY_CONFIGS` (`gb`, `ie`), `countryConfig(id)`, `countryOf(item)` (none means `gb`).
- `country` (optional, `gb` when absent) on locations (schema), test centres (`TestCentre`), centre and scene packs
  (`CentrePack`) and routes (`DecisionRoute`). No existing data changed.
- Speed limits: roads may carry `speedLimitKmh` beside `speedLimitMph`; read them through `roadLimitMps` /
  `roadLimitIn`. The HUD (`hud.setUnits`), place label, speed limit signs, traffic, instructor and mock test use the
  location's units. `parseMaxspeed` in `buildCentre.js`: GB keeps the mph-only rule; in a km/h country a plain number
  is km/h. `buildCentre` takes `country` and `units` (GB packs are built as before, with no `country` written).
- `formatSpeed(mps, units)` in `src/contracts/units.ts` is the one way to put a speed in text. Mock test speed
  thresholds are in m/s.
- `src/examiner/marking.ts`: `DVSA` (behind `verdict()`, the DL25 sheet) and `RSA` (data and tests only).
  `server/src/marking.ts` is the server's copy of the pass rule, kept in step by `tests/unit/serverMarking.test.ts`.
- The authority name comes from the config in the mock test objective and the decision results' disclaimer.

Follow-ups:
- Route text: about 170 files under `src/decision/routes/` say speeds in mph in their `state` text; move them to
  `formatSpeed` (or unit-free wording) when a km/h country gets routes.
- Speed text still in mph: the instructor's turn and roundabout advice (and its pre-recorded phrases in
  `src/audio/phrases.ts`), `assessor.ts`, `routeSummary.ts`, `manoeuvres.ts` (emergency stop), the controller
  hint in `main.ts` (`assistedSpeedMph`), and the tutorial's speedometer step.
- Traffic lights: `trafficSignals.ts` always runs red and amber; read `lightSequence` from the country.
- Sign faces: `signSet` is not read yet (Irish signs: yellow diamond warnings, bilingual YIELD / GÉILL SLÍ).
- Voice: `src/test/voice.ts` picks en-GB voices; read `voiceLocale`.
- Boards: `server/src/board.ts` uses Europe/London; read `timeZone` once there is a board per country.
- Geocoder: `ie` has none chosen (postcodes.io is GB only).
- RSA headings: engine rule ids are not mapped to them yet, and their labels wait on decision 4 below.

## Phase 1: Ireland (RSA)

**Marking.** Three grades. Grade 1 is not recorded against the pass. The test fails on any Grade 3, 4 of the same
Grade 2 fault, 6 or more Grade 2 under one heading, or 9 or more Grade 2 in all (RSA guidelines p5). 20 headings
(Rules/Checks, Position, Observations, React/Anticipate, Mirrors, Clearance, Overtake, Signals, Misleading Signal,
Courtesy, Alighting, Progress, Vehicle Controls, Speed, Traffic Controls, Right of Way, Reverse, Turnabout, Parking;
Motorcycles not used). Engine rules to add:
- One fault per manoeuvre for Position; a yield fault from poor looking goes to Observations; no double marking.
- A missed external mirror check on a car is Observations, not Mirrors. Mirrors has no Grade 3.
- Roundabout lanes by the clock: exits up to 12 o'clock from the left lane, later exits from the right lane, move
  left after passing the exit before yours. An early left signal for a later exit is a misleading signal.
- Progress at lights: each missed safe gap turning right is a Grade 2; missing the whole cycle is a Grade 3.
- Hard shoulder use to let traffic pass is not a fault; not using a bus lane is never a fault.

**Test.** Reverse around a corner (left kerb, about 3 car lengths on), turnabout, hill start, park (forward or
reverse), rules and hand-signal questions, technical checks (a quiz, as show me / tell me is today).

**World.** km/h everywhere; Irish OSM `maxspeed` is a plain number. Default limits by road type: urban 50, local 60
(since 7 February 2025), regional 80, national 100, motorway 120 km/h. The cuts to 30 in towns and to 80 on national
secondary roads are not in force (checked 22 December 2026). No red-and-amber phase. Signs: km/h roundels, yellow
diamond warnings, bilingual YIELD / GÉILL SLÍ and place names. Yellow edge lines on national and regional roads.

**Centres and routes.** About 50 RSA test centres (`content/centres/ie-test-centres.json`), Eircode search through a
geocoder that covers Ireland (postcodes.io is GB only). Then routes per centre, in today's route format, checked by
`check_route.mjs` with Irish rules (roundabout lanes, the RSA gap bands).

**Voice.** Azure `en-IE` voices; examiner wording through the existing `options.words` hook in `src/test/examiner.ts`.

### Phase 1 status, first part (branch `claude/ireland-phase-1`, 22 December 2026)

Landed (Great Britain is unchanged: its sign plans are byte for byte the same, and the existing tests pass as they were):
- **Lights.** `trafficSignals.ts` reads `lightSequence`: in Ireland the red-and-amber time stays red, so greens start
  at the same moments as in GB.
- **Signs.** `signSet` is read in `signage.ts` and `signageMesh.ts`. Irish faces, drawn by us: speed limit roundels
  with km/h under the number, yellow diamond warnings (school, roundabout ahead), YIELD (GÉILL SLÍ is drawn when a face
  asks for it), yellow chevron boards; STOP, keep left and the mini-roundabout disc are shared.
- **Edge lines.** `edgeLine` and `edgeLineOn` in the config: broken yellow lines (2 m marks, 2 m gaps) on national and
  regional roads built from the map.
- **Road classes and default limits.** Roads built for Ireland carry `roadClass` (national, regional, local).
  `assumedLimit` gives the limit where none is mapped: 50 km/h in towns, and by class where a location is marked
  `builtUp: false` (60 local, 80 regional, 100 national, 120 motorway; sources in `country.ts`). The mock test, the
  instructor and the HUD use it. The dashboard dial reads km/h (0 to 120).
- **Voice.** The device's voice is picked for `voiceLocale` (`pickDeviceVoice`), British where a device has no Irish
  one. `make_voice.mjs --country ie` records Emily and Connor (`en-IE`) into `public/voice/ie/`; `--dry-run` lists
  the work without calling Azure. Nothing is recorded yet.
- **Centres.** `content/centres/ie-test-centres.json`: 57 centres with car tests, each with its Eircode, address and
  position, no pass rates. `LIVE_CENTRE_COUNTRIES` in `areaSearch.ts` is `['gb']`, so the app does not offer them.
  Sources and what to check: `content/centres/IE_CENTRES.md`.
- **Address search.** The config has each country's postcode pattern (Eircode for Ireland) and names a geocoder for
  Ireland (`geocoderChoice`); no call is made to it.
- **Scene.** `public/scenes/ie-tallaght.json.gz`: 1.3 km of streets round the Tallaght centre, built with
  `build_scene.mjs … --country ie`. `tests/unit/irelandScene.test.ts` proves km/h limits from the map (30, 50, 60),
  Irish signs and lights with no red and amber. It opens only by `?scene=ie-tallaght`; no routes or challenges.

Left for later parts:
- Recording the Irish voice (about 600 sentences), and playing `public/voice/ie/` clips in an Irish drive: until
  then an Irish drive plays the British clips. The sentences themselves still say mph (Phase 0 follow-ups).
- GÉILL SLÍ needs Irish-speaking districts in the data; the rural speed limit sign and bilingual place names are not drawn.
- `builtUp: false` is not set by any tool yet (every centre is in a town); it needs a rule for open country.
- A limit change at a side road's mouth has no sign (in GB too): the 30 km/h estates in Tallaght are unsigned.
- `build_centre.mjs` and `build_all.mjs` build for Great Britain only; `build_scene.mjs` takes `--country`.
- Check the centre list against rsa.ie by hand (the site refuses automated requests): see `IE_CENTRES.md`.
- Still open from Phase 0: route text in mph, boards' time zone.

**Needs the owner's yes (and others' where named):**
1. Prices in euro: Stripe EUR Payment Links, the ledger's `currency`, Irish VAT through EU OSS (billing change).
2. A `country` in the Practical link contract (results, centre-demand), agreed with the Practical-app agent first.
3. Irish terms and privacy pages (EU consumer law, GDPR), and a board per country (`Europe/Dublin`).
4. Whether to ask the RSA before naming headings exactly as their sheet does.
5. The Irish geocoder. Eircodes are licensed data and postcodes.io covers Great Britain only. Proposed: Google's
   Geocoding API (paid, resolves Eircodes); the alternatives are Autoaddress (paid, Irish) or OpenStreetMap's
   Nominatim (free, place names only, no Eircodes). A new third party also needs a line in the privacy page.
6. Switching Ireland's centres on in the app (`LIVE_CENTRE_COUNTRIES`), after the list is checked against rsa.ie.
7. Recording the Irish voice with Azure (Emily for the instructor, Connor for the examiner), once the sentences
   say km/h.
8. Whether the Tallaght scene may ship before Ireland is live: it is reachable by its `?scene=` address only.

### Phase 1 status, second part: marking (branch `claude/ireland-marking-route`, 22 December 2026)

Landed (Great Britain is unchanged: its scheme hands every fault back as it was, and the existing tests pass as they were):
- **The scheme marks a route.** `src/decision/marking.ts`: `decisionMarking(country)` gives how a country's decision
  routes are marked. A route with `country: 'ie'` is judged by the RSA rule (`rsaVerdict`): the runner re-marks each
  decision's faults, `summarise` takes the scheme's verdict, and the report carries it (`DecisionReport.rsa`).
- **Grades.** minor, serious and dangerous read as Grade 1, 2 and 3. Grade 1 is shown and not counted.
- **Headings.** Each fault gets an RSA heading id: its own (`fault.rsa`) or the one for its DL25 heading
  (`RSA_HEADING_OF`; a test proves every heading the routes use has one). Labels are plain placeholders
  ("Observation", "Position", "Reverse", "Turnabout").
- **Results and the practice panel** for an Irish route show grades, the heading, the pass rule in our words and what
  a fail was for ("an RSA result").
- **Irish variants built** (worked examples in `tests/unit/irelandMarking.test.ts`): no double marking (one fault for
  a decision, the most serious; the rest stay as notes); one Position fault for a manoeuvre; going without having
  looked is Observation, having looked is Right of way; a missed door mirror or blind spot is Observation, a missed
  interior mirror is Mirrors; Mirrors has no Grade 3; a red light passed is Traffic controls, looked or not; a wrong or early signal is a Misleading signal (a left signal
  on the way in to a roundabout for a later exit); waiting on a safe gap turning right at lights is Grade 2 Progress;
  roundabout lanes by the clock (`roundaboutLaneByClock`, `exitClock`, `roundaboutPlanByClock`).
- **Country config.** `gapBands` (the owner's figures, the same for both countries until Irish ones are set) and
  `roundaboutLanes` (`'highway-code'` or `'clock'`).
- **Route checker.** `check_route.mjs` (with the "next road" and gap checks from `claude/review-engine-fixes`) reads
  the gap bands from the route's country, and for a country that goes by the clock checks each roundabout's exit
  against the lane its title asks for.

Follow-ups (not expressible in the scenario engine today, or waiting on a decision):
- Missing a whole light cycle turning right (Grade 3): the engine holds a challenge's lights green, so there is no
  cycle to miss.
- Hard shoulder use to let traffic pass, and not using a bus lane: recorded as never a fault (`RSA_NEVER_A_FAULT`);
  no rule marks either today, so nothing reads the list yet.
- The lane and signal question (`commit.ts`) asks left, ahead or right from the title; it does not take the clock or
  lane markings from the map. The checker catches a title that disagrees with the clock.
- Staying in lane until past the exit before yours, then leaving in the left lane: data only
  (`roundaboutPlanByClock`); the car's own line round a roundabout is the engine's, unchanged.
- The free-drive examiner (`src/examiner/rules.ts`), the mock test and the mark sheet still mark by the DVSA scheme.
- The saved attempt's `mockTest` counts for an Irish route are Grades 1, 2 and 3 in the DVSA fields.
- "One event" for no double marking is one decision (a pause); two decisions at one junction can each carry a fault.

**Needs the owner's yes (added):**
9. minor = Grade 1 means an Irish route fails only on serious and dangerous decisions; RSA testers record most faults
   as Grade 2. Whether some shared minor faults should be Grade 2 in Ireland.
10. Irish gap bands (the RSA publishes no figures; Great Britain's are in use).
11. The DL25 to RSA heading table (`RSA_HEADING_OF`), to check against the RSA guidelines: the horn (Vehicle
    controls), normal stops (Position), awareness and planning (Reacting and anticipating).

### Phase 1 status, third part: the first route (branch `claude/ireland-marking-route`, 22 December 2026)

Landed:
- **`ie-tallaght-1`** ("Tallaght: Belgard Road and Cookstown Road", 2.7 km, 8 challenges) on a new scene
  `ie-tallaght-route-1` (760 m half-size; `ie-tallaght` is untouched). Emerging right at a yield line, pulling up and
  moving off, a two-lane roundabout taken by the clock (second exit, right lane), a right turn at lights across
  oncoming traffic, lights from red straight to green, a signal crossing, and a left turn with someone crossing the
  side road. Tester's wording in our own words; no speeds stated. Marked by the RSA scheme.
- **Not offered.** `LISTED_ROUTES` (`src/decision/listedRoutes.ts`) is `DECISION_ROUTES` of the live countries; the
  Drive tab's count reads it. The Irish route has no button and no centre entry; it opens only by
  `/?go=scenario/ie-tallaght-1` or `window.__drivingPractice.openDecision('ie-tallaght-1')`
  (`tests/unit/irelandRoute.test.ts`). Two tests that walked every route now walk the listed ones
  (`countrySeam`, `routeCentres`).
- **Voice.** `examinerPhrases(country)` takes each country's own routes, so the British recording list is as it was.
- **Checks.** `check_route.mjs ie-tallaght-1` passes; the 6 drive checks pass. Numbers, sources and map fixes:
  `content/packs/ie-tallaght/ROUTES.md`, `HOW_WE_BUILT_IT.md`, `osm-patches.json`,
  `content/sources/pass2/ie-tallaght-evidence.json`.

Follow-ups:
- On a two-lane roundabout the car's own line takes the right lane for a second exit straight ahead
  (`src/world/roundaboutLanes.ts`); by the clock that is the left lane. This route avoids it; the rule must read the
  country before an Irish route goes straight on by a second exit.
- The car's line off a roundabout into a two-way road with an island kinks (worked round with `shifts`).
- The route ends 65 m into Broomhill Road, not at the centre (the planner ends within 80 m of the last junction).
- The paused pictures have not been looked at in the app; no voice is recorded.

**Needs the owner's yes (added):**
12. The route's evidence is one public source (a driving school's free route-list page), nothing confirmed: marked
    "map-based, evidence below the bar" in its ROUTES.md. Whether that is acceptable for Ireland.
13. The link road from Belgard Square North to the Monarch Avenue lights is unnamed on the map; our copy names it
    "Cookstown Road" (street plates and the route's title) on weak evidence. Confirm the name or choose another.
14. To check on the ground: the sign at the end of Broomhill Road (the map has none, so the scene draws a yield line
    without a sign; a STOP sign would change challenge 1), and the centre's own way out.

## Phase 2: South Africa (K53, Code B)

**Marking.** Penalty points. Yard test: fail over 50 points, over 20 minutes, or any immediate-fail item. Road test:
fail over 8 points per minute driven (20 to 45 minutes). Immediate fails include rolling back, touching an obstacle,
a traffic offence and dangerous action. Some items count each time, others once.

**Test.** A yard test (pre-trip inspection, alley docking left and right, parallel parking left and right, incline
start, turn in the road within 12 m) and a road test whose route must include a 4-way stop, 4 or more stop or light
junctions, 2 yield junctions, 2 or more right turns, a lane change and an emergency stop, at least 65 per cent urban.

**Engine rules to add.** Scripted observation at every stop (mirrors, blind spots, then the stop routine: parking
brake and neutral where needed), 4-way stops (first to arrive goes first), stop streets, push-pull steering (needs a
proxy outside VR), 2-second following distance, roundabout signal left on approach only for the first exit, no
red-and-amber phase. The yard test is a new kind of scene (a closed test ground).

**Check first.** The K53 manual is from 2006: look for later Gazette amendments before building.

## Phase 3: Australia (by state)

One shared engine with a per-state scoring profile (data). Start with Queensland (Q-SAFE, April 2026, the most
complete manual and the route quotas map onto route building), then NSW, Victoria, WA.

- **Common:** signal 5 s before moving off, head check before every move off, lane change and merge (scored
  explicitly), full stop at stop lines, zero speeding tolerance, following gap in seconds, kerb mounting a fail.
- **Differs by state:** how faults add up (QLD: 9 non-critical, or 1 repeated, or 1 critical; NSW: 90 per cent of
  25 zones and no fail item; VIC: critical errors per stage; WA: no published number), and thresholds (gap 2 to 3 s,
  "too slow" at 10 or 20 km/h under).
- **Road rules:** give way to vehicles already on the roundabout, signal by exit (left under halfway, none straight,
  right past halfway then left to leave), zip merge, keep left over 80 km/h, school zones 40 km/h by time, left on red
  only where signed, legal U-turns, hook turns (Melbourne), children's crossings.
- SA, NT and Tasmania: sources not yet verified.

## Across every country

- Head checks are scored explicitly outside GB: VR uses head pose; desktop and mobile need a "look" control.
- Each country's marking scheme gets its own unit tests, written from the source's examples, before its routes.
- A country goes live only after its own review round, as the GB Premium routes did, and production needs the
  owner's go-ahead each time.
