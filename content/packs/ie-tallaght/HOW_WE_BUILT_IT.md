# How the Tallaght route was built

The first route in Ireland, built by the steps the GB centres set (`../morden-london/HOW_WE_BUILT_IT.md`,
`../BATCH_BUILD_BRIEF.md`), with the country seam (`docs/MULTI-COUNTRY.md`): the scene, the checker's rules and the
marking are Ireland's. Judgement first: the map chose the roads; the evidence was read afterwards for names.

## 1. The centre

Premier Business Park, 52 Broomhill Road, Tallaght (53.29627, -6.36203), from `content/centres/ie-test-centres.json`.
The business park's own road is not in the scene: the drive starts on Broomhill Road at the kerb, facing west.
Broomhill Road has one way on inside the scene, south to Airton Road, so every loop leaves and returns that way.

## 2. Choosing the loop

Wanted, from the brief: a yield junction, a two-lane roundabout taken by the clock, traffic lights, a right turn at
lights across oncoming traffic, a pedestrian crossing, pulling up and moving off. Three loops were tried on the map:

| Loop | Why not, or why |
|---|---|
| Belgard Road, round the Square by Belgard Square East and Old Blessington Road, back up Belgard Road | The way back goes through the Belgard Road roundabout from the south, straight ahead by its second exit. The engine's line takes the right lane there (the GB rule for a second exit ahead); by the clock in Ireland 12 o'clock is the left lane. The picture would contradict the lesson. |
| The same loop the other way round | Its right turn off Belgard Road into Old Blessington Road crosses the other carriageway with no lights in the scene (the map puts that junction's signals on Old Blessington Road's ways only). |
| **Belgard Road, Belgard Square North, Cookstown Road, Monarch Avenue** | Chosen. Every turn is at a junction the scene signals fully or at a yield line; the roundabout is entered from the north, where the clock and the engine agree (second exit, 3 o'clock, the right lane). |

Spacing decided the eight. Broomhill Road is 350 m from the centre to Airton Road, too short for a pull-up before the
first junction, so the pull-up and move-off pair is on Airton Road, past Airton Close (no side road on the left between
the direction and the stop, and no cars parked along it). That puts the Belgard Road lights under 300 m from the
move-off: they are driven through with no decision, and the lights challenges are the two right turns further round.

## 3. The scene

`ie-tallaght-route-1`, 1.52 km square round 53.29358, -6.36774, from the saved download with the centre's map fixes
(`osm-patches.json`: the reasons are in `ROUTES.md`):

```
python3 -I tools/centres/patch_osm.py <scratch>/ie-tallaght.osm content/packs/ie-tallaght/osm-patches.json <scratch>/ie-tallaght-patched.osm
node tools/scenes/build_scene.mjs ie-tallaght-route-1 "Tallaght" 53.29358 -6.36774 760 <scratch>/ie-tallaght-patched.osm 53.29627,-6.36203 53.29375,-6.36209 --country ie
```

(The facing point is the Broomhill Road and Airton Road junction, so the scene's own start faces the way the route
leaves.) Two things the first build showed:

- The planner would not go from Cookstown Road into Monarch Avenue: the road's last two pieces are unnamed and under
  40 m, which it reads as links. Named, with the long piece, Cookstown Road.
- Monarch Avenue's signal crossing had its eastbound stop line 8 m past the crossing: a signal mapped at a service
  road's mouth beside it was read as a stop line both ways. Dropped on our copy; the crossing then gets its own.

## 4. The line, and the road users

The car's way is planned through nine points (`through` in the route file), 2.7 km. Each road user's path is planned
the same way from a start and a point to pass, then cut; the blue car on Airton Road is the road's centreline offset
into the left lane (every point on one road: the planner would turn off at random); the grey car's path is the car's
own lane along Airton Road, moved 2.7 m to the right past the place the car pulls up, and on through the lights. The
two pedestrians walk straight across (the Monarch Avenue crossing; the end of Broomhill Road, 8 m in).

## 5. Driven headless

`ROUTES=ie-tallaght-1 npx vitest run tests/unit/decisionDrive.centre.test.ts` (about 6 minutes for the four drives).
What the drives found:

| Found | Fix |
|---|---|
| Out of the Belgard Road roundabout into Belgard Square North the car cut the corner over the footway (the line turns 80 degrees in 4 m there) | The line moved 1 m to the right on the way out (`shifts`) |
| Out of the next roundabout it touched the bollard on Belgard Square North's island; moved over, it cut the corner over the footway instead | The line 1.3 m to the right coming off the roundabout, then 0.9 m to the left past the island |
| With traffic (pattern 14), a cyclist that had gone on to the roundabout ahead of the car was coming back round, facing it, when the second picture stopped | The second picture stops sooner: once the white car is 16 m past the car's way in, not 38 m |
| Challenges 5 and 6 were 299.6 m apart | Challenge 6's direction 4 m later |

## 6. Marking and wording

The route says `country:'ie'`: the app marks it by the RSA scheme, asks the roundabout's lane and signal, and words the
results in grades. Faults keep the DL25 heading strings the GB routes use (the scheme maps them); five faults name
their RSA heading themselves: a signal left on after stopping and hazard lights at the kerb are Signals (the table's
"Signals - correctly" is Misleading signal), the horn at someone crossing is Courtesy, and going through a red light
(at the crossroads, and at the signal crossing with someone on it) is Traffic controls, whether or not the learner
looked first. Every sentence is ours:
"yield" for give way, "tester" for examiner, no speeds, no amber. Button ids and their shared labels are unchanged.

## 7. Not offered

`src/decision/routes/index.ts` lists the route with the rest; `src/decision/listedRoutes.ts` gives the app
`LISTED_ROUTES` (the live countries' routes), which the Drive tab's count uses. The other lists go by test centre
(`routeCentres.ts`), where Tallaght has no entry; there is no button in `sim/index.html`. `tests/unit/irelandRoute.test.ts`
holds all of that.

## Still to do

- The owner's decision on the evidence (one source) and on the name Cookstown Road.
- On the ground: the sign at the end of Broomhill Road (yield or stop), the centre's way out.
- Every paused picture looked at in the app (`/?go=scenario/ie-tallaght-1`), then the owner's drive.
- The Irish voice (two new directions among the sentences to record), once the owner says to record.
