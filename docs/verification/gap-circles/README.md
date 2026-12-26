# Gap circles: paused

Where it stands: base cf9d23d9e, 84 of the 159 checking drives done (28 of 53 sets, each driven three times), no gap place flagged, no circle added, nothing in the game changed.

- `results.ndjson`: one line for each finished drive, without the second-by-second trace. `gap` in a pause lists who was seen in a gap place.
- `places.json`, `gaps.json`, `gaplist.txt`: the 65 gap places. `drives.txt`: all 159 drives, in order.
- `measure.patch`: the measuring copy of the test, to apply on the base. It has not yet been shown to flag a car put in a gap on purpose; do that first.
- `g3.sh`, `grun3.sh`, `ins.py`, `gcmp.cjs`: run, place circles, compare. Their paths are those of the old machine.

To go on: drive what `drives.txt` has and `results.ndjson` has not, then place circles only in flagged sets and drive those again.
