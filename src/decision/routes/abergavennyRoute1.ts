import type {Vec2} from '../../contracts';
import type {DecisionRoute} from '../route';
import {CROSS_STREET_CROSSING_PEDESTRIAN,CYCLIST,HOLYWELL_MINI_CAR,LION_STREET_PEDESTRIAN,MONMOUTH_LEFT_CAR,MONMOUTH_RIGHT_CAR} from './abergavennyRoute1Paths';

/**
 * Abergavenny, Monmouth Road and Hereford Road: eight challenges on a loop from the test centre on Station Road: right out of Station Road on to Monmouth Road, the signal crossing on Cross Street, left at the lights from Hereford Road into Park Road, someone stepping out on Lion Street, right at the Holywell Road mini-roundabout, left out of Holywell Road on to Monmouth Road, and pulling up and moving off on Monmouth Road. Chosen from the map and the published evidence
 * (content/packs/abergavenny/ROUTES.md). Scene abergavenny-route-1 (OpenStreetMap). A practice route, not a confirmed test route.
 *
 * Each challenge is the finished form of one already in use (its stages as withTurnButtons and withBeforeAfter leave
 * them: one decision before and one after), placed on this route's planned way: emerge-right as burgess-hill-1/charles-right, signal-crossing as bolton-manchester-1/manchester-crossing, lights-left as chingford-london-1/kings-road-lights, ped as chingford-london-1/station-pedestrian, mini-right as peterborough-1/vineyard-mini, emerge-left as chingford-london-1/rangers-left, pull-up as chingford-london-1/forest-side-pull-up, move-off as chingford-london-1/forest-side-move-off.
 */
const pts=(a:readonly (readonly number[])[]):Vec2[]=>a.map(([x,z])=>({x:x!,z:z!}));

export const ABERGAVENNY_ROUTE_1:DecisionRoute={
 "id": "abergavenny-1",
 "title": "Abergavenny: Monmouth Road and Hereford Road",
 "scene": "abergavenny-route-1",
 "briefing": "Abergavenny, Monmouth Road and Hereford Road: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app's assessment, not a DVSA result.",
 "start": {
  "x": 214.52,
  "z": 443.24,
  "headingDeg": 251.17
 },
 "through": [
  {
   "x": 96,
   "z": 388
  },
  {
   "x": -102,
   "z": 14
  },
  {
   "x": -158,
   "z": -57
  },
  {
   "x": -143,
   "z": -176
  },
  {
   "x": -54,
   "z": -396
  },
  {
   "x": -141,
   "z": -473
  },
  {
   "x": 12,
   "z": -249
  },
  {
   "x": 124,
   "z": -99
  },
  {
   "x": 37,
   "z": 37
  },
  {
   "x": 74,
   "z": 324
  },
  {
   "x": 216,
   "z": 441
  },
  {
   "x": 329,
   "z": 366
  }
 ],
 "shifts": [
  {
   "from": {
    "x": 97.1,
    "z": 384.8
   },
   "to": {
    "x": 105.3,
    "z": 408.4
   },
   "left": 0.5
  }
 ],
 "actors": [
    {"id":"monmouth-right-car","name":"white car","colour":"#e5e7eb","speed":9,"path":pts(MONMOUTH_RIGHT_CAR)},
    {"id":"cross-street-crossing-pedestrian","name":"pedestrian","colour":"#7c3aed","speed":1.3,"kind":"pedestrian","waits":true,"path":pts(CROSS_STREET_CROSSING_PEDESTRIAN)},
    {"id":"lion-street-pedestrian","name":"pedestrian","colour":"#b45309","speed":1.3,"kind":"pedestrian","path":pts(LION_STREET_PEDESTRIAN)},
    {"id":"holywell-mini-car","name":"black car","colour":"#1f2328","speed":7,"path":pts(HOLYWELL_MINI_CAR)},
    {"id":"monmouth-left-car","name":"red car","colour":"#b91c1c","speed":9,"path":pts(MONMOUTH_LEFT_CAR)},
    {"id":"cyclist","name":"cyclist","colour":"#15803d","speed":6.5,"kind":"cyclist","path":pts(CYCLIST)}
  ],
 "challenges": [
  {
   "id": "monmouth-right",
   "turn": "right",
   "title": "Emerging, right turn",
   "where": "The end of Station Road, right on to Monmouth Road",
   "instruction": "At the end of the road, turn right, please.",
   "instructAt": {
    "x": 199.5,
    "z": 448.3
   },
   "starts": [
    {
     "actor": "monmouth-right-car",
     "at": {
      "x": 199.5,
      "z": 448.3
     },
     "delay": 0
    }
   ],
   "endAt": {
    "x": 104.5,
    "z": 417.2
   },
   "quiet": [
    {
     "x": 124,
     "z": 471,
     "radius": 20
    },
    {
     "x": 117,
     "z": 442,
     "radius": 16
    }
   ],
   "place": {
    "approach": {
     "pause": {
      "kind": "stop",
      "at": {
       "x": 131.6,
       "z": 471.7
      }
     },
     "when": {
      "actor": "monmouth-right-car",
      "at": {
       "x": 116.9,
       "z": 442
      }
     },
     "frame": {
      "yaw": -60,
      "pitch": 40,
      "shift": -4
     },
     "state": "At the end of Station Road, at the edge of Monmouth Road."
    },
    "clear": {
     "pause": {
      "kind": "stop",
      "at": {
       "x": 131.6,
       "z": 471.7
      }
     },
     "when": {
      "actor": "monmouth-right-car",
      "at": {
       "x": 138.7,
       "z": 504.2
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
        "message": "Signal right as you come to the end, so the drivers on Monmouth Road know where you are going."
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
        "message": "Look right first: the traffic coming along Monmouth Road from the right is the nearest, and you cross its lane."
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
        "message": "The white car coming along Monmouth Road from the right was close. The examiner had to stop the car."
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
     "explain": "Interior and right mirrors, then signal right. Give way: the white car coming along Monmouth Road from the right was close."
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
        "message": "The white car had gone by and Monmouth Road was clear: this was the time to go."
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
   "id": "cross-street-crossing",
   "title": "Pedestrian crossing",
   "where": "Cross Street, the signal crossing",
   "instruction": "Follow the road ahead, please.",
   "instructAt": {
    "x": -145.5,
    "z": -26.3
   },
   "starts": [
    {
     "actor": "cross-street-crossing-pedestrian",
     "at": {
      "x": -145.5,
      "z": -26.3
     },
     "delay": 0
    }
   ],
   "lights": {
    "x": -178.1,
    "z": -90.5
   },
   "endAt": {
    "x": -193.9,
    "z": -113.5
   },
   "quiet": [
    {
     "x": -180,
     "z": -93,
     "radius": 18
    }
   ],
   "place": {
    "approach": {
     "pause": {
      "kind": "moving",
      "at": {
       "x": -163.8,
       "z": -65.1
      }
     },
     "lights": "red",
     "when": {
      "actor": "cross-street-crossing-pedestrian",
      "at": {
       "x": -180.2,
       "z": -92.7
      }
     },
     "panel": "right",
     "frame": {
      "yaw": 0,
      "pitch": 44,
      "shift": 4
     },
     "state": "On Cross Street, the crossing just ahead."
    },
    "clear": {
     "pause": {
      "kind": "stop",
      "at": {
       "x": -175.4,
       "z": -86.1
      }
     },
     "lights": "red",
     "when": {
      "actor": "cross-street-crossing-pedestrian",
      "at": {
       "x": -172.7,
       "z": -97.4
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
   "id": "park-road-lights",
   "turn": "left",
   "title": "Traffic lights, left turn",
   "where": "Hereford Road, left at the lights on to Park Road",
   "instruction": "At the lights, turn left, please.",
   "instructAt": {
    "x": -69.2,
    "z": -350
   },
   "starts": [],
   "lights": {
    "x": -48,
    "z": -421.9
   },
   "lightsAll": true,
   "endAt": {
    "x": -62,
    "z": -452.5
   },
   "quiet": [
    {
     "x": -46,
     "z": -430,
     "radius": 24
    },
    {
     "x": -270,
     "z": -497,
     "radius": 28
    },
    {
     "x": -262,
     "z": -440,
     "radius": 25
    },
    {
     "x": -258,
     "z": -380,
     "radius": 28
    },
    {
     "x": -215,
     "z": -360,
     "radius": 28
    }
   ],
   "place": {
    "approach": {
     "pause": {
      "kind": "moving",
      "at": {
       "x": -55.7,
       "z": -396
      }
     },
     "lights": "red",
     "frame": {
      "yaw": 0,
      "pitch": 44,
      "shift": -4
     },
     "state": "Approaching the lights on Hereford Road. They are red."
    },
    "clear": {
     "pause": {
      "kind": "stop",
      "at": {
       "x": -49.8,
       "z": -416.2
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
   ],
   "quietUntil": {
    "x": -198.1,
    "z": -351.7
   }
  },
  {
   "id": "lion-street-pedestrian",
   "title": "Pedestrian stepping out",
   "where": "Lion Street, someone stepping out",
   "instruction": "Follow the road ahead, please.",
   "instructAt": {
    "x": -191.8,
    "z": -348.6
   },
   "starts": [
    {
     "actor": "lion-street-pedestrian",
     "at": {
      "x": -191.8,
      "z": -348.6
     },
     "delay": 0
    }
   ],
   "endAt": {
    "x": -92.1,
    "z": -303
   },
   "quiet": [
    {
     "x": -141,
     "z": -322,
     "radius": 24
    },
    {
     "x": -150,
     "z": -327,
     "radius": 30
    },
    {
     "x": -100,
     "z": -305,
     "radius": 28
    }
   ],
   "place": {
    "approach": {
     "pause": {
      "kind": "moving",
      "at": {
       "x": -169.0,
       "z": -336.3
      }
     },
     "when": {
      "actor": "lion-street-pedestrian",
      "at": {
       "x": -133.5,
       "z": -320.3
      }
     },
     "frame": {
      "yaw": 0,
      "pitch": 28
     },
     "state": "On Lion Street."
    },
    "held": {
     "pause": {
      "kind": "stop",
      "at": {
       "x": -147.9,
       "z": -324.8
      }
     },
     "when": {
      "actor": "lion-street-pedestrian",
      "at": {
       "x": -136.1,
       "z": -313.7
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
   "id": "holywell-mini",
   "turn": "right",
   "title": "Mini-roundabout, right turn",
   "where": "Lower Monk Street at the Holywell Road mini-roundabout, right into Holywell Road",
   "instruction": "At the mini-roundabout, turn right, please.",
   "instructAt": {
    "x": 62.8,
    "z": -188
   },
   "starts": [
    {
     "actor": "holywell-mini-car",
     "at": {
      "x": 62.8,
      "z": -188
     },
     "delay": 0
    }
   ],
   "endAt": {
    "x": 127.9,
    "z": -120.6
   },
   "quiet": [
    {
     "x": 124,
     "z": -155,
     "radius": 16
    },
    {
     "x": 103,
     "z": -162,
     "radius": 14
    },
    {
     "x": 126,
     "z": -110,
     "radius": 22
    },
    {
     "x": 120,
     "z": -70,
     "radius": 22
    },
    {
     "x": 114,
     "z": -30,
     "radius": 22
    },
    {
     "x": 100,
     "z": 5,
     "radius": 22
    },
    {
     "x": 62,
     "z": 28,
     "radius": 22
    },
    {
     "x": 25,
     "z": 55,
     "radius": 22
    },
    {
     "x": 126,
     "z": -135,
     "radius": 14
    }
   ],
   "place": {
    "approach": {
     "pause": {
      "kind": "stop",
      "at": {
       "x": 119.5,
       "z": -156.3
      }
     },
     "when": {
      "actor": "holywell-mini-car",
      "at": {
       "x": 126.1,
       "z": -135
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
       "x": 119.5,
       "z": -156.3
      }
     },
     "when": {
      "actor": "holywell-mini-car",
      "at": {
       "x": 150.4,
       "z": -159.9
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
   ],
   "quietUntil": {
    "x": 57.5,
    "z": 28.2
   }
  },
  {
   "id": "monmouth-left",
   "turn": "left",
   "title": "Emerging, left turn",
   "where": "The end of Holywell Road, left on to Monmouth Road",
   "instruction": "At the end of the road, turn left, please.",
   "instructAt": {
    "x": 44.8,
    "z": 34.2
   },
   "starts": [
    {
     "actor": "monmouth-left-car",
     "at": {
      "x": 44.8,
      "z": 34.2
     },
     "delay": 0
    }
   ],
   "endAt": {
    "x": 22.2,
    "z": 134.2
   },
   "quiet": [
    {
     "x": 9,
     "z": 79,
     "radius": 20
    },
    {
     "x": -9,
     "z": 55,
     "radius": 16
    }
   ],
   "place": {
    "approach": {
     "pause": {
      "kind": "stop",
      "at": {
       "x": 11.2,
       "z": 72.5
      }
     },
     "when": {
      "actor": "monmouth-left-car",
      "at": {
       "x": -8.9,
       "z": 54.7
      }
     },
     "frame": {
      "yaw": -60,
      "pitch": 40,
      "shift": -4
     },
     "state": "At the end of Holywell Road, at the edge of Monmouth Road."
    },
    "clear": {
     "pause": {
      "kind": "stop",
      "at": {
       "x": 11.2,
       "z": 72.5
      }
     },
     "when": {
      "actor": "monmouth-left-car",
      "at": {
       "x": 16.8,
       "z": 109.7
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
        "message": "Signal left as you come to the end, so the drivers on Monmouth Road know where you are going."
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
        "message": "Look right first: turning left, you join the lane of the traffic coming along Monmouth Road from the right."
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
        "message": "The red car coming along Monmouth Road from the right was close, in the lane you were joining. The examiner had to stop the car."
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
     "explain": "Interior and left mirrors, then signal left. Give way: the red car coming along Monmouth Road from the right was close."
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
        "message": "The red car had gone by and Monmouth Road was clear: this was the time to go."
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
   "id": "monmouth-pull-up",
   "turn": "left",
   "title": "Pulling up on the left",
   "where": "Monmouth Road, on the straight",
   "instruction": "Pull up on the left at a convenient place, please.",
   "instructAt": {
    "x": 72.5,
    "z": 313.9
   },
   "starts": [
    {
     "actor": "cyclist",
     "at": {
      "x": 72.5,
      "z": 313.9
     },
     "delay": 0
    }
   ],
   "endAt": {
    "x": 105.3,
    "z": 408.4
   },
   "selfCancel": false,
   "quiet": [
    {
     "x": 105,
     "z": 408,
     "radius": 30
    }
   ],
   "place": {
    "approach": {
     "pause": {
      "kind": "moving",
      "at": {
       "x": 97.1,
       "z": 384.8
      }
     },
     "frame": {
      "yaw": -15,
      "pitch": 28
     },
     "state": "On Monmouth Road."
    },
    "stopped": {
     "pause": {
      "kind": "stop",
      "at": {
       "x": 105.3,
       "z": 408.4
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
   "id": "monmouth-move-off",
   "turn": "right",
   "title": "Moving off",
   "where": "Monmouth Road, from the kerb",
   "instruction": "Move off when you're ready, please.",
   "instructAt": {
    "x": 105.3,
    "z": 408.4
   },
   "starts": [
    {
     "actor": "cyclist",
     "at": {
      "x": 72.5,
      "z": 313.9
     },
     "delay": 0
    }
   ],
   "endAt": {
    "x": 116.7,
    "z": 441.5
   },
   "quiet": [
    {
     "x": 105,
     "z": 408,
     "radius": 34
    }
   ],
   "place": {
    "check": {
     "pause": {
      "kind": "stop",
      "at": {
       "x": 105.3,
       "z": 408.4
      }
     },
     "when": {
      "actor": "cyclist",
      "at": {
       "x": 97.4,
       "z": 388.7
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
       "x": 105.3,
       "z": 408.4
      }
     },
     "when": {
      "actor": "cyclist",
      "at": {
       "x": 117.6,
       "z": 444.3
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
  }
 ]
};
