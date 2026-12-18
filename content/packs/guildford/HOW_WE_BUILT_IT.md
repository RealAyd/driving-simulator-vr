# How the Guildford route was built

Route 1 only (18 December 2026), by `../BATCH_BUILD_BRIEF.md` and the steps in `tools/centres/README.md`, on the model
of Birmingham (Kingstanding) route 1. Judgement first (`../EVIDENCE_PLAN.md` section 7): the evidence pointed to roads
and junctions; the route was chosen for what it teaches and for what the engine can drive as depicted.

## 1. Evidence (pass 2)

`content/sources/pass2/guildford-evidence.json`, by `../../sources/pass2/INSTRUCTIONS.md`. Pass 1 had two route
lists: an undated four-route list and a route app's page showing the first ten directions of three routes free. They
are separate (different routes, different wording), so the roads both name are confirmed. Road names were matched to
OpenStreetMap from the downloaded map, and by Nominatim for those outside it; 21 names were not found near the centre
and are listed as unmatched.

## 2. Choose

Both lists leave by turning left on to Moorfield Road and through the Woking Road lights, and one returns by
"Woodlands Rd roundabout right, A320 Woking Rd T/L right". That gives a loop south of the centre: left at the lights,
the Woodlands Road roundabout, Woodlands Road east to its crossroads (a right turn across oncoming traffic into Old
Farm Road), Old Farm Road for the pull-up, and the Woking Road service road back on to the A320 (an emerging right
turn), then the roundabout ahead and the lights home. The lights and the roundabout are 95 m apart, so each is a
challenge only once (the lights going out, the roundabout coming back).

## 3. Map, scene

```
python3 -I tools/centres/fetch_osm.py gf.osm 51.2560 -0.5640 1300 4
python3 -I tools/centres/patch_osm.py gf.osm content/packs/guildford/osm-patches.json gfp.osm
node tools/scenes/build_scene.mjs guildford-route-1 "Guildford" 51.258861 -0.569185 460 gfp.osm 51.259535,-0.565741 51.259822,-0.565655 80516365
```

The scene is 920 m square, centred 300 m west and 60 m south of the centre so the whole loop fits; the test centre's
service loop (way 80516365) is added by its id.

**Map fixes** (`osm-patches.json`): at the Moorfield Road / Woking Road lights, both Woking Road signals are mapped on
the end nodes of their ways (the ways are split at the lights), so the scene had no stop line on Woking Road; each was
moved 9 m back on to a node moved there for it. The toucan crossing is mapped on the node where Moorfield Road's two
ways join, and a crossing within 8 m of a way's end is left out, so it was moved 9 m west along Moorfield Road, and the
eastbound signal for it 8 m west with it, so eastbound traffic still stops before it.

## 4. Plan the line, script the road users

The car's way planned through points on the scene's roads (3.1 km); stop lines, crossings, rings and parked cars
listed by metres along it; each road user's path planned on the scene's roads the same way. The white car leaving and
the black car coming home share one path (along Moorfield Road and off into Westfield Road). The cyclist's path is the
car's own lane on Old Farm Road, eased 2.1 m out round the car pulled up (pulled in 0.5 m: 2.6 m centre to centre),
and back in before the cars parked on the far side.

## 5. Drive it headless

`ROUTES=guildford-1 npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=2400000`: 6 of 6 pass.
Tuning from the first runs:

| Found | Fix |
|---|---|
| Moorfield Road is 6 m wide: the black car coming the other way passed 1.3 m from the car waiting to turn right into the test centre | The car's line kept 0.5 m left while it waits, and the black car's 0.6 m nearer its own kerb past it |
| The Woodlands Road roundabout is small, with bollards on its splitters: on the way out the car's body crossed the pavement on the inside of the first exit, and with traffic it touched the bollard on the tip of Woking Road's splitter | The car's line kept 0.5 m left past the entry's bollard and 0.6 m right on the way off (1 m touched the bollard on Woodlands Road's splitter) |
| With traffic, a car coming along Moorfield Road met the car where cars are parked at its kerb, each waiting for the other (47 s) | That stretch kept quiet with the Moorfield Road lights challenge |

## Still to do

Played in the app and every paused picture checked (camera angles are first choices), then staging and the owner's
drive. Voice clips for the directions not recorded on another route.
