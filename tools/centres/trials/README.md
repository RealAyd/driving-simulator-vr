# Trials kept for later (nothing here is used by the app or the tests)

- `junction-busy.patch` (on cf9d23d9e, with the swing rule): a long one stops before its turn begins. Cures South Yardley 1 p14; Halifax 1 and Cambridge 1 p4 get much slower.
- `waits-at-line.patch` (on cf4057627 + the swing rule): an everyday car waits at its line for a question's own car it would meet nose to nose. Kings Heath 1: p4 cured, p14 not.
- `whole-drive.test.ts.txt`: one whole drive with true gaps to long vehicles and a trace. Copy to `tests/unit/zz-sw.test.ts`; `ID=<set> SEED=<pattern> SKIP=0 MEND=1 OFF=0 Q= O=<file> npx vitest run tests/unit/zz-sw.test.ts --testTimeout=3000000`.
- `buses-near.jobs`: the drives still to be made on aafb9af15 (set, pattern, Skip ahead), for where a bus comes under .25 m of the learner's car. South Yardley 1 first.
- `hanging-back.py`: counts, in those traces, where the car hangs back before a question asked on the move.

On this branch and not for a release: the swing rule (ea740f63c, 58e62686a, 1535d0071) and Kings Heath 1's parked car (696ab842a).
