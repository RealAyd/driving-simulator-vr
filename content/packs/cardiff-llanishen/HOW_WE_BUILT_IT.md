# How the Cardiff (Llanishen) routes were built

Batch 4, by `../BATCH_BUILD_BRIEF.md` and the steps in `tools/centres/README.md`, on the model of Pembroke Dock
(`../pembroke-dock/HOW_WE_BUILT_IT.md`). Judgement first (`../EVIDENCE_PLAN.md` section 7): the evidence pointed to roads
and junctions; the route was chosen for what it teaches and for what the engine can drive as depicted.

## 1. Find the centre as it is now

gov.uk's find-a-driving-test-centre (postcode CF14 5GF, 17 November 2026) gives Cardiff (Llanishen), Cardiff Business
Park, CF14 5GF, its pin 70 m east of the given position. OpenStreetMap has the DVSA point on Lambourne Crescent
(node/12141931941); Driving Test Tips' centre page gives Thornbury House, Unit 11 Lambourne Crescent. gov.uk lists no
other car centre in Cardiff. The route starts on Lambourne Crescent beside the point, facing north.

## 2. Read the evidence, then choose

`content/sources/pass2/cardiff-llanishen-evidence.json`. The route lists (drivingtesttips.biz, copied by
intensivelessons.co.uk, which heads them "Cardiff (Llanishen)") all start on Norbury Road, Fairwater, the earlier centre
5 km away: not used for leaving and returning, and most of their roads are out of reach. Their route 11 runs through Heath
(Heathwood Road, Cefn Carnau Road, St Isan Road, Heathway, St Brigid Road, Caerphilly Road), 1 km south of Llanishen: that
is the route's core. Two single turns coincide with that list (left out of Cefn Carnau Road, right out of St Isan Road),
because they are where the roads go; the route as a whole is our own and is driven the other way round. An instructor's
2026 video turns left at the Morrisons roundabout on to Caerphilly Road, as the route does.

What the map changed:

- The business park's only ways out are Tŷ Glas Avenue (by Parc Tŷ Glas) and Ashbourn Way (by Malvern Drive); Malvern
  Drive's way west to Caerphilly Road is a bus gate. So the route leaves by the Tŷ Glas Avenue lights and comes back by
  Ashbourn Way, and is 7.2 km long.
- Caerphilly Road southbound at the Ffordd Mograig lights is three short unnamed pieces, and the Maes-y-coed Road signal
  sits on a way's end node: both fixed in `osm-patches.json` (names set; the signal moved 2 m to the next node).
- The Morrisons roundabout's first exit (Caerphilly Road south) leaves 3 m after the Tŷ Glas Road entry: the challenge is
  the give way at the line, the car from Thornhill Road coming round.

## 3. Build the scene

One OpenStreetMap download round the centre (`fetch_osm.py`, half 2500 m, 6 x 6 tiles), the centre's fixes applied,
then the scene, 2.1 km square, centred south-west of the centre so Morrisons and the Birchgrove lights are in:

```
python3 -I tools/centres/fetch_osm.py cl.osm 51.52283 -3.19232 2500 6 --patches content/packs/cardiff-llanishen/osm-patches.json
node tools/scenes/build_scene.mjs cardiff-llanishen-route-1 "Cardiff (Llanishen)" 51.51924 -3.19593 1050 cl.osm 51.52250,-3.19259 51.52290,-3.19263
```

## 4. Plan the line, probe it, script the road users

As Pembroke Dock: the car's way planned through points on the scene's roads (`decisionPath`), a probe listing stop lines,
crossings, roundabouts, side roads and parked cars by metres along it, and each road user's path planned on the scene's
roads, or a road's centreline offset into its left lane where it only goes along one road (the orange car on St Isan Road,
the blue car on Heathway). No cars are parked along Heathwood Road, so the pull-up is chosen for its side roads: the
straight between Ton-yr-ywen Avenue and St Anthony Road; the cyclist's path eases round the car pulled up (3.4 m apart).
Each road user a pause waits for is set going from close in, as the car comes up to its line, and the first decision is
taken at the line where a corner or the island hides the hazard. St Isan Road and Heathway (cars parked) are kept quiet
from Cefn Carnau Road to the end of Heathway.

## 5. Drive it headless

`ROUTES=cardiff-llanishen-1 npx vitest run tests/unit/decisionDrive.centre.test.ts` (the main session's first run, then
the builder's). Found and fixed:

| Found | Fix |
|---|---|
| The car ran on the pavement turning left from Caerphilly Road into Heathwood Road at the Birchgrove lights: the slip leaves past a narrow island, and the line turned before its tip | Its line kept 3.2 m right round the turn (a `shift`; the whole car checked on the carriageway along it) |
| The car touched the bollards on the Morrisons roundabout's splitter noses, at the Tŷ Glas Road entry (the first exit leaves 3 m from it) and at the Caerphilly Road entry on the way back | Its line kept 1.5 m and 1.4 m right there (`shift`s; at least 0.6 m clear of each bollard) |
| In traffic (pattern 4), a background car was on the roundabout when the car paused at its line | The direction given 70 m earlier, and the Caerphilly Road and Beulah Road approaches kept quiet |

All six pass: the authoring rules (2), and the drives without traffic, with traffic in patterns 4 and 14, and with Skip ahead.

## Route 2: Fidlas Road and Heath

Built 9 December 2026 by `../ROUTE2_BUILD_BRIEF.md`, the same steps.

**Choosing.** Route 1 has Caerphilly Road, the Morrisons roundabout and the Birchgrove lights; the evidence names
nothing else near Llanishen but the Heath roads. So route 2 leaves the other way, right at the Parc Tŷ Glas lights and
east along Tŷ Glas Avenue, takes the Fidlas Road mini-roundabout (the kind route 1 lacks) and Fidlas Road down to the
Rhydypenau roundabout, and does the Heath roads in another order: right into Heathway (a right turn across the
oncoming), St Isan Road, right out on to Maes-y-coed Road, and back by Heathwood Road and Fidlas Road. A first plan,
through Crystal Glen to Rhydypenau Road, had no path: the link is marked permit-only. The checker's overlap and
known-junction rules are not met (33%, 2 of 8): a different drive from route 1 cannot be on the evidence's roads here
(`ROUTES.md`, route 2).

**Scene.** The same download, a 1.7 km square centred north-east of route 1's so the mini-roundabout and the
Rhydypenau roundabout are in:

```
node tools/scenes/build_scene.mjs cardiff-llanishen-route-2 "Cardiff (Llanishen)" 51.52085 -3.18691 850 cl.osm 51.52250,-3.19259 51.52290,-3.19263
```

**Road users.** The red car at the mini-roundabout and the black car on the Rhydypenau ring are planned on the
scene's roads; the grey car on Heathwood Road and the blue car on Maes-y-coed Road are on each road's centreline, offset
into its left lane (planned on one road, they turned off at random). No cars are parked along Fidlas Road, so the
pull-up is on the straight between Three Arches Avenue and Fidlas Avenue, the car pulled in 0.35 m to the kerb.
Heathway and St Isan Road (narrow, cars parked) are kept quiet until the car is at the end of St Isan Road, and Fidlas
Road after the move-off.

**Drives** (`CENTRE=cardiff-llanishen ROUTES=cardiff-llanishen-2 npx vitest run tests/unit/decisionDrive.centre.test.ts`):

| Found | Fix |
|---|---|
| On the way back, the car ran over the island's nose where Heathwood Road splits before the Rhydypenau roundabout | Its line kept 0.7 m left there (a `shift`) |
| Coming back towards the Fidlas Road mini-roundabout, the car ran along the edge of the kerb build-out where Tŷ Glas Avenue narrows (the planned lane is wider than the drawn carriageway) | Its line kept 1.6 m left, 2.6 m beside the build-out (`shift`s; the planned line checked clear of the kerbs) |
| Leaving the mini-roundabout on to Tŷ Glas Avenue, the car clipped the splitter island | Its line kept 1.3 m left there |
| Going round the small roundabout at Heath Halt Road on Heathwood Road, the car touched the bollard on a splitter's nose | Its line kept 1.2 m right coming in: the car's outline 0.5 m clear of both the bollard and the chevron posts on the island (the most the gap allows) |
| In traffic (pattern 14), a background car came within 0.14 m on Fidlas Road after the move-off | Fidlas Road kept quiet after the move-off, to the mini-roundabout |
| In traffic (pattern 4), a car in from the mini-roundabout met the car face to face where Fidlas Road narrows into it | The mini-roundabout and its approaches kept quiet after the move-off too |
| In traffic (pattern 4), a car turned into the end of St Isan Road and met the car face to face between the parked cars; neither could pass and the drive never finished | St Isan Road kept quiet to its end, and the junction with Maes-y-coed Road |

## Still to do

The drives, then the app: every paused picture checked (camera angles are first choices), staging and the owner's drive.
Shared changes (a button in `sim/index.html` if wanted, voice clips for any new directions, the sources in
`public/legal/credits.html`) are listed in the build report.

## Routes 3 and 4 (11 to 12 December 2026)

Built to `../ROUTE34_BUILD_BRIEF.md` and `../OWNER_REVIEW_STANDARD.md`: routepov's 17 traces read from each route page
and matched to the map (counts in the evidence file, source s8); one scene per route; the line probed for every stop line,
crossing, mini-roundabout and ring by metres along it; the eight picked at least 300 m apart, at junctions the traces use.

```
python3 -I tools/centres/fetch_osm.py c3.osm 51.526093 -3.190786 700 4 --patches content/packs/cardiff-llanishen/osm-patches.json
node tools/scenes/build_scene.mjs cardiff-llanishen-route-3 "Cardiff (Llanishen)" 51.526093 -3.190786 700 c3.osm 51.52250,-3.19259 51.52290,-3.19263
python3 -I tools/centres/fetch_osm.py c4.osm 51.526542 -3.204856 1000 5 --patches content/packs/cardiff-llanishen/osm-patches.json
node tools/scenes/build_scene.mjs cardiff-llanishen-route-4 "Cardiff (Llanishen)" 51.526542 -3.204856 1000 c4.osm 51.52250,-3.19259 51.52290,-3.19263
```

(Route 3's area has none of the patched ways: `patch_osm.py` stops with an error there and the download is used as it is.)

What the map changed:

- **Crystal Glen** is permit-only at its north end (Monday to Saturday, 07:00 to 19:00): the Fishguard Road and Crystal
  Glen route the traces show cannot be driven in test hours as mapped, so route 4 went west instead.
- **The Morrisons roundabout** is a ring about 16 m across: its stops were set back from the ring so the road users coming
  round pass clear of the car.
- **Road users on Parc Tŷ Glas, Tŷ Glas Avenue and Heol y Deri** are laid along the road's centreline in their lane
  (the planner sends a path round the Parc Tŷ Glas loop).
