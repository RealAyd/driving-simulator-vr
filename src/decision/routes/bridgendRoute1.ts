import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {ANGEL_CAR,CYCLIST,ONCOMING_CAR,PARK_CAR,PARK_PEDESTRIAN,WESTFIELD_PEDESTRIAN} from './bridgendRoute1Paths';

/**
 * Bridgend, Park Street and Bradfield Road: eight challenges on a loop from Stryd y Dwr by the test centre: left at the lights out of Stryd y Dwr on to Angel Street, pulling up and moving off on Park Street, right off Park Street into Heol Y Nant across oncoming traffic, right off Bradfield Road into Westfield Avenue with someone crossing its mouth, left out of St. Leonard's Road on to Park Street, someone stepping out on Park Street, and right at the lights into Stryd y Dwr across oncoming traffic. Chosen from the map and the published evidence (content/packs/bridgend/ROUTES.md). Scene bridgend-route-1
 * (OpenStreetMap). A practice route, not a confirmed test route.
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
  message:'Sounding the horn at someone crossing can startle them into a fall. Wait for them to cross.'};

/** One decision before and one after at each challenge (the owner's rule, beforeAfter.ts). */
const BEFORE:Record<string,BeforeMerge>={
  'stryd-lights':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(392.2,99.0)},lights:'red',frame:{yaw:0,pitch:44,shift:-4},
    state:'Approaching the lights on Stryd y Dwr. They are red.'}},
  'nant-right':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(-420.9,-22.3)},when:{actor:'oncoming-car',at:p(-467.3,-39.1)},frame:{yaw:-10,pitch:40,shift:-4},
    state:'Waiting on Park Street to turn right into Heol Y Nant.'}},
  'westfield-right':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(-145.9,-215.1)},when:{actor:'westfield-pedestrian',at:p(-141.2,-206.2)},frame:{yaw:-20,pitch:40,shift:-4},
    state:'Waiting on Bradfield Road to turn right into Westfield Avenue.'}},
  'leonard-left':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-114.0,49.7)},when:{actor:'park-car',at:p(-144.9,50.6)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the end of St. Leonard\'s Road, at the edge of Park Street.'}},
  'angel-lights':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(425.2,89.4)},when:{actor:'angel-car',at:p(441.5,131.4)},frame:{yaw:0,pitch:32,shift:-4},
    state:'Waiting in the junction to turn right into Stryd y Dwr. The lights are green.'}}
};

export const BRIDGEND_ROUTE_1:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'bridgend-1',
  title:'Bridgend: Park Street and Bradfield Road',
  scene:'bridgend-route-1',
  briefing:'Bridgend, Park Street and Bradfield Road: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:374.35,z:101.04,headingDeg:83.48},
  through:pts([[391.0,15.0],[200.0,-26.0],[-200.0,39.0],[-430.0,-80.0],[-300.0,-150.0],[-125.0,-168.0],[-136.0,-110.0],[-131.0,-14.0],[100.0,22.0],[391.0,15.0],[375.0,102.0]]),
  // (Pulled in to the kerb on Park Street; and kept 0.9 m right round the tight left corner from West Road into
  // St. Leonard's Road, where the planned way's inside wheels crossed the pavement.)
  shifts:[{from:p(42.4,43.9),to:p(15.7,52.1),left:.5},{from:p(-145.2,-105.9),to:p(-156.1,-82.8),left:-.9}],
  actors:[
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    {id:'oncoming-car',name:'red car',colour:'#b91c1c',speed:10,path:pts(ONCOMING_CAR)},
    {id:'westfield-pedestrian',name:'pedestrian',colour:'#1e3a8a',speed:1.3,kind:'pedestrian',waits:true,path:pts(WESTFIELD_PEDESTRIAN)},
    {id:'park-car',name:'white car',colour:'#f1f5f9',speed:8,path:pts(PARK_CAR)},
    {id:'park-pedestrian',name:'pedestrian',colour:'#b45309',speed:1.3,kind:'pedestrian',path:pts(PARK_PEDESTRIAN)},
    {id:'angel-car',name:'grey car',colour:'#555b63',speed:9,path:pts(ANGEL_CAR)}
  ],
  challenges:[
    {
      id:'stryd-lights',
      turn:'left',
      title:'Traffic lights, left turn',
      where:'Stryd y Dwr, left at the lights on to Angel Street',
      instruction:'At the traffic lights, turn left, please.',
      instructAt:p(378.3,100.6),
      starts:[],
      lights:p(416.9,97.6),lightsAll:true,
      endAt:p(409.3,61.7),
      // The junction (Angel Street both ways, Water Street opposite) and Angel Street north, where the car goes.
      quiet:[{x:425,z:96,radius:26},{x:413,z:69,radius:20}],
      place:{
        approach:{pause:{kind:'moving',at:p(392.2,99.0)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the lights on Stryd y Dwr.'},
        line:{pause:{kind:'stop',at:p(411.1,96.8)},lights:'red',frame:{yaw:0,pitch:30},state:'Stopped at the lights.'},
        clear:{pause:{kind:'stop',at:p(411.1,96.8)},lights:'red',frame:{yaw:10,pitch:30},state:'At the lights. They have turned green.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left in good time: you are turning left at the lights.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left'],['mirror-left','mirror-interior','signal-left']],
          next:{then:'line'},
          explain:'Interior and left mirrors, then signal left.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['look-right','look-left','mirror-interior'],
          rules:[
            {kind:'unsafe',id:'red-light',action:'go',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Went through a red light',
              message:'The lights were red, with traffic crossing in front. The examiner had to stop the car.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['look-left','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait at the lights: they were red.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'check-junction',anyOf:['look-right','look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check before going',
              message:'Green means go only if the way is clear. Check the junction for anyone late through before you move off.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited at a green light',
              message:'The lights were green and the junction was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left, then go: the lights were green and the way was clear.'
        }
      ]
    },
    {
      id:'park-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Park Street, past Glan-y-Parc',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(137.2,6.1),
      starts:[{actor:'cyclist',at:p(137.2,6.1),delay:0}],
      endAt:p(15.7,52.1),
      selfCancel:false,
      quiet:[{x:30,z:48,radius:40}],
      place:{
        approach:{pause:{kind:'moving',at:p(42.4,43.9)},frame:{yaw:-15,pitch:28},state:'On Park Street.'},
        stopped:{pause:{kind:'stop',at:p(15.7,52.1)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
              message:'Choose where to stop before you pull in: on the straight, well clear of the junctions.'}},
            {kind:'distractor',id:'at-junction',action:'stop-at-junction',fault:{level:'serious',heading:'Normal stops',title:'Stopped at a junction',
              message:'Never stop within 10 metres of a junction: drivers turning in and out of the side road could not see past you.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A right signal says you are turning right: to pull in on the left, signal left.'}}
          ],
          accepted:[['mirror-interior','mirror-left','stop-past-junction','signal-left'],['stop-past-junction','mirror-interior','mirror-left','signal-left']],
          next:{then:'stopped'},
          explain:'Choose a place on the straight, clear of the junctions; mirrors, then signal left.'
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
      id:'park-move-off',
      turn:'right',
      title:'Moving off',
      where:'Park Street, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(15.7,52.1),
      starts:[{actor:'cyclist',at:p(137.2,6.1),delay:0}],
      endAt:p(-8.6,57.9),
      quiet:[{x:30,z:48,radius:46}],
      place:{
        check:{pause:{kind:'stop',at:p(15.7,52.1)},when:{actor:'cyclist',at:p(32.5,45.6)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(15.7,52.1)},when:{actor:'cyclist',at:p(-13.6,58.7)},frame:{yaw:-170,pitch:26},
          state:'Still at the kerb.'}
      },
      stages:[
        {
          id:'check',safe:'wait',go:'go',wait:'give-way',
          buttons:['mirror-interior','mirror-right','blind-spot-right','signal-right','signal-left','give-way','go'],
          neutral:['signal-right'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['mirror-right','blind-spot-right'],any:true,fault:{level:'minor',heading:'Move off - safety',title:'Waited without looking',
              message:'Waiting was right, but check the mirror and blind spot first so you know what you are waiting for.'}},
            {kind:'unsafe',id:'pulled-into-cyclist',action:'go',fault:{level:'dangerous',heading:'Move off - safety',title:'Moved off into the cyclist',
              message:'The cyclist was just behind you, coming past. Let them go by before you move off. The examiner had to stop the car.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'You are moving off to the right, away from the kerb: a left signal misleads the cyclist behind.'}}
          ],
          accepted:[['mirror-interior','mirror-right','give-way'],['mirror-right','blind-spot-right','give-way'],['mirror-interior','mirror-right','blind-spot-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Mirror and blind spot, then wait: the cyclist was coming past.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['mirror-interior','mirror-right','blind-spot-right','signal-right','give-way','go'],
          neutral:['mirror-interior','signal-right'],
          rules:[
            {kind:'required',id:'fresh-blind-spot',anyOf:['blind-spot-right'],when:'go',fault:{level:'serious',heading:'Move off - safety',title:'No blind spot check before moving off',
              message:'Look over your right shoulder just before you move off: another cyclist or a motorcyclist can be there, out of the mirror\'s view.'}},
            {kind:'before',id:'mirror-first',action:'go',needs:['mirror-right'],fault:{level:'minor',heading:'Move off - safety',title:'No right mirror',
              message:'Check the right mirror as well as your blind spot before moving off.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe chance to move off',
              message:'The cyclist had gone by and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the cyclist had gone by.'
        }
      ]
    },
    {
      id:'nant-right',
      turn:'right',
      title:'Right turn across oncoming traffic',
      where:'Park Street, right into Heol Y Nant',
      instruction:'Take the next road on the right, please.',
      instructAt:p(-321.5,8.1),
      starts:[{actor:'oncoming-car',at:p(-321.5,8.1),delay:0}],
      endAt:p(-424.1,-59.4),
      // The junction, Bryntirion Hill, where the red car comes from, Park Street behind the car, and Heol Y Nant.
      quiet:[{x:-427,z:-26,radius:22},{x:-462,z:-38,radius:18},{x:-397,z:-15,radius:14},{x:-424,z:-46,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(-395.1,-14.4)},frame:{yaw:0,pitch:20},state:'On Park Street.'},
        centre:{pause:{kind:'stop',at:p(-420.9,-22.3)},when:{actor:'oncoming-car',at:p(-467.3,-39.1)},frame:{yaw:0,pitch:32},
          state:'Waiting to turn right into Heol Y Nant.'},
        clear:{pause:{kind:'stop',at:p(-420.9,-22.3)},when:{actor:'oncoming-car',at:p(-401.9,-20.1)},frame:{yaw:40,pitch:32},
          state:'Still waiting to turn right.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right in good time, so the traffic behind knows you are slowing to turn.'}},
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
            {kind:'unsafe',id:'turned-across',action:'go',fault:{level:'dangerous',heading:'Judgement - crossing',title:'Turned across the oncoming red car',
              message:'The red car was coming along Bryntirion Hill towards you, close. Turning across it would have made it brake hard or hit you. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights only tells others you are there: never use it to ask for, or give, priority.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the red car coming along Bryntirion Hill towards you has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Heol Y Nant',
              message:'Look into Heol Y Nant before you turn: someone may be walking across its mouth.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The red car had gone by and nothing else was coming: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Check Heol Y Nant is clear, then turn: the red car had gone by.'
        }
      ]
    },
    {
      id:'westfield-right',
      turn:'right',
      title:'Right turn, someone crossing the side road',
      where:'Bradfield Road, right into Westfield Avenue',
      instruction:'Take the next road on the right, please.',
      instructAt:p(-272.4,-166.3),
      starts:[{actor:'westfield-pedestrian',at:p(-272.4,-166.3),delay:0}],
      endAt:p(-130.8,-180.5),
      // (And Westfield Avenue, West Road and the corner into St. Leonard's Road, kept clear until the car is round it:
      // narrow, with cars parked at the kerb; in traffic, pattern 4, the car and a queue coming up St. Leonard's Road
      // stood face to face at the corner until the drive ran out.)
      quietUntil:p(-144.9,-52.8),
      // The crossroads, Westfield Avenue both ways, Bradfield Road behind the car and Bradfield Avenue ahead; and
      // Bradfield Road on the way to it, where cars parked on the left leave no room to meet traffic (pattern 14: a car
      // creeping past came within 0.31 m).
      quiet:[{x:-142,z:-215,radius:22},{x:-134,z:-192,radius:14},{x:-166,z:-207,radius:14},{x:-147,z:-230,radius:14},{x:-125,z:-221,radius:14},{x:-249,z:-176,radius:28},{x:-204,z:-196,radius:28},
        {x:-129,z:-175,radius:28},{x:-114,z:-132,radius:28},{x:-136,z:-110,radius:28},{x:-157,z:-87,radius:28},{x:-146,z:-55,radius:26}],
      place:{
        approach:{pause:{kind:'moving',at:p(-171.1,-205.5)},frame:{yaw:0,pitch:20},state:'On Bradfield Road.'},
        centre:{pause:{kind:'stop',at:p(-145.9,-215.1)},when:{actor:'westfield-pedestrian',at:p(-141.2,-206.2)},frame:{yaw:-20,pitch:32},
          state:'Waiting to turn right into Westfield Avenue. Someone is crossing its mouth.'},
        clear:{pause:{kind:'stop',at:p(-145.9,-215.1)},when:{actor:'westfield-pedestrian',at:p(-133.4,-208.7)},frame:{yaw:-20,pitch:32},
          state:'Still waiting to turn right.'}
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
            {kind:'required',id:'no-position',anyOf:['position-right'],fault:{level:'minor',heading:'Positioning - normal driving',title:'Not positioned for the right turn',
              message:'Move to just left of the middle of the road to turn right: anyone behind can pass on your left.'}},
            {kind:'before',id:'signal-before-position',action:'position-right',needs:['signal-right'],fault:{level:'minor',heading:'Signals - timed',title:'Moved over before signalling',
              message:'Mirrors, signal, then position: signal before you move over.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT}
          ],
          accepted:[['mirror-interior','mirror-right','signal-right','position-right'],['mirror-right','mirror-interior','signal-right','position-right']],
          next:{then:'centre'},
          explain:'Interior and right mirrors, signal right, then position just left of the middle of the road.'
        },
        {
          id:'centre',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-right','give-way','go','horn'],
          neutral:['look-right','look-left','mirror-right'],
          rules:[
            {kind:'unsafe',id:'turned-into-pedestrian',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Turned into the person crossing',
              message:'Someone crossing the road you are turning into has priority over you. They were in the mouth of Westfield Avenue, in your way. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:PED_HORN}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: someone crossing the road you are turning into has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Westfield Avenue',
              message:'Before you turn, look into Westfield Avenue again: someone else may be stepping off the kerb.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The pedestrian was across and nothing was coming along Bradfield Road: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look into Westfield Avenue again, then turn: the pedestrian was across and nothing was coming.'
        }
      ]
    },
    {
      id:'leonard-left',
      turn:'left',
      title:'Emerging, left turn',
      where:'The end of St. Leonard\'s Road, left on to Park Street',
      instruction:'At the end of the road, turn left, please.',
      instructAt:p(-143.8,-50.0),
      starts:[{actor:'park-car',at:p(-143.8,-50.0),delay:0}],
      endAt:p(-81.9,60.0),
      // The junction and Park Street both ways; and St. Leonard's Road on the way to it, where cars are parked on the right.
      quiet:[{x:-116,z:58,radius:22},{x:-147,z:50,radius:16},{x:-86,z:60,radius:14},{x:-134,z:-25,radius:30},{x:-120,z:23,radius:28}],
      place:{
        approach:{pause:{kind:'moving',at:p(-119.5,23.5)},frame:{yaw:0,pitch:22},state:'On St. Leonard\'s Road, Park Street ahead.'},
        line:{pause:{kind:'stop',at:p(-114.0,49.7)},when:{actor:'park-car',at:p(-144.9,50.6)},frame:{yaw:-60,pitch:26},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-114.0,49.7)},when:{actor:'park-car',at:p(-90.8,59.2)},frame:{yaw:10,pitch:26},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left as you come to the end, so the drivers on Park Street know where you are going.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left'],['mirror-left','mirror-interior','signal-left']],
          next:{then:'line'},
          explain:'Interior and left mirrors, then signal left.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: turning left, you join the lane of the traffic coming along Park Street from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the white car',
              message:'The white car coming along Park Street from the right was close, in the lane you were joining. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the white car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the white car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the white car coming along Park Street from the right was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the white car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: for anyone crossing, and traffic slowing ahead.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The white car had gone by and Park Street was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the white car had gone by.'
        }
      ]
    },
    {
      id:'park-pedestrian',
      title:'Pedestrian stepping out',
      where:'Park Street, someone stepping out',
      instruction:'Follow the road ahead, please.',
      instructAt:p(89.8,22.1),
      starts:[{actor:'park-pedestrian',at:p(123.3,8.8),delay:0}],
      endAt:p(176.0,-15.4),
      quiet:[{x:164,z:-8,radius:30}],
      place:{
        approach:{pause:{kind:'moving',at:p(134.1,3.7)},when:{actor:'park-pedestrian',at:p(161.4,-13.5)},frame:{yaw:0,pitch:28},
          state:'On Park Street.'},
        held:{pause:{kind:'stop',at:p(145.0,-1.3)},when:{actor:'park-pedestrian',at:p(166.2,-3.0)},frame:{yaw:0,pitch:26},
          state:'Stopped short of where the pedestrian crossed.'}
      },
      stages:[
        {
          id:'approach',safe:'wait',go:'go',wait:'give-way',
          buttons:['mirror-interior','mirror-left','horn','flash-lights','give-way','go'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirror-before-waiting',action:'give-way',needs:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'Slowed before the mirror',
              message:'Check the interior mirror before you slow down: you need to know how close the traffic behind is.'}},
            {kind:'unsafe',id:'drove-at-pedestrian',action:'go',fault:{level:'dangerous',heading:'Awareness and planning',title:'Drove on at someone stepping out',
              message:'The pedestrian had stepped off the kerb into the road ahead. Slow down and stop for them. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:PED_HORN},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'serious',heading:'Response to signals - other road users',title:'Flashed headlights at the pedestrian',
              message:'Flashing your headlights means only "I am here": the pedestrian could take it as a signal to cross, or to stop in the road.'}}
          ],
          accepted:[['mirror-interior','give-way'],['mirror-interior','mirror-left','give-way']],
          next:{wait:'held',go:'held'},
          explain:'Interior mirror, then slow down and stop: someone was stepping off the kerb ahead.'
        },
        {
          id:'held',safe:'go',go:'go',wait:'give-way',
          buttons:['mirror-interior','mirror-left','horn','give-way','go'],
          neutral:['mirror-interior','mirror-left'],
          rules:[
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited with the way clear',
              message:'The pedestrian was across: this was the time to go on.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:PED_HORN}
          ],
          accepted:[['go'],['mirror-interior','go']],
          next:{go:'done'},
          explain:'Go on: the pedestrian was across.'
        }
      ]
    },
    {
      id:'angel-lights',
      turn:'right',
      title:'Traffic lights, right turn',
      where:'Angel Street, right at the lights into Stryd y Dwr',
      instruction:'At the traffic lights, turn right, please.',
      instructAt:p(384.3,-2.9),
      // (Set going as the car comes down Angel Street, so it comes over the junction as the car waits to turn.)
      starts:[{actor:'angel-car',at:p(390.3,12.0),delay:0}],
      lights:p(422.7,87.2),lightsAll:true,
      endAt:p(396.4,101.1),
      // The junction, Angel Street south, where the grey car comes from, Angel Street north, where it goes, Stryd y Dwr
      // and Water Street.
      quiet:[{x:426,z:96,radius:24},{x:438,z:124,radius:22},{x:447,z:154,radius:22},{x:413,z:62,radius:20},{x:406,z:100,radius:16},{x:446,z:95,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(411.8,59.3)},frame:{yaw:0,pitch:20},state:'Approaching the lights on Angel Street on green.'},
        centre:{pause:{kind:'stop',at:p(425.2,89.4)},when:{actor:'angel-car',at:p(441.5,131.4)},frame:{yaw:0,pitch:32},
          state:'Waiting in the junction to turn right.'},
        clear:{pause:{kind:'stop',at:p(425.2,89.4)},when:{actor:'angel-car',at:p(416.2,76.9)},frame:{yaw:30,pitch:32},
          state:'Still waiting in the junction. The lights are green.'}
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
            {kind:'required',id:'no-position',anyOf:['position-right'],fault:{level:'minor',heading:'Positioning - normal driving',title:'Not positioned for the right turn',
              message:'Move to just left of the middle of the road to turn right: traffic behind can pass on your left.'}},
            {kind:'before',id:'signal-before-position',action:'position-right',needs:['signal-right'],fault:{level:'minor',heading:'Signals - timed',title:'Moved over before signalling',
              message:'Mirrors, signal, then position: signal before you move over.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT}
          ],
          accepted:[['mirror-interior','mirror-right','signal-right','position-right'],['mirror-right','mirror-interior','signal-right','position-right']],
          next:{then:'centre'},
          explain:'Interior and right mirrors, signal right, then position just left of the middle of the road.'
        },
        {
          id:'centre',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-right','give-way','go','flash-lights'],
          neutral:['look-right','look-left','mirror-right'],
          rules:[
            {kind:'unsafe',id:'turned-across',action:'go',fault:{level:'dangerous',heading:'Judgement - crossing',title:'Turned across the oncoming car',
              message:'The grey car coming up Angel Street opposite, going straight over on its green, was a few seconds away, and it has priority over you turning right. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights means only "I am here". Others may read it as an invitation, and nobody should act on it.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the grey car coming up Angel Street opposite was going straight over, and it has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Stryd y Dwr',
              message:'Before you turn, look into the road you are turning into (on your right): someone may be crossing its mouth.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'Nothing more was coming up Angel Street and the lights were still green: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Check Stryd y Dwr is clear to turn into, then go: nothing more was coming the other way.'
        }
      ]
    }
  ]
},BEFORE));
