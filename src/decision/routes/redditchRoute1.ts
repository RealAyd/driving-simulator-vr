import type {Vec2} from '../../contracts';
import type {DecisionRoute} from '../route';
import {BIRMINGHAM_RIGHT_CAR,CLIVE_RIGHT_CAR,CYCLIST,HEWELL_MINI_CAR,HEWELL_ROUNDABOUT_CAR,UNICORN_CROSSING_PEDESTRIAN,WINDSOR_ROUNDABOUT_CAR} from './redditchRoute1Paths';

/**
 * Redditch, Hewell Road and Clive Road: eight challenges on a loop from the test centre on Elm Road: left at the Hewell Road roundabout, right at the Windsor Road roundabout, pulling up and moving off on Windsor Road, right out of Windsor Road on to Birmingham Road, right across the traffic into Clive Road, left at the Hewell Road mini-roundabout, and the signal crossing on Unicorn Hill. Chosen from the map and the published evidence
 * (content/packs/redditch/ROUTES.md). Scene redditch-route-1 (OpenStreetMap). A practice route, not a confirmed test route.
 *
 * Each challenge is the finished form of one already in use (its stages as withTurnButtons and withBeforeAfter leave
 * them: one decision before and one after), placed on this route's planned way: rbt-left as wolverhampton-1/coseley-roundabout, rbt-right as atherton-manchester-1/talbot-roundabout, pull-up as chingford-london-1/forest-side-pull-up, emerge-right as burgess-hill-1/charles-right, right-turn as warwick-wedgenock-house-1/rothwell-right, mini-left as ipswich-1/foxtail-mini, signal-crossing as bolton-manchester-1/manchester-crossing, move-off as chingford-london-1/forest-side-move-off.
 */
const pts=(a:readonly (readonly number[])[]):Vec2[]=>a.map(([x,z])=>({x:x!,z:z!}));

export const REDDITCH_ROUTE_1:DecisionRoute={
 "id": "redditch-1",
 "title": "Redditch: Hewell Road and Clive Road",
 "scene": "redditch-route-1",
 "briefing": "Redditch, Hewell Road and Clive Road: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app's assessment, not a DVSA result.",
 "start": {
  "x": 80.25,
  "z": 22.36,
  "headingDeg": 356.22
 },
 "through": [
  {
   "x": -8,
   "z": -248
  },
  {
   "x": 85,
   "z": -594
  },
  {
   "x": 470,
   "z": -585
  },
  {
   "x": 318,
   "z": -253
  },
  {
   "x": 238,
   "z": 150
  },
  {
   "x": 120,
   "z": 284
  },
  {
   "x": 94,
   "z": 180
  },
  {
   "x": 78,
   "z": 63
  },
  {
   "x": 75,
   "z": -36
  }
 ],
 "shifts": [
  {
   "from": {
    "x": 57.7,
    "z": -559.4
   },
   "to": {
    "x": 72.6,
    "z": -579.4
   },
   "left": 0.5
  }
 ],
 "actors": [
    {"id":"hewell-roundabout-car","name":"grey car","colour":"#555b63","speed":8,"path":pts(HEWELL_ROUNDABOUT_CAR)},
    {"id":"windsor-roundabout-car","name":"blue car","colour":"#2563eb","speed":8,"path":pts(WINDSOR_ROUNDABOUT_CAR)},
    {"id":"cyclist","name":"cyclist","colour":"#15803d","speed":6.5,"kind":"cyclist","path":pts(CYCLIST)},
    {"id":"birmingham-right-car","name":"white car","colour":"#e5e7eb","speed":9,"path":pts(BIRMINGHAM_RIGHT_CAR)},
    {"id":"clive-right-car","name":"grey car","colour":"#555b63","speed":9,"path":pts(CLIVE_RIGHT_CAR)},
    {"id":"hewell-mini-car","name":"black car","colour":"#1f2328","speed":7,"path":pts(HEWELL_MINI_CAR)},
    {"id":"unicorn-crossing-pedestrian","name":"pedestrian","colour":"#7c3aed","speed":1.3,"kind":"pedestrian","waits":true,"path":pts(UNICORN_CROSSING_PEDESTRIAN)}
  ],
 "challenges": [
  {
   "id": "hewell-roundabout",
   "turn": "left",
   "title": "Roundabout, left turn",
   "where": "Elm Road at the Hewell Road roundabout, first exit, on to Hewell Road",
   "instruction": "At the roundabout, take the first exit, please.",
   "instructAt": {
    "x": 75.9,
    "z": -33.2
   },
   "starts": [
    {
     "actor": "hewell-roundabout-car",
     "at": {
      "x": 75.9,
      "z": -33.2
     },
     "delay": 0
    }
   ],
   "endAt": {
    "x": 77.1,
    "z": -143.6
   },
   "quiet": [
    {
     "x": 86,
     "z": -103,
     "radius": 16
    },
    {
     "x": 77,
     "z": -80,
     "radius": 14
    },
    {
     "x": 108,
     "z": -99,
     "radius": 14
    }
   ],
   "place": {
    "approach": {
     "pause": {
      "kind": "stop",
      "at": {
       "x": 84.6,
       "z": -96.6
      }
     },
     "when": {
      "actor": "hewell-roundabout-car",
      "at": {
       "x": 107.9,
       "z": -98.9
      }
     },
     "frame": {
      "yaw": -45,
      "pitch": 40,
      "shift": -4
     },
     "state": "At the give way line of the Hewell Road roundabout."
    },
    "clear": {
     "pause": {
      "kind": "stop",
      "at": {
       "x": 84.6,
       "z": -96.6
      }
     },
     "when": {
      "actor": "hewell-roundabout-car",
      "at": {
       "x": 86.2,
       "z": -127.5
      }
     },
     "frame": {
      "yaw": -10,
      "pitch": 28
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
      "speed-up",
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
        "title": "No signal for the first exit",
        "message": "Signal left on the way in: you are taking the first exit, Hewell Road."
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
       "kind": "distractor",
       "id": "speed-up",
       "action": "speed-up",
       "fault": {
        "level": "serious",
        "heading": "Junctions - approach speed",
        "title": "Sped up into the roundabout",
        "message": "Approach a roundabout at a speed you can stop from at the line: traffic was coming round from the right."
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
        "message": "Look right first: at a roundabout you give way to traffic coming round from the right."
       }
      },
      {
       "kind": "unsafe",
       "id": "pulled-out",
       "action": "go",
       "fault": {
        "level": "dangerous",
        "heading": "Junctions - observation",
        "title": "Pulled out in front of the grey car",
        "message": "The grey car coming round the Hewell Road roundabout from Hewell Road, on your right, was close, crossing your way in. The examiner had to stop the car."
       }
      },
      {
       "kind": "distractor",
       "id": "creep",
       "action": "creep",
       "fault": {
        "level": "serious",
        "heading": "Junctions - observation",
        "title": "Crept out into the grey car's way",
        "message": "The grey car was already coming round: creeping forward only puts the front of the car into its way."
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
     "explain": "Interior and left mirrors, then signal left: the first exit is Hewell Road. Give way: the grey car coming round from Hewell Road, on your right, was close."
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
      "look-left",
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
        "message": "Your last look right was before the grey car went by. Look right again just before you go."
       }
      },
      {
       "kind": "hesitation",
       "id": "hesitation",
       "fault": {
        "level": "minor",
        "heading": "Progress - undue hesitation",
        "title": "Missed a safe gap",
        "message": "The grey car had gone off up Hewell Road and nothing more was coming round: this was the time to go."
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
       "go"
      ],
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
     "explain": "Look right again, then go: the grey car had gone off up Hewell Road, the way you are going."
    }
   ]
  },
  {
   "id": "windsor-roundabout",
   "turn": "right",
   "title": "Roundabout, turn right (second exit)",
   "where": "Hewell Road at the Windsor Road roundabout, the second exit, on to Windsor Road",
   "instruction": "At the roundabout, take the second exit, please.",
   "instructAt": {
    "x": -105.6,
    "z": -309.8
   },
   "starts": [
    {
     "actor": "windsor-roundabout-car",
     "at": {
      "x": -105.6,
      "z": -309.8
     },
     "delay": 0
    }
   ],
   "endAt": {
    "x": -160.2,
    "z": -370.4
   },
   "quiet": [
    {
     "x": -172,
     "z": -344,
     "radius": 16
    },
    {
     "x": -147,
     "z": -334,
     "radius": 14
    },
    {
     "x": -159,
     "z": -365,
     "radius": 14
    }
   ],
   "place": {
    "approach": {
     "pause": {
      "kind": "stop",
      "at": {
       "x": -162.5,
       "z": -342.7
      }
     },
     "when": {
      "actor": "windsor-roundabout-car",
      "at": {
       "x": -159.1,
       "z": -365.5
      }
     },
     "frame": {
      "yaw": -60,
      "pitch": 40,
      "shift": -4
     },
     "state": "At the give way line of the Windsor Road roundabout."
    },
    "clear": {
     "pause": {
      "kind": "stop",
      "at": {
       "x": -162.5,
       "z": -342.7
      }
     },
     "when": {
      "actor": "windsor-roundabout-car",
      "at": {
       "x": -192.1,
       "z": -354.1
      }
     },
     "frame": {
      "yaw": -10,
      "pitch": 28
     },
     "state": "Still at the give way line."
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
      "speed-up",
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
        "message": "Signal right on the approach: you are going round past one exit to Windsor Road."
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
       "kind": "distractor",
       "id": "speed-up",
       "action": "speed-up",
       "fault": {
        "level": "serious",
        "heading": "Junctions - approach speed",
        "title": "Sped up into the roundabout",
        "message": "Slow down for the roundabout: you may have to give way to traffic coming round from the right."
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
        "title": "Pulled out in front of the blue car",
        "message": "The blue car was coming round from Windsor Road, on your right, close. Give way to traffic on the roundabout. The examiner had to stop the car."
       }
      },
      {
       "kind": "distractor",
       "id": "creep",
       "action": "creep",
       "fault": {
        "level": "serious",
        "heading": "Junctions - observation",
        "title": "Crept out into the blue car's way",
        "message": "Edging out put the car in the blue car's way. Wait at the line until it has gone by."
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
     "explain": "Interior and right mirrors, then signal right: you were taking the second exit. Give way: the blue car coming round from Windsor Road, on your right, was close."
    },
    {
     "id": "clear",
     "safe": "go",
     "go": "go",
     "wait": "give-way",
     "buttons": [
      "look-right",
      "look-left",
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
      "mirror-interior",
      "signal-right",
      "mirror-left"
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
        "message": "The blue car had gone by, on round towards Batchley Road, and nothing else was coming round: this was the time to go."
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
     "explain": "Look right again, then go: the blue car had gone by, on round towards Batchley Road."
    }
   ]
  },
  {
   "id": "windsor-pull-up",
   "turn": "left",
   "title": "Pulling up on the left",
   "where": "Windsor Road, on the straight",
   "instruction": "Pull up on the left at a convenient place, please.",
   "instructAt": {
    "x": 6,
    "z": -505.4
   },
   "starts": [
    {
     "actor": "cyclist",
     "at": {
      "x": 6,
      "z": -505.4
     },
     "delay": 0
    }
   ],
   "endAt": {
    "x": 72.6,
    "z": -579.4
   },
   "selfCancel": false,
   "quiet": [
    {
     "x": 73,
     "z": -579,
     "radius": 30
    }
   ],
   "place": {
    "approach": {
     "pause": {
      "kind": "moving",
      "at": {
       "x": 57.7,
       "z": -559.4
      }
     },
     "frame": {
      "yaw": -15,
      "pitch": 28
     },
     "state": "On Windsor Road."
    },
    "stopped": {
     "pause": {
      "kind": "stop",
      "at": {
       "x": 72.6,
       "z": -579.4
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
   "id": "windsor-move-off",
   "turn": "right",
   "title": "Moving off",
   "where": "Windsor Road, from the kerb",
   "instruction": "Move off when you're ready, please.",
   "instructAt": {
    "x": 72.6,
    "z": -579.4
   },
   "starts": [
    {
     "actor": "cyclist",
     "at": {
      "x": 6,
      "z": -505.4
     },
     "delay": 0
    }
   ],
   "endAt": {
    "x": 95.3,
    "z": -606.1
   },
   "quiet": [
    {
     "x": 73,
     "z": -579,
     "radius": 34
    }
   ],
   "place": {
    "check": {
     "pause": {
      "kind": "stop",
      "at": {
       "x": 72.6,
       "z": -579.4
      }
     },
     "when": {
      "actor": "cyclist",
      "at": {
       "x": 61,
       "z": -561.7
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
       "x": 72.6,
       "z": -579.4
      }
     },
     "when": {
      "actor": "cyclist",
      "at": {
       "x": 97.4,
       "z": -608.3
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
   "id": "birmingham-right",
   "turn": "right",
   "title": "Emerging, right turn",
   "where": "The end of Windsor Road, right on to Birmingham Road",
   "instruction": "At the end of the road, turn right, please.",
   "instructAt": {
    "x": 353.1,
    "z": -734.5
   },
   "starts": [
    {
     "actor": "birmingham-right-car",
     "at": {
      "x": 353.1,
      "z": -734.5
     },
     "delay": 0
    }
   ],
   "endAt": {
    "x": 447.1,
    "z": -674.8
   },
   "quiet": [
    {
     "x": 432,
     "z": -730,
     "radius": 20
    },
    {
     "x": 437,
     "z": -700,
     "radius": 16
    }
   ],
   "place": {
    "approach": {
     "pause": {
      "kind": "stop",
      "at": {
       "x": 425,
       "z": -732.7
      }
     },
     "when": {
      "actor": "birmingham-right-car",
      "at": {
       "x": 437.1,
       "z": -699.7
      }
     },
     "frame": {
      "yaw": -60,
      "pitch": 40,
      "shift": -4
     },
     "state": "At the end of Windsor Road, at the edge of Birmingham Road."
    },
    "clear": {
     "pause": {
      "kind": "stop",
      "at": {
       "x": 425,
       "z": -732.7
      }
     },
     "when": {
      "actor": "birmingham-right-car",
      "at": {
       "x": 421.6,
       "z": -763.6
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
        "message": "Signal right as you come to the end, so the drivers on Birmingham Road know where you are going."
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
        "message": "Look right first: the traffic coming along Birmingham Road from the right is the nearest, and you cross its lane."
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
        "message": "The white car coming along Birmingham Road from the right was close. The examiner had to stop the car."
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
     "explain": "Interior and right mirrors, then signal right. Give way: the white car coming along Birmingham Road from the right was close."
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
        "message": "The white car had gone by and Birmingham Road was clear: this was the time to go."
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
  },
  {
   "id": "clive-right",
   "turn": "right",
   "title": "Right turn across oncoming traffic",
   "where": "Birmingham Road, right into Clive Road",
   "instruction": "Take the next road on the right, please.",
   "instructAt": {
    "x": 516,
    "z": -417.6
   },
   "starts": [
    {
     "actor": "clive-right-car",
     "at": {
      "x": 516,
      "z": -417.6
     },
     "delay": 0
    }
   ],
   "endAt": {
    "x": 500.2,
    "z": -324.3
   },
   "quiet": [
    {
     "x": 531,
     "z": -336,
     "radius": 20
    },
    {
     "x": 536,
     "z": -307,
     "radius": 16
    }
   ],
   "place": {
    "approach": {
     "pause": {
      "kind": "stop",
      "at": {
       "x": 532.8,
       "z": -347.6
      }
     },
     "when": {
      "actor": "clive-right-car",
      "at": {
       "x": 535.8,
       "z": -307.1
      }
     },
     "frame": {
      "yaw": -10,
      "pitch": 40,
      "shift": -4
     },
     "state": "Waiting to turn right into Clive Road."
    },
    "clear": {
     "pause": {
      "kind": "stop",
      "at": {
       "x": 532.8,
       "z": -347.6
      }
     },
     "when": {
      "actor": "clive-right-car",
      "at": {
       "x": 526.5,
       "z": -362.1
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
        "message": "The grey car was coming along Birmingham Road towards you, close. Turning across it would have made it brake hard or hit you. The examiner had to stop the car."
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
     "explain": "Interior and right mirrors, then signal right. Wait: the grey car coming along Birmingham Road towards you has priority over you turning right."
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
        "title": "No check into Clive Road",
        "message": "Look into Clive Road before you turn: someone may be walking across its mouth."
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
     "explain": "Check Clive Road is clear, then turn: the grey car had gone by."
    }
   ]
  },
  {
   "id": "hewell-mini",
   "turn": "left",
   "title": "Mini-roundabout, left turn",
   "where": "Clive Road at the Hewell Road mini-roundabout, left on to Hewell Road",
   "instruction": "At the mini-roundabout, turn left, please.",
   "instructAt": {
    "x": 209.9,
    "z": -155.8
   },
   "starts": [
    {
     "actor": "hewell-mini-car",
     "at": {
      "x": 209.9,
      "z": -155.8
     },
     "delay": 0
    }
   ],
   "endAt": {
    "x": 209,
    "z": -54
   },
   "quiet": [
    {
     "x": 180,
     "z": -88,
     "radius": 16
    },
    {
     "x": 182,
     "z": -117,
     "radius": 14
    },
    {
     "x": 160,
     "z": -88,
     "radius": 14
    }
   ],
   "place": {
    "approach": {
     "pause": {
      "kind": "stop",
      "at": {
       "x": 178.1,
       "z": -99.9
      }
     },
     "when": {
      "actor": "hewell-mini-car",
      "at": {
       "x": 159.8,
       "z": -88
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
       "x": 178.1,
       "z": -99.9
      }
     },
     "when": {
      "actor": "hewell-mini-car",
      "at": {
       "x": 191.9,
       "z": -73.2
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
        "message": "Signal left on the approach: you are turning left at the mini-roundabout."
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
     "explain": "Interior and left mirrors, then signal left. Give way: the black car coming from your right was close."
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
   "id": "unicorn-crossing",
   "title": "Pedestrian crossing",
   "where": "Unicorn Hill, the signal crossing",
   "instruction": "Follow the road ahead, please.",
   "instructAt": {
    "x": 245.3,
    "z": 187.9
   },
   "starts": [
    {
     "actor": "unicorn-crossing-pedestrian",
     "at": {
      "x": 245.3,
      "z": 187.9
     },
     "delay": 0
    }
   ],
   "lights": {
    "x": 200.4,
    "z": 243.5
   },
   "endAt": {
    "x": 180.4,
    "z": 262.9
   },
   "quiet": [
    {
     "x": 198,
     "z": 246,
     "radius": 18
    }
   ],
   "place": {
    "approach": {
     "pause": {
      "kind": "moving",
      "at": {
       "x": 230.1,
       "z": 207
      }
     },
     "lights": "red",
     "when": {
      "actor": "unicorn-crossing-pedestrian",
      "at": {
       "x": 201.6,
       "z": 248.5
      }
     },
     "panel": "right",
     "frame": {
      "yaw": 0,
      "pitch": 44,
      "shift": 4
     },
     "state": "On Unicorn Hill, the crossing just ahead."
    },
    "clear": {
     "pause": {
      "kind": "stop",
      "at": {
       "x": 203.7,
       "z": 239.6
      }
     },
     "lights": "red",
     "when": {
      "actor": "unicorn-crossing-pedestrian",
      "at": {
       "x": 192.3,
       "z": 240.2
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
        "heading": "Response to signals - traffic lights",
        "title": "Did not slow for the red light",
        "message": "The crossing lights were red. Slow down in good time to stop at the line."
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
       "id": "line",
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
     "explain": "Interior mirror, then slow down: the crossing lights were red. Wait: the pedestrian was on the crossing in front of you."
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
  }
 ]
};
