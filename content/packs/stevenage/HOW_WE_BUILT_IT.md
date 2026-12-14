# Stevenage: how the route was built

Built on 14 December 2026 (a requested centre, Premium). Route 1 only for now; route 2 follows later.

## 1. Evidence

`content/sources/pass2/stevenage-evidence.json` (the method in `content/sources/pass2/INSTRUCTIONS.md`): gov.uk for the
address and pin, routepov.com's centre page (nine recorded tests, road counts), the ten published lists, and YouTube
titles. 7 confirmed and 57 likely roads, 7 confirmed and 9 likely junctions. fskdriving.co.uk could not be reached.
Nothing was copied from a published route: the sources say which roads and junctions tests use, and the route was drawn
on the map from those.

## 2. The centre

gov.uk's pin is on Drapers Way. The lists start and end on Primett Road, and the only place to wait there is the public
car park on its west side, 50 m from the pin. Its three ways are unnamed in OpenStreetMap, so `osm-patches.json` names
them "Driving Test Centre": the way in and out (141257156), the one-way aisle (141257191) and the link across the aisle
(1507927518).

## 3. The scene

```
python3 -I tools/centres/fetch_osm.py r1.osm 51.911452 -0.210595 600 4 --patches content/packs/stevenage/osm-patches.json
node tools/scenes/build_scene.mjs stevenage-route-1 "Stevenage" 51.911452 -0.210595 600 r1.osm 51.910240,-0.209130 51.910400,-0.209180 141257156,141257191,1507927518
```

`public/scenes/stevenage-route-1.json.gz`: 261 roads, 6 mini-roundabouts, 4 zebra crossings. The Lytton Way and Trinity
Road roundabout is a ring to the engine (about 36 m radius). The Old Town one-way system (James Way, Lytton Way, High
Street) is tagged as a roundabout but is too long to be one to the engine: one-way streets.

## 4. The route

`src/decision/routes/stevenageRoute1.ts` and `stevenageRoute1Paths.ts`. The car's way is planned on the scene's roads
through the route's waypoints; the road users' lane paths are planned the same way, cut and written to the Paths file.
Two paths were finished by hand:

- **The green car at the roundabout**: the planner took it out by Trinity Road and back in. Its path follows the ring's
  outer lane past the Trinity Road entry instead, then the planned line out down Lytton Way.
- **The silver car at the way in** (challenge 8): the planned line eases out early for a car parked at the kerb 20 m
  further up Primett Road, across the centre line beside the car waiting to turn. Its path keeps to its own lane past
  the waiting car and eases out after it.

The cyclist's path is the car's own line on Fairview Road, eased 2.1 m out round the car pulled in 0.5 m to the kerb.

## 5. Tuning from the drives

| What the drive showed | Change |
|---|---|
| The car's middle on the pavement turning out of the aisle's west side across the link (a right angle between two 2.8 m ways) | Start on the aisle's east side, which runs straight to the way out |
| The speed limit sign's post hit leaving the Pound Avenue mini-roundabout | The line 0.7 m tighter round the mini-roundabout (a shift to the right) |
| The car's middle over the corner of the pavement turning from Drapers Way into High Street, and on the inside of the bend into Letchmore Road | The line 0.9 m wider at the first, 0.8 m off the inside at the second |
| The stop at the roundabout placed 1.9 m from where the car stands at the give way line | The stop point moved to where the car stands |

## 6. Checks

- `node tools/centres/check_route.mjs stevenage-1`: passes (98% on confirmed or likely roads, 6 of 8 at known
  junctions, spacing met; note: no traffic lights).
- `npx tsc --noEmit -p .`: passes.
- `npx vitest run tests/unit/decision.test.ts`: the Stevenage route passes every rule. `stevenage-1:high-street-zebra`
  is added to the list of challenges that go ahead (no turn).
- `ROUTES=stevenage-1 npx vitest run tests/unit/decisionDrive.centre.test.ts --testTimeout=600000`: see `ROUTES.md`.

## 7. Route 2 (designed, not built)

An east loop of 3.1 km in its own scene (origin 51.909161, -0.201275, half 620 m), planned in the engine but with no
challenges written: right out of the car park, Primett Road south to Lytton Way, the Trinity Road roundabout (first
exit), right into Sish Lane and its signal crossing, Barclay Crescent (pull-up and move-off), Haycroft Road to its
mini-roundabout (left), Letchmore Road to the Pound Avenue mini-roundabout (right, from the other arm), High Street,
Drapers Way (emerging left at its end) and the car park. It would add traffic lights, the type route 1 lacks.

## 8. Left for the main session

Shared files this build did not touch: `src/decision/routeCentres.ts` (`stevenage:'Stevenage'`), the route's button in
`sim/index.html`, `src/decision/routeEvidence.json` (`node tools/centres/check_route.mjs --all --json`),
`public/integrations/centre-routes.json` and then `python3 -I tools/centres/centre_roads.py stevenage`, the voice
recordings (`tools/voice/make_voice.mjs`), and the status in `content/centres/REQUESTED_QUEUE.md`.
