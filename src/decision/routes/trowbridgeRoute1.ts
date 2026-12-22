import type {Vec2} from '../../contracts';
import type {DecisionRoute} from '../route';
import {BYTHESEA_CROSSING_PEDESTRIAN,COUNTY_WAY_CROSSING_PEDESTRIAN,CYCLIST,HILPERTON_ROUNDABOUT_CAR,ORCHARD_LEFT_CAR} from './trowbridgeRoute1Paths';

/**
 * Trowbridge, County Way, Union Street and Stallard Street: eight challenges from the test centre by Weavers Drive into the town: left out of Haden Road on to Orchard Road, the lights on the one-way system at Longfield Road, the signal crossing on County Way, the second exit at the Hilperton Road Roundabout, right at the lights from Union Street into Church Street, pulling up and moving off on Wicker Hill, and the signal crossing on Bythesea Road, where it ends. Chosen from the map and the published evidence
 * (content/packs/trowbridge/ROUTES.md). Scene trowbridge-route-1 (OpenStreetMap). A practice route, not a confirmed test route.
 *
 * Each challenge is the finished form of one already in use (its stages as withTurnButtons and withBeforeAfter leave
 * them: one decision before and one after), placed on this route's planned way: emerge-left as chingford-london-1/rangers-left, lights-ahead as warwick-wedgenock-house-1/saltisford-lights, signal-crossing as bolton-manchester-1/manchester-crossing, rbt-ahead as atherton-manchester-1/wigan-roundabout, lights-right as warwick-wedgenock-house-1/wedgnock-lights, pull-up as chingford-london-1/forest-side-pull-up, move-off as chingford-london-1/forest-side-move-off.
 */
const pts=(a:readonly (readonly number[])[]):Vec2[]=>a.map(([x,z])=>({x:x!,z:z!}));

export const TROWBRIDGE_ROUTE_1:DecisionRoute={
 "id": "trowbridge-1",
 "title": "Trowbridge: County Way, Union Street and Stallard Street",
 "scene": "trowbridge-route-1",
 "briefing": "Trowbridge, County Way, Union Street and Stallard Street: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app's assessment, not a DVSA result.",
 "start": {
  "x": 300.7,
  "z": 458.74,
  "headingDeg": 300
 },
 "through": [
  {
   "x": 81,
   "z": 397
  },
  {
   "x": 45,
   "z": 335
  },
  {
   "x": 63,
   "z": 215
  },
  {
   "x": -62,
   "z": 125
  },
  {
   "x": -22,
   "z": 94
  },
  {
   "x": 350,
   "z": -35
  },
  {
   "x": 440,
   "z": -270
  },
  {
   "x": 260,
   "z": -500
  },
  {
   "x": 50,
   "z": -525
  },
  {
   "x": -80,
   "z": -475
  },
  {
   "x": -210,
   "z": -347
  },
  {
   "x": -340,
   "z": -280
  },
  {
   "x": -295,
   "z": -102
  },
  {
   "x": -170,
   "z": 60
  }
 ],
 "shifts": [
  {
   "from": {
    "x": 78.8,
    "z": -555.7
   },
   "to": {
    "x": 70.5,
    "z": -547.9
   },
   "left": 0.3
  },
  {
   "from": {
    "x": -182.4,
    "z": -369.5
   },
   "to": {
    "x": -205.7,
    "z": -360.7
   },
   "left": 0.5
  }
 ],
 "actors": [
    {"id":"orchard-left-car","name":"red car","colour":"#b91c1c","speed":9,"path":pts(ORCHARD_LEFT_CAR)},
    {"id":"county-way-crossing-pedestrian","name":"pedestrian","colour":"#7c3aed","speed":1.3,"kind":"pedestrian","waits":true,"path":pts(COUNTY_WAY_CROSSING_PEDESTRIAN)},
    {"id":"hilperton-roundabout-car","name":"black car","colour":"#1f2328","speed":8,"path":pts(HILPERTON_ROUNDABOUT_CAR)},
    {"id":"cyclist","name":"cyclist","colour":"#15803d","speed":6.5,"kind":"cyclist","path":pts(CYCLIST)},
    {"id":"bythesea-crossing-pedestrian","name":"pedestrian","colour":"#b45309","speed":1.3,"kind":"pedestrian","waits":true,"path":pts(BYTHESEA_CROSSING_PEDESTRIAN)}
  ],
 "challenges": [
  {
   "id": "orchard-left",
   "turn": "left",
   "title": "Emerging, left turn",
   "where": "The end of Haden Road, left on to Orchard Road",
   "instruction": "At the end of the road, turn left, please.",
   "instructAt": {
    "x": 79.1,
    "z": 403.1
   },
   "starts": [
    {
     "actor": "orchard-left-car",
     "at": {
      "x": 79.1,
      "z": 403.1
     },
     "delay": 0
    }
   ],
   "endAt": {
    "x": 36.4,
    "z": 316.7
   },
   "quiet": [
    {
     "x": 76,
     "z": 349,
     "radius": 20
    },
    {
     "x": 102,
     "z": 335,
     "radius": 16
    }
   ],
   "place": {
    "approach": {
     "pause": {
      "kind": "stop",
      "at": {
       "x": 80.5,
       "z": 353.1
      }
     },
     "when": {
      "actor": "orchard-left-car",
      "at": {
       "x": 101.9,
       "z": 335
      }
     },
     "frame": {
      "yaw": -60,
      "pitch": 30,
      "shift": 4
     },
     "state": "At the end of Haden Road, at the edge of Orchard Road."
    },
    "clear": {
     "pause": {
      "kind": "stop",
      "at": {
       "x": 80.5,
       "z": 353.1
      }
     },
     "when": {
      "actor": "orchard-left-car",
      "at": {
       "x": 44.8,
       "z": 343.6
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
        "message": "Signal left as you come to the end, so the drivers on Orchard Road know where you are going."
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
        "message": "Look right first: turning left, you join the lane of the traffic coming along Orchard Road from the right."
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
        "message": "The red car coming along Orchard Road from the right was close, in the lane you were joining. The examiner had to stop the car."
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
     "explain": "Interior and left mirrors, then signal left. Give way: the red car coming along Orchard Road from the right was close."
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
        "message": "The red car had gone by and Orchard Road was clear: this was the time to go."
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
   "id": "longfield-lights",
   "title": "Traffic lights, ahead",
   "where": "Longfield Road, the lights on the one-way system at Bythesea Road",
   "instruction": "Follow the road ahead, please.",
   "instructAt": {
    "x": -31.1,
    "z": 169.3
   },
   "starts": [],
   "lights": {
    "x": -64.3,
    "z": 107.8
   },
   "lightsAll": true,
   "endAt": {
    "x": 1.7,
    "z": 97.3
   },
   "quiet": [
    {
     "x": -61,
     "z": 101,
     "radius": 24
    }
   ],
   "place": {
    "approach": {
     "pause": {
      "kind": "moving",
      "at": {
       "x": -63.2,
       "z": 133.9
      }
     },
     "lights": "red",
     "frame": {
      "yaw": 0,
      "pitch": 44,
      "shift": -4
     },
     "state": "Approaching the lights on Longfield Road. They are red."
    },
    "clear": {
     "pause": {
      "kind": "stop",
      "at": {
       "x": -66.2,
       "z": 113.5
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
   "id": "county-way-crossing",
   "title": "Pedestrian crossing",
   "where": "County Way, the signal crossing",
   "instruction": "Follow the road ahead, please.",
   "instructAt": {
    "x": 193.4,
    "z": 93.4
   },
   "starts": [
    {
     "actor": "county-way-crossing-pedestrian",
     "at": {
      "x": 193.4,
      "z": 93.4
     },
     "delay": 0
    }
   ],
   "lights": {
    "x": 231.3,
    "z": 72.3
   },
   "endAt": {
    "x": 261,
    "z": 50.4
   },
   "quiet": [
    {
     "x": 241,
     "z": 66,
     "radius": 18
    }
   ],
   "place": {
    "approach": {
     "pause": {
      "kind": "moving",
      "at": {
       "x": 198.2,
       "z": 91
      }
     },
     "lights": "red",
     "when": {
      "actor": "county-way-crossing-pedestrian",
      "at": {
       "x": 238.9,
       "z": 62.2
      }
     },
     "panel": "right",
     "frame": {
      "yaw": 0,
      "pitch": 28,
      "shift": 4
     },
     "state": "On County Way, the crossing just ahead."
    },
    "clear": {
     "pause": {
      "kind": "stop",
      "at": {
       "x": 227,
       "z": 75.1
      }
     },
     "lights": "red",
     "when": {
      "actor": "county-way-crossing-pedestrian",
      "at": {
       "x": 246,
       "z": 72.5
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
  },
  {
   "id": "hilperton-roundabout",
   "title": "Roundabout, second exit",
   "where": "County Way at the Hilperton Road Roundabout, the second exit, into The Halve",
   "instruction": "At the roundabout, take the second exit, please.",
   "instructAt": {
    "x": 385.5,
    "z": -374.6
   },
   "starts": [
    {
     "actor": "hilperton-roundabout-car",
     "at": {
      "x": 385.5,
      "z": -374.6
     },
     "delay": 0
    }
   ],
   "endAt": {
    "x": 314.6,
    "z": -465.1
   },
   "quiet": [
    {
     "x": 343,
     "z": -434,
     "radius": 16
    },
    {
     "x": 363,
     "z": -417,
     "radius": 14
    },
    {
     "x": 366,
     "z": -442,
     "radius": 14
    }
   ],
   "place": {
    "approach": {
     "pause": {
      "kind": "stop",
      "at": {
       "x": 349.2,
       "z": -428.5
      }
     },
     "when": {
      "actor": "hilperton-roundabout-car",
      "at": {
       "x": 366,
       "z": -442.2
      }
     },
     "frame": {
      "yaw": -60,
      "pitch": 30,
      "shift": 4
     },
     "state": "At the give way line of the Hilperton Road Roundabout."
    },
    "clear": {
     "pause": {
      "kind": "stop",
      "at": {
       "x": 349.2,
       "z": -428.5
      }
     },
     "when": {
      "actor": "hilperton-roundabout-car",
      "at": {
       "x": 326,
       "z": -449.4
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
       "kind": "required",
       "id": "mirror",
       "anyOf": [
        "mirror-interior"
       ],
       "fault": {
        "level": "minor",
        "heading": "Use of mirrors - change speed",
        "title": "No mirror on the approach",
        "message": "Check the interior mirror as you slow for the roundabout: you need to know how close the traffic behind is."
       }
      },
      {
       "kind": "distractor",
       "id": "signal-right",
       "action": "signal-right",
       "fault": {
        "level": "serious",
        "heading": "Signals - correctly",
        "title": "Signal for a turn you are not making",
        "message": "You were going ahead: a signal tells everyone waiting that you are turning, and they may pull out in front of you."
       }
      },
      {
       "kind": "distractor",
       "id": "signal-left",
       "action": "signal-left",
       "fault": {
        "level": "serious",
        "heading": "Signals - correctly",
        "title": "Signalled left too soon",
        "message": "A left signal on the approach says you are taking the first exit, into Roundstone Street: signal left only once you are past it."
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
        "title": "Pulled out in front of the black car",
        "message": "The black car was coming round the roundabout from your right, close. Give way to traffic on the roundabout. The examiner had to stop the car."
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
      "mirror-right",
      "look-left"
     ],
     "accepted": [
      [
       "mirror-interior",
       "look-right",
       "give-way"
      ],
      [
       "mirror-interior",
       "look-right",
       "look-left",
       "give-way"
      ],
      [
       "mirror-interior",
       "look-left",
       "look-right",
       "give-way"
      ],
      [
       "mirror-interior",
       "mirror-left",
       "look-right",
       "give-way"
      ],
      [
       "mirror-interior",
       "mirror-left",
       "look-right",
       "look-left",
       "give-way"
      ],
      [
       "mirror-interior",
       "mirror-left",
       "look-left",
       "look-right",
       "give-way"
      ]
     ],
     "next": {
      "wait": "clear",
      "go": "clear"
     },
     "explain": "Interior mirror and no signal on the approach: you were going ahead, the second exit. Give way: the black car coming round from Hilperton Road, on your right, was close."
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
      "look-left",
      "mirror-interior"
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
        "message": "The black car had gone off along Roundstone Street and nothing else was coming round: this was the time to go."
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
     "explain": "Look right again, then go: the black car had gone off along Roundstone Street."
    }
   ]
  },
  {
   "id": "church-street-lights",
   "turn": "right",
   "title": "Traffic lights, right turn",
   "where": "Union Street, right at the lights on to Church Street",
   "instruction": "At the lights, turn right, please.",
   "instructAt": {
    "x": 45.6,
    "z": -518
   },
   "starts": [],
   "lights": {
    "x": 0,
    "z": -458.7
   },
   "lightsAll": true,
   "endAt": {
    "x": -39.7,
    "z": -460.3
   },
   "quiet": [
    {
     "x": -5,
     "z": -452,
     "radius": 24
    }
   ],
   "place": {
    "approach": {
     "pause": {
      "kind": "moving",
      "at": {
       "x": 15.1,
       "z": -481.1
      }
     },
     "lights": "red",
     "frame": {
      "yaw": 0,
      "pitch": 44,
      "shift": 4
     },
     "state": "Approaching the lights on Union Street. They are red."
    },
    "clear": {
     "pause": {
      "kind": "stop",
      "at": {
       "x": 3.4,
       "z": -463.6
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
   "id": "wicker-hill-pull-up",
   "turn": "left",
   "title": "Pulling up on the left",
   "where": "Wicker Hill, on the straight",
   "instruction": "Pull up on the left at a convenient place, please.",
   "instructAt": {
    "x": -129.6,
    "z": -385
   },
   "starts": [
    {
     "actor": "cyclist",
     "at": {
      "x": -129.6,
      "z": -385
     },
     "delay": 0
    }
   ],
   "endAt": {
    "x": -205.7,
    "z": -360.7
   },
   "selfCancel": false,
   "quiet": [
    {
     "x": -206,
     "z": -361,
     "radius": 30
    }
   ],
   "place": {
    "approach": {
     "pause": {
      "kind": "moving",
      "at": {
       "x": -182.4,
       "z": -369.5
      }
     },
     "frame": {
      "yaw": -15,
      "pitch": 28
     },
     "state": "On Wicker Hill."
    },
    "stopped": {
     "pause": {
      "kind": "stop",
      "at": {
       "x": -205.7,
       "z": -360.7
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
   "id": "wicker-hill-move-off",
   "turn": "right",
   "title": "Moving off",
   "where": "Wicker Hill, from the kerb",
   "instruction": "Move off when you're ready, please.",
   "instructAt": {
    "x": -205.7,
    "z": -360.7
   },
   "starts": [
    {
     "actor": "cyclist",
     "at": {
      "x": -129.6,
      "z": -385
     },
     "delay": 0
    }
   ],
   "endAt": {
    "x": -238.2,
    "z": -347.5
   },
   "quiet": [
    {
     "x": -206,
     "z": -361,
     "radius": 34
    }
   ],
   "place": {
    "check": {
     "pause": {
      "kind": "stop",
      "at": {
       "x": -205.7,
       "z": -360.7
      }
     },
     "when": {
      "actor": "cyclist",
      "at": {
       "x": -186.4,
       "z": -369.3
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
       "x": -205.7,
       "z": -360.7
      }
     },
     "when": {
      "actor": "cyclist",
      "at": {
       "x": -241.1,
       "z": -346.9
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
   "id": "bythesea-crossing",
   "title": "Pedestrian crossing",
   "where": "Bythesea Road, the signal crossing",
   "instruction": "Follow the road ahead, please.",
   "instructAt": {
    "x": -331.4,
    "z": -164.7
   },
   "starts": [
    {
     "actor": "bythesea-crossing-pedestrian",
     "at": {
      "x": -331.4,
      "z": -164.7
     },
     "delay": 0
    }
   ],
   "lights": {
    "x": -293.9,
    "z": -103.4
   },
   "endAt": {
    "x": -278.1,
    "z": -80.3
   },
   "quiet": [
    {
     "x": -292,
     "z": -101,
     "radius": 18
    }
   ],
   "place": {
    "approach": {
     "pause": {
      "kind": "moving",
      "at": {
       "x": -319.5,
       "z": -142.9
      }
     },
     "lights": "red",
     "when": {
      "actor": "bythesea-crossing-pedestrian",
      "at": {
       "x": -288.7,
       "z": -103.3
      }
     },
     "panel": "right",
     "frame": {
      "yaw": 0,
      "pitch": 28,
      "shift": 4
     },
     "state": "On Bythesea Road, the crossing just ahead."
    },
    "clear": {
     "pause": {
      "kind": "stop",
      "at": {
       "x": -296.8,
       "z": -107.7
      }
     },
     "lights": "red",
     "when": {
      "actor": "bythesea-crossing-pedestrian",
      "at": {
       "x": -299,
       "z": -96.3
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
