import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {CENTRE_LEFT_PEDESTRIAN,CYCLIST,ELGOL_RIGHT_CAR,MAIN_CROSSING_PEDESTRIAN,MAIN_PEDESTRIAN,MAIN_RETURN_RIGHT_CAR,MAIN_RIGHT_CAR} from './isleOfSkyeBroadfordRoute1Paths';

/**
 * Isle of Skye, Broadford, Main Road and Ford Road: eight challenges on a loop from the test centre: right on to Main Road, pulling up and moving off, the Main Road signal crossing, right on to the B8083 across oncoming traffic, right on to Main Road, a pedestrian on Main Road, and left into Rathad na Seann Sgoile with someone crossing it. Chosen from the map and the published evidence (content/packs/isle-of-skye-broadford/ROUTES.md). Scene isle-of-skye-broadford-route-1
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
const NOT_TURNING:Fault={level:'serious',heading:'Signals - correctly',title:'Signal for a turn you are not making',
  message:'You were going ahead: a signal tells everyone waiting that you are turning, and they may pull out in front of you.'};
const PED_HORN:Fault={level:'serious',heading:'Use of horn',title:'Horn at a pedestrian',
  message:'Sounding the horn at someone crossing can startle them into a fall. Wait for them to cross.'};
void HORN;void WRONG_LEFT;void WRONG_RIGHT;void NOT_TURNING;void PED_HORN;

/** One decision before and one after at each challenge (the owner's rule, beforeAfter.ts). */
const BEFORE:Record<string,BeforeMerge>={
  'main-right':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(780.8,358.2)},when:{actor:'main-right-car',at:p(747.6,361.6)},frame:{yaw:-60,pitch:40,shift:4},
    state:'At the end of Rathad na Seann Sgoile, at the edge of the A87.'}},
  'main-crossing':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(-324.1,-137.7)},lights:'red',when:{actor:'main-crossing-pedestrian',at:p(-359.2,-166.0)},panel:'right',frame:{yaw:0,pitch:44,shift:4},
    state:'On the A87, the crossing just ahead.'}},
  'elgol-right':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(-226.7,-54.6)},when:{actor:'elgol-right-car',at:p(-193.1,-31.9)},frame:{yaw:-10,pitch:40,shift:-4},
    state:'Waiting to turn right into the B8083.'}},
  'main-return-right':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-135.2,1.9)},when:{actor:'main-return-right-car',at:p(-102.2,5.3)},frame:{yaw:-60,pitch:40,shift:4},
    state:'At the end of Rathad a\' Ghlinne, at the edge of the A87.'}},
  'centre-left':{first:'approach',second:'mouth',place:{pause:{kind:'stop',at:p(768.5,364.9)},when:{actor:'centre-left-pedestrian',at:p(781.2,355.6)},panel:'right',frame:{yaw:10,pitch:40,shift:-2},
    state:'Waiting to turn left into Rathad na Seann Sgoile.'}}
};

export const ISLE_OF_SKYE_BROADFORD_ROUTE_1:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'isle-of-skye-broadford-1',
  title:'Broadford: Main Road and Ford Road',
  scene:'isle-of-skye-broadford-route-1',
  briefing:'Broadford: Main Road and Ford Road: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:782,z:290,headingDeg:185},
  through:pts([[700,345],[413,144],[0,22],[-330,-150],[-425,-222],[-442,-201],[-408,-185],[-360,-160],[-260,-77],[-330,42],[-230,101],[-141,60],[0,22],[413,144],[700,345],[782,290]]),
  shifts:[{from:p(-336.8,0.0),to:p(-340.6,5.3),left:-0.4},{from:p(233.3,74.7),to:p(208.9,69.5),left:0.5},{from:p(-230.2,-56.6),to:p(-227.9,-54.7),left:0.6}],
  actors:[
    {id:'main-right-car',name:'white car',colour:'#e5e7eb',speed:9,path:pts(MAIN_RIGHT_CAR)},
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    {id:'main-crossing-pedestrian',name:'pedestrian',colour:'#b45309',speed:1.3,kind:'pedestrian',path:pts(MAIN_CROSSING_PEDESTRIAN)},
    {id:'elgol-right-car',name:'grey car',colour:'#9ca3af',speed:9,path:pts(ELGOL_RIGHT_CAR)},
    {id:'main-return-right-car',name:'blue car',colour:'#1e3a8a',speed:9,path:pts(MAIN_RETURN_RIGHT_CAR)},
    {id:'main-pedestrian',name:'pedestrian',colour:'#7c3aed',speed:1.3,kind:'pedestrian',path:pts(MAIN_PEDESTRIAN)},
    {id:'centre-left-pedestrian',name:'pedestrian',colour:'#0e7490',speed:1.3,kind:'pedestrian',path:pts(CENTRE_LEFT_PEDESTRIAN)}
  ],
  challenges:[
    {
      id:'main-right',
      turn:'right',
      title:'Emerging, right turn',
      where:'Leaving the test centre: the end of Rathad na Seann Sgoile, right on to the A87',
      instruction:'At the end of the road, turn right, please.',
      instructAt:p(781.5,293.0),
      starts:[{actor:'main-right-car',at:p(781.5,293.0),delay:0}],
      endAt:p(734.1,362.3),
      quiet:[{x:781,z:358,radius:18},{x:748,z:362,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(780.8,340.2)},frame:{yaw:0,pitch:22},state:'On Rathad na Seann Sgoile, the A87 ahead.'},
        line:{pause:{kind:'stop',at:p(780.8,358.2)},when:{actor:'main-right-car',at:p(747.6,361.6)},frame:{yaw:-60,pitch:26},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(780.8,358.2)},when:{actor:'main-right-car',at:p(802.0,366.2)},frame:{yaw:-10,pitch:26},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right as you come to the end, so the drivers on the A87 know where you are going.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT}
          ],
          accepted:[['mirror-interior','mirror-right','signal-right'],['mirror-right','mirror-interior','signal-right']],
          next:{then:'line'},
          explain:'Interior and right mirrors, then signal right.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: turning right, the traffic in the near lane, which you cross, comes along the A87 from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the white car',
              message:'The white car coming along the A87 from the right was close, in the lane you were crossing. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the white car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the white car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the white car coming along the A87 from the right was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the white car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: you are turning into the far lane, where traffic comes from the left.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The white car had gone by and the A87 was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the white car had gone by.'
        }
      ]
    },
    {
      id:'main-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'the A87, on the straight',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(276.8,86.4),
      starts:[{actor:'cyclist',at:p(276.8,86.4),delay:0}],
      endAt:p(208.9,69.5),
      selfCancel:false,
      quiet:[{x:209,z:70,radius:36}],
      place:{
        approach:{pause:{kind:'moving',at:p(233.3,74.7)},frame:{yaw:-15,pitch:28},state:'On the A87.'},
        stopped:{pause:{kind:'stop',at:p(208.9,69.5)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
      id:'main-move-off',
      turn:'right',
      title:'Moving off',
      where:'the A87, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(208.9,69.5),
      starts:[{actor:'cyclist',at:p(276.8,86.4),delay:0}],
      endAt:p(174.9,61.3),
      quietUntil:p(135.9,52.2),
      quiet:[{x:209,z:70,radius:42}],
      place:{
        check:{pause:{kind:'stop',at:p(208.9,69.5)},when:{actor:'cyclist',at:p(229.7,72.6)},frame:{yaw:-155,pitch:28},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(208.9,69.5)},when:{actor:'cyclist',at:p(175.0,61.4)},frame:{yaw:-170,pitch:26},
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
      id:'main-crossing',
      title:'Pedestrian crossing',
      where:'the A87, the signal crossing',
      instruction:'Follow the road ahead, please.',
      instructAt:p(-292.5,-104.7),
      starts:[{actor:'main-crossing-pedestrian',at:p(-292.5,-104.7),delay:0}],
      lights:p(-355.38,-170.68),
      endAt:p(-375.8,-185.2),
      quiet:[{x:-355,z:-171,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(-324.1,-137.7)},lights:'red',frame:{yaw:0,pitch:24},state:'On the A87, the crossing ahead.'},
        line:{pause:{kind:'stop',at:p(-349.5,-163.2)},lights:'red',when:{actor:'main-crossing-pedestrian',at:p(-356.1,-169.8)},frame:{yaw:0,pitch:30},
          state:'Stopped at the crossing.'},
        clear:{pause:{kind:'stop',at:p(-349.5,-163.2)},lights:'red',when:{actor:'main-crossing-pedestrian',at:p(-351.3,-175.6)},frame:{yaw:0,pitch:30},
          state:'Still at the crossing.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','slow-down','speed-up','horn'],
          neutral:['mirror-left','mirror-right'],
          rules:[
            {kind:'before',id:'mirror-before-slowing',action:'slow-down',needs:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'Slowed before the mirror',
              message:'Check the interior mirror before you slow down: you need to know how close the traffic behind is.'}},
            {kind:'required',id:'no-slowing',anyOf:['slow-down','give-way'],fault:{level:'serious',heading:'Response to signals - traffic lights',title:'Did not slow for the red light',
              message:'The crossing lights were red. Slow down in good time to stop at the line.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'dangerous',heading:'Pedestrian crossings',title:'Sped up at a crossing',
              message:'Someone was crossing. Speeding up to get through first puts them at risk.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:PED_HORN}
          ],
          accepted:[['mirror-interior','slow-down'],['mirror-interior','mirror-left','slow-down']],
          next:{then:'line'},
          explain:'Interior mirror, then slow down: the crossing lights were red.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go','horn'],
          neutral:['look-right','look-left'],
          rules:[
            {kind:'unsafe',id:'line',action:'go',fault:{level:'dangerous',heading:'Pedestrian crossings',title:'Drove on with someone crossing',
              message:'The pedestrian was on the crossing in front of you. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:PED_HORN}
          ],
          accepted:[['give-way'],['look-left','give-way'],['look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the pedestrian was on the crossing in front of you.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'check-crossing',anyOf:['look-right','look-left'],when:'go',fault:{level:'minor',heading:'Pedestrian crossings',title:'No check before going',
              message:'Before you drive over the crossing, look both ways along it for anyone else about to step on.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited at a clear crossing',
              message:'The pedestrian was across and no one else was waiting: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look both ways along the crossing, then go: the pedestrian was across.'
        }
      ]
    },
    {
      id:'elgol-right',
      turn:'right',
      title:'Right turn across oncoming traffic',
      where:'the A87, right into the B8083',
      instruction:'Take the next road on the right, please.',
      instructAt:p(-285.5,-102.4),
      starts:[{actor:'elgol-right-car',at:p(-285.5,-102.4),delay:0}],
      endAt:p(-239.2,-26.7),
      quietUntil:p(-336.6,16.6),
      quiet:[{x:-241,z:-65,radius:14},{x:-193,z:-32,radius:22},{x:-285,z:-102,radius:16},{x:-240,z:-32,radius:50},{x:-310,z:-8,radius:50},{x:-328,z:-144,radius:20}],
      place:{
        approach:{pause:{kind:'moving',at:p(-260.2,-79.7)},frame:{yaw:0,pitch:20},state:'On the A87.'},
        centre:{pause:{kind:'stop',at:p(-226.7,-54.6)},when:{actor:'elgol-right-car',at:p(-193.1,-31.9)},frame:{yaw:0,pitch:32},
          state:'Waiting to turn right into the B8083.'},
        clear:{pause:{kind:'stop',at:p(-226.7,-54.6)},when:{actor:'elgol-right-car',at:p(-241.5,-61.3)},frame:{yaw:40,pitch:32},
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
            {kind:'unsafe',id:'turned-across',action:'go',fault:{level:'dangerous',heading:'Judgement - crossing',title:'Turned across the oncoming car',
              message:'The grey car was coming along the A87 towards you, close. Turning across it would have made it brake hard or hit you. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights only tells others you are there: never use it to ask for, or give, priority.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the grey car coming along the A87 towards you has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into the B8083',
              message:'Look into the B8083 before you turn: someone may be walking across its mouth.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The grey car had gone by and nothing else was coming: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Check the B8083 is clear, then turn: the grey car had gone by.'
        }
      ]
    },
    {
      id:'main-return-right',
      turn:'right',
      title:'Emerging, right turn',
      where:'The end of Rathad a\' Ghlinne, right on to the A87',
      instruction:'At the end of the road, turn right, please.',
      instructAt:p(-137.0,81.4),
      starts:[{actor:'main-return-right-car',at:p(-137.0,81.4),delay:0}],
      endAt:p(-88.9,5.2),
      quiet:[{x:-135,z:2,radius:18},{x:-102,z:5,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(-139.6,19.4)},frame:{yaw:0,pitch:22},state:'On Rathad a\' Ghlinne, the A87 ahead.'},
        line:{pause:{kind:'stop',at:p(-135.2,1.9)},when:{actor:'main-return-right-car',at:p(-102.2,5.3)},frame:{yaw:-60,pitch:26},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-135.2,1.9)},when:{actor:'main-return-right-car',at:p(-153.4,-13.5)},frame:{yaw:-10,pitch:26},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right as you come to the end, so the drivers on the A87 know where you are going.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT}
          ],
          accepted:[['mirror-interior','mirror-right','signal-right'],['mirror-right','mirror-interior','signal-right']],
          next:{then:'line'},
          explain:'Interior and right mirrors, then signal right.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: turning right, the traffic in the near lane, which you cross, comes along the A87 from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the blue car',
              message:'The blue car coming along the A87 from the right was close, in the lane you were crossing. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the blue car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the blue car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the blue car coming along the A87 from the right was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the blue car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: you are turning into the far lane, where traffic comes from the left.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The blue car had gone by and the A87 was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the blue car had gone by.'
        }
      ]
    },
    {
      id:'main-pedestrian',
      title:'Pedestrian stepping out',
      where:'the A87, someone stepping out',
      instruction:'Follow the road ahead, please.',
      instructAt:p(236.2,71.7),
      starts:[{actor:'main-pedestrian',at:p(236.2,71.7),delay:0}],
      endAt:p(338.2,103.4),
      quiet:[{x:303.8,z:90.9,radius:26}],
      place:{
        approach:{pause:{kind:'moving',at:p(267.2,79.8)},when:{actor:'main-pedestrian',at:p(304.1,88.8)},frame:{yaw:0,pitch:28,shift:2},
          state:'On the A87.'},
        held:{pause:{kind:'stop',at:p(288.3,86.1)},when:{actor:'main-pedestrian',at:p(302.3,95.6)},frame:{yaw:0,pitch:26},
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
      id:'centre-left',
      turn:'left',
      title:'Left turn, someone crossing the side road',
      where:'the A87, left into Rathad na Seann Sgoile',
      instruction:'Take the next road on the left, please.',
      instructAt:p(695.9,341.3),
      starts:[{actor:'centre-left-pedestrian',at:p(695.9,341.3),delay:0}],
      endAt:p(780.7,321.6),
      quiet:[{x:780,z:356,radius:20},{x:777,z:366,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(744.8,361.1)},frame:{yaw:0,pitch:22},state:'On the A87, Rathad na Seann Sgoile ahead on the left.'},
        mouth:{pause:{kind:'stop',at:p(768.5,364.9)},when:{actor:'centre-left-pedestrian',at:p(781.2,355.6)},frame:{yaw:10,pitch:30},
          state:'Waiting to turn left into Rathad na Seann Sgoile.'},
        clear:{pause:{kind:'stop',at:p(768.5,364.9)},when:{actor:'centre-left-pedestrian',at:p(777.0,355.5)},frame:{yaw:10,pitch:30},
          state:'Still waiting to turn left.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left in good time for Rathad na Seann Sgoile.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left'],['mirror-left','mirror-interior','signal-left']],
          next:{then:'mouth'},
          explain:'Interior and left mirrors, then signal left.'
        },
        {
          id:'mouth',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go','horn'],
          neutral:['look-right','look-left'],
          rules:[
            {kind:'unsafe',id:'pedestrian',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Turned in at someone crossing',
              message:'The pedestrian was crossing the end of Rathad na Seann Sgoile. Someone already crossing a road you turn into has priority: wait for them. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:PED_HORN}
          ],
          accepted:[['give-way'],['look-left','give-way'],['look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the pedestrian was crossing the end of Rathad na Seann Sgoile, and they have priority.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior','look-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Rathad na Seann Sgoile',
              message:'Before you turn, look into Rathad na Seann Sgoile again: someone else may be about to cross.'}},
            {kind:'required',id:'mirror-left',anyOf:['mirror-left'],when:'go',fault:{level:'minor',heading:'Use of mirrors - change direction',title:'No left mirror before turning',
              message:'Check the left mirror just before you turn: a cyclist may have come up beside you while you waited.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited with the way clear',
              message:'The pedestrian was across and Rathad na Seann Sgoile was clear: this was the time to turn.'}}
          ],
          accepted:[['look-left','mirror-left','go'],['mirror-left','look-left','go'],['look-right','look-left','mirror-left','go']],
          next:{go:'done'},
          explain:'Look into Rathad na Seann Sgoile again and check the left mirror, then go: the pedestrian was across.'
        }
      ]
    }
  ]
},BEFORE));
