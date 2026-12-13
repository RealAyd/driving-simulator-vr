# How the Tilbury routes were built

A requested centre (December 2026), by `../NEW_CENTRE_BUILD_BRIEF.md`, `../BATCH_BUILD_BRIEF.md` and the steps in
`tools/centres/README.md`, to the owner's review standard (`../OWNER_REVIEW_STANDARD.md`). Judgement first
(`../EVIDENCE_PLAN.md` section 7): the recorded tests pointed to Calcutta Road, Dock Approach Road and Dock Road (all
nine), Marshfoot Road (eight) and St Chad's Road and Chadwell Hill (five); the old lists leave either right to the A1089
or left by Calcutta Road to the St Chad's Road lights. One route goes each way round that loop.

## 1. Find the centre as it is now: Montana House, Russell Road

- gov.uk's Find a driving test centre (RM18 7AE, 11 December 2026): Montana House, Russell Road, Tilbury RM18 7AE. The
  pin is on the railway sidings 40 m away; the postcode point is on the building on the corner of Dock Road and Russell
  Road, as the Thurrock Gazette's report of its opening (June 2005) has it.
- The forecourt's way on to Dock Road is not on the map, so both routes start at the kerb on Dock Road beside it, and the
  first challenge is moving off. Route 1 starts on the centre's side facing south-east (left out); route 2 on the far
  side facing north-west, where a car turning right out of the forecourt is.

## 2. Read the evidence, then choose

`content/sources/pass2/tilbury-evidence.json`: routepov.com's 9 recorded tests, YouTube titles and search-page lines
(every video page behind the bot check), FSK (no page), the old route lists and the Gazette.

What the map changed:

- **The A1089 southbound from Marshfoot Road.** The interchange's big roundabout serves the northbound side only; the way
  on to Dock Approach Road southbound is from the small roundabout east of it, along an unnamed link and a 20 m piece
  (way 721673718) to the slip road. The planner takes an unnamed way under 40 m for a stub and will not drive it, so
  `osm-patches.json` names the link and the 20 m piece Marshfoot Road (the road they continue).
- **The forecourt's gate** is not mapped (above).
- **The far loop** by Wood View and the Daneholes Roundabout (six of nine tests) is at the scene's north edge; left for a
  later route.

## 3. Build the scene

One OpenStreetMap download round the scene with the fixes in `osm-patches.json` applied, then the scene (scratch files
outside the repository):

```
python3 -I tools/centres/fetch_osm.py t.osm 51.4715 0.3570 1400 5 --patches content/packs/tilbury/osm-patches.json
node tools/scenes/build_scene.mjs tilbury-route-1 "Tilbury" 51.4715 0.3570 1400 t.osm 51.46405,0.35150 51.4621,0.3559
```

2.9 km square (about 490 KB), from the Marshfoot Road interchange in the north-west to St Chad's Road in Chadwell St
Mary and Calcutta Road in the south-east. Both routes use it.

## 4. Plan the line, probe it, script the road users

The car's way planned through points on the scene's roads; a probe listing, by metres along it, the roads, roundabout
rings and where the line enters them, mini-roundabouts, signal stop lines and crossings; each road user's path planned
on the scene's roads from a start in its lane and cut to length. Things to know here:

- **Give way lines**: the car's middle stops 3 m short of a mini-roundabout's give way line (10 m from its middle), 4 to 8
  m short of where the line joins a roundabout's ring, 5 m short of a stop line at lights and 6.5 m short of a zebra's
  middle.
- **Moving off from the start**: the instruction and the road user's start are put a metre behind the start, so the car,
  standing at the start, has already passed them (a point placed even 0.05 m along the way is never reached by a car
  held standing).
- **The cyclist and the van** coming past the car at the kerb are the car's own line on Dock Road (and Marshfoot Road),
  eased 2.6 to 3.2 m out round it.
- **Round the roundabouts** (route 2's silver car at Thurrock Park Way, blue car at Chadwell Hill) the planner will not
  take a road user round past the car's entry, so their way round is an arc of the ring between the planned pieces.
- **The pedestrians** walk the car's line's normal at each crossing, kerb to kerb.

## 5. Drive it headless

`CENTRE=tilbury ROUTES=tilbury-N npx vitest run tests/unit/decisionDrive.centre.test.ts` (results in `ROUTES.md`).

What the drives taught:

- **Route 1, the small roundabout on St Chad's Road**: the line round its west side ran 1.5 m from the footway on the
  way out, and with traffic the car brushed the splitter's bollard on the way in. The line is eased 0.5 m left coming in
  and 0.6 m right round and out.
- **Route 1, the small roundabout on Dock Road** north of the centre: the line into it is eased 1 m right, off the
  footway.
- **Route 1, the A1089 junction**: with traffic (pattern 4) the car stood 72 s where Marshfoot Road's link meets the
  slip roads, in a knot of cars backing for each other. Traffic is kept off that junction (three circles) while the
  Chadwell Hill challenge is in hand, until the car is on the slip road (`quietUntil`).
- **Route 2, the same small roundabout southbound**: eased 0.5 m right round it.
- **Route 2, the start**: the van and cyclist used to come from 90 m back; the van now starts 55 m behind.
- **Route 2, Chadwell Hill**: the ring is small, and the blue car came round 2.25 m from the car's middle; the car now
  waits 8 m short of the ring.

## Still to do

Played in the app and every paused picture checked (camera angles are first choices), the forecourt's gate and where
tests come back in confirmed on site, then staging and the owner's drive.
