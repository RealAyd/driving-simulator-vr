import type {Vec2} from '../../contracts';
import type {DecisionRoute} from '../route';
import {CYCLIST,NOTTINGHAM_LEFT_CAR,NOTTINGHAM_PEDESTRIAN,SCALFORD_PEDESTRIAN,TENNYSON_ZEBRA_PEDESTRIAN,TEST_CENTRE_RIGHT_CAR} from './meltonMowbrayRoute1Paths';

/**
 * Melton Mowbray, Nottingham Road and Scalford Road: eight challenges on a loop from the test centre on Nottingham Road: left at the lights on to Norman Way, pulling up and moving off on Scalford Road, someone stepping out on Scalford Road, the zebra on Tennyson Way, left out of Kipling Drive on to Nottingham Road, someone stepping out on Nottingham Road, and right at the lights into the test centre. Chosen from the map and the published evidence
 * (content/packs/melton-mowbray/ROUTES.md). Scene melton-mowbray-route-1 (OpenStreetMap). A practice route, not a confirmed test route.
 *
 * Each challenge is the finished form of one already in use (its stages as withTurnButtons and withBeforeAfter leave
 * them: one decision before and one after), placed on this route's planned way: lights-left as chingford-london-1/kings-road-lights, pull-up as chingford-london-1/forest-side-pull-up, ped as chingford-london-1/station-pedestrian, zebra as chingford-london-1/station-zebra, emerge-left as chingford-london-1/rangers-left, right-turn as warwick-wedgenock-house-1/rothwell-right, move-off as chingford-london-1/forest-side-move-off.
 */
const pts=(a:readonly (readonly number[])[]):Vec2[]=>a.map(([x,z])=>({x:x!,z:z!}));

export const MELTON_MOWBRAY_ROUTE_1:DecisionRoute={
 "id": "melton-mowbray-1",
 "title": "Melton Mowbray: Nottingham Road and Scalford Road",
 "scene": "melton-mowbray-route-1",
 "briefing": "Melton Mowbray, Nottingham Road and Scalford Road: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app's assessment, not a DVSA result.",
 "start": {
  "x": -66.02,
  "z": 337,
  "headingDeg": 137.85
 },
 "through": [
  {
   "x": 251,
   "z": 8.7
  },
  {
   "x": 309,
   "z": -344
  },
  {
   "x": 189,
   "z": -564
  },
  {
   "x": -75,
   "z": -626
  },
  {
   "x": -213,
   "z": -501
  },
  {
   "x": -217,
   "z": -253
  },
  {
   "x": -150,
   "z": -20
  },
  {
   "x": -135,
   "z": 130
  },
  {
   "x": -150,
   "z": 308
  }
 ],
 "shifts": [
  {
   "from": {
    "x": 222.4,
    "z": 376.8
   },
   "to": {
    "x": 223.6,
    "z": 351.8
   },
   "left": 0.5
  }
 ],
 "actors": [
    {"id":"cyclist","name":"cyclist","colour":"#15803d","speed":6.5,"kind":"cyclist","path":pts(CYCLIST)},
    {"id":"scalford-pedestrian","name":"pedestrian","colour":"#7c3aed","speed":1.3,"kind":"pedestrian","path":pts(SCALFORD_PEDESTRIAN)},
    {"id":"tennyson-zebra-pedestrian","name":"pedestrian","colour":"#b45309","speed":1.3,"kind":"pedestrian","waits":true,"path":pts(TENNYSON_ZEBRA_PEDESTRIAN)},
    {"id":"nottingham-left-car","name":"red car","colour":"#b91c1c","speed":9,"path":pts(NOTTINGHAM_LEFT_CAR)},
    {"id":"nottingham-pedestrian","name":"pedestrian","colour":"#0f766e","speed":1.3,"kind":"pedestrian","path":pts(NOTTINGHAM_PEDESTRIAN)},
    {"id":"test-centre-right-car","name":"grey car","colour":"#555b63","speed":9,"path":pts(TEST_CENTRE_RIGHT_CAR)}
  ],
 "challenges": [
  {
   "id": "norman-lights",
   "turn": "left",
   "title": "Traffic lights, left turn",
   "where": "Nottingham Road, left at the lights on to Norman Way",
   "instruction": "At the lights, turn left, please.",
   "instructAt": {
    "x": 43.2,
    "z": 498.9
   },
   "starts": [],
   "lights": {
    "x": 72.8,
    "z": 566.2
   },
   "lightsAll": true,
   "endAt": {
    "x": 114.3,
    "z": 581.8
   },
   "quiet": [
    {
     "x": 80,
     "z": 570,
     "radius": 24
    }
   ],
   "place": {
    "approach": {
     "pause": {
      "kind": "moving",
      "at": {
       "x": 56.3,
       "z": 545.1
      }
     },
     "lights": "red",
     "frame": {
      "yaw": 0,
      "pitch": 44,
      "shift": -4
     },
     "state": "Approaching the lights on Nottingham Road. They are red."
    },
    "clear": {
     "pause": {
      "kind": "stop",
      "at": {
       "x": 68.3,
       "z": 562.2
      }
     },
     "lights": "red",
     "frame": {
      "yaw": 10,
      "pitch": 30
     },
     "state": "At the stop line. The lights have turned green."
    }
   },
   "stages": [
    {
     "id": "approach",
     "buttons": [
      "mirror-interior",
      "mirror-left",
      "mirror-right",
      "signal-left",
      "signal-right",
      "look-right",
      "look-left",
      "give-way",
      "go"
     ],
     "go": "go",
     "wait": "give-way",
     "safe": "wait",
     "rules": [
      {
       "kind": "before",
       "id": "mirrors-before-signal",
       "action": "signal-left",
       "needs": [
        "mirror-interior",
        "mirror-left"
       ],
       "fault": {
        "level": "minor",
        "heading": "Use of mirrors - signalling",
        "title": "Signalled before the mirrors",
        "message": "Mirrors first, then signal: you need to know who your signal is for."
       }
      },
      {
       "kind": "required",
       "id": "no-signal",
       "anyOf": [
        "signal-left"
       ],
       "fault": {
        "level": "minor",
        "heading": "Signals - necessary",
        "title": "No signal for the left turn",
        "message": "Signal left in good time: you are turning left at the lights."
       },
       "scope": "challenge"
      },
      {
       "kind": "distractor",
       "id": "signal-right",
       "action": "signal-right",
       "fault": {
        "level": "serious",
        "heading": "Signals - correctly",
        "title": "Signal for the wrong way",
        "message": "You are turning left: a right signal tells everyone you are going the other way."
       }
      },
      {
       "kind": "unsafe",
       "id": "red-light",
       "action": "go",
       "fault": {
        "level": "dangerous",
        "heading": "Response to signals - traffic lights",
        "title": "Went through a red light",
        "message": "The lights were red, with traffic crossing in front. The examiner had to stop the car."
       }
      }
     ],
     "neutral": [
      "mirror-right",
      "look-right",
      "look-left"
     ],
     "accepted": [
      [
       "mirror-interior",
       "mirror-left",
       "signal-left",
       "give-way"
      ],
      [
       "mirror-interior",
       "mirror-left",
       "signal-left",
       "look-right",
       "give-way"
      ],
      [
       "mirror-interior",
       "mirror-left",
       "signal-left",
       "look-left",
       "give-way"
      ]
     ],
     "next": {
      "wait": "clear",
      "go": "clear"
     },
     "explain": "Interior and left mirrors, then signal left. Wait at the line: the lights were red."
    },
    {
     "id": "clear",
     "safe": "go",
     "go": "go",
     "wait": "give-way",
     "buttons": [
      "look-right",
      "look-left",
      "mirror-interior",
      "mirror-left",
      "mirror-right",
      "signal-left",
      "signal-right",
      "give-way",
      "go"
     ],
     "neutral": [
      "mirror-interior",
      "signal-left",
      "mirror-left",
      "mirror-right"
     ],
     "rules": [
      {
       "kind": "required",
       "id": "check-junction",
       "anyOf": [
        "look-right",
        "look-left"
       ],
       "when": "go",
       "fault": {
        "level": "minor",
        "heading": "Junctions - observation",
        "title": "No check before going",
        "message": "Green means go only if the way is clear. Check the junction for anyone late through before you move off."
       }
      },
      {
       "kind": "hesitation",
       "id": "hesitation",
       "fault": {
        "level": "minor",
        "heading": "Progress - undue hesitation",
        "title": "Waited at a green light",
        "message": "The lights were green and the junction was clear: this was the time to go."
       }
      },
      {
       "kind": "distractor",
       "id": "wrong-signal",
       "action": "signal-right",
       "fault": {
        "level": "serious",
        "heading": "Signals - correctly",
        "title": "Signal for the wrong way",
        "message": "You are going left: a right signal misleads everyone round you."
       }
      }
     ],
     "accepted": [
      [
       "look-right",
       "look-left",
       "go"
      ],
      [
       "look-left",
       "look-right",
       "go"
      ]
     ],
     "next": {
      "go": "done"
     },
     "explain": "Look right and left, then go: the lights were green and the way was clear."
    }
   ]
  },
  {
   "id": "scalford-pull-up",
   "turn": "left",
   "title": "Pulling up on the left",
   "where": "Scalford Road, on the straight",
   "instruction": "Pull up on the left at a convenient place, please.",
   "instructAt": {
    "x": 217.5,
    "z": 451.6
   },
   "starts": [
    {
     "actor": "cyclist",
     "at": {
      "x": 217.5,
      "z": 451.6
     },
     "delay": 0
    }
   ],
   "endAt": {
    "x": 223.6,
    "z": 351.8
   },
   "selfCancel": false,
   "quiet": [
    {
     "x": 224,
     "z": 352,
     "radius": 30
    }
   ],
   "place": {
    "approach": {
     "pause": {
      "kind": "moving",
      "at": {
       "x": 222.4,
       "z": 376.8
      }
     },
     "frame": {
      "yaw": -15,
      "pitch": 28
     },
     "state": "On Scalford Road."
    },
    "stopped": {
     "pause": {
      "kind": "stop",
      "at": {
       "x": 223.6,
       "z": 351.8
      }
     },
     "frame": {
      "yaw": 20,
      "pitch": 30
     },
     "state": "Stopped at the kerb."
    }
   },
   "stages": [
    {
     "id": "approach",
     "safe": "approach",
     "buttons": [
      "mirror-interior",
      "mirror-left",
      "signal-left",
      "signal-right",
      "stop-at-junction",
      "stop-past-junction",
      "mirror-right"
     ],
     "rules": [
      {
       "kind": "before",
       "id": "mirrors-before-signal",
       "action": "signal-left",
       "needs": [
        "mirror-interior",
        "mirror-left"
       ],
       "fault": {
        "level": "minor",
        "heading": "Use of mirrors - signalling",
        "title": "Signalled before the mirrors",
        "message": "Mirrors first, then signal: you need to know who your signal is for."
       }
      },
      {
       "kind": "required",
       "id": "no-signal",
       "anyOf": [
        "signal-left"
       ],
       "fault": {
        "level": "minor",
        "heading": "Signals - necessary",
        "title": "No signal to pull in",
        "message": "Signal left before you pull in, so anyone behind knows you are stopping."
       }
      },
      {
       "kind": "required",
       "id": "place",
       "anyOf": [
        "stop-past-junction"
       ],
       "fault": {
        "level": "serious",
        "heading": "Normal stops",
        "title": "No safe place chosen",
        "message": "Choose where to stop before you pull in: on the straight, well clear of the junctions."
       }
      },
      {
       "kind": "distractor",
       "id": "at-junction",
       "action": "stop-at-junction",
       "fault": {
        "level": "serious",
        "heading": "Normal stops",
        "title": "Stopped at a junction",
        "message": "Never stop within 10 metres of a junction: drivers turning in and out of the side road could not see past you."
       }
      },
      {
       "kind": "distractor",
       "id": "signal-right",
       "action": "signal-right",
       "fault": {
        "level": "serious",
        "heading": "Signals - correctly",
        "title": "Signal for the wrong way",
        "message": "A right signal says you are turning right: to pull in on the left, signal left."
       }
      }
     ],
     "accepted": [
      [
       "mirror-interior",
       "mirror-left",
       "stop-past-junction",
       "signal-left"
      ],
      [
       "stop-past-junction",
       "mirror-interior",
       "mirror-left",
       "signal-left"
      ]
     ],
     "next": {
      "then": "stopped"
     },
     "explain": "Choose a place on the straight, clear of the junctions; mirrors, then signal left.",
     "neutral": [
      "mirror-right"
     ]
    },
    {
     "id": "stopped",
     "safe": "approach",
     "buttons": [
      "handbrake",
      "neutral",
      "signal-off",
      "hazards",
      "horn"
     ],
     "rules": [
      {
       "kind": "required",
       "id": "handbrake",
       "anyOf": [
        "handbrake"
       ],
       "fault": {
        "level": "minor",
        "heading": "Control - parking brake",
        "title": "Handbrake not on",
        "message": "Put the handbrake on when you stop: the car must not roll."
       }
      },
      {
       "kind": "required",
       "id": "neutral",
       "anyOf": [
        "neutral"
       ],
       "fault": {
        "level": "minor",
        "heading": "Control - gears",
        "title": "Left in gear",
        "message": "Select neutral once the handbrake is on."
       }
      },
      {
       "kind": "required",
       "id": "cancel",
       "anyOf": [
        "signal-off"
       ],
       "fault": {
        "level": "minor",
        "heading": "Signals - correctly",
        "title": "Signal left on",
        "message": "Cancel the signal once you have stopped: left on, others may wait, thinking you are about to turn."
       }
      },
      {
       "kind": "before",
       "id": "handbrake-first",
       "action": "neutral",
       "needs": [
        "handbrake"
       ],
       "fault": {
        "level": "minor",
        "heading": "Control - parking brake",
        "title": "Neutral before the handbrake",
        "message": "Handbrake first, then neutral: in that order the car cannot roll."
       }
      },
      {
       "kind": "distractor",
       "id": "hazards",
       "action": "hazards",
       "fault": {
        "level": "feedback",
        "heading": "Signals - correctly",
        "title": "Hazard lights not needed",
        "message": "Hazard lights are for warning of a hazard or an obstruction, not for a normal stop at the kerb."
       }
      },
      {
       "kind": "distractor",
       "id": "horn",
       "action": "horn",
       "fault": {
        "level": "feedback",
        "heading": "Use of horn",
        "title": "Horn not needed",
        "message": "Use the horn only to warn others of your presence when they may not have seen you."
       }
      }
     ],
     "accepted": [
      [
       "handbrake",
       "neutral",
       "signal-off"
      ],
      [
       "handbrake",
       "signal-off",
       "neutral"
      ],
      [
       "signal-off",
       "handbrake",
       "neutral"
      ]
     ],
     "next": {
      "then": "done"
     },
     "explain": "Handbrake on, neutral, and cancel the signal."
    }
   ]
  },
  {
   "id": "scalford-move-off",
   "turn": "right",
   "title": "Moving off",
   "where": "Scalford Road, from the kerb",
   "instruction": "Move off when you're ready, please.",
   "instructAt": {
    "x": 223.6,
    "z": 351.8
   },
   "starts": [
    {
     "actor": "cyclist",
     "at": {
      "x": 217.5,
      "z": 451.6
     },
     "delay": 0
    }
   ],
   "endAt": {
    "x": 224.1,
    "z": 316.9
   },
   "quiet": [
    {
     "x": 224,
     "z": 352,
     "radius": 34
    }
   ],
   "place": {
    "check": {
     "pause": {
      "kind": "stop",
      "at": {
       "x": 223.6,
       "z": 351.8
      }
     },
     "when": {
      "actor": "cyclist",
      "at": {
       "x": 223.7,
       "z": 373
      }
     },
     "frame": {
      "yaw": -155,
      "pitch": 26
     },
     "state": "Stopped at the kerb, handbrake on."
    },
    "clear": {
     "pause": {
      "kind": "stop",
      "at": {
       "x": 223.6,
       "z": 351.8
      }
     },
     "when": {
      "actor": "cyclist",
      "at": {
       "x": 224.1,
       "z": 313.9
      }
     },
     "frame": {
      "yaw": -170,
      "pitch": 26
     },
     "state": "Still at the kerb."
    }
   },
   "stages": [
    {
     "id": "check",
     "safe": "wait",
     "go": "go",
     "wait": "give-way",
     "buttons": [
      "mirror-interior",
      "mirror-right",
      "blind-spot-right",
      "signal-right",
      "signal-left",
      "mirror-left",
      "give-way",
      "go"
     ],
     "neutral": [
      "mirror-left"
     ],
     "rules": [
      {
       "kind": "before",
       "id": "look-before-waiting",
       "action": "give-way",
       "needs": [
        "mirror-right",
        "blind-spot-right"
       ],
       "any": true,
       "fault": {
        "level": "minor",
        "heading": "Move off - safety",
        "title": "Waited without looking",
        "message": "Waiting was right, but check the mirror and blind spot first so you know what you are waiting for."
       }
      },
      {
       "kind": "unsafe",
       "id": "pulled-into-cyclist",
       "action": "go",
       "fault": {
        "level": "dangerous",
        "heading": "Move off - safety",
        "title": "Moved off into the cyclist",
        "message": "The cyclist was just behind you, coming past. Let them go by before you move off. The examiner had to stop the car."
       }
      },
      {
       "kind": "distractor",
       "id": "signal-left",
       "action": "signal-left",
       "fault": {
        "level": "serious",
        "heading": "Signals - correctly",
        "title": "Signal for the wrong way",
        "message": "You are moving off to the right, away from the kerb: a left signal misleads the cyclist behind."
       }
      },
      {
       "kind": "before",
       "id": "mirrors-before-signal",
       "action": "signal-right",
       "needs": [
        "mirror-interior",
        "mirror-right"
       ],
       "scope": "challenge",
       "fault": {
        "level": "minor",
        "heading": "Use of mirrors - signalling",
        "title": "Signal before the mirrors",
        "message": "Check the interior mirror and the right mirror before you signal right."
       }
      }
     ],
     "accepted": [
      [
       "mirror-interior",
       "mirror-right",
       "signal-right",
       "give-way"
      ],
      [
       "mirror-interior",
       "mirror-right",
       "signal-right",
       "blind-spot-right",
       "give-way"
      ]
     ],
     "next": {
      "wait": "clear",
      "go": "clear"
     },
     "explain": "Mirror and blind spot, signal right, then wait: the cyclist was coming past."
    },
    {
     "id": "clear",
     "safe": "go",
     "go": "go",
     "wait": "give-way",
     "buttons": [
      "mirror-interior",
      "mirror-right",
      "blind-spot-right",
      "signal-right",
      "mirror-left",
      "signal-left",
      "give-way",
      "go"
     ],
     "neutral": [
      "mirror-interior",
      "signal-right",
      "mirror-left"
     ],
     "rules": [
      {
       "kind": "required",
       "id": "fresh-blind-spot",
       "anyOf": [
        "blind-spot-right"
       ],
       "when": "go",
       "fault": {
        "level": "serious",
        "heading": "Move off - safety",
        "title": "No blind spot check before moving off",
        "message": "Look over your right shoulder just before you move off: another cyclist or a motorcyclist can be there, out of the mirror's view."
       }
      },
      {
       "kind": "before",
       "id": "mirror-first",
       "action": "go",
       "needs": [
        "mirror-right"
       ],
       "fault": {
        "level": "minor",
        "heading": "Move off - safety",
        "title": "No right mirror",
        "message": "Check the right mirror as well as your blind spot before moving off."
       }
      },
      {
       "kind": "hesitation",
       "id": "hesitation",
       "fault": {
        "level": "minor",
        "heading": "Progress - undue hesitation",
        "title": "Missed a safe chance to move off",
        "message": "The cyclist had gone by and nothing else was coming: this was the time to move off."
       }
      },
      {
       "kind": "required",
       "id": "no-signal",
       "anyOf": [
        "signal-right"
       ],
       "when": "go",
       "scope": "challenge",
       "fault": {
        "level": "minor",
        "heading": "Signals - necessary",
        "title": "No signal to move off",
        "message": "Signal right before you move off, after the mirrors, so those behind know."
       }
      },
      {
       "kind": "distractor",
       "id": "wrong-signal",
       "action": "signal-left",
       "fault": {
        "level": "serious",
        "heading": "Signals - correctly",
        "title": "Signal for the wrong way",
        "message": "You are going right: a left signal misleads everyone round you."
       }
      }
     ],
     "accepted": [
      [
       "mirror-right",
       "blind-spot-right",
       "go"
      ],
      [
       "mirror-interior",
       "mirror-right",
       "blind-spot-right",
       "go"
      ]
     ],
     "next": {
      "go": "done"
     },
     "explain": "Right mirror and blind spot again, then move off: the cyclist had gone by."
    }
   ]
  },
  {
   "id": "scalford-pedestrian",
   "title": "Pedestrian stepping out",
   "where": "Scalford Road, someone stepping out",
   "instruction": "Follow the road ahead, please.",
   "instructAt": {
    "x": 258.3,
    "z": -25.7
   },
   "starts": [
    {
     "actor": "scalford-pedestrian",
     "at": {
      "x": 258.3,
      "z": -25.7
     },
     "delay": 0
    }
   ],
   "endAt": {
    "x": 279.6,
    "z": -133.6
   },
   "quiet": [
    {
     "x": 270,
     "z": -82,
     "radius": 24
    },
    {
     "x": 312,
     "z": -592,
     "radius": 16
    }
   ],
   "place": {
    "approach": {
     "pause": {
      "kind": "moving",
      "at": {
       "x": 262.4,
       "z": -45.3
      }
     },
     "when": {
      "actor": "scalford-pedestrian",
      "at": {
       "x": 265.2,
       "z": -90.6
      }
     },
     "frame": {
      "yaw": 0,
      "pitch": 28,
      "shift": 4
     },
     "state": "On Scalford Road.",
     "panel": "right"
    },
    "held": {
     "pause": {
      "kind": "stop",
      "at": {
       "x": 268.3,
       "z": -74.7
      }
     },
     "when": {
      "actor": "scalford-pedestrian",
      "at": {
       "x": 276.9,
       "z": -88.2
      }
     },
     "frame": {
      "yaw": 0,
      "pitch": 26
     },
     "state": "Stopped short of where the pedestrian crossed."
    }
   },
   "stages": [
    {
     "id": "approach",
     "safe": "wait",
     "go": "go",
     "wait": "give-way",
     "buttons": [
      "mirror-interior",
      "mirror-left",
      "horn",
      "flash-lights",
      "give-way",
      "go"
     ],
     "neutral": [
      "mirror-left"
     ],
     "rules": [
      {
       "kind": "before",
       "id": "mirror-before-waiting",
       "action": "give-way",
       "needs": [
        "mirror-interior"
       ],
       "fault": {
        "level": "minor",
        "heading": "Use of mirrors - change speed",
        "title": "Slowed before the mirror",
        "message": "Check the interior mirror before you slow down: you need to know how close the traffic behind is."
       }
      },
      {
       "kind": "unsafe",
       "id": "drove-at-pedestrian",
       "action": "go",
       "fault": {
        "level": "dangerous",
        "heading": "Awareness and planning",
        "title": "Drove on at someone stepping out",
        "message": "The pedestrian had stepped off the kerb into the road ahead. Slow down and stop for them. The examiner had to stop the car."
       }
      },
      {
       "kind": "distractor",
       "id": "horn",
       "action": "horn",
       "fault": {
        "level": "serious",
        "heading": "Use of horn",
        "title": "Horn at a pedestrian",
        "message": "Sounding the horn at someone crossing can startle them into a fall. Wait for them to cross."
       }
      },
      {
       "kind": "distractor",
       "id": "flash",
       "action": "flash-lights",
       "fault": {
        "level": "serious",
        "heading": "Response to signals - other road users",
        "title": "Flashed headlights at the pedestrian",
        "message": "Flashing your headlights means only \"I am here\": the pedestrian could take it as a signal to cross, or to stop in the road."
       }
      }
     ],
     "accepted": [
      [
       "mirror-interior",
       "give-way"
      ],
      [
       "mirror-interior",
       "mirror-left",
       "give-way"
      ]
     ],
     "next": {
      "wait": "held",
      "go": "held"
     },
     "explain": "Interior mirror, then slow down and stop: someone was stepping off the kerb ahead."
    },
    {
     "id": "held",
     "safe": "go",
     "go": "go",
     "wait": "give-way",
     "buttons": [
      "mirror-interior",
      "mirror-left",
      "horn",
      "give-way",
      "go"
     ],
     "neutral": [
      "mirror-interior",
      "mirror-left"
     ],
     "rules": [
      {
       "kind": "hesitation",
       "id": "hesitation",
       "fault": {
        "level": "minor",
        "heading": "Progress - undue hesitation",
        "title": "Waited with the way clear",
        "message": "The pedestrian was across: this was the time to go on."
       }
      },
      {
       "kind": "distractor",
       "id": "horn",
       "action": "horn",
       "fault": {
        "level": "serious",
        "heading": "Use of horn",
        "title": "Horn at a pedestrian",
        "message": "Sounding the horn at someone crossing can startle them into a fall. Wait for them to cross."
       }
      }
     ],
     "accepted": [
      [
       "go"
      ],
      [
       "mirror-interior",
       "go"
      ]
     ],
     "next": {
      "go": "done"
     },
     "explain": "Go on: the pedestrian was across."
    }
   ],
   "quietUntil": {
    "x": 301.4,
    "z": -589.6
   }
  },
  {
   "id": "tennyson-zebra",
   "title": "Zebra crossing",
   "where": "Tennyson Way, the zebra crossing",
   "instruction": "Follow the road ahead, please.",
   "instructAt": {
    "x": 132.2,
    "z": -565.4
   },
   "starts": [
    {
     "actor": "tennyson-zebra-pedestrian",
     "at": {
      "x": 132.2,
      "z": -565.4
     },
     "delay": 0
    }
   ],
   "endAt": {
    "x": 34.9,
    "z": -549.9
   },
   "quiet": [
    {
     "x": 59,
     "z": -549,
     "radius": 18
    },
    {
     "x": 30,
     "z": -554,
     "radius": 18
    },
    {
     "x": 16,
     "z": -582,
     "radius": 18
    },
    {
     "x": -1,
     "z": -609,
     "radius": 18
    },
    {
     "x": -27,
     "z": -626,
     "radius": 18
    },
    {
     "x": -59,
     "z": -629,
     "radius": 18
    },
    {
     "x": -87,
     "z": -617,
     "radius": 18
    },
    {
     "x": -112,
     "z": -597,
     "radius": 18
    },
    {
     "x": -139,
     "z": -579,
     "radius": 18
    }
   ],
   "place": {
    "approach": {
     "pause": {
      "kind": "moving",
      "at": {
       "x": 107.4,
       "z": -562.3
      }
     },
     "when": {
      "actor": "tennyson-zebra-pedestrian",
      "at": {
       "x": 60.5,
       "z": -545.4
      }
     },
     "panel": "right",
     "frame": {
      "yaw": 0,
      "pitch": 28,
      "shift": 4
     },
     "state": "On Tennyson Way, the crossing just ahead."
    },
    "clear": {
     "pause": {
      "kind": "stop",
      "at": {
       "x": 67,
       "z": -551.8
      }
     },
     "when": {
      "actor": "tennyson-zebra-pedestrian",
      "at": {
       "x": 56.8,
       "z": -557.2
      }
     },
     "frame": {
      "yaw": 0,
      "pitch": 30
     },
     "state": "Still at the crossing."
    }
   },
   "stages": [
    {
     "id": "approach",
     "buttons": [
      "mirror-interior",
      "mirror-left",
      "mirror-right",
      "slow-down",
      "speed-up",
      "horn",
      "look-right",
      "look-left",
      "give-way",
      "go"
     ],
     "go": "go",
     "wait": "give-way",
     "safe": "wait",
     "rules": [
      {
       "kind": "before",
       "id": "mirror-before-slowing",
       "action": "slow-down",
       "needs": [
        "mirror-interior"
       ],
       "fault": {
        "level": "minor",
        "heading": "Use of mirrors - change speed",
        "title": "Slowed before the mirror",
        "message": "Check the interior mirror before you slow down: you need to know how close the traffic behind is."
       }
      },
      {
       "kind": "required",
       "id": "no-slowing",
       "anyOf": [
        "slow-down",
        "give-way"
       ],
       "fault": {
        "level": "serious",
        "heading": "Pedestrian crossings",
        "title": "Did not slow for the crossing",
        "message": "Someone was stepping on to the zebra crossing. Slow down in good time to stop for them."
       }
      },
      {
       "kind": "distractor",
       "id": "speed-up",
       "action": "speed-up",
       "fault": {
        "level": "dangerous",
        "heading": "Pedestrian crossings",
        "title": "Sped up at a crossing",
        "message": "Someone was crossing. Speeding up to get through first puts them at risk."
       }
      },
      {
       "kind": "distractor",
       "id": "horn",
       "action": "horn",
       "fault": {
        "level": "serious",
        "heading": "Use of horn",
        "title": "Horn at a pedestrian",
        "message": "Sounding the horn at someone crossing can startle them into a fall. Wait for them to cross."
       }
      },
      {
       "kind": "unsafe",
       "id": "zebra",
       "action": "go",
       "fault": {
        "level": "dangerous",
        "heading": "Pedestrian crossings",
        "title": "Drove on with someone crossing",
        "message": "The pedestrian was on the crossing in front of you. The examiner had to stop the car."
       }
      }
     ],
     "neutral": [
      "mirror-left",
      "mirror-right",
      "look-right",
      "look-left"
     ],
     "accepted": [
      [
       "mirror-interior",
       "slow-down",
       "give-way"
      ],
      [
       "mirror-interior",
       "slow-down",
       "look-left",
       "give-way"
      ],
      [
       "mirror-interior",
       "slow-down",
       "look-right",
       "give-way"
      ],
      [
       "mirror-interior",
       "mirror-left",
       "slow-down",
       "give-way"
      ],
      [
       "mirror-interior",
       "mirror-left",
       "slow-down",
       "look-left",
       "give-way"
      ],
      [
       "mirror-interior",
       "mirror-left",
       "slow-down",
       "look-right",
       "give-way"
      ]
     ],
     "next": {
      "wait": "clear",
      "go": "clear"
     },
     "explain": "Interior mirror, then slow down: the pedestrian was stepping on to the zebra crossing. Wait: the pedestrian was on the crossing in front of you."
    },
    {
     "id": "clear",
     "safe": "go",
     "go": "go",
     "wait": "give-way",
     "buttons": [
      "look-right",
      "look-left",
      "mirror-interior",
      "give-way",
      "go"
     ],
     "neutral": [
      "mirror-interior"
     ],
     "rules": [
      {
       "kind": "required",
       "id": "check-crossing",
       "anyOf": [
        "look-right",
        "look-left"
       ],
       "when": "go",
       "fault": {
        "level": "minor",
        "heading": "Pedestrian crossings",
        "title": "No check before going",
        "message": "Before you drive over the crossing, look both ways along it for anyone else about to step on."
       }
      },
      {
       "kind": "hesitation",
       "id": "hesitation",
       "fault": {
        "level": "minor",
        "heading": "Progress - undue hesitation",
        "title": "Waited at a clear crossing",
        "message": "The pedestrian was across and no one else was waiting: this was the time to go."
       }
      }
     ],
     "accepted": [
      [
       "look-right",
       "look-left",
       "go"
      ],
      [
       "look-left",
       "look-right",
       "go"
      ]
     ],
     "next": {
      "go": "done"
     },
     "explain": "Look both ways along the crossing, then go: the pedestrian was across."
    }
   ],
   "quietUntil": {
    "x": -181.9,
    "z": -569.1
   }
  },
  {
   "id": "nottingham-left",
   "turn": "left",
   "title": "Emerging, left turn",
   "where": "The end of Kipling Drive, left on to Nottingham Road",
   "instruction": "At the end of the road, turn left, please.",
   "instructAt": {
    "x": -213.5,
    "z": -436.6
   },
   "starts": [
    {
     "actor": "nottingham-left-car",
     "at": {
      "x": -213.5,
      "z": -436.6
     },
     "delay": 0
    }
   ],
   "endAt": {
    "x": -251.1,
    "z": -338.3
   },
   "quiet": [
    {
     "x": -274,
     "z": -390,
     "radius": 20
    },
    {
     "x": -286,
     "z": -419,
     "radius": 16
    }
   ],
   "place": {
    "approach": {
     "pause": {
      "kind": "stop",
      "at": {
       "x": -272,
       "z": -397
      }
     },
     "when": {
      "actor": "nottingham-left-car",
      "at": {
       "x": -286,
       "z": -419.2
      }
     },
     "frame": {
      "yaw": -60,
      "pitch": 30,
      "shift": 4
     },
     "state": "At the end of Kipling Drive, at the edge of Nottingham Road."
    },
    "clear": {
     "pause": {
      "kind": "stop",
      "at": {
       "x": -272,
       "z": -397
      }
     },
     "when": {
      "actor": "nottingham-left-car",
      "at": {
       "x": -261.3,
       "z": -362
      }
     },
     "frame": {
      "yaw": 10,
      "pitch": 26
     },
     "state": "Still at the give way line."
    }
   },
   "stages": [
    {
     "id": "approach",
     "buttons": [
      "mirror-interior",
      "mirror-left",
      "mirror-right",
      "signal-left",
      "signal-right",
      "look-right",
      "look-left",
      "creep",
      "give-way",
      "go"
     ],
     "go": "go",
     "wait": "give-way",
     "safe": "wait",
     "rules": [
      {
       "kind": "before",
       "id": "mirrors-before-signal",
       "action": "signal-left",
       "needs": [
        "mirror-interior",
        "mirror-left"
       ],
       "fault": {
        "level": "minor",
        "heading": "Use of mirrors - signalling",
        "title": "Signalled before the mirrors",
        "message": "Mirrors first, then signal: you need to know who your signal is for."
       }
      },
      {
       "kind": "required",
       "id": "no-signal",
       "anyOf": [
        "signal-left"
       ],
       "fault": {
        "level": "minor",
        "heading": "Signals - necessary",
        "title": "No signal for the left turn",
        "message": "Signal left as you come to the end, so the drivers on Nottingham Road know where you are going."
       },
       "scope": "challenge"
      },
      {
       "kind": "distractor",
       "id": "signal-right",
       "action": "signal-right",
       "fault": {
        "level": "serious",
        "heading": "Signals - correctly",
        "title": "Signal for the wrong way",
        "message": "You are turning left: a right signal tells everyone you are going the other way."
       }
      },
      {
       "kind": "before",
       "id": "look-before-waiting",
       "action": "give-way",
       "needs": [
        "look-right"
       ],
       "fault": {
        "level": "minor",
        "heading": "Junctions - observation",
        "title": "Waited without looking right",
        "message": "Look right first: turning left, you join the lane of the traffic coming along Nottingham Road from the right."
       }
      },
      {
       "kind": "unsafe",
       "id": "pulled-out",
       "action": "go",
       "fault": {
        "level": "dangerous",
        "heading": "Junctions - observation",
        "title": "Pulled out in front of the red car",
        "message": "The red car coming along Nottingham Road from the right was close, in the lane you were joining. The examiner had to stop the car."
       }
      },
      {
       "kind": "distractor",
       "id": "creep",
       "action": "creep",
       "fault": {
        "level": "serious",
        "heading": "Junctions - observation",
        "title": "Crept out into the red car's way",
        "message": "The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the red car's way."
       }
      }
     ],
     "neutral": [
      "mirror-right",
      "look-left"
     ],
     "accepted": [
      [
       "mirror-interior",
       "mirror-left",
       "signal-left",
       "look-right",
       "give-way"
      ],
      [
       "mirror-interior",
       "mirror-left",
       "signal-left",
       "look-right",
       "look-left",
       "give-way"
      ],
      [
       "mirror-interior",
       "mirror-left",
       "signal-left",
       "look-left",
       "look-right",
       "give-way"
      ]
     ],
     "next": {
      "wait": "clear",
      "go": "clear"
     },
     "explain": "Interior and left mirrors, then signal left. Give way: the red car coming along Nottingham Road from the right was close."
    },
    {
     "id": "clear",
     "safe": "go",
     "go": "go",
     "wait": "give-way",
     "buttons": [
      "look-right",
      "look-left",
      "mirror-interior",
      "mirror-left",
      "mirror-right",
      "signal-left",
      "signal-right",
      "give-way",
      "go"
     ],
     "neutral": [
      "mirror-interior",
      "signal-left",
      "mirror-left",
      "mirror-right"
     ],
     "rules": [
      {
       "kind": "required",
       "id": "fresh-look-right",
       "anyOf": [
        "look-right"
       ],
       "when": "go",
       "fault": {
        "level": "minor",
        "heading": "Junctions - observation",
        "title": "Out-of-date look right",
        "message": "Your last look right was before the red car went by. Look right again just before you go."
       }
      },
      {
       "kind": "required",
       "id": "look-left",
       "anyOf": [
        "look-left"
       ],
       "when": "go",
       "fault": {
        "level": "minor",
        "heading": "Junctions - observation",
        "title": "No look left",
        "message": "Look left too before you go: for anyone crossing, and traffic slowing ahead."
       }
      },
      {
       "kind": "hesitation",
       "id": "hesitation",
       "fault": {
        "level": "minor",
        "heading": "Progress - undue hesitation",
        "title": "Missed a safe gap",
        "message": "The red car had gone by and Nottingham Road was clear: this was the time to go."
       }
      },
      {
       "kind": "distractor",
       "id": "wrong-signal",
       "action": "signal-right",
       "fault": {
        "level": "serious",
        "heading": "Signals - correctly",
        "title": "Signal for the wrong way",
        "message": "You are going left: a right signal misleads everyone round you."
       }
      }
     ],
     "accepted": [
      [
       "look-right",
       "look-left",
       "go"
      ],
      [
       "look-left",
       "look-right",
       "go"
      ],
      [
       "look-right",
       "look-left",
       "look-right",
       "go"
      ]
     ],
     "next": {
      "go": "done"
     },
     "explain": "Look right and left again, then go: the red car had gone by."
    }
   ]
  },
  {
   "id": "nottingham-pedestrian",
   "title": "Pedestrian stepping out",
   "where": "Nottingham Road, someone stepping out",
   "instruction": "Follow the road ahead, please.",
   "instructAt": {
    "x": -192.5,
    "z": -172
   },
   "starts": [
    {
     "actor": "nottingham-pedestrian",
     "at": {
      "x": -192.5,
      "z": -172
     },
     "delay": 0
    }
   ],
   "endAt": {
    "x": -164.3,
    "z": -65.7
   },
   "quiet": [
    {
     "x": -178,
     "z": -117,
     "radius": 24
    }
   ],
   "place": {
    "approach": {
     "pause": {
      "kind": "moving",
      "at": {
       "x": -187.5,
       "z": -152.7
      }
     },
     "when": {
      "actor": "nottingham-pedestrian",
      "at": {
       "x": -170.2,
       "z": -110.7
      }
     },
     "frame": {
      "yaw": 0,
      "pitch": 28,
      "shift": 4
     },
     "state": "On Nottingham Road.",
     "panel": "right"
    },
    "held": {
     "pause": {
      "kind": "stop",
      "at": {
       "x": -180.1,
       "z": -123.6
      }
     },
     "when": {
      "actor": "nottingham-pedestrian",
      "at": {
       "x": -181.8,
       "z": -107.6
      }
     },
     "frame": {
      "yaw": 0,
      "pitch": 26
     },
     "state": "Stopped short of where the pedestrian crossed."
    }
   },
   "stages": [
    {
     "id": "approach",
     "safe": "wait",
     "go": "go",
     "wait": "give-way",
     "buttons": [
      "mirror-interior",
      "mirror-left",
      "horn",
      "flash-lights",
      "give-way",
      "go"
     ],
     "neutral": [
      "mirror-left"
     ],
     "rules": [
      {
       "kind": "before",
       "id": "mirror-before-waiting",
       "action": "give-way",
       "needs": [
        "mirror-interior"
       ],
       "fault": {
        "level": "minor",
        "heading": "Use of mirrors - change speed",
        "title": "Slowed before the mirror",
        "message": "Check the interior mirror before you slow down: you need to know how close the traffic behind is."
       }
      },
      {
       "kind": "unsafe",
       "id": "drove-at-pedestrian",
       "action": "go",
       "fault": {
        "level": "dangerous",
        "heading": "Awareness and planning",
        "title": "Drove on at someone stepping out",
        "message": "The pedestrian had stepped off the kerb into the road ahead. Slow down and stop for them. The examiner had to stop the car."
       }
      },
      {
       "kind": "distractor",
       "id": "horn",
       "action": "horn",
       "fault": {
        "level": "serious",
        "heading": "Use of horn",
        "title": "Horn at a pedestrian",
        "message": "Sounding the horn at someone crossing can startle them into a fall. Wait for them to cross."
       }
      },
      {
       "kind": "distractor",
       "id": "flash",
       "action": "flash-lights",
       "fault": {
        "level": "serious",
        "heading": "Response to signals - other road users",
        "title": "Flashed headlights at the pedestrian",
        "message": "Flashing your headlights means only \"I am here\": the pedestrian could take it as a signal to cross, or to stop in the road."
       }
      }
     ],
     "accepted": [
      [
       "mirror-interior",
       "give-way"
      ],
      [
       "mirror-interior",
       "mirror-left",
       "give-way"
      ]
     ],
     "next": {
      "wait": "held",
      "go": "held"
     },
     "explain": "Interior mirror, then slow down and stop: someone was stepping off the kerb ahead."
    },
    {
     "id": "held",
     "safe": "go",
     "go": "go",
     "wait": "give-way",
     "buttons": [
      "mirror-interior",
      "mirror-left",
      "horn",
      "give-way",
      "go"
     ],
     "neutral": [
      "mirror-interior",
      "mirror-left"
     ],
     "rules": [
      {
       "kind": "hesitation",
       "id": "hesitation",
       "fault": {
        "level": "minor",
        "heading": "Progress - undue hesitation",
        "title": "Waited with the way clear",
        "message": "The pedestrian was across: this was the time to go on."
       }
      },
      {
       "kind": "distractor",
       "id": "horn",
       "action": "horn",
       "fault": {
        "level": "serious",
        "heading": "Use of horn",
        "title": "Horn at a pedestrian",
        "message": "Sounding the horn at someone crossing can startle them into a fall. Wait for them to cross."
       }
      }
     ],
     "accepted": [
      [
       "go"
      ],
      [
       "mirror-interior",
       "go"
      ]
     ],
     "next": {
      "go": "done"
     },
     "explain": "Go on: the pedestrian was across."
    }
   ]
  },
  {
   "id": "test-centre-right",
   "turn": "right",
   "title": "Traffic lights, right turn across oncoming traffic",
   "where": "Nottingham Road, right at the lights into the test centre",
   "instruction": "Turn right into the test centre, please.",
   "instructAt": {
    "x": -126.7,
    "z": 211.1
   },
   "starts": [
    {
     "actor": "test-centre-right-car",
     "at": {
      "x": -126.7,
      "z": 211.1
     },
     "delay": 0
    }
   ],
   "endAt": {
    "x": -115.7,
    "z": 296
   },
   "quiet": [
    {
     "x": -101,
     "z": 289,
     "radius": 20
    },
    {
     "x": -84,
     "z": 314,
     "radius": 16
    }
   ],
   "place": {
    "approach": {
     "pause": {
      "kind": "stop",
      "at": {
       "x": -102.5,
       "z": 278.6
      }
     },
     "when": {
      "actor": "test-centre-right-car",
      "at": {
       "x": -84,
       "z": 314.1
      }
     },
     "frame": {
      "yaw": -10,
      "pitch": 40,
      "shift": -4
     },
     "state": "Waiting to turn right into the test centre."
    },
    "clear": {
     "pause": {
      "kind": "stop",
      "at": {
       "x": -102.5,
       "z": 278.6
      }
     },
     "when": {
      "actor": "test-centre-right-car",
      "at": {
       "x": -112,
       "z": 265.8
      }
     },
     "frame": {
      "yaw": 40,
      "pitch": 32
     },
     "state": "Still waiting to turn right."
    }
   },
   "stages": [
    {
     "id": "approach",
     "buttons": [
      "mirror-interior",
      "mirror-right",
      "mirror-left",
      "signal-right",
      "signal-left",
      "look-right",
      "look-left",
      "give-way",
      "go",
      "flash-lights"
     ],
     "go": "go",
     "wait": "give-way",
     "safe": "wait",
     "rules": [
      {
       "kind": "before",
       "id": "mirrors-before-signal",
       "action": "signal-right",
       "needs": [
        "mirror-interior",
        "mirror-right"
       ],
       "fault": {
        "level": "minor",
        "heading": "Use of mirrors - signalling",
        "title": "Signalled before the mirrors",
        "message": "Mirrors first, then signal: you need to know who your signal is for."
       }
      },
      {
       "kind": "required",
       "id": "no-signal",
       "anyOf": [
        "signal-right"
       ],
       "fault": {
        "level": "minor",
        "heading": "Signals - necessary",
        "title": "No signal for the right turn",
        "message": "Signal right in good time, so the traffic behind knows you are slowing to turn."
       },
       "scope": "challenge"
      },
      {
       "kind": "distractor",
       "id": "signal-left",
       "action": "signal-left",
       "fault": {
        "level": "serious",
        "heading": "Signals - correctly",
        "title": "Signal for the wrong way",
        "message": "You are turning right: a left signal tells everyone you are going the other way."
       }
      },
      {
       "kind": "unsafe",
       "id": "turned-across",
       "action": "go",
       "fault": {
        "level": "dangerous",
        "heading": "Judgement - crossing",
        "title": "Turned across the oncoming car",
        "message": "The grey car was coming along Nottingham Road towards you, close. Turning across it would have made it brake hard or hit you. The examiner had to stop the car."
       }
      },
      {
       "kind": "distractor",
       "id": "flash",
       "action": "flash-lights",
       "fault": {
        "level": "minor",
        "heading": "Response to signals - other road users",
        "title": "Flashing headlights",
        "message": "Flashing your headlights only tells others you are there: never use it to ask for, or give, priority."
       }
      }
     ],
     "neutral": [
      "mirror-left",
      "look-right",
      "look-left"
     ],
     "accepted": [
      [
       "mirror-interior",
       "mirror-right",
       "signal-right",
       "give-way"
      ],
      [
       "mirror-interior",
       "mirror-right",
       "signal-right",
       "look-right",
       "give-way"
      ]
     ],
     "next": {
      "wait": "clear",
      "go": "clear"
     },
     "explain": "Interior and right mirrors, then signal right. Wait: the grey car coming along Nottingham Road towards you has priority over you turning right."
    },
    {
     "id": "clear",
     "safe": "go",
     "go": "go",
     "wait": "give-way",
     "buttons": [
      "look-left",
      "look-right",
      "mirror-right",
      "mirror-interior",
      "mirror-left",
      "signal-left",
      "signal-right",
      "give-way",
      "go"
     ],
     "neutral": [
      "look-left",
      "mirror-right",
      "signal-right",
      "mirror-interior",
      "mirror-left"
     ],
     "rules": [
      {
       "kind": "required",
       "id": "check-turn",
       "anyOf": [
        "look-right"
       ],
       "when": "go",
       "fault": {
        "level": "minor",
        "heading": "Junctions - observation",
        "title": "No check into the test centre",
        "message": "Look into the test centre before you turn: someone may be walking across its mouth."
       }
      },
      {
       "kind": "hesitation",
       "id": "hesitation",
       "fault": {
        "level": "minor",
        "heading": "Progress - undue hesitation",
        "title": "Missed a safe gap",
        "message": "The grey car had gone by and nothing else was coming: this was the time to turn."
       }
      },
      {
       "kind": "distractor",
       "id": "wrong-signal",
       "action": "signal-left",
       "fault": {
        "level": "serious",
        "heading": "Signals - correctly",
        "title": "Signal for the wrong way",
        "message": "You are going right: a left signal misleads everyone round you."
       }
      }
     ],
     "accepted": [
      [
       "look-right",
       "go"
      ],
      [
       "look-left",
       "look-right",
       "go"
      ]
     ],
     "next": {
      "go": "done"
     },
     "explain": "Check the test centre is clear, then turn: the grey car had gone by."
    }
   ],
   "lights": {
    "x": -104.1,
    "z": 278.5
   }
  }
 ]
};
