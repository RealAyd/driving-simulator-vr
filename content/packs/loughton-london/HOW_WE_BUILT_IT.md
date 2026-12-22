# How the Loughton (London) route was built

Route 1 (22 December 2026, the build-all order, row 104 of `content/centres/BUILD_ALL.md`), by `../BATCH_BUILD_BRIEF.md`
and the steps in `tools/centres/README.md`, on the model of the Horsforth route.

## 1. The site, and the evidence (pass 2)

gov.uk's centre finder gives Crown Buildings, 284 High Road, Loughton IG10 1RB, which is DVSA's position (6,009 tests);
routepov.com gives the same address and all 30 of its traces start and finish there. One source names roads, so every
road is likely. `content/sources/pass2/loughton-london-evidence.json`.

## 2. Choose

Church Hill (19 of 30 traces) to the mini-roundabout, Rectory Lane (17) to the Chigwell Lane lights, back along
Border's Lane (13) and down Traps Hill to High Road (27): the shortest loop on the traced roads east of the centre, and
the one with the widest mix (two mini-roundabouts, lights with a right turn across oncoming traffic, a signal crossing).
Traps Hill is not among the roads named: it is the only way back from Border's Lane to the centre without the length
of Alderton Hill and the High Road's shops. The loop by Alderton Hill and Station Road (60% on traced roads) was the
other candidate. Golding's Hill and Chigwell Lane lead out of the area (Epping, Debden): left for a later route.

## 3. Build

`python3 -I tools/centres/fetch_osm.py lou.osm 51.6515 0.0660 1300 4`, then
`node tools/scenes/build_scene.mjs loughton-london-route-1 "Loughton (London)" 51.6516 0.0685 1050 lou.osm 51.64976,0.05722 51.65015,0.05757`
on OpenStreetMap data fetched 22 December 2026. No map fixes were needed.

## 4. Check and drive

See `ROUTES.md`.
