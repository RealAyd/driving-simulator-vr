# What Twelve Routes Showed

25 December 2026, `claude/realism` at `ef49e47`: goodmayes-london-1, birmingham-kingstanding-1, oban-1, worksop-1, lanark-1, swindon-2, hull-2, morden-london-1, brecon-1, sevenoaks-1, belfast-1, guildford-1. 188 questions looked at; two never came. Then `0fc3746` (the whole car keeps its lane) was merged, and Goodmayes, Birmingham, Lanark, Hull, Morden and Guildford were taken again: what it mended is left out. Pictures of most of these: `examples.jpg`. "Hull 1-2" is hull-2's questions 1 and 2 on its sheets; the point is the learner's car. Nothing here has been mended.

"Cause" is read from the code. "Likely" means not proved.

## Since then

The twelve were taken again on 25 December with everything merged, all 187 pictures looked at, and the pictures of all 411 routes worked out (`frames.mjs`). The numbers are those below.

| | Now |
| --- | --- |
| 1 | Left: the owner decides |
| 2, 15 | Mended by others. Where a mini-roundabout's line is now painted where it belongs, some cars stand past it: Brecon 7-8 |
| 3 | Mended: people turn by way of the wall side (`crowd.ts`). Black clothes are lifted to a real black by the light round; two models are still black from head to foot (`rb-woman-5`, the robe, and `rb-woman-7`, the suit) |
| 4 | With the arrivals helper. Goodmayes came both times it was taken; Guildford `old-farm-turn/clear` came once and stood still once in the two runs since |
| 5, 6, 7 | Mended (`framing.ts`, `runner.ts` `subject`): a question with nobody in it shows its lights, stop, turn or place to pull up; the sky line is in the upper third; signs, plates, posts, people and vehicles cost where they cover the car or the one asked about; the road turned into is in the picture |
| 8, 18 | Mended by one rule: `ownerRules.ts` `whereOnFoot` and the list `onFoot.ts`, which `tools/centres/on_foot.mjs` works out from where the person is |
| 9 to 13, 20 | With others (stops and the lane rule) |
| 14 | Mended in all route files, and moving over before signalling is no longer a fault where moving over is not asked |
| 16 | Rule: lights on the car's own way, in a scenario not about lights, are green until 15 m past its last question (`runner.ts` `lightsNotAsked`). Left, the light of another road beside a give way line: Oban 1 `high-street-left`, Chesterfield 2 `queen-street-emerge`, Bishop's Stortford 1 `crescent-right`, Crewe 1 `nantwich-left`, Reading 1 `hartland-right` |
| 17 | Mended at Morden 4 and 16 and wherever else the numbers showed it. Left: see the end of this table |
| 19 | The words were right: Dulwich Road is the main road, Plumstead Road has the give way signs. The line ahead was the far mini-roundabout's, painted at the wrong end (2) |
| Small | Mended: vans called vans, "grey" is grey, cyclists keep to their side. Left: Swindon 7 (another green car near), Swindon 7-8 (dash through the triangle), Guildford 1 and 15 (cars over the middle) |

All 411 worked out: 13,154 pictures, upright and on the side. What is left of 17 and 6, upright:

- **Behind a building, and nowhere on its way is it seen in time:** Uxbridge London 2 `test-centre-lights` (the lights are red anyway), Weston-super-Mare 1 `sunnyside-pedestrian`.
- **Lights behind a building on the approach:** Gateshead 1 `dunston-bank-lights`.
- **"With someone crossing", who cannot be seen yet (the red light can):** Blackpool 1 `squires-gate-lights`, Atherton Manchester 2 `flapper-fold-lights`.
- **A sign, person or vehicle before the one asked about:** Pembroke Dock 3 `military-right`, Airdrie 1 `deedes-crossing`, Crewe 1 `edleston-crossing`, Ballater 1 `bridge-right`, Farnborough 2 `pinehurst-roundabout`, Scunthorpe 1 `mulgrave-pedestrian`, Kelso 1 `coldstream-roundabout`, Birmingham South Yardley 1 `gilbertstone-lights`, Montrose 1 `basin-view-roundabout-2`.
- **Under 12 pixels high:** 40, all 46 m off or more, on the move; the smallest Loughborough 2 `derby-road-lights` (7, 108 m off).

On its side only: no camera shows both at Gillingham 4 `hoath-lane-move-off`, Grantham 3 `barrowby-gate-move-off` and 4 `harrowby-lane-move-off`, Newport 1 `corporation-move-off` (all `clear`; the place's own view is used).

## In the app: one mend, every route

1. **The front L plate and the front of the roof box are mirror-written.** Every moving-off question, on every route. Cause: `src/cockpit/lPlates.ts` makes both ends the same double-sided plane; the front ones are seen from behind. They need turning half round.
2. **Give way lines at mini-roundabouts are painted at the wrong end of the road.** Swindon 3-4 `pepperbox-mini` p(37.4,94.1): the line is beside the car's rear, in the lane out; none in the car's own. Brecon 7-8 `heol-gouesnou-mini`: none. Cause: `src/world/buildWorld.ts` (mini-roundabouts) measures from the road's last point, though the road may start at the roundabout. **2,173 of 4,458 entries, in all scenes.** Which way in the line faces is wrong too.
3. **People turn round facing the road.** 34 marks on 12 routes, the commonest thing seen. Cause: `personPose` in `src/world/crowd.ts` always turns the same way at the end of a stretch, so half of them turn by way of the carriageway, and a question stops them there. Turn away from the road.
4. **A question that never comes: the car stands nose to nose with a car "creeping past" it.** Goodmayes `granton-emerge` p(180.7,215.1): 3 times in 4, with different traffic, once for over 4 minutes; the car backs 3.5 m, comes forward, and so on. Guildford `old-farm-turn/clear` p(54.2,-26.6): 4 times in 5 since the merge (it came twice in 2 before), 150 s and more; two or three background cars creep up to the waiting car and back away from it, and the grey car the question waits for stands behind them. Cause, likely: the timers that take such a car off the road start again at every small movement. In `src/decision/runner.ts`, `stuckTime` and `jamTime` go back to 0 when the car passes 1 m/s, as it does each time it comes forward after backing at 12 s (`BACK_AFTER`), so 25 s (`RETIRE_AFTER`) and 45 s (`JAM_AFTER`) are never reached; and `actorStand` goes when the grey car edges on at over 0.1 m/s.
5. **Where nobody is in the question, over half the picture is sky** and the lights are a few pixels high: Birmingham 5, 8, 9, 12; Brecon 3, 4, 13-16; Belfast 1, 2, 5-8; Sevenoaks 1, 2, 7, 8, 15, 16; Oban 1, 2, 9, 10; Hull 5, 6, 9, 10; every pull-up. Birmingham 12: "a car waits at red on Hawthorn Road" cannot be made out. Cause: `questionShot` in `src/app/main.ts` frames only a question with a road user; the others keep the place's own angle, not fitted to an upright phone.
6. **Signs, posts and people stand in front of the car or the one asked about.** Morden 11 (name plate over the car), Oban 16 (lamp post, and a shop filling a quarter), Oban 5, Morden 14, Brecon 7 (the roundabout sign over the grey car), Sevenoaks 13, Goodmayes 1 and 10, Worksop 1 (name plate over the white car), Guildford 16 (two people's backs), Sevenoaks 12 (the white van fills a quarter). Cause: `tallThings` in `src/decision/framing.ts` knows houses, trees and lamps; not name plates, signs, people or vehicles.
7. **The road to be checked is not in the picture.** Belfast 16 `balmoral-turn`: "Check Balmoral Road is clear", and it is out to the right. Cause: once the road user has gone by, `subject()` in `runner.ts` shows where the next would come from, not where the car is going.

## In the routes: how they are written

8. **"The pedestrian was across", and they are still in the road.** Goodmayes 4, 6; Guildford 4; Lanark 10; Belfast 4, 12. The `clear` or `held` stage comes when they are out of the car's lane. Let them reach the kerb, or say "had passed your side".
9. **The car stops well short of its line.** At lights and zebras 3 to 5.6 m: Belfast 2, 6, 14; Brecon 10, 14, 16; Hull 10; Lanark 10, 12; Morden 13; Oban 8, 10; Sevenoaks 2, 4, 6, 16; Worksop 10. So many at 4.3 m that it is one rule in how they were written. At mini-roundabouts 5.3 to 6 m: Hull 3-4, Morden 5, Worksop 11-12. At the end of a road: Guildford 11-12 (6 m), Hull 1-2 (5.6 m), Swindon 1-2 (4.4 m), where it stands on the triangle.
10. **Past its line.** Morden 10-11 `reigate-emerge` p(311.2,693.1): 3.1 m, the line under its back wheels.
11. **Over the middle at a give way line.** Hull 1-2 `leave-test-centre` p(590.3,-293.3): 0.5 m, to turn left (1.2 m before the merge). Cause, likely: a car parked behind it still pushes its way out. Lanark 1-2 `acorn-roundabout` p(1174.9,672.1), 0.4 m, and 15-16 `acorn-return-roundabout` p(1161.6,651.1), 0.7 m: not mended by the merge.
12. **On the middle line on the move.** Birmingham 3 `dyas-crossing` p(-161.4,-31.6), 0.2 m, and Goodmayes 8 `felbrigge-pull-up` p(-277.8,257.6), 0.2 m, where no line is painted. Swindon 11 `mustang-pull-up` p(381.2,-406.9), 0.3 m before the merge.
13. **A right turn is waited for about two car lengths before the opening.** Worksop 15-16 `coach-road-right` p(-632.9,-881.3), Swindon 9-10 `mustang-right` p(451.2,-496), Birmingham 6-7 `plumstead-turn` p(435,100.7), Sevenoaks 11-12 `the-drive-turn` p(168.5,110) (on the zig-zags), Goodmayes `test-centre-turn`. An examiner looks for it level with the opening.
14. **"Then position just left of the middle of the road"** is in the answer of 74 route files, and the car is at the left: Goodmayes `test-centre-turn`, Birmingham 6, Worksop 15, Guildford 15. The step is no longer asked (`ownerRules.ts`), but the words stayed.
15. **No give way line where the words say there is one.** Worksop 13-14 `sandy-lane-emerge` p(1140.8,734.9), Oban 11-12 `glenshellach-right` p(-67.8,615.9). Cause at Oban: the road's last 4 m are a piece of their own, and `junctionMouths` leaves out pieces under 5 m. At Worksop, likely: two main roads of different names meet there, so `splitMain` does not tell which goes through.
16. **A light the question does not mention.** Belfast 3 `boucher-pedestrian` p(-149.1,297.7): red at the car's nose (crossing `signals-14`), and the question is about someone 50 m off. Oban 15-16 `high-street-left` p(199.8,16.2): the green light of Argyll Square's crossing stands right at the give way line.
17. **The one asked about cannot be seen.** Morden 4 `forest-road-mini` p(-263.8,497.5): the orange car is behind the corner house, and the words say it "was close". Morden 16: the brown car is 9 pixels high, 82 m off. On the approach to crossings the pedestrian is 15 pixels, among others: Sevenoaks 3, 5; Lanark 9, 11.
18. **"Stepping off the kerb", and already in the middle of the road.** Belfast 3. It crosses a wide road 37 m from a signal crossing.
19. **A give way line lies ahead in the car's own lane, and it is told the oncoming car has priority over it.** Birmingham 6-7 `plumstead-turn`, 9.7 m ahead. To be compared with the map.
20. **In the right-hand of two lanes, going ahead.** Belfast 14 `boucher-crossing` p(-229.8,406.1).

## Small

- "The white car", "the grey car" is a van (Sevenoaks 12, Birmingham 7, Oban 11), and "the grey car" looks white (Sevenoaks 13). Swindon 7: "the green car" is a green van with another green car beside it.
- Cyclists ride 1.8 to 2.5 m over the middle before they reach the parked learner: Swindon 13, Hull 7, Goodmayes 10.
- The black car comes 1 m over the middle of Moorfield Road (Guildford 15), the white one 0.7 m (Guildford 1).
- Swindon 7-8 `sparcells-roundabout`: a middle-line dash is drawn through the give way triangle.
- Several people wear black from head to foot and read as holes: Morden 13, Guildford 5, Goodmayes 1.
