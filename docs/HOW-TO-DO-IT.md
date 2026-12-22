# How to do it (22 December 2026)

Short step by step guides for each practice mode: the order of the checks, each manoeuvre and the rules, with a 3D
demonstration seen from behind the car. Opened with one button on a drive's start screen and one in the pause menu.

## Decisions (the owner, 22 December 2026)

- The mock test guides cover only what the app's mock test has: no bay park, independent driving or hill start. The bay
  parks are under Guided Practice.
- Moving off and pulling up are signalled in every mode's guide ("Signal right.", "Signal left."), as the Scenarios rule
  has it. `src/assessment/movingOff.ts` never faults a right signal when nobody is about. The lesson briefings and
  their voice clips are unchanged.
- Turning right differs by mode on purpose: the lesson guide moves to just left of the middle, as the lessons coach;
  the Scenarios guide does not ask for it (`ownerRules.ts`).
- The tour step about the guides is in the drive's tour, after Pause, and shows only when the learner presses a
  Tutorial button (`asked` in `tutorial.ts`): not in the tour that runs by itself on a first drive, and nothing pops up
  on the start sheet.
- "From above" is a view of the guide only. The drive keeps its two views, and a guide opens from behind the car.

## Where things are

| File | What it holds |
| --- | --- |
| `src/guides/content.ts` | **Every word**: each guide as `{id, mode, title, steps:[{id,text}], rules:[{id,text}]}`, and the panel's own labels (`GUIDE_UI`). Nothing else has guide text. |
| `src/guides/demos.ts` | What the demonstration shows at each step: the place, the car's moves, its signal, where the driver looks, other road users. No text. |
| `src/guides/links.ts` | The Scenarios guides tied to the decision engine: which challenges a guide describes and the buttons its steps stand for. |
| `src/guides/guideStage.ts` | Draws a demonstration: its own small scene on the simulator's canvas. |
| `src/ui/guidePanel.ts` | The panel: the list of a mode's guides, one guide with Next, Back and Replay, the camera button. |
| `src/cockpit/behindView.ts` | The behind-the-car camera spot, shared by the drive and the guides. |

`main.ts` only opens the panel (`guideContext` picks the mode, and a lesson's own guide) and draws the stage instead
of the drive while a guide is open. The drive under it is not touched: the learner's car, its physics, the marking and
the routes are as they were when the guide closes.

## Translating

`guideStrings()` in `content.ts` gives every string by a stable key:

- `guide.ui.<key>`: the panel's labels ("How to do it", Next, Back, Replay, the camera views, the mode names).
- `guide.<guide>.title`, `guide.<guide>.step.<step>`, `guide.<guide>.rule.<rule>`.

The keys are ids, so they do not change when the English does. The panel puts every string on the screen through one
function, `say(key, english)` in `guidePanel.ts`: that is where a `t(key)` goes. Never translate by the English text.

## Adding or changing a guide

1. Write it in `content.ts`: 5 to 9 steps, one short line each, plain words, no em dashes. Take the steps from the
   app's own rules (`src/decision/ownerRules.ts`, `turnButtons.ts`, `steps.ts`, `src/examiner/rules.ts`,
   `src/test/manoeuvres.ts`, `docs/EXAMINER-RULES.md`); where the app has no rule, the Highway Code and DVSA's
   National standard for driving cars, in our own words.
2. Give it a demonstration in `demos.ts` (a step with nothing to show can be left out). A move is a distance along an
   arc, so the car moves as a car does.
3. A Scenarios guide: tie it to the engine in `links.ts`.
4. A guide for a lesson, drill or manoeuvre: add it to `GUIDE_FOR_ITEM`, so that item's start screen opens on it.
5. `npx vitest run tests/unit/guides.test.ts`.

## Checks

- `tests/unit/guides.test.ts`:
  - every mode has a guide; ids are unique; 5 to 9 steps; no em dashes; every string has a key;
  - every lesson, drill and manoeuvre in the syllabus has a guide;
  - each Scenarios guide's order is judged by the decision engine, fault-free, on every matching challenge of every
    route, and is word for word an accepted sequence on at least one;
  - the figures quoted (15 driving faults, 30 and 45 cm, 12 degrees, the gap seconds, the emergency stop times) are
    the marking's own constants;
  - each demonstration keeps the car on the road, clear of parked cars and other road users, and finishes a park
    inside the marking's tolerances (`judgeKerbGap`, `judgeAngle`, `judgeBay`).
- `tests/browser/g60-how-to-do-it.spec.ts`: opens the guides from each mode's start screen and from the pause menu,
  steps through one guide with Next, Back and Replay, checks the camera is behind the car (and the view switch), that
  the paused drive is untouched, and that the panel fits a phone.
- Screenshots: `docs/screens/how-to-do-it/` (phone 390 wide and desktop 1280 wide).

## Not built yet

- A demonstration that moves for the guides that are lists of facts (how a scenario works, how faults are marked, the
  pass rule, show me tell me, crossroads, signals, the Free Drive controls): they show the car from behind, with its
  signal, brake lights and looks where a step has them.
- The demonstration's car is a simple model, not the learner's car model, and its places are made up, not a test
  centre's streets.
- The mock test in the app has no independent driving, no bay park and no hill start, so the mock test guides do not
  cover them. The bay parks are under Guided Practice, where the app has them.
