# What Twelve Routes Showed

25 December 2026, `claude/realism` at `ef49e47`: goodmayes-london-1, birmingham-kingstanding-1, oban-1, worksop-1, lanark-1, swindon-2, hull-2, morden-london-1, brecon-1, sevenoaks-1, belfast-1, guildford-1. 189 questions looked at; two never came. Pictures of most of these: `examples.jpg`. "Hull 1-2" is hull-2's questions 1 and 2 on its sheets; the point is the learner's car. Nothing here has been mended.

"Cause" is read from the code. "Likely" means not proved.

## In the app: one mend, every route

1. **The front L plate and the front of the roof box are mirror-written.** Every moving-off question, on every route. Cause: `src/cockpit/lPlates.ts` makes both ends the same double-sided plane; the front ones are seen from behind. They need turning half round.
2. **Give way lines at mini-roundabouts are painted at the wrong end of the road.** Swindon 3-4 `pepperbox-mini` p(37.4,94.1): the line is beside the car's rear, in the lane out; none in the car's own. Brecon 7-8 `heol-gouesnou-mini`: none. Cause: `src/world/buildWorld.ts` (mini-roundabouts) measures from the road's last point, though the road may start at the roundabout. **2,173 of 4,458 entries, in all scenes.** Which way in the line faces is wrong too.
3. **People turn round facing the road.** 34 marks on 12 routes, the commonest thing seen. Cause: `personPose` in `src/world/crowd.ts` always turns the same way at the end of a stretch, so half of them turn by way of the carriageway, and a question stops them there. Turn away from the road.
4. **Goodmayes 12-13 `granton-emerge`: the car never gets there**, p(180.7,215.1), with two different lots of traffic, over 4 minutes. It is nose to nose with a car "creeping past", backs 3.5 m, comes forward, and so on. Cause, likely: in `src/decision/runner.ts`, `stuckTime` and `jamTime` go back to 0 when the car passes 1 m/s, as it does each time it comes forward again, and backing comes at 12 s (`BACK_AFTER`), so `RETIRE_AFTER` (25 s) and `JAM_AFTER` (45 s) are never reached.
5. **Where nobody is in the question, over half the picture is sky** and the lights are a few pixels high: Birmingham 5, 8, 9, 12; Brecon 3, 4, 13-16; Belfast 1, 2, 5-8; Sevenoaks 1, 2, 7, 8, 15, 16; Oban 1, 2, 9, 10; Hull 5, 6, 9, 10; every pull-up. Birmingham 12: "a car waits at red on Hawthorn Road" cannot be made out. Cause: `questionShot` in `src/app/main.ts` frames only a question with a road user; the others keep the place's own angle, not fitted to an upright phone.
6. **Signs, posts and people stand in front of the car or the one asked about.** Morden 11 (name plate over the car), Oban 16 (lamp post, and a shop filling a quarter), Oban 5, Morden 14, Sevenoaks 13, Goodmayes 1 and 10, Worksop 1 (name plate over the white car), Guildford 16 (two people's backs), Sevenoaks 12 (the white van fills a quarter). Cause: `tallThings` in `src/decision/framing.ts` knows houses, trees and lamps; not name plates, signs, people or vehicles.
7. **The road to be checked is not in the picture.** Belfast 16 `balmoral-turn`: "Check Balmoral Road is clear", and it is out to the right. Cause: once the road user has gone by, `subject()` in `runner.ts` shows where the next would come from, not where the car is going.

## In the routes: how they are written

8. **"The pedestrian was across", and they are still in the road.** Goodmayes 4, 6; Guildford 4; Lanark 10; Belfast 4, 12. The `clear` or `held` stage comes when they are out of the car's lane. Let them reach the kerb, or say "had passed your side".
9. **The car stops well short of its line.** At lights and zebras 3 to 5.6 m: Belfast 2, 6, 14; Brecon 10, 14, 16; Hull 10; Lanark 10, 12; Morden 13; Oban 8, 10; Sevenoaks 2, 4, 6, 16; Worksop 10. So many at 4.3 m that it is one rule in how they were written. At mini-roundabouts 5.3 to 6 m: Hull 3-4, Morden 5, Worksop 11-12. At the end of a road: Guildford 11-12 (6 m), Hull 1-2 (5.6 m), Swindon 1-2 (4.4 m), where it stands on the triangle.
10. **Past its line.** Morden 10-11 `reigate-emerge` p(311.2,693.1): 3.1 m, the line under its back wheels.
11. **On the wrong half at a give way line.** Goodmayes 1-2 `leave-test-centre` p(429.9,140): 1.4 m over. Hull 1-2 `leave-test-centre` p(589.6,-293.2): 1.2 m over, to turn left. Cause at Hull, likely: a car parked behind it still pushes its way out.
12. **On the middle line.** Morden 16-17 `centre-right` p(-696.5,120.4), 1.05 m, the brown car going by with a hand's width; Lanark 1-2 `acorn-roundabout` p(1174.9,672.1), 0.4 m, and 15-16 `acorn-return-roundabout` p(1161.6,651.1), 0.66 m; Birmingham 3 `dyas-crossing` p(-161.6,-31.2), 0.63 m. Without a line painted, so less seen: Swindon 11, Goodmayes 8, Guildford 5-6.
13. **A right turn is waited for about two car lengths before the opening.** Worksop 15-16 `coach-road-right` p(-632.9,-881.3), Swindon 9-10 `mustang-right` p(451.2,-496), Birmingham 6-7 `plumstead-turn` p(435,100.7), Sevenoaks 11-12 `the-drive-turn` p(168.5,110) (on the zig-zags), Goodmayes 14-15. An examiner looks for it level with the opening.
14. **"Then position just left of the middle of the road"** is in the answer of 74 route files, and the car is at the left: Goodmayes 14, Birmingham 6, Worksop 15, Guildford 15. The step is no longer asked (`ownerRules.ts`), but the words stayed.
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
