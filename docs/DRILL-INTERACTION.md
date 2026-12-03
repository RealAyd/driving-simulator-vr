# How a drill works (from the owner's PassRank recording, 2 Dec 2026)

The owner recorded 2.5 minutes of PassRank on an iPhone, covering the roundabout drills and the reverse bay park. What
matters is how each drill is driven, not only what it includes. This file sets down their interaction model and how
ours will work and do better. It is the plan for sections 5 and 6 of the brief.

## What their drills do, step by step

1. **Pick.** A list of drill types, each with its own progress ("0 of 3 clean in a row", "Not tried yet"). One card
   at the top, "Next up", has a single big Start.
2. **Learn first.** Each drill has its own page: a top-down diagram of the junction, numbered steps (the current one
   highlighted as "Remember"), "Where people pick up faults" chips, and three tabs, Learn, Practice and Test, each
   showing its state ("Done", "Next", "0 of 3 clean"). One button at the bottom: "Practise it in the simulator".
3. **Choose the mode over the scene.** Practice, Drive or Test, then Start, on a sheet over the live 3D view.
4. **The car steers itself.** The learner never steers on a roundabout drill. They make the decisions: lane, signal,
   go or wait, and the car carries them out. On a phone this keeps the learner's attention on judgement.
5. **Commit before the junction.** The drive opens paused with the instruction ("Second exit, straight ahead onto
   Southmead Road. Which lane, and what do you signal on the way in?") and two rows of choices: "Your lane: Left lane,
   Right lane" and "Your signal: Signal left, No signal, Signal right". The button reads "Pick a lane and a signal"
   until both are chosen, then "Start driving". The lane row disappears where there is only one lane.
6. **A live status line** under the instruction: "13 mph · Approaching give way · Junction 1 / 1", then "At give-way
   line", "Pedestrian on the crossing", "On the roundabout", "Following your exit".
7. **Go or wait.** At the line the car stops. "Watch the traffic coming from your right. Go or wait?" A large live
   timer counts the gap ("5.2 s, gap on your right: go"), then Go and Wait buttons.
8. **Instant feedback** after each decision, kept on screen: "Right call. The next car is about 8.5 seconds away: that
   is a gap you are expected to take." And after the commit: "Right on both. Straight ahead: left lane, nothing on the
   way in, left signal once you pass the exit before yours."
9. **Test** has the same flow without hints. A single "GO" button, and the signal shown as a chip ("Signal left") with
   a back arrow to change it.
10. **The result card.** "Clean run" with one line ("Right of way read correctly, no hanging about"), chips (28 s,
    0.0 s waiting, 8.5 s gap taken, 0 serious) and "+10 XP". In Practice: "Practice run, not counted. Only Test runs
    count towards learning this one", with "Take the Test". Then "Try again" and "Back to practice", or "Next:
    Reverse bay park".
11. **Parking: Watch.** A raised view behind the car, the green target bay, a green pin on the reference point, three
    insets (left mirror, rear camera with guide lines, right mirror) and a "Behind" view. The Learn page has a
    top-down animation with the forward path and the reverse path in different colours, and "Step 2 of 8" reference
    points.
12. **Looking (owner's note):** their look control is a gate. The car will not move until it is pressed, and the view
    does not go to what you are meant to be looking at.

Everything is one decision at a time, with one obvious button and the scene always visible behind it.

## How ours will work

We take the same rhythm (learn, commit, decide, instant feedback, result, next) and add what they cannot do: our
drills run on the learner's own test-centre roads, with real traffic and pedestrians, and the camera shows the
learner what to look at.

### Driving modes

- **Decision drive (the default on a phone):** the car steers and keeps its speed; the learner makes every decision
  (lane, signal, look, go or wait, when to slow). As in their drills.
- **Full drive (the default on a computer or with a controller, and in VR):** the learner drives. The same decisions
  are marked from what they actually do.

### The commit (lane and signal)

- **The same panel** in drills, the mock test (Practice and Drive) and **Scenarios**. In Scenarios it is the first
  choice at each junction and roundabout, before the "select your next actions in order" step.
- **Better than theirs:** the junction is shown from above in a small inset while the learner chooses, with the
  chosen lane lit. A wrong choice in Practice is shown on that inset ("Left lane goes to the first and second exits").

### Looking is real, and it goes to what matters

- **Every look turns the head to that place:** mirrors, blind spots, right, left. The scene is really there: the car
  behind in the mirror, the cyclist in the blind spot.
- **"Look around" sweeps the head** through the checks that belong to the moment (before moving off: interior mirror,
  right mirror, right blind spot) and **pauses on anything that matters**. If a cyclist is in the blind spot, the
  sweep holds on them.
- **At a give-way line, "Look right" turns the head to the traffic being judged.** The gap timer is tied to that
  vehicle; in Practice it is outlined, and the timer sits next to it, not in a corner.
- **No gate.** The car never refuses to move. In Practice, moving without looking pauses the drive like an
  instructor's hand, replays the sweep showing what was there ("A cyclist was in your blind spot"), then carries on. In
  Drive and Test it is marked, as on the real test.

### Go or wait

- **The same Go and Wait buttons** in a decision drive; in a full drive, the learner simply goes or waits.
- **The gap is marked by the approved rules** (src/examiner/rules.ts): too small, expected, or the learner's choice.
- **Feedback names the vehicle:** "Right call. The blue car was 8.5 s away: a gap you are expected to take."

### The result card

As theirs, without XP (the brief: light reward): one verdict line, chips (time, waiting, gaps taken, faults), what to
do next time, "1 of 3 clean", and one next step. "Practice run, not counted" with "Take the Test" in Practice.

### Parking

- **Watch, Guided, Test** as theirs, with the approved tolerances shown live: the kerb distance and angle turn green
  inside 30 cm and 12°.
- **Better than theirs:** the reference points are on our own car model's mirrors and wheels, and Guided coaching
  speaks at each reference point.

## Build order

1. The commit panel: drills, the mock test and Scenarios.
2. Look around and the look-to-the-traffic view, with the Practice pause.
3. Go or wait with the live gap tied to a vehicle; decision drive on phones.
4. The result card and drill progress (Practice, Drive, Test; 3 clean in a row).
5. The drill list and the Learn pages: the roundabout types first, then the manoeuvres.
