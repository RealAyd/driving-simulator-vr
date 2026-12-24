Measuring tests (not part of the suite; never merge them). Run one with `npx vitest run tests/unit/<file> --disable-console-intercept`.
- zz-rings: SCENES=<scene id,...> SECS=600 OUT=<file>: background traffic on a map for that long: turns, how many were signalled, turns on the spot, sideways jumps, overlaps, wrong way round, waits at each roundabout.
- zz-snap: SCENES/PLACES, SEEDS, SECONDS: turns on the spot and jumps, and where. zz-jump: PLACE=<centre> N=: the sideways jumps in detail.
- zz-stand: AT=<centre> SEED= COUNT= LONG=30: who stands a long time, and why. zz-ovl: SEEDS=: cars that overlap.
- zz-stray: SCENES= METRES= OUT=: wheels off the road. zz-wheels: IDS= OUT= PART=: a route's own vehicles' wheels.
- zz-quiet: ID=<route> SEED= [SKIP=1]: a whole route with traffic; cars in a scenario's junction when the question comes.
- zz-prof: ID=<route> T=<seconds> OUT=: time the traffic code takes a step.
- zz-br, zz-br2, zz-br3: IDS or SCENES: bridges, ramps and what passes under them.
