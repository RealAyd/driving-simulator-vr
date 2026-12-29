# Unfinished: a Learner Held Up Before a Question on the Move

Paused 29 December 2026. The rule is commit 982af947ea11723206061d132e7de557bf5a64bb (src/decision/runner.ts, tests/unit/heldUpOnTheWay.test.ts). These are the scripts it was measured with, as they were: their paths are of the machine they ran on.

To go on: two worktrees, with the rule and without (its parent); `git apply held_up.patch` in both (the learner slowed in tests/unit/decisionDrive.ts; never committed there); the `.mjs` files into `tools/centres/`.

- `questions.mjs <set ids>`: each question on the move about a vehicle, held up in each way (`18/0`: braking to a stand from 18 m before, 3 s lost). `sets.txt`: the 159 sets that have one. 63 are done with the rule, all without it.
- `compare.py`, `table.py`: with and without, side by side.
- `one.mjs <set> <question> 18,0`: one of them, every half second.
- `whole.mjs`, `whole.sh`: whole drives with traffic, own, 4, 14 and Skip, on 18 sets. Four of 72 done with the rule (Brentwood 5): right, and own the same to the hundredth as without it.

Still to do: the other 96 sets, the whole drives, the quick tests, pictures of a question that came sooner.
