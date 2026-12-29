import type {Vec2} from '../../contracts';
import type {DecisionRoute} from '../route';
import {CYCLIST,GROSVENOR_MINI_CAR,PARK_RIGHT_CAR,QUARRY_ZEBRA_PEDESTRIAN,UPPER_GROSVENOR_PEDESTRIAN} from './tunbridgeWellsRoute1Paths';

/**
 * Tunbridge Wells, Upper Grosvenor Road and Goods Station Road: eight challenges on a loop from the test centre on Upper Grosvenor Road: someone stepping out by the centre, right at the lights over Grosvenor Bridge, the zebra on Quarry Road, pulling up and moving off on Norman Road, the lights where Goods Station Road meets Meadow Road, right at the Grosvenor Road mini-roundabout, and right out of Park Road back on to Upper Grosvenor Road. Chosen from the map and the published evidence
 * (content/packs/tunbridge-wells/ROUTES.md). Scene tunbridge-wells-route-1 (OpenStreetMap). A practice route, not a confirmed test route.
 *
 * Each challenge is the finished form of one already in use (its stages as withTurnButtons and withBeforeAfter leave
 * them: one decision before and one after), placed on this route's planned way: ped as chingford-london-1/station-pedestrian, lights-right as warwick-wedgenock-house-1/wedgnock-lights, zebra as chingford-london-1/station-zebra, pull-up as chingford-london-1/forest-side-pull-up, lights-ahead as warwick-wedgenock-house-1/saltisford-lights, mini-right as peterborough-1/vineyard-mini, emerge-right as burgess-hill-1/charles-right, move-off as chingford-london-1/forest-side-move-off.
 */
const pts=(a:readonly (readonly number[])[]):Vec2[]=>a.map(([x,z])=>({x:x!,z:z!}));

export const TUNBRIDGE_WELLS_ROUTE_1:DecisionRoute={
 "id": "tunbridge-wells-1",
 "title": "Tunbridge Wells: Upper Grosvenor Road and Goods Station Road",
 "scene": "tunbridge-wells-route-1",
 "briefing": "Tunbridge Wells, Upper Grosvenor Road and Goods Station Road: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app's assessment, not a DVSA result.",
 "start": {
  "x": -139.46,
  "z": 194.55,
  "headingDeg": 39.3
 },
 "through": [
  {
   "x": 250,
   "z": -315
  },
  {
   "x": 326,
   "z": -106
  },
  {
   "x": 224,
   "z": 6
  },
  {
   "x": 175,
   "z": 134
  },
  {
   "x": 46,
   "z": 218
  },
  {
   "x": -74,
   "z": 321
  },
  {
   "x": -148,
   "z": 351
  },
  {
   "x": -202,
   "z": 348
  },
  {
   "x": -241,
   "z": 264
  },
  {
   "x": -320,
   "z": 60
  },
  {
   "x": -20,
   "z": -90
  },
  {
   "x": -150,
   "z": 256
  }
 ],
 // (In its lane up to where the road parts into two halves ahead: it went over to the middle line before it.)
 "shifts": [{"from": {"x": -81.2, "z": 323.7}, "to": {"x": -86, "z": 325}, "left": 0.8, "ease": 8}, {"from": {"x": 173.1, "z": 143.5}, "to": {"x": 165, "z": 167.2}, "left": 1.72}],
 "actors": [
    {"id":"upper-grosvenor-pedestrian","name":"pedestrian","colour":"#7c3aed","speed":1.3,"kind":"pedestrian","path":pts(UPPER_GROSVENOR_PEDESTRIAN)},
    {"id":"quarry-zebra-pedestrian","name":"pedestrian","colour":"#b45309","speed":1.3,"kind":"pedestrian","waits":true,"path":pts(QUARRY_ZEBRA_PEDESTRIAN)},
    {"id":"cyclist","name":"cyclist","colour":"#15803d","speed":6.5,"kind":"cyclist","path":pts(CYCLIST)},
    {"id":"grosvenor-mini-car","name":"black car","colour":"#1f2328","speed":7,"path":pts(GROSVENOR_MINI_CAR)},
    {"id":"park-right-car","name":"white car","colour":"#e5e7eb","speed":9,"path":pts(PARK_RIGHT_CAR)}
  ],
 "challenges": [
  {
   "id": "upper-grosvenor-pedestrian",
   "title": "Pedestrian stepping out",
   "where": "Upper Grosvenor Road, by the test centre, someone stepping out",
   "instruction": "Follow the road ahead, please.",
   "instructAt": {
    "x": -133.1,
    "z": 186.8
   },
   "starts": [
    {
     "actor": "upper-grosvenor-pedestrian",
     "at": {
      "x": -133.1,
      "z": 186.8
     },
     "delay": 0
    }
   ],
   "endAt": {
    "x": -73,
    "z": 94.9
   },
   "quiet": [
    {
     "x": -100,
     "z": 140,
     "radius": 24
    }
   ],
   "place": {
    "approach": {
     "pause": {
      "kind": "moving",
      "at": {
       "x": -120.8,
       "z": 171.1
      }
     },
     "when": {
      "actor": "upper-grosvenor-pedestrian",
      "at": {
       "x": -97.2,
       "z": 132.9
      }
     },
     "frame": {
      "yaw": 0,
      "pitch": 28
     },
     "state": "On Upper Grosvenor Road."
    },
    "held": {
     "pause": {
      "kind": "stop",
      "at": {
       "x": -103.6,
       "z": 146.5
      }
     },
     "when": {
      "actor": "upper-grosvenor-pedestrian",
      "at": {
       "x": -91.1,
       "z": 136.5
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
   "id": "grosvenor-bridge-lights",
   "turn": "right",
   "title": "Traffic lights, right turn",
   "where": "Upper Grosvenor Road, right at the lights on to Grosvenor Bridge",
   "instruction": "At the lights, turn right, please.",
   "instructAt": {
    "x": 145.2,
    "z": -297.3
   },
   "starts": [],
   "lights": {
    "x": 193.8,
    "z": -354.3
   },
   "lightsAll": true,
   "endAt": {
    "x": 227.4,
    "z": -338.1
   },
   "quiet": [
    {
     "x": 199,
     "z": -360,
     "radius": 24
    }
   ],
   "place": {
    "approach": {
     "pause": {
      "kind": "moving",
      "at": {
       "x": 176.3,
       "z": -333.8
      }
     },
     "lights": "red",
     "frame": {
      "yaw": 0,
      "pitch": 44,
      "shift": 4
     },
     "state": "Approaching the lights on Upper Grosvenor Road. They are red."
    },
    "clear": {
     "pause": {
      "kind": "stop",
      "at": {
       "x": 190.1,
       "z": -349.6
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
        "message": "Signal right in good time: you are turning right at the lights."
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
      ],
      [
       "mirror-interior",
       "mirror-right",
       "signal-right",
       "look-left",
       "give-way"
      ]
     ],
     "next": {
      "wait": "clear",
      "go": "clear"
     },
     "explain": "Interior and right mirrors, then signal right. Wait at the line: the lights were red."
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
      "signal-right",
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
   "id": "quarry-zebra",
   "title": "Zebra crossing",
   "where": "Quarry Road, the zebra crossing",
   "instruction": "Follow the road ahead, please.",
   "instructAt": {
    "x": 335.2,
    "z": -153.4
   },
   "starts": [
    {
     "actor": "quarry-zebra-pedestrian",
     "at": {
      "x": 335.2,
      "z": -153.4
     },
     "delay": 0
    }
   ],
   "endAt": {
    "x": 319,
    "z": -54.8
   },
   "quiet": [
    {
     "x": 323,
     "z": -79,
     "radius": 18
    }
   ],
   "place": {
    "approach": {
     "pause": {
      "kind": "moving",
      "at": {
       "x": 331.2,
       "z": -128.8
      }
     },
     "when": {
      "actor": "quarry-zebra-pedestrian",
      "at": {
       "x": 324.1,
       "z": -79.2
      }
     },
     "panel": "right",
     "frame": {
      "yaw": 0,
      "pitch": 44,
      "shift": 4
     },
     "state": "On Quarry Road, the crossing just ahead."
    },
    "clear": {
     "pause": {
      "kind": "stop",
      "at": {
       "x": 324.4,
       "z": -87.4
      }
     },
     "when": {
      "actor": "quarry-zebra-pedestrian",
      "at": {
       "x": 314.9,
       "z": -80.8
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
   ]
  },
  {
   "id": "norman-pull-up",
   "turn": "left",
   "title": "Pulling up on the left",
   "where": "Norman Road, on the straight",
   "instruction": "Pull up on the left at a convenient place, please.",
   "instructAt": {
    "x": 206.9,
    "z": 46
   },
   "starts": [
    {
     "actor": "cyclist",
     "at": {
      "x": 192.3,
      "z": 81.1
     },
     "delay": 0
    }
   ],
   "endAt": {
    "x": 165,
    "z": 167.2
   },
   "selfCancel": false,
   "quiet": [
    {
     "x": 204,
     "z": 51,
     "radius": 16
    },
    {
     "x": 165,
     "z": 167,
     "radius": 16
    }
   ],
   "place": {
    "approach": {
     "pause": {
      "kind": "moving",
      "at": {
       "x": 173.1,
       "z": 141.7
      }
     },
     "frame": {
      "yaw": -15,
      "pitch": 28
     },
     "state": "On Norman Road."
    },
    "stopped": {
     "pause": {
      "kind": "stop",
      "at": {
       "x": 165,
       "z": 167.2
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
   "id": "norman-move-off",
   "turn": "right",
   "title": "Moving off",
   "where": "Norman Road, from the kerb",
   "instruction": "Move off when you're ready, please.",
   "instructAt": {
    "x": 165,
    "z": 167.2
   },
   "starts": [
    {
     "actor": "cyclist",
     "at": {
      "x": 192.3,
      "z": 81.1
     },
     "delay": 0
    }
   ],
   "endAt": {
    "x": 160.1,
    "z": 180.1
   },
   "quiet": [
    {
     "x": 165,
     "z": 167,
     "radius": 16
    }
   ],
   "place": {
    "check": {
     "pause": {
      "kind": "stop",
      "at": {
       "x": 165,
       "z": 167.2
      }
     },
     "when": {
      "actor": "cyclist",
      "at": {
       "x": 168.4,
       "z": 150.9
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
       "x": 165,
       "z": 167.2
      }
     },
     "when": {
      "actor": "cyclist",
      "at": {
       "x": 158.5,
       "z": 177.9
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
     "explain": "Right mirror and blind spot again, then move off: the cyclist had gone by, and the light blue car behind you is parked."
    }
   ]
  },
  {
   "id": "meadow-lights",
   "title": "Traffic lights, ahead",
   "where": "Goods Station Road, the lights at Meadow Road",
   "instruction": "Follow the road ahead, please.",
   "instructAt": {
    "x": -54.4,
    "z": 315.9
   },
   "starts": [],
   "lights": {
    "x": -109.7,
    "z": 331.7
   },
   "lightsAll": true,
   "endAt": {
    "x": -133.3,
    "z": 339.7
   },
   "quiet": [
    {
     "x": -117,
     "z": 334,
     "radius": 24
    }
   ],
   "place": {
    "approach": {
     "pause": {
      "kind": "moving",
      "at": {
       "x": -83.9,
       "z": 324.2
      }
     },
     "lights": "red",
     "frame": {
      "yaw": 0,
      "pitch": 44,
      "shift": -4
     },
     "state": "Approaching the lights on Goods Station Road. They are red."
    },
    "clear": {
     "pause": {
      "kind": "stop",
      "at": {
       "x": -104.1,
       "z": 329.7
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
        "heading": "Response to signals - traffic lights",
        "title": "Did not slow for the red light",
        "message": "The lights were red. Slow down in good time to stop at the line."
       }
      },
      {
       "kind": "distractor",
       "id": "speed-up",
       "action": "speed-up",
       "fault": {
        "level": "dangerous",
        "heading": "Response to signals - traffic lights",
        "title": "Sped up at a red light",
        "message": "The lights were red. Slow down to stop at the line."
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
      "mirror-left",
      "mirror-right",
      "look-right",
      "look-left",
      "mirror-interior"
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
       "look-right",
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
       "mirror-left",
       "slow-down",
       "give-way"
      ],
      [
       "mirror-interior",
       "mirror-left",
       "slow-down",
       "look-right",
       "give-way"
      ],
      [
       "mirror-interior",
       "mirror-left",
       "slow-down",
       "look-left",
       "give-way"
      ]
     ],
     "next": {
      "wait": "clear",
      "go": "clear"
     },
     "explain": "Interior mirror, then slow down: the lights were red. Wait at the line: the lights were red."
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
   "id": "grosvenor-mini",
   "turn": "right",
   "title": "Mini-roundabout, right turn",
   "where": "Grosvenor Road at the Mount Ephraim mini-roundabout, right into St John's Road",
   "instruction": "At the mini-roundabout, turn right, please.",
   "instructAt": {
    "x": -264.7,
    "z": 213.7
   },
   "starts": [
    {
     "actor": "grosvenor-mini-car",
     "at": {
      "x": -264.7,
      "z": 213.7
     },
     "delay": 0
    }
   ],
   "endAt": {
    "x": -305.5,
    "z": 111.4
   },
   "quietUntil": {
    "x": -168,
    "z": -132
   },
   "quiet": [
    {
     "x": -316,
     "z": -66,
     "radius": 16
    },
    {
     "x": -213,
     "z": -98,
     "radius": 18
    },
    {
     "x": -305,
     "z": 153,
     "radius": 16
    },
    {
     "x": -288,
     "z": 172,
     "radius": 14
    },
    {
     "x": -300,
     "z": 133,
     "radius": 14
    }
   ],
   "place": {
    "approach": {
     "pause": {
      "kind": "stop",
      "at": {
       "x": -297.8,
       "z": 156.8
      }
     },
     "when": {
      "actor": "grosvenor-mini-car",
      "at": {
       "x": -300.5,
       "z": 133.3
      }
     },
     "frame": {
      "yaw": -60,
      "pitch": 40,
      "shift": -4
     },
     "state": "At the give way line of the mini-roundabout."
    },
    "clear": {
     "pause": {
      "kind": "stop",
      "at": {
       "x": -297.8,
       "z": 156.8
      }
     },
     "when": {
      "actor": "grosvenor-mini-car",
      "at": {
       "x": -315.1,
       "z": 175.1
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
        "message": "Signal right on the approach: you are turning right at the mini-roundabout."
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
        "message": "Waiting was right, but look right first so you know what you are waiting for."
       }
      },
      {
       "kind": "unsafe",
       "id": "pulled-out",
       "action": "go",
       "fault": {
        "level": "dangerous",
        "heading": "Junctions - observation",
        "title": "Pulled out in front of the black car",
        "message": "The black car was coming round the mini-roundabout from your right, close. Give way to traffic coming from your right. The examiner had to stop the car."
       }
      },
      {
       "kind": "distractor",
       "id": "creep",
       "action": "creep",
       "fault": {
        "level": "serious",
        "heading": "Junctions - observation",
        "title": "Crept out into the black car's way",
        "message": "Edging out put the car in the black car's way. Wait at the line until it has gone by."
       }
      }
     ],
     "neutral": [
      "mirror-left",
      "look-left"
     ],
     "accepted": [
      [
       "mirror-interior",
       "mirror-right",
       "signal-right",
       "look-right",
       "give-way"
      ],
      [
       "mirror-interior",
       "mirror-right",
       "signal-right",
       "look-right",
       "look-left",
       "give-way"
      ],
      [
       "mirror-interior",
       "mirror-right",
       "signal-right",
       "look-left",
       "look-right",
       "give-way"
      ]
     ],
     "next": {
      "wait": "clear",
      "go": "clear"
     },
     "explain": "Interior and right mirrors, then signal right. Give way: the black car coming from your right was close."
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
      "signal-right",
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
        "message": "Look right again just before you go: another car may be coming round."
       }
      },
      {
       "kind": "hesitation",
       "id": "hesitation",
       "fault": {
        "level": "minor",
        "heading": "Progress - undue hesitation",
        "title": "Missed a safe gap",
        "message": "The black car had gone by and nothing else was coming round: this was the time to go."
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
     "explain": "Look right again, then go: the black car had gone by."
    }
   ]
  },
  {
   "id": "park-right",
   "turn": "right",
   "title": "Emerging, right turn",
   "where": "The end of Park Road, right on to Upper Grosvenor Road",
   "instruction": "At the end of the road, turn right, please.",
   "instructAt": {
    "x": -59.2,
    "z": -108.6
   },
   "starts": [
    {
     "actor": "park-right-car",
     "at": {
      "x": -59.2,
      "z": -108.6
     },
     "delay": 0
    }
   ],
   "endAt": {
    "x": -17.7,
    "z": -6.9
   },
   "quiet": [
    {
     "x": -134,
     "z": -162,
     "radius": 16
    },
    {
     "x": 3,
     "z": -60,
     "radius": 20
    },
    {
     "x": -10,
     "z": -33,
     "radius": 16
    }
   ],
   "place": {
    "approach": {
     "pause": {
      "kind": "stop",
      "at": {
       "x": -1,
       "z": -66.3
      }
     },
     "when": {
      "actor": "park-right-car",
      "at": {
       "x": -10,
       "z": -33.1
      }
     },
     "frame": {
      "yaw": -60,
      "pitch": 40,
      "shift": -4
     },
     "state": "At the end of Park Road, at the edge of Upper Grosvenor Road."
    },
    "clear": {
     "pause": {
      "kind": "stop",
      "at": {
       "x": -1,
       "z": -66.3
      }
     },
     "when": {
      "actor": "park-right-car",
      "at": {
       "x": 15.7,
       "z": -93.8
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
        "message": "Signal right as you come to the end, so the drivers on Upper Grosvenor Road know where you are going."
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
        "message": "Look right first: the traffic coming along Upper Grosvenor Road from the right is the nearest, and you cross its lane."
       }
      },
      {
       "kind": "unsafe",
       "id": "pulled-out",
       "action": "go",
       "fault": {
        "level": "dangerous",
        "heading": "Junctions - observation",
        "title": "Pulled out in front of the white car",
        "message": "The white car coming along Upper Grosvenor Road from the right was close. The examiner had to stop the car."
       }
      },
      {
       "kind": "distractor",
       "id": "creep",
       "action": "creep",
       "fault": {
        "level": "serious",
        "heading": "Junctions - observation",
        "title": "Crept out into the white car's way",
        "message": "The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the white car's way."
       }
      }
     ],
     "neutral": [
      "mirror-left",
      "look-left"
     ],
     "accepted": [
      [
       "mirror-interior",
       "mirror-right",
       "signal-right",
       "look-right",
       "give-way"
      ],
      [
       "mirror-interior",
       "mirror-right",
       "signal-right",
       "look-right",
       "look-left",
       "give-way"
      ],
      [
       "mirror-interior",
       "mirror-right",
       "signal-right",
       "look-left",
       "look-right",
       "give-way"
      ]
     ],
     "next": {
      "wait": "clear",
      "go": "clear"
     },
     "explain": "Interior and right mirrors, then signal right. Give way: the white car coming along Upper Grosvenor Road from the right was close."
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
      "signal-right",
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
        "message": "Your last look right was before the white car went by. Look right again just before you go."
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
        "message": "Look left too before you go: for the traffic coming from the left, whose lane you join."
       }
      },
      {
       "kind": "hesitation",
       "id": "hesitation",
       "fault": {
        "level": "minor",
        "heading": "Progress - undue hesitation",
        "title": "Missed a safe gap",
        "message": "The white car had gone by and Upper Grosvenor Road was clear: this was the time to go."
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
     "explain": "Look right and left again, then go: the white car had gone by."
    }
   ]
  }
 ]
};
