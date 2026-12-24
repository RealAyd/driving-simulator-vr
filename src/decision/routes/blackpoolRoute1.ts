import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {AVROE_CAR,COMMON_EDGE_PEDESTRIAN,CYCLIST,ONCOMING_CAR,RING_CAR,SQUIRES_GATE_PEDESTRIAN,VICKERS_PEDESTRIAN} from './blackpoolRoute1Paths';

/**
 * Blackpool, Amy Johnson Way and Common Edge Road: eight challenges on a loop from the test centre at The Pavilions, Avroe Crescent: right out of Avroe Crescent on to Amy Johnson Way, right across oncoming traffic into Amy Johnson Way's southern loop, pulling up and moving off there, left at the Vickers Way lights on to Common Edge Road, someone stepping out on Common Edge Road, left at the Squires Gate Lane lights over the signal crossing, and ahead at the Amy Johnson Way roundabout. Chosen from the map and the published evidence (content/packs/blackpool/ROUTES.md). Scene blackpool-route-1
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
  'avroe-right':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-478.4,85.0)},when:{actor:'avroe-car',at:p(-461.3,109.9)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the end of Avroe Crescent, at the edge of Amy Johnson Way.'}},
  'amy-johnson-right':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(-282.0,211.6)},when:{actor:'oncoming-car',at:p(-243.9,200.2)},frame:{yaw:-10,pitch:40,shift:-4},
    state:'Waiting on Amy Johnson Way to turn right.'}},
  'vickers-lights':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(512.4,302.8)},lights:'red',frame:{yaw:0,pitch:44,shift:-4},
    state:'Approaching the lights at the end of Vickers Way. They are red.'}},
  'squires-gate-lights':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(247.7,-392.6)},lights:'red',frame:{yaw:0,pitch:44,shift:-4},
    state:'Approaching the Squires Gate Lane lights on Common Edge Road. They are red.'}},
  'amy-johnson-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-510.0,-67.4)},when:{actor:'ring-car',at:p(-511.9,-46.6)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line of the roundabout.'}}
};

export const BLACKPOOL_ROUTE_1:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'blackpool-1',
  title:'Blackpool: Amy Johnson Way and Common Edge Road',
  scene:'blackpool-route-1',
  briefing:'Blackpool, Amy Johnson Way and Common Edge Road: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:-621.57,z:167.73,headingDeg:342.58},
  // The Pavilions, Avroe Crescent, Amy Johnson Way south and east, its southern loop, Vickers Way, Common Edge Road
  // north, Squires Gate Lane west, Amy Johnson Way south through its roundabout and back into Avroe Crescent.
  through:pts([[-540,106.9],[-454.1,129.7],[-344.7,232],[-263.5,239.5],[-101.7,314.2],[19.2,259.9],[300.6,274.5],[542.9,230.5],[306.3,-306.3],[101.7,-386.7],[-199.1,-287.2],[-547.2,-138.8],[-481.5,40.5],[-540,106.9]]),
  shifts:[{from:p(-539.8,-180.5),to:p(-544.6,-175.2),left:-.3},{from:p(-112.6,315.9),to:p(-88.7,308.7),left:.5}],
  actors:[
    {id:'avroe-car',name:'blue car',colour:'#1e3a8a',speed:9,path:pts(AVROE_CAR)},
    {id:'oncoming-car',name:'red car',colour:'#b91c1c',speed:10,path:pts(ONCOMING_CAR)},
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    {id:'vickers-pedestrian',name:'pedestrian',colour:'#7c2d12',speed:1.3,kind:'pedestrian',waits:true,path:pts(VICKERS_PEDESTRIAN)},
    {id:'common-edge-pedestrian',name:'pedestrian',colour:'#b45309',speed:1.3,kind:'pedestrian',path:pts(COMMON_EDGE_PEDESTRIAN)},
    {id:'squires-gate-pedestrian',name:'pedestrian',colour:'#7c3aed',speed:1.3,kind:'pedestrian',waits:true,path:pts(SQUIRES_GATE_PEDESTRIAN)},
    {id:'ring-car',name:'black car',colour:'#1f2328',speed:8,path:pts(RING_CAR)}
  ],
  challenges:[
    {
      id:'avroe-right',
      turn:'right',
      title:'Emerging, right turn',
      where:'The end of Avroe Crescent, right on to Amy Johnson Way',
      instruction:'At the end of the road, turn right, please.',
      instructAt:p(-591.2,122.4),
      starts:[{actor:'avroe-car',at:p(-519.6,100.5),delay:0}],
      endAt:p(-455.0,121.2),
      quiet:[{x:-468,z:83,radius:22},{x:-459,z:109,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(-510.0,97.3)},frame:{yaw:0,pitch:22},state:'On Avroe Crescent, Amy Johnson Way ahead.'},
        line:{pause:{kind:'stop',at:p(-478.4,85.0)},when:{actor:'avroe-car',at:p(-461.3,109.9)},frame:{yaw:-60,pitch:26},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-478.4,85.0)},when:{actor:'avroe-car',at:p(-476.1,62.2)},frame:{yaw:-10,pitch:26},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right as you come to the end, so the drivers on Amy Johnson Way know where you are going.'}},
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
              message:'Look right first: turning right, the traffic in the near lane, which you cross, comes along Amy Johnson Way from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the blue car',
              message:'The blue car coming along Amy Johnson Way from the right was close, in the lane you were crossing. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the blue car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the blue car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the blue car coming along Amy Johnson Way from the right was close.'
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
              message:'The blue car had gone by and Amy Johnson Way was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the blue car had gone by.'
        }
      ]
    },
    {
      id:'amy-johnson-right',
      turn:'right',
      title:'Right turn across oncoming traffic',
      where:'Amy Johnson Way, right into its southern loop',
      instruction:'Take the next road on the right, please.',
      instructAt:p(-371.5,236.1),
      starts:[{actor:'oncoming-car',at:p(-331.7,226.6),delay:0}],
      endAt:p(-259.7,251.1),
      quiet:[{x:-273,z:210,radius:20},{x:-265,z:237,radius:14},{x:-296,z:217,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(-311.6,220.6)},frame:{yaw:0,pitch:20},state:'On Amy Johnson Way.'},
        centre:{pause:{kind:'stop',at:p(-282.0,211.6)},when:{actor:'oncoming-car',at:p(-243.9,200.2)},frame:{yaw:0,pitch:32},
          state:'Waiting to turn right.'},
        clear:{pause:{kind:'stop',at:p(-282.0,211.6)},when:{actor:'oncoming-car',at:p(-292.9,217.5)},frame:{yaw:40,pitch:32},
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
              message:'The red car was coming along Amy Johnson Way towards you, close. Turning across it would have made it brake hard or hit you. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights only tells others you are there: never use it to ask for, or give, priority.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the red car coming along Amy Johnson Way towards you has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into the side road',
              message:'Look into the road you are turning into before you turn: someone may be walking across its mouth.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The red car had gone by and nothing else was coming: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Check the side road is clear, then turn: the red car had gone by.'
        }
      ]
    },
    {
      id:'amy-johnson-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Amy Johnson Way, on the straight',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(-184.5,337.2),
      starts:[{actor:'cyclist',at:p(-184.5,337.2),delay:0}],
      endAt:p(-88.8,308.2),
      selfCancel:false,
      quiet:[{x:-89,z:308,radius:40}],
      place:{
        approach:{pause:{kind:'moving',at:p(-112.6,315.9)},frame:{yaw:-15,pitch:28},state:'On Amy Johnson Way.'},
        stopped:{pause:{kind:'stop',at:p(-88.8,308.2)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
      id:'amy-johnson-move-off',
      turn:'right',
      title:'Moving off',
      where:'Amy Johnson Way, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(-88.8,308.2),
      starts:[{actor:'cyclist',at:p(-184.5,337.2),delay:0}],
      endAt:p(-53.2,298.2),
      quiet:[{x:-89,z:308,radius:46}],
      place:{
        check:{pause:{kind:'stop',at:p(-88.8,308.2)},when:{actor:'cyclist',at:p(-105.9,313.9)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(-88.8,308.2)},when:{actor:'cyclist',at:p(-58.0,299.6)},frame:{yaw:-170,pitch:26},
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
      id:'vickers-lights',
      turn:'left',
      title:'Traffic lights, left turn',
      where:'Vickers Way, left at the lights on to Common Edge Road',
      instruction:'At the traffic lights, turn left, please.',
      instructAt:p(431.5,305.6),
      starts:[{actor:'vickers-pedestrian',at:p(512.4,302.8),delay:0}],
      lights:p(552.3,298.4),lightsAll:true,
      endAt:p(547.8,253.3),
      quiet:[{x:551,z:300,radius:18},{x:554,z:284,radius:12},{x:552,z:262,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(512.4,302.8)},lights:'red',when:{actor:'vickers-pedestrian',at:p(557.9,283.6)},frame:{yaw:0,pitch:30},
          state:'On Vickers Way, the lights ahead. They are red.'},
        line:{pause:{kind:'stop',at:p(549.7,301.8)},lights:'red',when:{actor:'vickers-pedestrian',at:p(553.9,284.3)},frame:{yaw:-20,pitch:30},
          state:'Stopped at the lights.'},
        clear:{pause:{kind:'stop',at:p(549.7,301.8)},lights:'red',when:{actor:'vickers-pedestrian',at:p(548.3,285.2)},frame:{yaw:-30,pitch:30},
          state:'At the stop line. The lights have turned green.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','slow-down','speed-up','signal-left','signal-right','horn'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left on the approach, so the drivers behind know you are turning into Common Edge Road.'}},
            {kind:'before',id:'mirror-before-slowing',action:'slow-down',needs:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'Slowed before the mirror',
              message:'Check the interior mirror before you slow down: you need to know how close the traffic behind is.'}},
            {kind:'required',id:'no-slowing',anyOf:['slow-down','give-way'],fault:{level:'serious',heading:'Response to signals - traffic lights',title:'Did not slow for the red light',
              message:'The lights were red. Slow down in good time to stop at the line.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Sped up at a red light',
              message:'The lights were red with someone on the crossing. Speeding up to get through would put them at risk.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left','slow-down'],['mirror-left','mirror-interior','signal-left','slow-down']],
          next:{then:'line'},
          explain:'Interior and left mirrors, signal left, then slow down: the lights were red, with someone crossing.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go','horn'],
          neutral:['look-right','look-left','mirror-interior'],
          rules:[
            {kind:'unsafe',id:'red-light',action:'go',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Went through a red light',
              message:'The lights were red and the pedestrian was crossing the road you were turning into. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:PED_HORN}
          ],
          accepted:[['give-way'],['look-right','give-way'],['look-left','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait at the line: the lights were red and the pedestrian was crossing.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'check-junction',anyOf:['look-right','look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check before going',
              message:'Green means go only if the way is clear. Check for anyone late across the road, and Common Edge Road for anyone late through the lights, before you turn.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited at a green light',
              message:'The lights were green and the crossing was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-left','mirror-left','go']],
          next:{go:'done'},
          explain:'Check the crossing and Common Edge Road, then go: the lights were green and the pedestrian was across.'
        }
      ]
    },
    {
      id:'common-edge-pedestrian',
      title:'Pedestrian stepping out',
      where:'Common Edge Road, someone stepping out',
      instruction:'Follow the road ahead, please.',
      instructAt:p(502.2,-15.0),
      starts:[{actor:'common-edge-pedestrian',at:p(502.2,-15.0),delay:0}],
      endAt:p(465.0,-134.3),
      quiet:[{x:480,z:-85,radius:26}],
      place:{
        approach:{pause:{kind:'moving',at:p(492.2,-46.5)},when:{actor:'common-edge-pedestrian',at:p(476.4,-83.3)},frame:{yaw:0,pitch:28},
          state:'On Common Edge Road.'},
        held:{pause:{kind:'stop',at:p(485.7,-67.5)},when:{actor:'common-edge-pedestrian',at:p(487.9,-86.9)},frame:{yaw:0,pitch:26},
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
      id:'squires-gate-lights',
      turn:'left',
      title:'Traffic lights and pedestrian crossing, left turn',
      where:'Common Edge Road, left at the lights on to Squires Gate Lane, over the pedestrian crossing',
      instruction:'At the traffic lights, turn left, please.',
      instructAt:p(308.9,-302.2),
      starts:[{actor:'squires-gate-pedestrian',at:p(247.7,-392.6),delay:0}],
      lights:p(223.2,-427.8),lightsAll:true,
      endAt:p(174.6,-424.0),
      quiet:[{x:225,z:-427,radius:18},{x:218,z:-430,radius:12},{x:193,z:-432,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(247.7,-392.6)},lights:'red',when:{actor:'squires-gate-pedestrian',at:p(216.4,-426.7)},frame:{yaw:0,pitch:30},
          state:'On Common Edge Road, the lights ahead. They are red.'},
        line:{pause:{kind:'stop',at:p(227.2,-424.8)},lights:'red',when:{actor:'squires-gate-pedestrian',at:p(217.9,-430.5)},frame:{yaw:-20,pitch:30},
          state:'Stopped at the lights.'},
        clear:{pause:{kind:'stop',at:p(227.2,-424.8)},lights:'red',when:{actor:'squires-gate-pedestrian',at:p(220.0,-435.8)},frame:{yaw:-30,pitch:30},
          state:'At the stop line. The lights have turned green.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','slow-down','speed-up','signal-left','signal-right','horn'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left on the approach, so the drivers behind know you are turning into Squires Gate Lane.'}},
            {kind:'before',id:'mirror-before-slowing',action:'slow-down',needs:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'Slowed before the mirror',
              message:'Check the interior mirror before you slow down: you need to know how close the traffic behind is.'}},
            {kind:'required',id:'no-slowing',anyOf:['slow-down','give-way'],fault:{level:'serious',heading:'Response to signals - traffic lights',title:'Did not slow for the red light',
              message:'The lights were red. Slow down in good time to stop at the line.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Sped up at a red light',
              message:'The lights were red with someone on the crossing. Speeding up to get through would put them at risk.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left','slow-down'],['mirror-left','mirror-interior','signal-left','slow-down']],
          next:{then:'line'},
          explain:'Interior and left mirrors, signal left, then slow down: the lights were red, with someone crossing.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go','horn'],
          neutral:['look-right','look-left','mirror-interior'],
          rules:[
            {kind:'unsafe',id:'red-light',action:'go',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Went through a red light',
              message:'The lights were red and the pedestrian was on the crossing you were turning over. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:PED_HORN}
          ],
          accepted:[['give-way'],['look-right','give-way'],['look-left','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait at the line: the lights were red and the pedestrian was crossing.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'check-junction',anyOf:['look-right','look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check before going',
              message:'Green means go only if the way is clear. Check for anyone late across the road, and Squires Gate Lane for anyone late through the lights, before you turn.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited at a green light',
              message:'The lights were green and the crossing was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-left','mirror-left','go']],
          next:{go:'done'},
          explain:'Check the crossing and Squires Gate Lane, then go: the lights were green and the pedestrian was across.'
        }
      ]
    },
    {
      id:'amy-johnson-roundabout',
      title:'Roundabout, ahead',
      where:'Amy Johnson Way at its roundabout, second exit, ahead along Amy Johnson Way',
      instruction:'At the roundabout, take the second exit, please.',
      instructAt:p(-543.5,-162.4),
      starts:[{actor:'ring-car',at:p(-538.8,-141.7),delay:0}],
      endAt:p(-492.4,5.6),
      quiet:[{x:-499,z:-25,radius:18},{x:-508,z:-53,radius:10},{x:-516,z:-78,radius:10}],
      place:{
        approach:{pause:{kind:'moving',at:p(-526.4,-103.7)},frame:{yaw:0,pitch:22},state:'On Amy Johnson Way, the roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(-510.0,-67.4)},when:{actor:'ring-car',at:p(-511.9,-46.6)},frame:{yaw:-80,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-510.0,-67.4)},when:{actor:'ring-car',at:p(-487.0,-60.7)},frame:{yaw:-30,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-left','mirror-right'],
          rules:[
            {kind:'required',id:'mirror',anyOf:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'No mirror on the approach',
              message:'Check the interior mirror as you slow for the roundabout: you need to know how close the traffic behind is.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'minor',heading:'Signals - correctly',title:'Signalled left too early',
              message:'For the second exit, going ahead, give no signal on the approach: signal left only once you pass the exit before yours.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A right signal says you are going on round past your exit: everyone waiting at the next entries would be misled.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up into the roundabout',
              message:'Approach a roundabout at a speed you can stop from at the line: traffic was coming round from the right.'}}
          ],
          accepted:[['mirror-interior'],['mirror-interior','mirror-left']],
          next:{then:'line'},
          explain:'Interior mirror and no signal on the approach: you were going ahead, the second exit.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a roundabout you give way to traffic coming round from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the black car',
              message:'The black car coming round the roundabout from your right was close, crossing your way in. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the black car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the black car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the black car coming round from your right was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-left','mirror-interior','give-way','go'],
          neutral:['look-left','mirror-left','mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the black car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The black car had gone by and nothing more was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the black car had gone by.'
        }
      ]
    }
  ]
},BEFORE));
