# The Camera at a Question: Before and After

25 December 2026, `claude/looks-framing`. All 411 routes, 6,577 questions, each on a phone held upright and on its side. Before: `claude/realism` at `38d0927`. The scenes are without the passing traffic, which the app adds. Ten pairs of pictures: branch `claude/looks-framing-pictures`.

|  | Upright before | after | On its side before | after |
| --- | ---: | ---: | ---: | ---: |
| Pictures | 6577 | 6577 | 6577 | 6577 |
| car covered (sign, post, person, car) | 247 | 29 | 346 | 60 |
| car covered by a quarter or more | 53 | 0 | 65 | 2 |
| the one asked about covered (sign, post, person, car) | 182 | 29 | 212 | 32 |
| the one asked about half hidden or more | 21 | 1 | 18 | 2 |
| the one asked about cut or out of the picture | 0 | 0 | 1 | 0 |
| the one asked about at the very edge | 0 | 0 | 0 | 0 |
| the one asked about under 12 px high | 26 | 22 | 37 | 43 |
| where the next would come from hidden or out | 57 | 3 | 205 | 5 |
| a quarter or more walls, roofs, fences near | 47 | 7 | 12 | 1 |
| four tenths or more houses within 25 m | 16 | 2 | 7 | 1 |
| a third or more bare grass near | 0 | 0 | 0 | 0 |
| half or more of the two | 0 | 0 | 0 | 0 |
| a vehicle or sign over a tenth of the picture | 103 | 21 | 97 | 19 |
| a post over 4% of the picture | 323 | 207 | 341 | 256 |
| the road turned into not in it | 10 | 6 | 273 | 425 |
| no sky line | 1 | 0 | 3 | 4 |
| road in the picture, mean | 16.6% | 16.1% | 30.1% | 29.3% |
| height of the one asked about, median px | 18 | 18 | 19 | 19 |
| working out, mean and 99th of 100 (ms) | 6.2, 30 | 7.2, 34 | 3.7, 20 | 4.2, 26 |
| the same camera |  | 3410 |  | 3758 |
| turned by up to 20 degrees, or only nearer or higher |  | 2789 |  | 2321 |
| turned by 21 to 60 |  | 305 |  | 398 |
| turned by more |  | 73 |  | 100 |
| better (by more than .15) |  | 1352 |  | 1383 |
| worse (by more than .15) |  | 61 |  | 102 |
| worse, or with a fault it had not |  | 107 |  | 338 |

Better and worse are by one number for each picture (`badness` in `again.mjs`). "Worse, or with a fault it had not" is mostly the road turned into, below.

## What Changed

- **Name plates** (`src/world/signage.ts`), at every place at once: 4.5 m further from the corner where there is room, at the back of the pavement or at its kerb. They stood right beside the car waiting at the line.
- **The camera** (`src/decision/framing.ts`): the price of something over the car, or over the one asked about, goes by how much it covers; walls, houses, hedges, bare grass and vehicles that fill the picture cost by their share of it. It may turn a little aside to leave a post out, and go right round the car where nothing nearer will do.
- **At a roundabout's line with nobody in the question** the picture shows the right (`runner.ts` `focus`; East Kilbride 1). A car waited for that turns off before the learner is the one asked about (Pontefract 2).
- **"Which lane, which signal"** has its picture fitted too, and shows whoever is coming (West Wickham 2).

## Looked At

Every question worse by more than .15 (163 pictures), and 60 others at random, 12 of them at night; the ones at random on a phone on its side only. The worse ones were drawn just before the last small changes to the camera, or just after.

## How Long It Takes

Every tenth route, one at a time on the same machine (not a phone): half the questions take under 3 ms, as before, and the slowest of 658 takes 14 ms more than it did.

## Left

- **The road turned into is out of the picture more often on a phone on its side** (273 to 425). The free part is half as wide as the screen, and it cannot hold both: where the next car would come from, hidden or out in 205 before and 5 now, was put first.
- **Blyth 1 `union-left`, upright:** a wall and the corner house still fill nearly half; the street is narrow.
- **A post over the car or beside it** where every other place is worse: Bletchley 2 `church-green-emerge`; over part of the grey car in the lane question at West Wickham 2.
- **Under 12 pixels high:** 65 pictures, far off as the routes have them.
