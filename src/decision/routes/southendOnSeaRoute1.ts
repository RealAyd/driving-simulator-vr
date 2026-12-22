import type {Vec2} from '../../contracts';
import type {DecisionRoute} from '../route';
import {CYCLIST,EAST_STREET_RIGHT_CAR,SUTTON_ROUNDABOUT_CAR,SUTTON_ZEBRA_PEDESTRIAN,TICKFIELD_RIGHT_CAR} from './southendOnSeaRoute1Paths';

/**
 * Southend-on-Sea, East Street and Priory Crescent: eight challenges on a loop from the test centre on Tickfield Avenue: right out of Tickfield Avenue on to East Street, left at the Sutton Road roundabout, the zebra on Sutton Road, pulling up and moving off on Priory Crescent, left at the lights on to Victoria Avenue, left at the lights into East Street, and right across the traffic into Tickfield Avenue. Chosen from the map and the published evidence
 * (content/packs/southend-on-sea/ROUTES.md). Scene southend-on-sea-route-1 (OpenStreetMap). A practice route, not a confirmed test route.
 *
 * Each challenge is the finished form of one already in use (its stages as withTurnButtons and withBeforeAfter leave
 * them: one decision before and one after), placed on this route's planned way: emerge-right as burgess-hill-1/charles-right, rbt-left as wolverhampton-1/coseley-roundabout, zebra as chingford-london-1/station-zebra, pull-up as chingford-london-1/forest-side-pull-up, lights-left as chingford-london-1/kings-road-lights, right-turn as warwick-wedgenock-house-1/rothwell-right, move-off as chingford-london-1/forest-side-move-off.
 */
const pts=(a:readonly (readonly number[])[]):Vec2[]=>a.map(([x,z])=>({x:x!,z:z!}));

export const SOUTHEND_ON_SEA_ROUTE_1:DecisionRoute={
 "id": "southend-on-sea-1",
 "title": "Southend-on-Sea: East Street and Priory Crescent",
 "scene": "southend-on-sea-route-1",
 "briefing": "Southend-on-Sea, East Street and Priory Crescent: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app's assessment, not a DVSA result.",
 "start": {
  "x": -106.15,
  "z": 163.37,
  "headingDeg": 64
 },
 "through": [
  {
   "x": 160,
   "z": -61
  },
  {
   "x": 333,
   "z": -215
  },
  {
   "x": 190,
   "z": -450
  },
  {
   "x": -330,
   "z": -165
  },
  {
   "x": -425,
   "z": 72
  },
  {
   "x": -225,
   "z": 129
  },
  {
   "x": -14,
   "z": 58
  },
  {
   "x": -110,
   "z": 168
  },
  {
   "x": -100,
   "z": 218
  }
 ],
 "shifts": [
  {
   "from": {
    "x": -149.5,
    "z": -353.3
   },
   "to": {
    "x": -159.7,
    "z": -330.8
   },
   "left": 0.5
  }
 ],
 "actors": [
    {"id":"east-street-right-car","name":"white car","colour":"#e5e7eb","speed":9,"path":pts(EAST_STREET_RIGHT_CAR)},
    {"id":"sutton-roundabout-car","name":"grey car","colour":"#555b63","speed":8,"path":pts(SUTTON_ROUNDABOUT_CAR)},
    {"id":"sutton-zebra-pedestrian","name":"pedestrian","colour":"#7c3aed","speed":1.3,"kind":"pedestrian","waits":true,"path":pts(SUTTON_ZEBRA_PEDESTRIAN)},
    {"id":"cyclist","name":"cyclist","colour":"#15803d","speed":6.5,"kind":"cyclist","path":pts(CYCLIST)},
    {"id":"tickfield-right-car","name":"grey car","colour":"#555b63","speed":9,"path":pts(TICKFIELD_RIGHT_CAR)}
  ],
 "challenges": [
  {
   "id": "east-street-right",
   "turn": "right",
   "title": "Emerging, right turn",
   "where": "The end of Tickfield Avenue, right on to East Street",
   "instruction": "At the end of the road, turn right, please.",
   "instructAt": {
    "x": 3.1,
    "z": 108.7
   },
   "starts": [
    {
     "actor": "east-street-right-car",
     "at": {
      "x": 3.1,
      "z": 108.7
     },
     "delay": 0
    }
   ],
   "endAt": {
    "x": 29.4,
    "z": 3.4
   },
   "quiet": [
    {
     "x": -19,
     "z": 34,
     "radius": 20
    },
    {
     "x": -47,
     "z": 50,
     "radius": 16
    }
   ],
   "place": {
    "approach": {
     "pause": {
      "kind": "stop",
      "at": {
       "x": -21.1,
       "z": 41
      }
     },
     "when": {
      "actor": "east-street-right-car",
      "at": {
       "x": -47.2,
       "z": 49.6
      }
     },
     "frame": {
      "yaw": -60,
      "pitch": 40,
      "shift": -4
     },
     "state": "At the end of Tickfield Avenue, at the edge of East Street."
    },
    "clear": {
     "pause": {
      "kind": "stop",
      "at": {
       "x": -21.1,
       "z": 41
      }
     },
     "when": {
      "actor": "east-street-right-car",
      "at": {
       "x": 9.1,
       "z": 15.4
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
        "message": "Signal right as you come to the end, so the drivers on East Street know where you are going."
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
        "message": "Look right first: the traffic coming along East Street from the right is the nearest, and you cross its lane."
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
        "message": "The white car coming along East Street from the right was close. The examiner had to stop the car."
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
     "explain": "Interior and right mirrors, then signal right. Give way: the white car coming along East Street from the right was close."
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
        "message": "The white car had gone by and East Street was clear: this was the time to go."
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
   "id": "sutton-roundabout",
   "turn": "left",
   "title": "Roundabout, left turn",
   "where": "East Street at the Sutton Road roundabout, first exit, on to Sutton Road",
   "instruction": "At the roundabout, take the first exit, please.",
   "instructAt": {
    "x": 195.9,
    "z": -76.3
   },
   "starts": [
    {
     "actor": "sutton-roundabout-car",
     "at": {
      "x": 195.9,
      "z": -76.3
     },
     "delay": 0
    }
   ],
   "endAt": {
    "x": 286.6,
    "z": -112.2
   },
   "quiet": [
    {
     "x": 264,
     "z": -78,
     "radius": 16
    },
    {
     "x": 243,
     "z": -78,
     "radius": 14
    },
    {
     "x": 272,
     "z": -59,
     "radius": 14
    }
   ],
   "place": {
    "approach": {
     "pause": {
      "kind": "stop",
      "at": {
       "x": 261,
       "z": -76.7
      }
     },
     "when": {
      "actor": "sutton-roundabout-car",
      "at": {
       "x": 271.9,
       "z": -59
      }
     },
     "frame": {
      "yaw": -45,
      "pitch": 40,
      "shift": -4
     },
     "state": "At the give way line of the Sutton Road roundabout."
    },
    "clear": {
     "pause": {
      "kind": "stop",
      "at": {
       "x": 261,
       "z": -76.7
      }
     },
     "when": {
      "actor": "sutton-roundabout-car",
      "at": {
       "x": 281.5,
       "z": -93.6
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
        "message": "Signal left on the way in: you are taking the first exit, Sutton Road."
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
        "message": "The grey car coming round the Sutton Road roundabout from Sutton Road, on your right, was close, crossing your way in. The examiner had to stop the car."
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
     "explain": "Interior and left mirrors, then signal left: the first exit is Sutton Road. Give way: the grey car coming round from Sutton Road, on your right, was close."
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
        "message": "The grey car had gone off up Sutton Road and nothing more was coming round: this was the time to go."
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
     "explain": "Look right again, then go: the grey car had gone off up Sutton Road, the way you are going."
    }
   ]
  },
  {
   "id": "sutton-zebra",
   "title": "Zebra crossing",
   "where": "Sutton Road, the zebra crossing",
   "instruction": "Follow the road ahead, please.",
   "instructAt": {
    "x": 364.6,
    "z": -321.7
   },
   "starts": [
    {
     "actor": "sutton-zebra-pedestrian",
     "at": {
      "x": 364.6,
      "z": -321.7
     },
     "delay": 0
    }
   ],
   "endAt": {
    "x": 368,
    "z": -421
   },
   "quiet": [
    {
     "x": 370,
     "z": -396,
     "radius": 18
    }
   ],
   "place": {
    "approach": {
     "pause": {
      "kind": "moving",
      "at": {
       "x": 367,
       "z": -346.5
      }
     },
     "when": {
      "actor": "sutton-zebra-pedestrian",
      "at": {
       "x": 365.7,
       "z": -396.5
      }
     },
     "panel": "right",
     "frame": {
      "yaw": 0,
      "pitch": 44,
      "shift": 4
     },
     "state": "On Sutton Road, the crossing just ahead."
    },
    "clear": {
     "pause": {
      "kind": "stop",
      "at": {
       "x": 369.8,
       "z": -388.3
      }
     },
     "when": {
      "actor": "sutton-zebra-pedestrian",
      "at": {
       "x": 378.2,
       "z": -396.3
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
   "id": "priory-pull-up",
   "turn": "left",
   "title": "Pulling up on the left",
   "where": "Priory Crescent, on the straight",
   "instruction": "Pull up on the left at a convenient place, please.",
   "instructAt": {
    "x": -88.9,
    "z": -388.6
   },
   "starts": [
    {
     "actor": "cyclist",
     "at": {
      "x": -88.9,
      "z": -388.6
     },
     "delay": 0
    }
   ],
   "endAt": {
    "x": -159.7,
    "z": -330.8
   },
   "selfCancel": false,
   "quiet": [
    {
     "x": -160,
     "z": -331,
     "radius": 30
    }
   ],
   "place": {
    "approach": {
     "pause": {
      "kind": "moving",
      "at": {
       "x": -149.5,
       "z": -353.3
      }
     },
     "frame": {
      "yaw": -15,
      "pitch": 28
     },
     "state": "On Priory Crescent."
    },
    "stopped": {
     "pause": {
      "kind": "stop",
      "at": {
       "x": -159.7,
       "z": -330.8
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
   "id": "priory-move-off",
   "turn": "right",
   "title": "Moving off",
   "where": "Priory Crescent, from the kerb",
   "instruction": "Move off when you're ready, please.",
   "instructAt": {
    "x": -159.7,
    "z": -330.8
   },
   "starts": [
    {
     "actor": "cyclist",
     "at": {
      "x": -88.9,
      "z": -388.6
     },
     "delay": 0
    }
   ],
   "endAt": {
    "x": -165.3,
    "z": -296.5
   },
   "quiet": [
    {
     "x": -160,
     "z": -331,
     "radius": 34
    }
   ],
   "place": {
    "check": {
     "pause": {
      "kind": "stop",
      "at": {
       "x": -159.7,
       "z": -330.8
      }
     },
     "when": {
      "actor": "cyclist",
      "at": {
       "x": -152.4,
       "z": -350.6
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
       "x": -159.7,
       "z": -330.8
      }
     },
     "when": {
      "actor": "cyclist",
      "at": {
       "x": -165.4,
       "z": -293.5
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
   "id": "victoria-lights",
   "turn": "left",
   "title": "Traffic lights, left turn",
   "where": "Priory Crescent, left at the lights on to Victoria Avenue",
   "instruction": "At the lights, turn left, please.",
   "instructAt": {
    "x": -408.8,
    "z": -131.1
   },
   "starts": [],
   "lights": {
    "x": -478,
    "z": -102.2
   },
   "lightsAll": true,
   "endAt": {
    "x": -486.5,
    "z": -70
   },
   "quiet": [
    {
     "x": -485,
     "z": -99,
     "radius": 24
    }
   ],
   "place": {
    "approach": {
     "pause": {
      "kind": "moving",
      "at": {
       "x": -453,
       "z": -112.4
      }
     },
     "lights": "red",
     "frame": {
      "yaw": 0,
      "pitch": 44,
      "shift": -4
     },
     "state": "Approaching the lights on Priory Crescent. They are red."
    },
    "clear": {
     "pause": {
      "kind": "stop",
      "at": {
       "x": -472.5,
       "z": -104.5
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
   "id": "east-street-lights",
   "turn": "left",
   "title": "Traffic lights, left turn",
   "where": "Victoria Avenue, left at the lights on to East Street",
   "instruction": "At the lights, turn left, please.",
   "instructAt": {
    "x": -409.9,
    "z": 103.2
   },
   "starts": [],
   "lights": {
    "x": -381.4,
    "z": 172.6
   },
   "lightsAll": true,
   "endAt": {
    "x": -346.3,
    "z": 173.5
   },
   "quiet": [
    {
     "x": -378,
     "z": 180,
     "radius": 24
    }
   ],
   "place": {
    "approach": {
     "pause": {
      "kind": "moving",
      "at": {
       "x": -391.8,
       "z": 147.7
      }
     },
     "lights": "red",
     "frame": {
      "yaw": 0,
      "pitch": 44,
      "shift": -4
     },
     "state": "Approaching the lights on Victoria Avenue. They are red."
    },
    "clear": {
     "pause": {
      "kind": "stop",
      "at": {
       "x": -383.7,
       "z": 167.1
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
   "id": "tickfield-right",
   "turn": "right",
   "title": "Right turn across oncoming traffic",
   "where": "East Street, right into Tickfield Avenue",
   "instruction": "Take the next road on the right, please.",
   "instructAt": {
    "x": -95.6,
    "z": 71.1
   },
   "starts": [
    {
     "actor": "tickfield-right-car",
     "at": {
      "x": -95.6,
      "z": 71.1
     },
     "delay": 0
    }
   ],
   "endAt": {
    "x": -8.5,
    "z": 70.4
   },
   "quiet": [
    {
     "x": -20,
     "z": 40,
     "radius": 20
    },
    {
     "x": 4,
     "z": 22,
     "radius": 16
    }
   ],
   "place": {
    "approach": {
     "pause": {
      "kind": "stop",
      "at": {
       "x": -30.8,
       "z": 40
      }
     },
     "when": {
      "actor": "tickfield-right-car",
      "at": {
       "x": 4.3,
       "z": 22.1
      }
     },
     "frame": {
      "yaw": -10,
      "pitch": 40,
      "shift": -4
     },
     "state": "Waiting to turn right into Tickfield Avenue."
    },
    "clear": {
     "pause": {
      "kind": "stop",
      "at": {
       "x": -30.8,
       "z": 40
      }
     },
     "when": {
      "actor": "tickfield-right-car",
      "at": {
       "x": -43.4,
       "z": 51.3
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
        "message": "The grey car was coming along East Street towards you, close. Turning across it would have made it brake hard or hit you. The examiner had to stop the car."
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
     "explain": "Interior and right mirrors, then signal right. Wait: the grey car coming along East Street towards you has priority over you turning right."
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
        "title": "No check into Tickfield Avenue",
        "message": "Look into Tickfield Avenue before you turn: someone may be walking across its mouth."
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
     "explain": "Check Tickfield Avenue is clear, then turn: the grey car had gone by."
    }
   ]
  }
 ]
};
