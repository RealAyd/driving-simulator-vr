# Review D: 34 routes (270 scenarios, 540 questions)
Checked on commit 69ac0e06, 25 December 2026. All 34 routes were driven on it, without a browser: every question comes and the car runs no red light.
Driven again on the newest commit at the time, 84316583 (02:45Z): 534 of the 540 questions are exactly the same. The other six are Trowbridge's, whose pull-up moved 26 m. So everything marked "new" below is still true there as well.

**Totals: OK 530, Minor 7, Wrong 3.** Of my earlier findings, 25 Wrong and 56 Minor are put right, and I checked each one.

How to read it: "new" means still true on this version. File names are in src/decision/routes/. Distances are metres along the car's way, and "the line" or "the stop" is where the car stops.

**The patch:** /tmp/claude-0/s/663532355912/scratchpad/rev/out/D-fixes.patch holds every FIX marked "in the patch". I drove the eleven routes it changes on 84316583: every question comes, and the car stays on the road and touches nothing. The project's route tests pass on it (14,830). It applies to 69ac0e06 and to the branch as it was at 03:06Z (a84255de). After it, run `node tools/centres/pull_up_junctions.mjs` (Sale leaves that list) and `npm run sets` (sets.test.ts fails until those files are rebuilt), and bring the ROUTES.md notes of Stirling, Oban, Sale and Steeton up to date.

**The 300 m rule** (content/packs/ROUTE_TEMPLATE_RULES.md:71): no two scenarios closer than about 300 m, except a pull-up and its move-off. Some of my first FIXes broke it, which is why they were left or only half done. The ones here keep it, except where I say so.

## oban-1: OK 15, Minor 1, Wrong 0
- [Minor] new: albany-pull-up/approach (obanRoute1.ts:61-73; the move-off :117-130): the learner pulls up in a street drawn as one 3.2 m one-way lane, which leaves about 1 m beside the car (Highway Code 242). I do not know how wide the real street is. FIX (in the patch, driven): pull up on Lochavullin Road (two-way, 6 m), between lynn-lights and glenshellach-right: words p(156.9,357.4), question p(135.4,388.0), stop p(121.8,409.0). It keeps the 300 m rule; my earlier FIX (Soroba Road) did not.
Put right since my first look, and checked: glenshellach-pedestrian/approach, glenshellach-pedestrian/held (was Wrong); lynn-lights/approach, glenshellach-right/approach (was Minor).
Looked at, not a fault: at glenshellach-pedestrian/held (moved to where I proposed) the car stands 0.3 m over the middle of the road, beside two parked cars. The patch leaves those two cars out (kerbClear.json), and it then stands 1.5 m left of the middle.

## omagh-1: OK 16, Minor 0, Wrong 0
Put right since my first look, and checked: gortrush-pedestrian/approach, gortrush-pedestrian/held, gortrush-pull-up/approach (was Wrong); mullaghmenagh-right/approach, derry-road-roundabout/approach, gortrush-turn/approach (was Minor).
Looked at, not a fault: at gortrush-pedestrian/held the car stands 0.3 m over the middle beside one parked car. The patch leaves that car out: 1.5 m left of the middle. Northern Ireland: nothing here is wrong about the DVA or 45 mph.

## orkney-1: OK 16, Minor 0, Wrong 0
Nothing found, then or now.

## oswestry-1: OK 16, Minor 0, Wrong 0
Put right since my first look, and checked: roft-emerge/approach, roft-emerge/clear (was Wrong); leg-mini/approach, maesbury-right/approach (was Minor).

## peebles-1: OK 16, Minor 0, Wrong 0
Put right since my first look, and checked: kingsland-square-right/approach, young-right/approach (was Wrong); high-crossing/approach, rosetta-pull-up/approach (was Minor).
Could not settle: at innerleithen-roundabout the map has an unnamed service road (OSM way 773607493) which the scene does not draw. "Second exit" is right for what the learner sees.

## penzance-1: OK 16, Minor 0, Wrong 0
Put right since my first look, and checked: alverton-zebra/approach (was Wrong); alverton-pull-up/approach, new-lights/approach (was Minor).

## perth-arran-road-1: OK 16, Minor 0, Wrong 0
Put right since my first look, and checked: arran-lights/clear, bute-lights/clear (was Minor).

## peterhead-1: OK 16, Minor 0, Wrong 0
Put right since my first look, and checked: driving-test-centre-right/approach (was Wrong); south-right/approach, meethill-pull-up/approach (was Minor).

## pitlochry-1: OK 16, Minor 0, Wrong 0
Put right since my first look, and checked: st-colm-mini/approach (was Wrong).

## plymouth-1: OK 16, Minor 0, Wrong 0
Put right since my first look, and checked: victoria-lights (was Minor).

## poole-1 (7 scenarios): OK 14, Minor 0, Wrong 0
Put right since my first look, and checked: waterloo-lights/clear, harwell-turn/approach (was Wrong); waterloo-lights/approach, fleetsbridge-lights (was Minor).

## pwllheli-1: OK 15, Minor 0, Wrong 1
- [Wrong] new: ffordd-caerdydd-mini/approach (pwllheliRoute1.ts:31, :180, :181): the learner waits with the car's nose about 0.8 m over the edge of the mini-roundabout, and the white car drives through that corner, 0.19 m deep. FIX (in the patch, driven): stop at p(118.5,-509.3) instead of p(119.1,-510.5), in all three places. The white car is then 1.5 s away and passes clear.
Put right since my first look, and checked: bro-llwyn-right/approach, ffordd-caerdydd-pull-up/approach (was Minor).

## redhill-aerodrome-1: OK 16, Minor 0, Wrong 0
Put right since my first look, and checked: test-centre-turn/approach (was Wrong); three-arch-roundabout/approach, kings-mill-right/approach (was Minor).

## rhyl-1: OK 16, Minor 0, Wrong 0
Put right since my first look, and checked: marsh-lights/approach (was Minor).

## rothesay-1: OK 16, Minor 0, Wrong 0
Put right since my first look, and checked: castle-right/approach (was Wrong); leopold-right/approach (was Minor).
Could not settle: who has priority at castle-right. The B881 itself turns that corner; if it has priority, both questions are the wrong way round. A look at the street would tell.

## sale-1: OK 15, Minor 1, Wrong 0
- [Minor] new: wardle-lights/approach (saleRoute1.ts:402, :407): "At the traffic lights, turn left, please." is said 10 m before the question and 31 m before the line. FIX (in the patch, driven): on Derbyshire Road the pull-up and move-off come first (stop p(596.4,118.4)), then the pedestrian (stop p(533.0,-221.7)); the lights' words then come at p(410.4,-412.5), 58 m before the line, and everything is 300 m apart.
Put right since my first look, and checked: marsland-lights/approach (was Minor).

## sevenoaks-1: OK 16, Minor 0, Wrong 0
Put right since my first look, and checked: the-drive-left/approach, argyle-lights/approach, london-road-lights/approach (was Minor).

## skegness-1: OK 16, Minor 0, Wrong 0
Put right since my first look, and checked: roman-zebra/approach (was Wrong); burgh-lights/approach (was Minor).

## skipton-1: OK 16, Minor 0, Wrong 0
Put right since my first look, and checked: keighley-lights/approach, keighley-pedestrian/approach, carleton-pedestrian/approach (was Minor).

## slough-london-1: OK 16, Minor 0, Wrong 0
Put right since my first look, and checked: high-street-lights/clear, waterside-left/approach (was Minor).

## steeton-1: OK 15, Minor 1, Wrong 0
- [Minor] new: thornhill-turn/approach (steetonRoute1.ts:291, :296): "Take the next road on the right, please." is said 41 m before the stop. FIX (in the patch, driven): the pull-up and move-off 13 m further back (stop p(-1.7,186.0)), so the words can come at p(-302.2,202.7), 56 m before.
Put right since my first look, and checked: station-right/approach, station-lights/approach (was Minor).

## stirling-1: OK 14, Minor 0, Wrong 2
- [Wrong] new: wellgreen-right/approach (stirlingRoute1.ts:477-536, its place :41 and :488, the way :51): "At the end of the road, turn right, please.", but the map bans that turn: from Upper Craigs traffic may only turn left on to Wellgreen (OpenStreetMap relation 17976797, no right turn; I have not seen the sign itself). It asks for a banned turn and marks a left signal as serious. FIX (in the patch, driven): turn left instead, "At the end of the road, turn left, please." (already recorded), with the marking of this route's randolph-left. What it costs: the route then ends on Wellgreen, about 0.7 km from the centre, is 2.6 km long instead of 3.3, and no longer uses Wellgreen Road, which its title, briefing and ROUTES.md name. There is no short legal way back: from Wellgreen the right turn into Goosecroft Road is banned as well (relation 4800415). To end at the centre it needs another last scenario: that is a choice for whoever owns the route.
- [Wrong] new: wellgreen-right/clear (stirlingRoute1.ts:489): the same banned turn. FIX: the same.
Put right since my first look, and checked: randolph-left/approach (was Minor).

## stornoway-1: OK 16, Minor 0, Wrong 0
Put right since my first look, and checked: macaulay-left/clear (was Minor).

## sunderland-1 (7 scenarios): OK 13, Minor 1, Wrong 0
- [Minor] new: wessington-lights/clear (sunderlandRoute1.ts:48, :341): turning left, the car waits across two lanes, 2.9 m left of the road's middle; the middle of the left lane is at 5.4 m. FIX (in the patch, driven): one more entry in `shifts`, {from:p(326.3,76.0),to:p(336.3,75.6),left:1.8}: it then waits at 4.8 m.
Put right since my first look, and checked: riverbank-right/approach, wessington-lights/approach, wessington-roundabout/approach, castletown-way-lights/approach (was Minor).

## swansea-1: OK 14, Minor 2, Wrong 0
- [Minor] new: langdon-roundabout/approach (swanseaRoute1.ts:131): "At the roundabout, take the first exit, please." is said 36 m before the stop. (The other half of my old finding here, the grey car, is put right.) FIX: no place keeps the 300 m rule, because the route's first words come at its very start, 337 m before this line. instructAt p(889.7,-89.8) is 75 m before the stop but 262 m after those words (not driven): either allow that, or leave it.
- [Minor] new: fabian-lights/clear (swanseaRoute1.ts:35, :52, :192-200): "Follow the road ahead", but the car waits in the lane the map marks for turning left only (OSM way 28998687). FIX (in the patch, driven): one lane to the right, by three more entries in `shifts`, with the words, the question and both stops moved across with it.
Put right since my first look, and checked: langdon-roundabout/approach, centre-right/approach (was Wrong); kings-road-roundabout/approach (was Minor).
Could not settle: at kings-road-lights the learner turns left from three lanes all marked ahead, beside a bus lane; no ban is mapped. Its words now come 180 m before the stop, which is sound: no other lights or side road lie between.

## thurso-1: OK 16, Minor 0, Wrong 0
Put right since my first look, and checked: pennyland-left/approach, castlegreen-into/approach (was Minor).

## trowbridge-1: OK 15, Minor 1, Wrong 0
- [Minor] new: wicker-hill-pull-up/approach (trowbridgeRoute1.ts:734-746; the move-off :886-897): the learner pulls up in a street drawn as one 3.3 m one-way lane, which leaves about 1 m beside the car (Highway Code 242). I do not know how wide the real street is. The newest version has it 26 m further on, still in the one-lane part. FIX: no place keeps the 300 m rule. On Stallard Street, which is two-way (my earlier FIX, driven, works), it would be only about 140 m before the words of bythesea-crossing: either allow that, or leave it.
Put right since my first look, and checked: longfield-lights/approach (was Wrong); hilperton-roundabout/clear (was Minor).

## ullapool-1: OK 16, Minor 0, Wrong 0
Put right since my first look, and checked: shore-right/approach, shore-right/clear (was Wrong).
Looked at, not a fault: at terrace-pedestrian the car stands 0.6 m over the middle of West Terrace, going round parked cars.

## wallasey-1: OK 16, Minor 0, Wrong 0
Put right since my first look, and checked: king-pull-up/approach, borough-right/approach (was Minor).

## watford-1: OK 16, Minor 0, Wrong 0
Put right since my first look, and checked: park-right/clear (was Minor).

## wellingborough-1: OK 16, Minor 0, Wrong 0
Put right since my first look, and checked: lea-right/approach (was Wrong); queensway-pull-up/approach (was Minor).

## west-didsbury-manchester-1: OK 16, Minor 0, Wrong 0
Put right since my first look, and checked: burton-pedestrian/approach (was Minor).

## whitby-1: OK 16, Minor 0, Wrong 0
Put right since my first look, and checked: abbots-lights/approach (was Wrong); abbots-lights/clear, larpool-lights/clear, spital-bridge-pull-up/approach (was Minor).

## winchester-1: OK 16, Minor 0, Wrong 0
Put right since my first look, and checked: college-pedestrian/approach (was Wrong); centre-right/approach, st-cross-lights/approach (was Minor).
Looked at, not a fault: Christchurch Road is one 3 m lane where the car waits for the pedestrian.

## Between the scenarios (the car drives itself and nothing is asked, so not counted)
On 69ac0e06 the middle of the car ran over the pavement at one place on each of eight routes: oban, orkney, peterhead, pwllheli, rothesay, trowbridge, watford and wellingborough. On 84316583 six of them are clean, and so is chelmsford-1. Three places are left. The FIX for each is one more entry in `shifts` (in the patch, driven; the questions do not change):
- peterhead-1, 133 s, p(-270.2,-1743.8): over the pavement coming off the roundabout into Meethill Road. FIX: {from:p(-267.4,-1748.7),to:p(-271.5,-1741.3),left:-0.6} (peterheadRoute1.ts:50).
- watford-1, 78 s, p(-102.8,-405.9): the same, into Bushey Mill Lane. FIX: {from:p(-99.4,-410.3),to:p(-104.3,-403.4),left:-0.6} (watfordRoute1.ts:50).
- plymouth-1, 275 s, p(274.7,537.6): touches the speed-limit post at the start of Trevithick Road. FIX: {from:p(272.5,540.0),to:p(279.2,535.2),left:-0.4} (plymouthRoute1.ts:52).

## Seen, not counted
- The words say "At the give way line." but no line is drawn at rothesay castle-right and swansea langdon-right, also on 84316583. (Oban's is drawn there now.) Lines are being put right in the app.
- stirling wellgreen-right: the car stops 4 m short of the line.
- Road users who pass very near the waiting car without touching it: swansea kings-road-roundabout, blue car, 0.21 m; wallasey leopold-right, grey car, 0.22 m; watford hartspring-roundabout, blue car, 0.44 m.
- The route checker prints NOT MET for steeton, with or without the patch: clough-left and station-lights are 299.9 m apart. One metre more cures it.

## Not settled, not done
- Stirling's banned turn is from the map only. The street itself was not seen.
- How wide Albany Street (Oban) and Wicker Hill (Trowbridge) really are.
- Nothing was looked at in the app itself: this is from the scene data, the map and drives without a browser.
- Turn bans were checked only near the questions, not all along the routes.
- The seconds shown beside "just behind you" at moving off were 1.4 to 3.1 s too long on five routes on commit 5ab2ebc2 (orkney, oswestry, peterhead, rhyl, swansea). I did not measure them again; another helper has arrival times.
