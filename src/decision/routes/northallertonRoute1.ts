import type {Vec2} from '../../contracts';
import type {DecisionRoute} from '../route';
import {BULLAMOOR_MINI_CAR,CYCLIST,EAST_ROAD_ROUNDABOUT_CAR,HIGH_STREET_CROSSING_PEDESTRIAN,TURKER_LEFT_CAR,VALLEY_MINI_CAR} from './northallertonRoute1Paths';

/**
 * Northallerton, East Road, Brompton Road and High Street: eight challenges on a loop from the test centre on East Road: right at the Bullamoor Road mini-roundabout, ahead at the Valley Road mini-roundabout, left out of Oak Grove on to Turker Lane, pulling up and moving off on Brompton Road, the signal crossing on High Street, left at the High Street and East Road roundabout, and the lights on East Road. Chosen from the map and the published evidence
 * (content/packs/northallerton/ROUTES.md). Scene northallerton-route-1 (OpenStreetMap). A practice route, not a confirmed test route.
 *
 * Each challenge is the finished form of one already in use (its stages as withTurnButtons and withBeforeAfter leave
 * them: one decision before and one after), placed on this route's planned way: mini-right as peterborough-1/vineyard-mini, mini-ahead as chingford-london-1/four-wents-mini, emerge-left as chingford-london-1/rangers-left, pull-up as chingford-london-1/forest-side-pull-up, signal-crossing as bolton-manchester-1/manchester-crossing, rbt-left as wolverhampton-1/coseley-roundabout, lights-ahead as warwick-wedgenock-house-1/saltisford-lights, move-off as chingford-london-1/forest-side-move-off.
 */
const pts=(a:readonly (readonly number[])[]):Vec2[]=>a.map(([x,z])=>({x:x!,z:z!}));

export const NORTHALLERTON_ROUTE_1:DecisionRoute={
 "id": "northallerton-1",
 "title": "Northallerton: East Road, Brompton Road and High Street",
 "scene": "northallerton-route-1",
 "briefing": "Northallerton, East Road, Brompton Road and High Street: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app's assessment, not a DVSA result.",
 "start": {
  "x": 165.98,
  "z": 89.9,
  "headingDeg": 346.8
 },
 "through": [
  {
   "x": 286,
   "z": -10
  },
  {
   "x": 524,
   "z": -91
  },
  {
   "x": 411,
   "z": -481
  },
  {
   "x": 200,
   "z": -506
  },
  {
   "x": 124,
   "z": -390
  },
  {
   "x": 81,
   "z": -233
  },
  {
   "x": 38,
   "z": 246
  },
  {
   "x": 158,
   "z": 479
  },
  {
   "x": 223,
   "z": 383
  },
  {
   "x": 175,
   "z": 190
  }
 ],
 "shifts": [
  {
   "from": {
    "x": 10.2,
    "z": -11.3
   },
   "to": {
    "x": -1.4,
    "z": -8.2
   },
   "left": 1.2
  },
  {
   "from": {
    "x": 522.5,
    "z": -365.5
   },
   "to": {
    "x": 518.1,
    "z": -373.1
   },
   "left": 0.25
  },
  {
   "from": {
    "x": 113.2,
    "z": -336.9
   },
   "to": {
    "x": 106,
    "z": -313
   },
   "left": 0.5
  }
 ],
 "actors": [
    {"id":"bullamoor-mini-car","name":"black car","colour":"#1f2328","speed":7,"path":pts(BULLAMOOR_MINI_CAR)},
    {"id":"valley-mini-car","name":"blue car","colour":"#2563eb","speed":7,"path":pts(VALLEY_MINI_CAR)},
    {"id":"turker-left-car","name":"red car","colour":"#b91c1c","speed":9,"path":pts(TURKER_LEFT_CAR)},
    {"id":"cyclist","name":"cyclist","colour":"#15803d","speed":6.5,"kind":"cyclist","path":pts(CYCLIST)},
    {"id":"high-street-crossing-pedestrian","name":"pedestrian","colour":"#7c3aed","speed":1.3,"kind":"pedestrian","waits":true,"path":pts(HIGH_STREET_CROSSING_PEDESTRIAN)},
    {"id":"east-road-roundabout-car","name":"grey car","colour":"#555b63","speed":8,"path":pts(EAST_ROAD_ROUNDABOUT_CAR)}
  ],
 "challenges": [
  {
   "id": "bullamoor-mini",
   "turn": "right",
   "title": "Mini-roundabout, right turn",
   "where": "East Road at the Bullamoor Road mini-roundabout, right into Bullamoor Road",
   "instruction": "At the mini-roundabout, turn right, please.",
   "instructAt": {
    "x": 153.1,
    "z": 46.8
   },
   "starts": [
    {
     "actor": "bullamoor-mini-car",
     "at": {
      "x": 153.1,
      "z": 46.8
     },
     "delay": 0
    }
   ],
   "endAt": {
    "x": 176.2,
    "z": -33
   },
   "quiet": [
    {
     "x": 133,
     "z": -30,
     "radius": 16
    },
    {
     "x": 140,
     "z": 1,
     "radius": 14
    },
    {
     "x": 152,
     "z": -28,
     "radius": 14
    }
   ],
   "place": {
    "approach": {
     "pause": {
      "kind": "stop",
      "at": {
       "x": 136.5,
       "z": -17.1
      }
     },
     "when": {
      "actor": "bullamoor-mini-car",
      "at": {
       "x": 152,
       "z": -28.2
      }
     },
     "frame": {
      "yaw": -60,
      "pitch": 30,
      "shift": 4
     },
     "state": "At the give way line of the mini-roundabout."
    },
    "clear": {
     "pause": {
      "kind": "stop",
      "at": {
       "x": 136.5,
       "z": -17.1
      }
     },
     "when": {
      "actor": "bullamoor-mini-car",
      "at": {
       "x": 113.3,
       "z": -32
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
   "id": "valley-mini",
   "title": "Mini-roundabout, ahead",
   "where": "Bullamoor Road at the Valley Road mini-roundabout, ahead to stay on Bullamoor Road",
   "instruction": "At the mini-roundabout, follow the road ahead, please.",
   "instructAt": {
    "x": 360.2,
    "z": 7.8
   },
   "starts": [
    {
     "actor": "valley-mini-car",
     "at": {
      "x": 360.2,
      "z": 7.8
     },
     "delay": 0
    }
   ],
   "endAt": {
    "x": 472.9,
    "z": 3.8
   },
   "quiet": [
    {
     "x": 431,
     "z": 11,
     "radius": 16
    },
    {
     "x": 408,
     "z": 11,
     "radius": 14
    },
    {
     "x": 438,
     "z": 30,
     "radius": 14
    }
   ],
   "place": {
    "approach": {
     "pause": {
      "kind": "stop",
      "at": {
       "x": 426,
       "z": 11.1
      }
     },
     "when": {
      "actor": "valley-mini-car",
      "at": {
       "x": 438.4,
       "z": 29.7
      }
     },
     "frame": {
      "yaw": -60,
      "pitch": 30,
      "shift": 4
     },
     "state": "At the give way line of the mini-roundabout."
    },
    "clear": {
     "pause": {
      "kind": "stop",
      "at": {
       "x": 426,
       "z": 11.1
      }
     },
     "when": {
      "actor": "valley-mini-car",
      "at": {
       "x": 456.2,
       "z": 6.9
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
        "message": "Check the interior mirror as you slow for the mini-roundabout: you need to know how close the traffic behind is."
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
        "message": "A left signal on the approach says you are taking the first exit: signal left only once you are past it."
       }
      },
      {
       "kind": "distractor",
       "id": "speed-up",
       "action": "speed-up",
       "fault": {
        "level": "serious",
        "heading": "Junctions - approach speed",
        "title": "Sped up into the mini-roundabout",
        "message": "Slow down for the mini-roundabout: you may have to give way to traffic coming round from the right."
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
        "message": "The blue car was coming round the mini-roundabout from your right, close. Give way to traffic on the mini-roundabout. The examiner had to stop the car."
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
     "explain": "Interior mirror and no signal on the approach: you were going ahead. Give way: the blue car coming round from your right was close."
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
        "message": "The blue car had gone by and nothing else was coming round: this was the time to go."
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
     "explain": "Look right again, then go: the blue car had gone by."
    }
   ]
  },
  {
   "id": "turker-left",
   "turn": "left",
   "title": "Emerging, left turn",
   "where": "The end of Oak Grove, left on to Turker Lane",
   "instruction": "At the end of the road, turn left, please.",
   "instructAt": {
    "x": 422.1,
    "z": -405.5
   },
   "starts": [
    {
     "actor": "turker-left-car",
     "at": {
      "x": 422.1,
      "z": -405.5
     },
     "delay": 0
    }
   ],
   "endAt": {
    "x": 350,
    "z": -484.6
   },
   "quiet": [
    {
     "x": 407,
     "z": -481,
     "radius": 20
    },
    {
     "x": 438,
     "z": -484,
     "radius": 16
    }
   ],
   "place": {
    "approach": {
     "pause": {
      "kind": "stop",
      "at": {
       "x": 412.4,
       "z": -476.8
      }
     },
     "when": {
      "actor": "turker-left-car",
      "at": {
       "x": 437.6,
       "z": -484
      }
     },
     "frame": {
      "yaw": -60,
      "pitch": 30,
      "shift": 4
     },
     "state": "At the end of Oak Grove, at the edge of Turker Lane."
    },
    "clear": {
     "pause": {
      "kind": "stop",
      "at": {
       "x": 412.4,
       "z": -476.8
      }
     },
     "when": {
      "actor": "turker-left-car",
      "at": {
       "x": 375.6,
       "z": -482.3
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
        "message": "Signal left as you come to the end, so the drivers on Turker Lane know where you are going."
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
        "message": "Look right first: turning left, you join the lane of the traffic coming along Turker Lane from the right."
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
        "message": "The red car coming along Turker Lane from the right was close, in the lane you were joining. The examiner had to stop the car."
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
     "explain": "Interior and left mirrors, then signal left. Give way: the red car coming along Turker Lane from the right was close."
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
        "message": "The red car had gone by and Turker Lane was clear: this was the time to go."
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
   "id": "brompton-pull-up",
   "turn": "left",
   "title": "Pulling up on the left",
   "where": "Brompton Road, on the straight",
   "instruction": "Pull up on the left at a convenient place, please.",
   "instructAt": {
    "x": 124.9,
    "z": -400.8
   },
   "starts": [
    {
     "actor": "cyclist",
     "at": {
      "x": 124.9,
      "z": -400.8
     },
     "delay": 0
    }
   ],
   "endAt": {
    "x": 106,
    "z": -313
   },
   "selfCancel": false,
   "quiet": [
    {
     "x": 106,
     "z": -313,
     "radius": 30
    }
   ],
   "place": {
    "approach": {
     "pause": {
      "kind": "moving",
      "at": {
       "x": 113.2,
       "z": -336.9
      }
     },
     "frame": {
      "yaw": -15,
      "pitch": 28
     },
     "state": "On Brompton Road."
    },
    "stopped": {
     "pause": {
      "kind": "stop",
      "at": {
       "x": 106,
       "z": -313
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
   "id": "brompton-move-off",
   "turn": "right",
   "title": "Moving off",
   "where": "Brompton Road, from the kerb",
   "instruction": "Move off when you're ready, please.",
   "instructAt": {
    "x": 106,
    "z": -313
   },
   "starts": [
    {
     "actor": "cyclist",
     "at": {
      "x": 124.9,
      "z": -400.8
     },
     "delay": 0
    }
   ],
   "endAt": {
    "x": 95,
    "z": -279.7
   },
   "quiet": [
    {
     "x": 106,
     "z": -313,
     "radius": 34
    }
   ],
   "place": {
    "check": {
     "pause": {
      "kind": "stop",
      "at": {
       "x": 106,
       "z": -313
      }
     },
     "when": {
      "actor": "cyclist",
      "at": {
       "x": 111.2,
       "z": -333.4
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
       "x": 106,
       "z": -313
      }
     },
     "when": {
      "actor": "cyclist",
      "at": {
       "x": 94.1,
       "z": -276.9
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
   "id": "high-street-crossing",
   "title": "Pedestrian crossing",
   "where": "High Street, the signal crossing",
   "instruction": "Follow the road ahead, please.",
   "instructAt": {
    "x": -9.9,
    "z": 69.3
   },
   "starts": [
    {
     "actor": "high-street-crossing-pedestrian",
     "at": {
      "x": -9.9,
      "z": 69.3
     },
     "delay": 0
    }
   ],
   "lights": {
    "x": 12,
    "z": 137.7
   },
   "endAt": {
    "x": 19.5,
    "z": 164.6
   },
   "quiet": [
    {
     "x": 13,
     "z": 141,
     "radius": 18
    }
   ],
   "place": {
    "approach": {
     "pause": {
      "kind": "moving",
      "at": {
       "x": -4.4,
       "z": 93.6
      }
     },
     "lights": "red",
     "when": {
      "actor": "high-street-crossing-pedestrian",
      "at": {
       "x": 17,
       "z": 139.2
      }
     },
     "panel": "right",
     "frame": {
      "yaw": 0,
      "pitch": 28,
      "shift": 4
     },
     "state": "On High Street, the crossing just ahead."
    },
    "clear": {
     "pause": {
      "kind": "stop",
      "at": {
       "x": 10.4,
       "z": 132.8
      }
     },
     "lights": "red",
     "when": {
      "actor": "high-street-crossing-pedestrian",
      "at": {
       "x": 5.1,
       "z": 143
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
   "id": "east-road-roundabout",
   "turn": "left",
   "title": "Roundabout, left turn",
   "where": "High Street at the East Road roundabout, first exit, on to East Road",
   "instruction": "At the roundabout, take the first exit, please.",
   "instructAt": {
    "x": 50.7,
    "z": 412.4
   },
   "starts": [
    {
     "actor": "east-road-roundabout-car",
     "at": {
      "x": 50.7,
      "z": 412.4
     },
     "delay": 0
    }
   ],
   "endAt": {
    "x": 80.1,
    "z": 491.9
   },
   "quiet": [
    {
     "x": 37,
     "z": 490,
     "radius": 16
    },
    {
     "x": 39,
     "z": 470,
     "radius": 14
    },
    {
     "x": 16,
     "z": 496,
     "radius": 14
    }
   ],
   "place": {
    "approach": {
     "pause": {
      "kind": "stop",
      "at": {
       "x": 36.2,
       "z": 487.2
      }
     },
     "when": {
      "actor": "east-road-roundabout-car",
      "at": {
       "x": 15.8,
       "z": 495.9
      }
     },
     "frame": {
      "yaw": -60,
      "pitch": 30,
      "shift": 4
     },
     "state": "At the give way line of the East Road roundabout."
    },
    "clear": {
     "pause": {
      "kind": "stop",
      "at": {
       "x": 36.2,
       "z": 487.2
      }
     },
     "when": {
      "actor": "east-road-roundabout-car",
      "at": {
       "x": 61.6,
       "z": 495.1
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
        "message": "Signal left on the way in: you are taking the first exit, East Road."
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
        "message": "The grey car coming round the East Road roundabout from South Parade, on your right, was close, crossing your way in. The examiner had to stop the car."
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
     "explain": "Interior and left mirrors, then signal left: the first exit is East Road. Give way: the grey car coming round from South Parade, on your right, was close."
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
        "message": "The grey car had gone off up East Road and nothing more was coming round: this was the time to go."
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
     "explain": "Look right again, then go: the grey car had gone off up East Road, the way you are going."
    }
   ]
  },
  {
   "id": "link-lights",
   "title": "Traffic lights, ahead",
   "where": "East Road, the lights at The Link",
   "instruction": "Follow the road ahead, please.",
   "instructAt": {
    "x": 220.9,
    "z": 409.5
   },
   "starts": [],
   "lights": {
    "x": 219.1,
    "z": 368.2
   },
   "lightsAll": true,
   "endAt": {
    "x": 210.8,
    "z": 344.7
   },
   "quiet": [
    {
     "x": 217,
     "z": 361,
     "radius": 24
    }
   ],
   "place": {
    "approach": {
     "pause": {
      "kind": "moving",
      "at": {
       "x": 221.6,
       "z": 395
      }
     },
     "lights": "red",
     "frame": {
      "yaw": 0,
      "pitch": 44,
      "shift": -4
     },
     "state": "Approaching the lights on East Road. They are red."
    },
    "clear": {
     "pause": {
      "kind": "stop",
      "at": {
       "x": 220.4,
       "z": 374.1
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
  }
 ]
};
