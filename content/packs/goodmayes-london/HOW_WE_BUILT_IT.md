# How the Goodmayes (London) route was built

Route 1 only (18 December 2026), by `../BATCH_BUILD_BRIEF.md` and the steps in `tools/centres/README.md`, on the model
of Birmingham (Kingstanding) route 1 and Guildford route 1. Judgement first (`../EVIDENCE_PLAN.md` section 7).

## 1. Evidence (pass 2)

`content/sources/pass2/goodmayes-london-evidence.json`, by `../../sources/pass2/INSTRUCTIONS.md`. Pass 1 had two route
lists; one (a blog guide) names no roads, so one source remains: drivingtesttips.biz's nine routes over three pages.
Road names were matched to OpenStreetMap from the downloaded map (1.1 km round the centre); names beyond it are listed
as unmatched, not looked up further.

## 2. Choose

Every listed route leaves and returns by Kildowan Road. List route 1 goes north up Goodmayes Road to the High Road
lights and comes back by Seven Kings Road, Felbrigge Road and Granton Road; that loop (the railway runs between High
Road and Felbrigge Road, crossed only at Goodmayes Road and Seven Kings Road) gives the lights twice, a signal crossing
on High Road, a residential road for the pull-up, and the way back in as a right turn. South of the centre (Green
Lane, Goodmayes Lane, the Breamore Road mini-roundabout) is left for route 2.

## 3. Map, scene

```
python3 -I tools/centres/fetch_osm.py gm.osm 51.5637 0.10998 1100 4
python3 -I tools/centres/patch_osm.py gm.osm content/packs/goodmayes-london/osm-patches.json gmp.osm
node tools/scenes/build_scene.mjs goodmayes-london-route-1 "Goodmayes (London)" 51.565317 0.103548 530 gmp.osm 51.563880,0.109792 51.564122,0.109734 1149812223,673004857
```

The scene is 1.06 km square, centred 445 m west and 180 m north of the centre so the whole loop fits; the centre's
way in (way 1149812223) is added by its id. It is a separate scene from the bundled free-drive place.

**Map fix** (`osm-patches.json`): the centre's way in has no name, and the planner takes no turn on to a short
unnamed road, so the route could not return into the centre; named "Driving Test Centre" (the owner's rule).

## 4. Plan the line, script the road users

The car's way planned through points on the scene's roads (2.3 km); stop lines, crossings and parked cars listed by
metres along it; each road user's path planned on the scene's roads the same way. The white car leaving and the black
car coming home share one path (up Goodmayes Road, along Kildowan Road and up Granton Road); the black car's is kept
0.6 m nearer its kerb past the car waiting to turn in. The cyclist's path is the car's own lane on Felbrigge Road, eased
2.1 m out round the car pulled up (pulled in 0.5 m).

## 5. Drive it headless

`ROUTES=goodmayes-london-1 npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=2400000`: 6 of 6
pass. Tuning from the first runs:

| Found | Fix |
|---|---|
| At the High Road crossing the car stops for the red 1.5 m short of the point first scripted, so the green moment never came and the lights stayed red | The stop point moved to where the car stops |
| The car's body crossed the pavement on the inside of the left turn at the High Road lights | Its line kept 0.4 m right round the corner |
| With traffic, a car coming along Felbrigge Road squeezed past the car where cars are parked at its kerb (0.18 m) | That stretch kept quiet with the Granton Road challenge |
| The way in is 35 m long: with the last challenge's end point at its far end, the car ran on past where the drive stops | The end point moved to just inside the way in |
| Kildowan Road is narrow: the black car coming the other way would pass close to the car waiting to turn in | The car's line kept 0.5 m left while it waits, and the black car's 0.6 m nearer its own kerb (as at Guildford) |

## Still to do

Played in the app and every paused picture checked (camera angles are first choices), then staging and the owner's
drive. Every examiner direction used already has a voice clip.
