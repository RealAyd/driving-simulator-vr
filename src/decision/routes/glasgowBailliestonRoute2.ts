import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {ABERDALGIE_CAR,BOGBAIN_CAR,LIGHTS_CYCLIST,ONCOMING_CAR,PARKWAY_CAR,PASS_CAR} from './glasgowBailliestonRoute2Paths';

/**
 * Glasgow (Baillieston), Easterhouse and Westerhouse Road: eight challenges from the test centre on Parkway Court: left
 * out on to Springhill Parkway with a car going past in the far lane, left at the Easterhouse Road lights behind a
 * cyclist, pulling up and moving off on Westerhouse Road, left into Bogbain Road past a car waiting to turn, right at
 * the end of Baldinnie Road, right at the Easterhouse Road lights across an oncoming car, and right into Parkway Court
 * with someone crossing it. Chosen from the map and the published evidence (content/packs/glasgow-baillieston/ROUTES.md).
 * Scene glasgow-baillieston-route-2 (OpenStreetMap). A practice route, not a confirmed test route.
 */
const pts=(a:readonly (readonly number[])[]):Vec2[]=>a.map(([x,z])=>({x:x!,z:z!}));
const p=(x:number,z:number):Vec2=>({x,z});

const MIRRORS_FIRST:Fault={level:'minor',heading:'Use of mirrors - signalling',title:'Signalled before the mirrors',
  message:'Mirrors first, then signal: you need to know who your signal is for.'};
const HORN:Fault={level:'feedback',heading:'Use of horn',title:'Horn not needed',
  message:'Use the horn only to warn others of your presence when they may not have seen you.'};
const WRONG_LEFT:Fault={level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
  message:'You are turning left: a right signal tells everyone you are going the other way.'};
const WRONG_RIGHT:Fault={level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
  message:'You are turning right: a left signal tells everyone you are going the other way.'};
const PED_HORN:Fault={level:'serious',heading:'Use of horn',title:'Horn at a pedestrian',
  message:'Never sound the horn at someone crossing: it can startle them in the road.'};
const RED_SLOW:Fault={level:'minor',heading:'Use of mirrors - change speed',title:'Slowed before the mirror',
  message:'Check the interior mirror before you slow down: you need to know how close the traffic behind is.'};

/** One decision before and one after at each challenge (the owner's rule, beforeAfter.ts), the first on the move unless
 * the hazard is in view only at the line, or the moment is set by where the car waits. */
const BEFORE:Record<string,BeforeMerge>={
  'springhill-lights':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(461.5,394.5)},lights:'red',frame:{yaw:0,pitch:40,shift:-3},
    state:'On Springhill Parkway, the Easterhouse Road lights ahead, at red, a cyclist waiting at the line.'}},
  // (At the line: the hedges on the corner hide Aberdalgie Road to the left until there.)
  'baldinnie-right':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(221.8,-29.8)},when:{actor:'aberdalgie-car',at:p(216.1,-45.0)},frame:{yaw:-40,pitch:40,shift:-4},
    state:'At the end of Baldinnie Road.'}},
  // (In the junction: waiting to turn, with the oncoming car in view.)
  'easterhouse-right':{first:'approach',second:'centre',place:{pause:{kind:'moving',at:p(504.4,390.9)},when:{actor:'oncoming-car',at:p(508.2,448.2)},frame:{yaw:0,pitch:44,shift:-4},
    state:'On Easterhouse Road off the bridge, the lights ahead on green.'}},
  // (Where the car waits: turning into Parkway Court, the person crossing its end in view.)
  'parkway-court-right':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(197.7,478.8)},when:{actor:'court-pedestrian',at:p(185.3,468.6)},frame:{yaw:-10,pitch:34,shift:-2},
    state:'On Springhill Parkway, turning right into Parkway Court. Someone is crossing its end.'}}
};

export const GLASGOW_BAILLIESTON_ROUTE_2:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'glasgow-baillieston-2',
  title:'Glasgow (Baillieston): Easterhouse and Westerhouse Road',
  scene:'glasgow-baillieston-route-2',
  briefing:'Glasgow (Baillieston), Easterhouse and Westerhouse Road: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:195.4,z:421.0,headingDeg:180},
  // Parkway Court, Springhill Parkway east to its roundabout and on to the Easterhouse Road lights, Easterhouse Road north
  // over the M8, Westerhouse Road west, Bogbain Road, Wardie Road, Baldinnie Road, Aberdalgie Road, Easterhouse Road back
  // south over the M8 to the lights, Springhill Parkway west, and Parkway Court.
  through:pts([[250,485],[450,390],[507,200],[530,60],[505,-270],[300,-365],[0,-436],[-140,-466],[-230,-430],[-260,-370],[-230,-310],[-168,-230],[-190,-150],[-50,-27],[104,43],[227,-33],[387,92],[507,200],[450,400],[300,478],[200,480],[195,430],[200,385]]),
  shifts:[
    // Into the roundabout at Springhill Parkway's east end: out from the bollard on its splitter.
    {from:p(257.8,481.2),to:p(266.0,481.9),left:.5},
    // Off the roundabout on the way back, a tight left between the pavement's corner and the bollard on Springhill
    // Parkway's splitter: wide round the ring (toward the island), then to the left of the way off.
    {from:p(264.0,483.7),to:p(257.6,483.4),left:1.2},
    // Pulled in to the kerb on Westerhouse Road, past the bus stop.
    {from:p(346,-355.1),to:p(339.7,-356.5),left:.35}
  ],
  // Lochend Road off Westerhouse Road: a bus turning into it across the car's way stopped half round for the car, its tail in the car's lane.
  clear:[{x:-72,z:-455,radius:18,from:p(146.7,-399.8),to:p(-113.4,-458.4)}],
  actors:[
    {id:'parkway-car',name:'silver car',colour:'#9ca3af',speed:9,path:pts(PARKWAY_CAR)},
    {id:'lights-cyclist',name:'cyclist',colour:'#15803d',speed:5,kind:'cyclist',waits:true,path:pts(LIGHTS_CYCLIST)},
    {id:'pass-car',name:'blue car',colour:'#1e3a8a',speed:9,path:pts(PASS_CAR)},
    {id:'bogbain-car',name:'red car',colour:'#dc2626',speed:6,waits:true,yields:true,path:pts(BOGBAIN_CAR),
      signals:[{from:p(-224.0,-487.2),to:p(-211.6,-473.0),side:'right'}]},
    {id:'aberdalgie-car',name:'white car',colour:'#e5e7eb',speed:9,path:pts(ABERDALGIE_CAR)},
    {id:'oncoming-car',name:'black car',colour:'#1f2328',speed:8,path:pts(ONCOMING_CAR)},
    // Along Springhill Parkway's pavement, across the end of Parkway Court from east to west.
    {id:'court-pedestrian',name:'pedestrian',colour:'#7c3aed',speed:1.3,kind:'pedestrian',waits:true,path:pts([[194.6,470.0],[192.6,469.7],[190.6,469.4],[188.6,469.1],[186.6,468.8],[185.3,468.6],[183.3,468.3],[181.3,468.0],[178.8,467.6]])}
  ],
  challenges:[
    {
      id:'leave-test-centre',
      turn:'left',
      title:'Leaving the test centre: emerging, left turn',
      where:'The end of Parkway Court, left on to Springhill Parkway',
      instruction:'When you\'re ready, drive out of the test centre and turn left, please.',
      instructAt:p(195.4,421.0),
      starts:[{actor:'parkway-car',at:p(195.4,421.0),delay:3}],
      endAt:p(223.2,477.3),
      quiet:[{x:188,z:478,radius:16},{x:215,z:481,radius:24},{x:160,z:480,radius:20}],
      place:{
        approach:{pause:{kind:'moving',at:p(191.0,441.4)},frame:{yaw:0,pitch:22},state:'Driving down Parkway Court to Springhill Parkway.'},
        line:{pause:{kind:'stop',at:p(188.3,468.1)},when:{actor:'parkway-car',at:p(205.3,479.1)},frame:{yaw:30,pitch:30},state:'At the end of Parkway Court.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left as you come to the end, so the drivers on Springhill Parkway know where you are going.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left'],['mirror-left','mirror-interior','signal-left']],
          next:{then:'line'},
          explain:'Interior and left mirrors, then signal left.'
        },
        {
          id:'line',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:[],
          rules:[
            {kind:'required',id:'look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look right',
              message:'Look right before you go: the traffic in the lane you join, the near lane of Springhill Parkway, comes from the right.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Gave way when there was no need',
              message:'The silver car coming from the left was going straight on in the far lane, not turning across you. Nothing was coming from the right: there was no one to give way to.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'feedback',heading:'Progress - undue hesitation',title:'Crept when it was clear',
              message:'The way was clear: there was nothing to creep out for. Go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look both ways, then go: nothing was coming from the right, and the silver car from the left was going straight on in the far lane, past you.'
        }
      ]
    },
    {
      id:'springhill-lights',
      turn:'left',
      title:'Traffic lights, left turn, a cyclist ahead',
      where:'Springhill Parkway at the Easterhouse Road lights, left on to Easterhouse Road',
      instruction:'At the traffic lights, turn left, please.',
      instructAt:p(406.3,372.1),
      starts:[{actor:'lights-cyclist',at:p(483.9,403.6),delay:4}],
      lights:p(496.0,407.6),lightsAll:true,
      endAt:p(500.7,384.8),
      // The junction, the Springhill Parkway approach, and Easterhouse Road up to the bridge.
      quiet:[{x:503,z:410,radius:20},{x:470,z:398,radius:18},{x:500,z:380,radius:20},{x:520,z:440,radius:22}],
      place:{
        approach:{pause:{kind:'moving',at:p(434.2,382.5)},lights:'red',frame:{yaw:0,pitch:24},state:'On Springhill Parkway, the Easterhouse Road lights ahead, at red.'},
        line:{pause:{kind:'stop',at:p(491.5,406.9)},lights:'red',frame:{yaw:0,pitch:28},state:'Stopped at the stop line, behind the cyclist.'},
        clear:{pause:{kind:'stop',at:p(491.5,406.9)},when:{actor:'lights-cyclist',at:p(500.7,384.8)},frame:{yaw:-10,pitch:28},state:'At the stop line. The lights have turned green.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','slow-down','speed-up','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirror-before-slowing',action:'slow-down',needs:['mirror-interior'],fault:RED_SLOW},
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left on the approach, so the drivers behind and the cyclist know you are turning into Easterhouse Road.'}},
            {kind:'required',id:'no-slowing',anyOf:['slow-down','give-way'],fault:{level:'serious',heading:'Response to signals - traffic lights',title:'Did not slow for the red light',
              message:'The lights were red, with a cyclist waiting at the line. Slow down in good time to stop behind them.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Sped up at a red light',
              message:'The lights were red with a cyclist waiting at the line. Speeding up closes on them and on the traffic crossing in front.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left','slow-down'],['mirror-interior','mirror-left','slow-down','signal-left']],
          next:{then:'line'},
          explain:'Interior and left mirrors, signal left, then slow down: the lights were red, a cyclist waiting at the line.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-left','give-way','go','horn'],
          neutral:['look-right','look-left','mirror-left'],
          rules:[
            {kind:'unsafe',id:'red-light',action:'go',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Went through a red light',
              message:'The lights were red, with a cyclist in front of you. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['give-way'],['mirror-left','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait at the line: the lights were red.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-left','give-way','go'],
          rules:[
            {kind:'required',id:'check-left',anyOf:['look-left','mirror-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check to the left before turning',
              message:'Before you turn left, check the left mirror and into Easterhouse Road: the cyclist is turning the same way, just ahead.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited at a green light',
              message:'The lights were green and the cyclist was well up Easterhouse Road: this was the time to go, keeping well back from them.'}}
          ],
          accepted:[['mirror-left','look-left','go'],['look-left','go'],['mirror-left','look-right','look-left','go']],
          next:{go:'done'},
          explain:'Left mirror and a look into Easterhouse Road, then go: the lights were green and the cyclist had moved off ahead. Give them room up the bridge.'
        }
      ]
    },
    {
      id:'westerhouse-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Westerhouse Road, past Easterhouse Road',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(409.5,-340.8),
      starts:[],
      selfCancel:false,
      endAt:p(339.7,-356.5),
      quiet:[{x:340,z:-356,radius:40},{x:373,z:-349,radius:30}],
      place:{
        approach:{pause:{kind:'moving',at:p(368.8,-349.9)},frame:{yaw:-15,pitch:28},state:'On Westerhouse Road.'},
        stopped:{pause:{kind:'stop',at:p(339.7,-356.5)},frame:{yaw:20,pitch:30},state:'Stopped at the side of the road.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','signal-left','signal-right','stop-at-junction','stop-past-junction'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal to pull in',
              message:'Signal left before you pull in, so anyone behind knows you are stopping.'}},
            {kind:'required',id:'place',anyOf:['stop-past-junction'],fault:{level:'serious',heading:'Normal stops',title:'No safe place chosen',
              message:'Choose where to stop before you pull in: on the straight, well clear of junctions and driveways.'}},
            {kind:'distractor',id:'at-junction',action:'stop-at-junction',fault:{level:'serious',heading:'Normal stops',title:'Stopped at a junction',
              message:'Never stop within 10 metres of a junction: drivers coming out of Errogie Street could not see past you.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A right signal says you are turning right: to pull in on the left, signal left.'}}
          ],
          accepted:[['mirror-interior','mirror-left','stop-past-junction','signal-left'],['stop-past-junction','mirror-interior','mirror-left','signal-left']],
          next:{then:'stopped'},
          explain:'Choose a place on the straight, clear of junctions; mirrors, then signal left.'
        },
        {
          id:'stopped',safe:'approach',
          buttons:['handbrake','neutral','signal-off','hazards','horn'],
          rules:[
            {kind:'required',id:'handbrake',anyOf:['handbrake'],fault:{level:'minor',heading:'Control - parking brake',title:'Handbrake not on',
              message:'Put the handbrake on when you stop: the car must not roll.'}},
            {kind:'required',id:'neutral',anyOf:['neutral'],fault:{level:'minor',heading:'Control - gears',title:'Left in gear',
              message:'Select neutral once the handbrake is on.'}},
            {kind:'required',id:'cancel',anyOf:['signal-off'],fault:{level:'minor',heading:'Signals - correctly',title:'Signal left on',
              message:'Cancel the signal once you have stopped: left on, others may wait, thinking you are about to turn.'}},
            {kind:'before',id:'handbrake-first',action:'neutral',needs:['handbrake'],fault:{level:'minor',heading:'Control - parking brake',title:'Neutral before the handbrake',
              message:'Handbrake first, then neutral: in that order the car cannot roll.'}},
            {kind:'distractor',id:'hazards',action:'hazards',fault:{level:'feedback',heading:'Signals - correctly',title:'Hazard lights not needed',
              message:'Hazard lights are for warning of a hazard or an obstruction, not for a normal stop at the kerb.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['handbrake','neutral','signal-off'],['handbrake','signal-off','neutral'],['signal-off','handbrake','neutral']],
          next:{then:'done'},
          explain:'Handbrake on, neutral, and cancel the signal.'
        }
      ]
    },
    {
      id:'westerhouse-move-off',
      turn:'right',
      title:'Moving off',
      where:'Westerhouse Road, from the side of the road',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(339.7,-356.5),
      starts:[{actor:'pass-car',at:p(339.7,-356.5),delay:0}],
      endAt:p(316.4,-361.7),
      // (And the side roads on along Westerhouse Road to Bogbain Road, kept clear until the car is there: with traffic,
      // cars pulling out of Dubton Street and Aberdalgie Road came within touching distance of it.)
      quietUntil:p(-156.6,-468.2),
      quiet:[{x:340,z:-356,radius:40},{x:373,z:-349,radius:30},{x:300,z:-366,radius:24},{x:266,z:-370,radius:18},{x:154,z:-404,radius:20},{x:57,z:-420,radius:22}],
      place:{
        check:{pause:{kind:'stop',at:p(339.7,-356.5)},when:{actor:'pass-car',at:p(357.8,-355.2)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the side of the road.'},
        clear:{pause:{kind:'stop',at:p(339.7,-356.5)},when:{actor:'pass-car',at:p(316.4,-361.7)},frame:{yaw:-170,pitch:26},
          state:'Still stopped at the side of the road.'}
      },
      stages:[
        {
          id:'check',safe:'wait',go:'go',wait:'give-way',
          buttons:['mirror-interior','mirror-right','blind-spot-right','signal-right','signal-left','give-way','go'],
          neutral:['signal-right'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['mirror-right','blind-spot-right'],any:true,fault:{level:'minor',heading:'Move off - safety',title:'Waited without looking',
              message:'Waiting was right, but check the mirror and blind spot first so you know what you are waiting for.'}},
            {kind:'unsafe',id:'pulled-into-car',action:'go',fault:{level:'dangerous',heading:'Move off - safety',title:'Moved off into the blue car',
              message:'The blue car was just behind you, pulling out to come past. Let it go by before you move off. The examiner had to stop the car.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'You are moving off to the right, away from the kerb: a left signal misleads the driver behind.'}}
          ],
          accepted:[['mirror-interior','mirror-right','signal-right','blind-spot-right','give-way'],['mirror-interior','mirror-right','give-way'],['mirror-right','blind-spot-right','give-way'],['mirror-interior','mirror-right','blind-spot-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Mirrors, signal and blind spot, then wait: the blue car was coming past.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['mirror-interior','mirror-right','blind-spot-right','signal-right','give-way','go'],
          neutral:['mirror-interior','signal-right'],
          rules:[
            {kind:'required',id:'fresh-blind-spot',anyOf:['blind-spot-right'],when:'go',fault:{level:'serious',heading:'Move off - safety',title:'No blind spot check before moving off',
              message:'Look over your right shoulder just before you move off: a cyclist or a motorcyclist can be there, out of the mirror\'s view.'}},
            {kind:'before',id:'mirror-first',action:'go',needs:['mirror-right'],fault:{level:'minor',heading:'Move off - safety',title:'No right mirror',
              message:'Check the right mirror as well as your blind spot before moving off.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe chance to move off',
              message:'The blue car had gone by, on along Westerhouse Road, and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the blue car had gone by.'
        }
      ]
    },
    {
      id:'bogbain-left',
      turn:'left',
      title:'Left turn, a car waiting opposite',
      where:'Westerhouse Road, left into Bogbain Road',
      instruction:'Take the next road on the left, please.',
      instructAt:p(-112.7,-458.3),
      starts:[{actor:'bogbain-car',at:p(-214.4,-461.5),delay:1.5}],
      endAt:p(-218.1,-447.2),
      quiet:[{x:-211,z:-482,radius:20},{x:-240,z:-488,radius:22},{x:-215,z:-455,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(-185.3,-474.7)},frame:{yaw:-5,pitch:30,shift:-2},
          state:'On Westerhouse Road, Bogbain Road just ahead on the left. A car coming the other way is waiting to turn right into it.'}
      },
      stages:[
        {
          id:'approach',safe:'go',go:'go',wait:'give-way',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','look-right','look-left','give-way','go','flash-lights'],
          neutral:['mirror-right','look-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left in good time, so the drivers behind and the red car waiting to turn know where you are going.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT},
            {kind:'required',id:'check-turn',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look into Bogbain Road',
              message:'Look into Bogbain Road, the way you are turning, before you go: someone may be crossing its end.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Gave way when there was no need',
              message:'The red car waiting to turn right into Bogbain Road has to give way to you: you are coming the other way, turning left. Stopping for it holds up everyone behind and leaves it unsure what you are doing.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights means only "I am here". The red car may read it as an invitation to turn across you.'}}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left','look-left','go'],['mirror-interior','mirror-left','signal-left','look-right','look-left','go']],
          next:{go:'done'},
          explain:'Interior and left mirrors, signal left, look into Bogbain Road, then go: the red car waiting to turn right across your way gives way to you.'
        }
      ]
    },
    {
      id:'baldinnie-right',
      turn:'right',
      title:'Emerging right',
      where:'The end of Baldinnie Road, right on to Aberdalgie Road',
      instruction:'At the end of the road, turn right, please.',
      instructAt:p(197.1,0.3),
      starts:[{actor:'aberdalgie-car',at:p(149.9,30),delay:0}],
      endAt:p(248.7,-13.1),
      // (And Aberdalgie Road on to Easterhouse Road, kept clear until the car is out on it: with traffic, cars pulling
      // out of the side roads came within touching distance, and a bus held the car at the end for over a minute.)
      quietUntil:p(519.0,173.3),
      quiet:[{x:227,z:-33,radius:20},{x:200,z:-58,radius:24},{x:255,z:-8,radius:22},{x:290,z:24,radius:22},{x:352,z:72,radius:22},{x:420,z:104,radius:22},{x:480,z:118,radius:22},{x:525,z:127,radius:26},{x:530,z:70,radius:24},{x:512,z:190,radius:24}],
      place:{
        approach:{pause:{kind:'moving',at:p(209.0,-13.1)},frame:{yaw:0,pitch:22},state:'On Baldinnie Road, the end of the road ahead.'},
        line:{pause:{kind:'stop',at:p(221.8,-29.8)},when:{actor:'aberdalgie-car',at:p(216.1,-45.0)},frame:{yaw:-40,pitch:28},state:'At the end of Baldinnie Road.'},
        clear:{pause:{kind:'stop',at:p(221.8,-29.8)},when:{actor:'aberdalgie-car',at:p(250.9,-11.1)},frame:{yaw:30,pitch:28},state:'Still at the end of Baldinnie Road.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left','speed-up'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right on the way to the line, so the traffic on Aberdalgie Road knows where you are going.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up to the junction',
              message:'Come to the end of the road at a speed you can stop from at the line: you cannot yet see along Aberdalgie Road.'}}
          ],
          accepted:[['mirror-interior','mirror-right','signal-right'],['mirror-right','mirror-interior','signal-right']],
          next:{then:'line'},
          explain:'Interior and right mirrors, then signal right.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:[],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right','look-left'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking both ways',
              message:'Look both ways first: turning right, you cross the traffic from the right and join the traffic from the left.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the white car',
              message:'The white car coming along Aberdalgie Road from the left was close, in the lane you were joining. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the white car\'s way',
              message:'You could already see along Aberdalgie Road: creeping forward only puts the front of the car into the white car\'s way.'}}
          ],
          accepted:[['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the white car coming along Aberdalgie Road from the left was close, in the lane you were joining.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look right before going',
              message:'Look right again before you go: you cross the traffic from the right first.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The white car had gone by and nothing more was coming either way: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look both ways again, then go: the white car had gone by, on along Aberdalgie Road.'
        }
      ]
    },
    {
      id:'easterhouse-right',
      turn:'right',
      title:'Traffic lights, right turn',
      where:'Easterhouse Road at the Springhill Parkway lights, right into Springhill Parkway',
      instruction:'At the traffic lights, turn right, please.',
      instructAt:p(497.5,337.8),
      // (Set going as the car comes up to the lights. Asked about 38 m short of where the two would meet, it is still 8 m short of there as the car
      // stops in the junction to wait.)
      starts:[{actor:'oncoming-car',at:p(497.5,337.8),delay:0}],
      lights:p(504.6,401.2),
      endAt:p(477.8,408.9),
      // (And Springhill Parkway on round its roundabout to Parkway Court, kept clear until the car is off the
      // roundabout: held on the ring by traffic, the car took the tight way off it on to the pavement's corner.)
      quietUntil:p(240.3,481.5),
      quiet:[{x:505,z:410,radius:20},{x:515,z:470,radius:28},{x:500,z:380,radius:18},{x:470,z:404,radius:16},{x:385,z:385,radius:24},{x:330,z:440,radius:28},{x:286,z:485,radius:32},{x:507,z:436,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(501.5,366.9)},frame:{yaw:0,pitch:20},state:'On Easterhouse Road off the bridge, the lights ahead on green.'},
        centre:{pause:{kind:'stop',at:p(505.6,406.9)},when:{actor:'oncoming-car',at:p(507.5,446.4)},frame:{yaw:0,pitch:32},
          state:'Waiting in the junction to turn right. The lights are green.'},
        clear:{pause:{kind:'stop',at:p(505.6,406.9)},when:{actor:'oncoming-car',at:p(498.8,379.1)},frame:{yaw:-40,pitch:32},
          state:'Still waiting in the junction.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left','position-right'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right in good time so the drivers behind and coming the other way know you are turning.'}},
            {kind:'before',id:'signal-before-position',action:'position-right',needs:['signal-right'],fault:{level:'minor',heading:'Signals - timed',title:'Moved over before signalling',
              message:'Mirrors, signal, then position: signal before you move over.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT}
          ],
          accepted:[['mirror-interior','mirror-right','signal-right'],['mirror-right','mirror-interior','signal-right']],
          next:{then:'centre'},
          explain:'Interior and right mirrors, then signal right.'
        },
        {
          id:'centre',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-right','give-way','go','flash-lights'],
          neutral:['look-right','look-left','mirror-right'],
          rules:[
            {kind:'unsafe',id:'turned-across',action:'go',fault:{level:'dangerous',heading:'Judgement - crossing',title:'Turned across the oncoming car',
              message:'Green does not give you priority over oncoming traffic going ahead. The black car coming up Easterhouse Road towards you was a few seconds away. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights means only "I am here". Others may read it as an invitation, and nobody should act on it.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait in the junction: the black car coming up Easterhouse Road towards you was going ahead, and it has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Springhill Parkway',
              message:'Before you turn, look into Springhill Parkway (on your right): someone may be crossing its mouth.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The black car had gone by and nothing more was coming the other way: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go'],['look-right','look-left','go']],
          next:{go:'done'},
          explain:'Look into Springhill Parkway, then go: the black car had gone by.'
        }
      ]
    },
    {
      id:'parkway-court-right',
      turn:'right',
      title:'Right turn, someone crossing the side road',
      where:'Springhill Parkway, right into Parkway Court',
      instruction:'Take the next road on the right, please.',
      instructAt:p(240.3,481.5),
      starts:[{actor:'court-pedestrian',at:p(240.3,481.5),delay:0}],
      endAt:p(189.4,441.4),
      quiet:[{x:188,z:475,radius:16},{x:160,z:482,radius:22},{x:215,z:481,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(228.8,480.4)},frame:{yaw:0,pitch:22},state:'On Springhill Parkway, Parkway Court ahead on the right.'},
        centre:{pause:{kind:'stop',at:p(197.7,478.8)},when:{actor:'court-pedestrian',at:p(185.3,468.6)},frame:{yaw:-10,pitch:32},state:'Stopped on Springhill Parkway, short of the turn.'},
        clear:{pause:{kind:'stop',at:p(197.7,478.8)},when:{actor:'court-pedestrian',at:p(178.8,467.6)},frame:{yaw:-30,pitch:32},state:'Still stopped, short of the turn.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left','speed-up','horn'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right in good time, so the drivers behind and the person crossing know where you are going.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up into the turn',
              message:'Take a turn at a speed you can stop from: someone was crossing the end of Parkway Court.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['mirror-interior','mirror-right','signal-right'],['mirror-right','mirror-interior','signal-right']],
          next:{then:'centre'},
          explain:'Interior and right mirrors, then signal right.'
        },
        {
          id:'centre',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-right','give-way','go','horn'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking',
              message:'Look into Parkway Court, the way you are turning, first, so you know who you are waiting for.'}},
            {kind:'unsafe',id:'pedestrian',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Turned in at someone crossing',
              message:'Someone was crossing the end of Parkway Court, in the lane you were turning into. People already crossing a road you turn into have priority. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:PED_HORN}
          ],
          accepted:[['look-right','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: someone was crossing the end of Parkway Court, in the lane you were turning into.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['mirror-right','look-left'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Parkway Court',
              message:'Before you turn, look into Parkway Court again: is anyone else stepping out?'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited with the way clear',
              message:'The pedestrian was across, on the far pavement, and nothing was coming the other way: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go'],['look-right','look-left','go']],
          next:{go:'done'},
          explain:'Look into Parkway Court again, then turn: the pedestrian was across.'
        }
      ]
    }
  ]
},BEFORE));
