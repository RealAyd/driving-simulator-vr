import type {Vec2} from '../../contracts';
import type {DecisionRoute} from '../route';
import {ABBOTSFORD_RIGHT_CAR,CURRIE_PEDESTRIAN,CYCLIST,GALA_WATER_ROUNDABOUT_CAR,GLENFIELD_RIGHT_CAR,PATON_ROUNDABOUT_CAR,STATION_BRAE_ROUNDABOUT_CAR} from './galashielsRoute1Paths';

/**
 * Galashiels, Abbotsford Road, Melrose Road and Currie Road: eight challenges on a loop from the test centre on Croft Street: right out of Thornbank Street on to Abbotsford Road, ahead at the Paton Street Roundabout, right at the Station Brae Roundabout, pulling up and moving off on Melrose Road, right out of Glenfield Crescent, someone stepping out on Currie Road, and left at the Gala Water Roundabout. Chosen from the map and the published evidence
 * (content/packs/galashiels/ROUTES.md). Scene galashiels-route-1 (OpenStreetMap). A practice route, not a confirmed test route.
 *
 * Each challenge is the finished form of one already in use (its stages as withTurnButtons and withBeforeAfter leave
 * them: one decision before and one after), placed on this route's planned way: emerge-right as burgess-hill-1/charles-right, rbt-ahead as atherton-manchester-1/wigan-roundabout, rbt-right as atherton-manchester-1/talbot-roundabout, pull-up as chingford-london-1/forest-side-pull-up, ped as chingford-london-1/station-pedestrian, rbt-left as wolverhampton-1/coseley-roundabout, move-off as chingford-london-1/forest-side-move-off.
 */
const pts=(a:readonly (readonly number[])[]):Vec2[]=>a.map(([x,z])=>({x:x!,z:z!}));

export const GALASHIELS_ROUTE_1:DecisionRoute={
 "id": "galashiels-1",
 "title": "Galashiels: Abbotsford Road, Melrose Road and Currie Road",
 "scene": "galashiels-route-1",
 "briefing": "Galashiels, Abbotsford Road, Melrose Road and Currie Road: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app's assessment, not a DVSA result.",
 "start": {
  "x": -132.52,
  "z": 98.36,
  "headingDeg": 132.3
 },
 "through": [
  {
   "x": 20,
   "z": 305
  },
  {
   "x": -46,
   "z": 281
  },
  {
   "x": -245,
   "z": -10
  },
  {
   "x": -232,
   "z": -300
  },
  {
   "x": 150,
   "z": -170
  },
  {
   "x": 349,
   "z": 49
  },
  {
   "x": 300,
   "z": 140
  },
  {
   "x": 100,
   "z": 70
  },
  {
   "x": -111,
   "z": -83
  },
  {
   "x": -245,
   "z": -10
  },
  {
   "x": -202,
   "z": 130
  },
  {
   "x": -160,
   "z": 75
  }
 ],
 "shifts": [
  {
   "from": {
    "x": -247.2,
    "z": -19.8
   },
   "to": {
    "x": -239.6,
    "z": -39.3
   },
   "left": 1.5
  },
  {
   "from": {
    "x": -227.4,
    "z": -70
   },
   "to": {
    "x": -225.9,
    "z": -72.6
   },
   "left": 1.2
  },
  {
   "from": {
    "x": -147.1,
    "z": -143.9
   },
   "to": {
    "x": -147.1,
    "z": -143.9
   },
   "left": 0.9
  },
  {
   "from": {
    "x": 151.3,
    "z": 89
   },
   "to": {
    "x": 141.4,
    "z": 87.3
   },
   "left": -0.8
  },
  {
   "from": {
    "x": -204.9,
    "z": 125.3
   },
   "to": {
    "x": -196.5,
    "z": 120.8
   },
   "left": 0.3
  },
  {
   "from": {
    "x": 159.7,
    "z": -168.9
   },
   "to": {
    "x": 181.2,
    "z": -156.1
   },
   "left": 0.5
  }
 ],
 "actors": [
    {"id":"abbotsford-right-car","name":"white car","colour":"#e5e7eb","speed":9,"path":pts(ABBOTSFORD_RIGHT_CAR)},
    {"id":"paton-roundabout-car","name":"black car","colour":"#1f2328","speed":8,"path":pts(PATON_ROUNDABOUT_CAR)},
    {"id":"station-brae-roundabout-car","name":"blue car","colour":"#2563eb","speed":8,"path":pts(STATION_BRAE_ROUNDABOUT_CAR)},
    {"id":"cyclist","name":"cyclist","colour":"#15803d","speed":6.5,"kind":"cyclist","path":pts(CYCLIST)},
    {"id":"glenfield-right-car","name":"silver car","colour":"#9ca3af","speed":9,"path":pts(GLENFIELD_RIGHT_CAR)},
    {"id":"currie-pedestrian","name":"pedestrian","colour":"#7c3aed","speed":1.3,"kind":"pedestrian","path":pts(CURRIE_PEDESTRIAN)},
    {"id":"gala-water-roundabout-car","name":"grey car","colour":"#555b63","speed":8,"path":pts(GALA_WATER_ROUNDABOUT_CAR)}
  ],
 "challenges": [
  {
   "id": "abbotsford-right",
   "turn": "right",
   "title": "Emerging, right turn",
   "where": "The end of Thornbank Street, right on to Abbotsford Road",
   "instruction": "At the end of the road, turn right, please.",
   "instructAt": {
    "x": 45.2,
    "z": 287.9
   },
   "starts": [
    {
     "actor": "abbotsford-right-car",
     "at": {
      "x": 45.2,
      "z": 287.9
     },
     "delay": 0
    }
   ],
   "endAt": {
    "x": -42.3,
    "z": 287.8
   },
   "quiet": [
    {
     "x": -3,
     "z": 329,
     "radius": 20
    },
    {
     "x": -21,
     "z": 306,
     "radius": 16
    }
   ],
   "place": {
    "approach": {
     "pause": {
      "kind": "stop",
      "at": {
       "x": 4.5,
       "z": 326.4
      }
     },
     "when": {
      "actor": "abbotsford-right-car",
      "at": {
       "x": -20.6,
       "z": 305.8
      }
     },
     "frame": {
      "yaw": -60,
      "pitch": 30,
      "shift": 4
     },
     "state": "At the end of Thornbank Street, at the edge of Abbotsford Road."
    },
    "clear": {
     "pause": {
      "kind": "stop",
      "at": {
       "x": 4.5,
       "z": 326.4
      }
     },
     "when": {
      "actor": "abbotsford-right-car",
      "at": {
       "x": 24.8,
       "z": 353.6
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
        "message": "Signal right as you come to the end, so the drivers on Abbotsford Road know where you are going."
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
        "message": "Look right first: the traffic coming along Abbotsford Road from the right is the nearest, and you cross its lane."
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
        "message": "The white car coming along Abbotsford Road from the right was close. The examiner had to stop the car."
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
     "explain": "Interior and right mirrors, then signal right. Give way: the white car coming along Abbotsford Road from the right was close."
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
        "message": "The white car had gone by and Abbotsford Road was clear: this was the time to go."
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
   "id": "paton-roundabout",
   "title": "Roundabout, ahead (second exit)",
   "where": "Braw Lads Brae at the Paton Street Roundabout, the second exit, over the bridge towards the Gala Water Roundabout",
   "instruction": "At the roundabout, take the second exit, please.",
   "instructAt": {
    "x": -262.7,
    "z": 20
   },
   "starts": [
    {
     "actor": "paton-roundabout-car",
     "at": {
      "x": -262.7,
      "z": 20
     },
     "delay": 0
    }
   ],
   "endAt": {
    "x": -220,
    "z": -81.4
   },
   "quiet": [
    {
     "x": -242,
     "z": -49,
     "radius": 16
    },
    {
     "x": -245,
     "z": -24,
     "radius": 14
    },
    {
     "x": -218,
     "z": -49,
     "radius": 14
    }
   ],
   "place": {
    "approach": {
     "pause": {
      "kind": "stop",
      "at": {
       "x": -239.5,
       "z": -41.4
      }
     },
     "when": {
      "actor": "paton-roundabout-car",
      "at": {
       "x": -217.8,
       "z": -49
      }
     },
     "frame": {
      "yaw": -60,
      "pitch": 30,
      "shift": 4
     },
     "state": "At the give way line of the Paton Street Roundabout."
    },
    "clear": {
     "pause": {
      "kind": "stop",
      "at": {
       "x": -239.5,
       "z": -41.4
      }
     },
     "when": {
      "actor": "paton-roundabout-car",
      "at": {
       "x": -257.3,
       "z": -63.4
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
        "message": "A left signal on the approach says you are taking the first exit, into Paton Street: signal left only once you are past it."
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
     "explain": "Interior mirror and no signal on the approach: you were going ahead, the second exit. Give way: the black car coming round from Huddersfield Street, on your right, was close."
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
        "message": "The black car had gone off along Paton Street and nothing else was coming round: this was the time to go."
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
     "explain": "Look right again, then go: the black car had gone off along Paton Street."
    }
   ]
  },
  {
   "id": "station-brae-roundabout",
   "turn": "right",
   "title": "Roundabout, turn right (second exit)",
   "where": "Currie Road at the Station Brae Roundabout, the second exit, on to Station Brae",
   "instruction": "At the roundabout, take the second exit, please.",
   "instructAt": {
    "x": -233.5,
    "z": -287.5
   },
   "starts": [
    {
     "actor": "station-brae-roundabout-car",
     "at": {
      "x": -233.5,
      "z": -287.5
     },
     "delay": 0
    }
   ],
   "endAt": {
    "x": -208.3,
    "z": -365.1
   },
   "quiet": [
    {
     "x": -239,
     "z": -368,
     "radius": 16
    },
    {
     "x": -232,
     "z": -335,
     "radius": 14
    },
    {
     "x": -214,
     "z": -359,
     "radius": 14
    }
   ],
   "place": {
    "approach": {
     "pause": {
      "kind": "stop",
      "at": {
       "x": -235.5,
       "z": -353
      }
     },
     "when": {
      "actor": "station-brae-roundabout-car",
      "at": {
       "x": -213.6,
       "z": -359.3
      }
     },
     "frame": {
      "yaw": -60,
      "pitch": 30,
      "shift": 4
     },
     "state": "At the give way line of the Station Brae Roundabout."
    },
    "clear": {
     "pause": {
      "kind": "stop",
      "at": {
       "x": -235.5,
       "z": -353
      }
     },
     "when": {
      "actor": "station-brae-roundabout-car",
      "at": {
       "x": -238.8,
       "z": -378.6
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
        "message": "Signal right on the approach: you are going round past one exit to Station Brae."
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
        "message": "The blue car was coming round from Station Brae, on your right, close. Give way to traffic on the roundabout. The examiner had to stop the car."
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
     "explain": "Interior and right mirrors, then signal right: you were taking the second exit. Give way: the blue car coming round from Station Brae, on your right, was close."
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
        "message": "The blue car had gone by, on round towards Ladhope Vale, and nothing else was coming round: this was the time to go."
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
     "explain": "Look right again, then go: the blue car had gone by, on round towards Ladhope Vale."
    }
   ]
  },
  {
   "id": "melrose-pull-up",
   "turn": "left",
   "title": "Pulling up on the left",
   "where": "Melrose Road, on the straight",
   "instruction": "Pull up on the left at a convenient place, please.",
   "instructAt": {
    "x": 99.8,
    "z": -205.1
   },
   "starts": [
    {
     "actor": "cyclist",
     "at": {
      "x": 99.8,
      "z": -205.1
     },
     "delay": 0
    }
   ],
   "endAt": {
    "x": 181.2,
    "z": -156.1
   },
   "selfCancel": false,
   "quiet": [
    {
     "x": 181,
     "z": -156,
     "radius": 30
    }
   ],
   "place": {
    "approach": {
     "pause": {
      "kind": "moving",
      "at": {
       "x": 159.7,
       "z": -168.9
      }
     },
     "frame": {
      "yaw": -15,
      "pitch": 28
     },
     "state": "On Melrose Road."
    },
    "stopped": {
     "pause": {
      "kind": "stop",
      "at": {
       "x": 181.2,
       "z": -156.1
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
   "id": "melrose-move-off",
   "turn": "right",
   "title": "Moving off",
   "where": "Melrose Road, from the kerb",
   "instruction": "Move off when you're ready, please.",
   "instructAt": {
    "x": 181.2,
    "z": -156.1
   },
   "starts": [
    {
     "actor": "cyclist",
     "at": {
      "x": 99.8,
      "z": -205.1
     },
     "delay": 0
    }
   ],
   "endAt": {
    "x": 211.4,
    "z": -138.4
   },
   "quiet": [
    {
     "x": 181,
     "z": -156,
     "radius": 34
    }
   ],
   "place": {
    "check": {
     "pause": {
      "kind": "stop",
      "at": {
       "x": 181.2,
       "z": -156.1
      }
     },
     "when": {
      "actor": "cyclist",
      "at": {
       "x": 162.6,
       "z": -166.1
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
       "x": 181.2,
       "z": -156.1
      }
     },
     "when": {
      "actor": "cyclist",
      "at": {
       "x": 214,
       "z": -136.8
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
   "id": "glenfield-right",
   "turn": "right",
   "title": "Emerging, right turn",
   "where": "The end of Glenfield Crescent, right on to Glenfield Road West",
   "instruction": "At the end of the road, turn right, please.",
   "instructAt": {
    "x": 354.3,
    "z": 75.5
   },
   "starts": [
    {
     "actor": "glenfield-right-car",
     "at": {
      "x": 354.3,
      "z": 75.5
     },
     "delay": 0
    }
   ],
   "endAt": {
    "x": 303.7,
    "z": 141.1
   },
   "quiet": [
    {
     "x": 357,
     "z": 154,
     "radius": 20
    },
    {
     "x": 316,
     "z": 143,
     "radius": 16
    }
   ],
   "place": {
    "approach": {
     "pause": {
      "kind": "stop",
      "at": {
       "x": 361.2,
       "z": 146.9
      }
     },
     "when": {
      "actor": "glenfield-right-car",
      "at": {
       "x": 316,
       "z": 143.3
      }
     },
     "frame": {
      "yaw": -60,
      "pitch": 30,
      "shift": 4
     },
     "state": "At the end of Glenfield Crescent, at the edge of Glenfield Road West."
    },
    "clear": {
     "pause": {
      "kind": "stop",
      "at": {
       "x": 361.2,
       "z": 146.9
      }
     },
     "when": {
      "actor": "glenfield-right-car",
      "at": {
       "x": 373.3,
       "z": 164.3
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
        "message": "Signal right as you come to the end, so the drivers on Glenfield Road West know where you are going."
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
        "message": "Look right first: the traffic coming along Glenfield Road West from the right is the nearest, and you cross its lane."
       }
      },
      {
       "kind": "unsafe",
       "id": "pulled-out",
       "action": "go",
       "fault": {
        "level": "dangerous",
        "heading": "Junctions - observation",
        "title": "Pulled out in front of the silver car",
        "message": "The silver car coming along Glenfield Road West from the right was close. The examiner had to stop the car."
       }
      },
      {
       "kind": "distractor",
       "id": "creep",
       "action": "creep",
       "fault": {
        "level": "serious",
        "heading": "Junctions - observation",
        "title": "Crept out into the silver car's way",
        "message": "The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the silver car's way."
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
     "explain": "Interior and right mirrors, then signal right. Give way: the silver car coming along Glenfield Road West from the right was close."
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
        "message": "Your last look right was before the silver car went by. Look right again just before you go."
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
        "message": "The silver car had gone by and Glenfield Road West was clear: this was the time to go."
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
     "explain": "Look right and left again, then go: the silver car had gone by."
    }
   ]
  },
  {
   "id": "currie-pedestrian",
   "title": "Pedestrian stepping out",
   "where": "Currie Road, someone stepping out",
   "instruction": "Follow the road ahead, please.",
   "instructAt": {
    "x": 131.8,
    "z": 85.1
   },
   "starts": [
    {
     "actor": "currie-pedestrian",
     "at": {
      "x": 131.8,
      "z": 85.1
     },
     "delay": 0
    }
   ],
   "endAt": {
    "x": 32.1,
    "z": 26.1
   },
   "quiet": [
    {
     "x": 78,
     "z": 52,
     "radius": 24
    }
   ],
   "place": {
    "approach": {
     "pause": {
      "kind": "moving",
      "at": {
       "x": 110.3,
       "z": 70.4
      }
     },
     "when": {
      "actor": "currie-pedestrian",
      "at": {
       "x": 74.6,
       "z": 42.6
      }
     },
     "frame": {
      "yaw": 0,
      "pitch": 28,
      "shift": -4
     },
     "state": "On Currie Road."
    },
    "held": {
     "pause": {
      "kind": "stop",
      "at": {
       "x": 84.4,
       "z": 55.3
      }
     },
     "when": {
      "actor": "currie-pedestrian",
      "at": {
       "x": 68.4,
       "z": 52.8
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
   "id": "gala-water-roundabout",
   "turn": "left",
   "title": "Roundabout, left turn",
   "where": "Currie Road at the Gala Water Roundabout, first exit, over the bridge",
   "instruction": "At the roundabout, take the first exit, please.",
   "instructAt": {
    "x": -117.7,
    "z": -90.7
   },
   "starts": [
    {
     "actor": "gala-water-roundabout-car",
     "at": {
      "x": -117.7,
      "z": -90.7
     },
     "delay": 0
    }
   ],
   "endAt": {
    "x": -186.4,
    "z": -122.7
   },
   "quiet": [
    {
     "x": -155,
     "z": -147,
     "radius": 16
    },
    {
     "x": -142,
     "z": -132,
     "radius": 14
    },
    {
     "x": -182,
     "z": -176,
     "radius": 14
    },
    {
     "x": -151,
     "z": -167,
     "radius": 14
    }
   ],
   "place": {
    "approach": {
     "pause": {
      "kind": "stop",
      "at": {
       "x": -150.7,
       "z": -146.9
      }
     },
     "when": {
      "actor": "gala-water-roundabout-car",
      "at": {
       "x": -151.5,
       "z": -167.5
      }
     },
     "frame": {
      "yaw": -60,
      "pitch": 30,
      "shift": 4
     },
     "state": "At the give way line of the Gala Water Roundabout."
    },
    "clear": {
     "pause": {
      "kind": "stop",
      "at": {
       "x": -150.7,
       "z": -146.9
      }
     },
     "when": {
      "actor": "gala-water-roundabout-car",
      "at": {
       "x": -176.2,
       "z": -136.1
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
        "message": "Signal left on the way in: you are taking the first exit, the A7."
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
        "message": "The grey car coming round the Gala Water Roundabout from Currie Road north, on your right, was close, crossing your way in. The examiner had to stop the car."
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
     "explain": "Interior and left mirrors, then signal left: the first exit is the A7. Give way: the grey car coming round from Currie Road north, on your right, was close."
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
        "message": "The grey car had gone off up the A7 and nothing more was coming round: this was the time to go."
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
     "explain": "Look right again, then go: the grey car had gone off up the A7, the way you are going."
    }
   ]
  }
 ]
};
