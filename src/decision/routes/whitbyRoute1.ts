import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {CYCLIST,GREEN_RIGHT_CAR,HELREDALE_CROSSING_PEDESTRIAN,HELREDALE_GARDENS_RIGHT_CAR,SPITAL_BRIDGE_LEFT_CAR} from './whitbyRoute1Paths';

/**
 * Whitby: Spital Bridge and Green Lane: eight challenges on a loop from the test centre: pulling up and moving off on Spital Bridge, right into Helredale Gardens across oncoming traffic, a signal crossing on Helredale Road, turning right on to Green Lane, turning left on to Spital Bridge, the lights on Spital Bridge and the lights on Larpool Lane. Chosen from the map and the published evidence (content/packs/whitby/ROUTES.md). Scene whitby-route-1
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
  'helredale-gardens-right':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(142.6,739.6)},when:{actor:'helredale-gardens-right-car',at:p(147.8,777.1)},frame:{yaw:-10,pitch:40,shift:-4},
    state:'Waiting to turn right into Helredale Gardens.'}},
  'helredale-crossing':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(-61.4,448.9)},lights:'red',when:{actor:'helredale-crossing-pedestrian',at:p(-104.4,437)},panel:'right',frame:{yaw:0,pitch:44,shift:4},
    state:'On Helredale Road, the crossing just ahead.'}},
  'green-right':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(193.4,-47.4)},when:{actor:'green-right-car',at:p(170.3,-21.5)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the end of Saint Mary\'s Crescent, at the edge of Green Lane.'}},
  'spital-bridge-left':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-121.1,106.5)},when:{actor:'spital-bridge-left-car',at:p(-117.1,77.7)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the end of Green Lane, at the edge of Spital Bridge.'}},
  'larpool-lights':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(-131.7,399.9)},lights:'red',frame:{yaw:0,pitch:44,shift:-4},
    state:'Approaching the lights on Spital Bridge. They are red.'}},
  'abbots-lights':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(-142.0,467.7)},lights:'red',frame:{yaw:0,pitch:44,shift:-4},
    state:'Approaching the lights on Larpool Lane. They are red.'}}
};

export const WHITBY_ROUTE_1:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'whitby-1',
  title:'Whitby: Spital Bridge and Green Lane',
  scene:'whitby-route-1',
  briefing:'Whitby: Spital Bridge and Green Lane: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:-27.2,z:26.5,headingDeg:325},
  through:pts([[-44,-7],[13,6],[-39,88],[-141,125],[-156,174],[-174,307],[51,425],[107,583],[128,680],[125,747],[68,667],[52,562],[45,519],[-33,460],[-128,433],[-138,418],[-174,307],[-156,174],[-141,125],[11,64],[94,-84],[40,50],[-141,125],[-156,174],[-174,307],[-138,418],[-140,468],[-60,584],[-143,534],[-138,418],[-174,307],[-156,174],[-141,125],[-39,88],[13,6],[-36,14]]),
  shifts:[{from:p(-130.8,400.3),to:p(-121.8,396.7),left:-0.35},{from:p(65.1,533.3),to:p(64.3,530.6),left:-0.5},{from:p(36.9,514.9),to:p(36.6,511.6),left:-0.2},{from:p(-134.5,406.2),to:p(-134.6,401.3),left:-0.5},{from:p(140.3,-0.9),to:p(140.7,-3.7),left:-0.35},{from:p(-135.8,499.4),to:p(-134.3,501.3),left:-0.2},{from:p(-134.5,406.2),to:p(-134.7,400.8),left:0.2},{from:p(-151.0,154.4),to:p(-154.4,179.2),left:0.5}],
  actors:[
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    {id:'helredale-gardens-right-car',name:'white car',colour:'#e5e7eb',speed:9,path:pts(HELREDALE_GARDENS_RIGHT_CAR)},
    {id:'helredale-crossing-pedestrian',name:'pedestrian',colour:'#b45309',speed:1.3,kind:'pedestrian',path:pts(HELREDALE_CROSSING_PEDESTRIAN)},
    {id:'green-right-car',name:'grey car',colour:'#9ca3af',speed:9,path:pts(GREEN_RIGHT_CAR)},
    {id:'spital-bridge-left-car',name:'blue car',colour:'#1e3a8a',speed:9,path:pts(SPITAL_BRIDGE_LEFT_CAR)}
  ],
  challenges:[
    {
      id:'spital-bridge-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Spital Bridge, on the straight',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(-132.5,113.8),
      starts:[{actor:'cyclist',at:p(-144.5,134.6),delay:0}],
      endAt:p(-154.4,179.2),
      selfCancel:false,
      quiet:[{x:-154,z:179,radius:36}],
      place:{
        approach:{pause:{kind:'moving',at:p(-151.0,154.4)},frame:{yaw:-15,pitch:28},state:'On Spital Bridge.'},
        stopped:{pause:{kind:'stop',at:p(-154.4,179.2)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
      id:'spital-bridge-move-off',
      turn:'right',
      title:'Moving off',
      where:'Spital Bridge, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(-154.4,179.2),
      starts:[{actor:'cyclist',at:p(-144.5,134.6),delay:0}],
      endAt:p(-160.5,213.7),
      quietUntil:p(117.1,749.7),
      quiet:[{x:-154,z:179,radius:42},{x:-130,z:401,radius:30},{x:103,z:554,radius:30},{x:142,z:746,radius:30}],
      place:{
        check:{pause:{kind:'stop',at:p(-154.4,179.2)},when:{actor:'cyclist',at:p(-152.9,158.2)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(-154.4,179.2)},when:{actor:'cyclist',at:p(-160.5,213.6)},frame:{yaw:-170,pitch:26},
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
      id:'helredale-gardens-right',
      turn:'right',
      title:'Right turn across oncoming traffic',
      where:'Helredale Road, right into Helredale Gardens',
      instruction:'Take the next road on the right, please.',
      instructAt:p(124.4,653.5),
      starts:[{actor:'helredale-gardens-right-car',at:p(124.4,653.5),delay:0}],
      endAt:p(114.1,750.0),
      quietUntil:p(43.3,520.1),
      quiet:[{x:143,z:740,radius:14},{x:148,z:777,radius:22},{x:124,z:654,radius:16},{x:108,z:748,radius:30},{x:65,z:532,radius:30}],
      place:{
        approach:{pause:{kind:'moving',at:p(137.7,716.1)},frame:{yaw:0,pitch:20},state:'On Helredale Road.'},
        centre:{pause:{kind:'stop',at:p(142.6,739.6)},when:{actor:'helredale-gardens-right-car',at:p(147.8,777.1)},frame:{yaw:0,pitch:32},
          state:'Waiting to turn right into Helredale Gardens.'},
        clear:{pause:{kind:'stop',at:p(142.6,739.6)},when:{actor:'helredale-gardens-right-car',at:p(134.8,719.8)},frame:{yaw:40,pitch:32},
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
              message:'The white car was coming along Helredale Road towards you, close. Turning across it would have made it brake hard or hit you. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights only tells others you are there: never use it to ask for, or give, priority.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the white car coming along Helredale Road towards you has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Helredale Gardens',
              message:'Look into Helredale Gardens before you turn: someone may be walking across its mouth.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The white car had gone by and nothing else was coming: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Check Helredale Gardens is clear, then turn: the white car had gone by.'
        }
      ]
    },
    {
      id:'helredale-crossing',
      title:'Pedestrian crossing',
      where:'Helredale Road, the signal crossing',
      instruction:'Follow the road ahead, please.',
      instructAt:p(-30.2,463.9),
      starts:[{actor:'helredale-crossing-pedestrian',at:p(-30.2,463.9),delay:0}],
      lights:p(-104.17,435.22),
      endAt:p(-129.3,435.2),
      quietUntil:p(173.3,-19.7),
      quiet:[{x:-104,z:435,radius:18},{x:-141,z:434,radius:14},{x:-134,z:405,radius:16},{x:-127,z:103,radius:30},{x:141,z:-2,radius:30},{x:193,z:-35,radius:30}],
      place:{
        approach:{pause:{kind:'moving',at:p(-59.5,449.7)},lights:'red',frame:{yaw:0,pitch:24},state:'On Helredale Road, the crossing ahead.'},
        line:{pause:{kind:'stop',at:p(-93.8,439.0)},lights:'red',when:{actor:'helredale-crossing-pedestrian',at:p(-104.3,436.3)},frame:{yaw:0,pitch:30},
          state:'Stopped at the crossing.'},
        clear:{pause:{kind:'stop',at:p(-93.8,439.0)},lights:'red',when:{actor:'helredale-crossing-pedestrian',at:p(-103.3,428.9)},frame:{yaw:0,pitch:30},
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
      id:'green-right',
      turn:'right',
      title:'Emerging, right turn',
      where:'The end of Saint Mary\'s Crescent, right on to Green Lane',
      instruction:'At the end of the road, turn right, please.',
      instructAt:p(130.7,-84.5),
      starts:[{actor:'green-right-car',at:p(130.7,-84.5),delay:0}],
      endAt:p(152.9,-5.2),
      quietUntil:p(-140.1,127.0),
      laneClear:true,
      quiet:[{x:192,z:-46,radius:18},{x:170,z:-22,radius:14},{x:-128,z:105,radius:30}],
      place:{
        approach:{pause:{kind:'moving',at:p(180.1,-59.6)},frame:{yaw:0,pitch:22},state:'On Saint Mary\'s Crescent, Green Lane ahead.'},
        line:{pause:{kind:'stop',at:p(193.4,-47.4)},when:{actor:'green-right-car',at:p(170.3,-21.5)},frame:{yaw:-60,pitch:26},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(193.4,-47.4)},when:{actor:'green-right-car',at:p(212.3,-56.2)},frame:{yaw:-10,pitch:26},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right as you come to the end, so the drivers on Green Lane know where you are going.'}},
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
              message:'Look right first: turning right, the traffic in the near lane, which you cross, comes along Green Lane from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the grey car',
              message:'The grey car coming along Green Lane from the right was close, in the lane you were crossing. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the grey car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the grey car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the grey car coming along Green Lane from the right was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the grey car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: you are turning into the far lane, where traffic comes from the left.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The grey car had gone by and Green Lane was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the grey car had gone by.'
        }
      ]
    },
    {
      id:'spital-bridge-left',
      turn:'left',
      title:'Emerging, left turn',
      where:'The end of Green Lane, left on to Spital Bridge',
      instruction:'At the end of the road, turn left, please.',
      instructAt:p(-42.3,91.5),
      starts:[{actor:'spital-bridge-left-car',at:p(-42.3,91.5),delay:0}],
      endAt:p(-150.2,149.6),
      laneClear:true,
      quiet:[{x:-121,z:107,radius:18},{x:-117,z:78,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(-103.5,110.0)},frame:{yaw:0,pitch:22},state:'On Green Lane, Spital Bridge ahead.'},
        line:{pause:{kind:'stop',at:p(-121.1,106.5)},when:{actor:'spital-bridge-left-car',at:p(-117.1,77.7)},frame:{yaw:-60,pitch:26},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-121.1,106.5)},when:{actor:'spital-bridge-left-car',at:p(-141.4,129.3)},frame:{yaw:10,pitch:26},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left as you come to the end, so the drivers on Spital Bridge know where you are going.'}},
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
              message:'Look right first: turning left, you join the lane of the traffic coming along Spital Bridge from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the blue car',
              message:'The blue car coming along Spital Bridge from the right was close, in the lane you were joining. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the blue car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the blue car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the blue car coming along Spital Bridge from the right was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the blue car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: for anyone crossing, and traffic slowing ahead.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The blue car had gone by and Spital Bridge was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the blue car had gone by.'
        }
      ]
    },
    {
      id:'larpool-lights',
      title:'Traffic lights, ahead',
      where:'Spital Bridge, the lights at Larpool Lane',
      instruction:'Follow the road ahead, please.',
      instructAt:p(-144.5,379.2),
      starts:[],
      lights:p(-139.4,427.1),
      endAt:p(-140.0,461.5),
      quietUntil:p(-159.6,609.0),
      quiet:[{x:-138,z:434,radius:24},{x:-135,z:501,radius:30},{x:-161,z:634,radius:30}],
      place:{
        approach:{pause:{kind:'moving',at:p(-131.7,399.9)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the lights on Spital Bridge.'},
        line:{pause:{kind:'stop',at:p(-135.7,417.9)},lights:'red',frame:{yaw:0,pitch:30},state:'Stopped at the stop line.'},
        clear:{pause:{kind:'stop',at:p(-135.7,417.9)},lights:'red',frame:{yaw:10,pitch:30},state:'At the stop line. The lights have turned green.'}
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
              message:'The lights were red. Slow down in good time to stop at the line.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Sped up at a red light',
              message:'The lights were red. Slow down to stop at the line.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['mirror-interior','slow-down'],['mirror-interior','mirror-left','slow-down']],
          next:{then:'line'},
          explain:'Interior mirror, then slow down: the lights were red.'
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
          explain:'Wait at the line: the lights were red.'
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
      id:'abbots-lights',
      title:'Traffic lights, ahead',
      where:'Larpool Lane, the lights at Helredale Road',
      instruction:'Follow the road ahead, please.',
      instructAt:p(-142.1,521.7),
      starts:[],
      lights:p(-144.5,440.3),
      endAt:p(-134.7,407.1),
      quietUntil:p(-38.8,-15.4),
      quiet:[{x:-138,z:434,radius:24},{x:-128,z:103,radius:30},{x:43,z:46,radius:30},{x:-20,z:-32,radius:30}],
      place:{
        approach:{pause:{kind:'moving',at:p(-142.0,467.7)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the lights on Larpool Lane.'},
        line:{pause:{kind:'stop',at:p(-143.8,449.8)},lights:'red',frame:{yaw:0,pitch:30},state:'Stopped at the stop line.'},
        clear:{pause:{kind:'stop',at:p(-143.8,449.8)},lights:'red',frame:{yaw:10,pitch:30},state:'At the stop line. The lights have turned green.'}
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
              message:'The lights were red. Slow down in good time to stop at the line.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Sped up at a red light',
              message:'The lights were red. Slow down to stop at the line.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['mirror-interior','slow-down'],['mirror-interior','mirror-left','slow-down']],
          next:{then:'line'},
          explain:'Interior mirror, then slow down: the lights were red.'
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
          explain:'Wait at the line: the lights were red.'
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
    }
  ]
},BEFORE));
