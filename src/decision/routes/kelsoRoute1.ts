import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {COLDSTREAM_ROUNDABOUT_CAR,CYCLIST,JEDBURGH_MINI_CAR,ROSE_LANE_MINI_CAR,ROTARY_CROSSING_PEDESTRIAN,SQUARE_RIGHT_CAR,YETHOLM_RIGHT_CAR} from './kelsoRoute1Paths';

/**
 * Kelso, Kelso Bridge and Hunter's Bridge: eight challenges on a loop from the test centre on the Pinnaclehill Industrial Estate: right on to Yetholm Road, the Jedburgh Road mini-roundabout, pulling up and moving off by the river, right from Bridge Street into The Square across oncoming traffic, the Rose Lane mini-roundabout, the third exit at the Coldstream Road roundabout, and a signal crossing on Rotary Way. Chosen from the map and the published evidence (content/packs/kelso/ROUTES.md). Scene kelso-route-1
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
  'yetholm-right':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-169.5,773.7)},when:{actor:'yetholm-right-car',at:p(-195.5,752.2)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the end of the industrial estate road, at the edge of Yetholm Road.'}},
  'jedburgh-mini':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-411.6,351.0)},when:{actor:'jedburgh-mini-car',at:p(-445.8,322.2)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line of the mini-roundabout.'}},
  'square-right':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(-569.1,-203.6)},when:{actor:'square-right-car',at:p(-587.2,-241.6)},frame:{yaw:-10,pitch:40,shift:-4},
    state:'Waiting to turn right into The Square.'}},
  'rose-lane-mini':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-327.5,-309.9)},when:{actor:'rose-lane-mini-car',at:p(-297.9,-307.1)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line of the mini-roundabout.'}},
  'coldstream-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-89.9,-492.6)},when:{actor:'coldstream-roundabout-car',at:p(-64.0,-489.6)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line of the roundabout.'}},
  'rotary-crossing':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(-150.5,563.5)},lights:'red',when:{actor:'rotary-crossing-pedestrian',at:p(-183.6,594.8)},panel:'right',frame:{yaw:0,pitch:44,shift:4},
    state:'On Rotary Way, the crossing just ahead.'}}
};

export const KELSO_ROUTE_1:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'kelso-1',
  title:'Kelso: Kelso Bridge and Hunter\'s Bridge',
  scene:'kelso-route-1',
  briefing:'Kelso: Kelso Bridge and Hunter\'s Bridge: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:-74.1,z:696.6,headingDeg:228},
  through:pts([[-214.3,731.3],[-339.3,459.6],[-531.3,83.9],[-482,-63.1],[-480.3,-282.4],[-350.5,-309],[-194.7,-388.2],[126.6,-345.3],[241.5,-30],[88,357.4],[-121.2,538.5],[-209,738.1],[-129.4,740.8]]),
  shifts:[{from:p(-653.7,268.0),to:p(-649.0,243.6),left:0.5},{from:p(-565.5,-196.4),to:p(-569.1,-203.6),left:0.6}],
  actors:[
    {id:'yetholm-right-car',name:'white car',colour:'#e5e7eb',speed:9,path:pts(YETHOLM_RIGHT_CAR)},
    {id:'jedburgh-mini-car',name:'grey car',colour:'#9ca3af',speed:8,path:pts(JEDBURGH_MINI_CAR)},
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    {id:'square-right-car',name:'blue car',colour:'#1e3a8a',speed:9,path:pts(SQUARE_RIGHT_CAR)},
    {id:'rose-lane-mini-car',name:'red car',colour:'#b91c1c',speed:8,path:pts(ROSE_LANE_MINI_CAR)},
    {id:'coldstream-roundabout-car',name:'black car',colour:'#1f2328',speed:8,path:pts(COLDSTREAM_ROUNDABOUT_CAR)},
    {id:'rotary-crossing-pedestrian',name:'pedestrian',colour:'#b45309',speed:1.3,kind:'pedestrian',path:pts(ROTARY_CROSSING_PEDESTRIAN)}
  ],
  challenges:[
    {
      id:'yetholm-right',
      turn:'right',
      title:'Emerging, right turn',
      where:'Leaving the test centre: the end of the industrial estate road, right on to Yetholm Road',
      instruction:'At the end of the road, turn right, please.',
      instructAt:p(-93.0,712.9),
      starts:[{actor:'yetholm-right-car',at:p(-93.0,712.9),delay:0}],
      endAt:p(-208.2,741.8),
      quiet:[{x:-169,z:774,radius:18},{x:-196,z:752,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(-155.3,762.7)},frame:{yaw:0,pitch:22},state:'On the industrial estate road, Yetholm Road ahead.'},
        line:{pause:{kind:'stop',at:p(-169.5,773.7)},when:{actor:'yetholm-right-car',at:p(-195.5,752.2)},frame:{yaw:-60,pitch:26},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-169.5,773.7)},when:{actor:'yetholm-right-car',at:p(-161.5,794.9)},frame:{yaw:-10,pitch:26},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right as you come to the end, so the drivers on Yetholm Road know where you are going.'}},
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
              message:'Look right first: turning right, the traffic in the near lane, which you cross, comes along Yetholm Road from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the white car',
              message:'The white car coming along Yetholm Road from the right was close, in the lane you were crossing. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the white car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the white car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the white car coming along Yetholm Road from the right was close.'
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
              message:'The white car had gone by and Yetholm Road was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the white car had gone by.'
        }
      ]
    },
    {
      id:'jedburgh-mini',
      title:'Mini-roundabout, ahead',
      where:'Station Road at Jedburgh Road, ahead on to Kelso Bridge Approach',
      instruction:'At the mini-roundabout, follow the road ahead, please.',
      instructAt:p(-369.9,410.5),
      starts:[{actor:'jedburgh-mini-car',at:p(-369.9,410.5),delay:0}],
      endAt:p(-456.7,321.2),
      quiet:[{x:-420,z:343,radius:16},{x:-399,z:364,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(-393.4,372.0)},frame:{yaw:0,pitch:22},state:'On Station Road, the mini-roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(-411.6,351.0)},when:{actor:'jedburgh-mini-car',at:p(-445.8,322.2)},frame:{yaw:-60,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-411.6,351.0)},when:{actor:'jedburgh-mini-car',at:p(-431.7,353.6)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-left','mirror-right'],
          rules:[
            {kind:'required',id:'mirror',anyOf:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'No mirror on the approach',
              message:'Check the interior mirror as you slow for the mini-roundabout: you need to know how close the traffic behind is.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:NOT_TURNING},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'serious',heading:'Signals - correctly',title:'Signalled left too soon',
              message:'A left signal on the approach says you are taking the first exit: signal left only once you are past it.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up into the mini-roundabout',
              message:'Slow down for the mini-roundabout: you may have to give way to traffic coming round from the right.'}}
          ],
          accepted:[['mirror-interior'],['mirror-interior','mirror-left']],
          next:{then:'line'},
          explain:'Interior mirror and no signal on the approach: you were going ahead.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Waiting was right, but look right first so you know what you are waiting for.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the grey car',
              message:'The grey car was coming towards you and turning right at the mini-roundabout, across your way. Give way to it. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the grey car\'s way',
              message:'Edging out put the car in the grey car\'s way. Wait at the line until it has gone by.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the grey car coming towards you was turning right, across your way.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['look-left','mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Look right again just before you go: another car may be coming round.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The grey car had gone by and nothing else was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the grey car had gone by.'
        }
      ]
    },
    {
      id:'river-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'the road by the river, on the straight',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(-640.0,319.9),
      starts:[{actor:'cyclist',at:p(-640.0,319.9),delay:0}],
      endAt:p(-649.0,243.6),
      selfCancel:false,
      quiet:[{x:-649,z:244,radius:36}],
      place:{
        approach:{pause:{kind:'moving',at:p(-653.7,268.0)},frame:{yaw:-15,pitch:28},state:'On the road by the river.'},
        stopped:{pause:{kind:'stop',at:p(-649.0,243.6)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
      id:'river-move-off',
      turn:'right',
      title:'Moving off',
      where:'the road by the river, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(-649.0,243.6),
      starts:[{actor:'cyclist',at:p(-640.0,319.9),delay:0}],
      endAt:p(-636.8,210.8),
      quietUntil:p(-616.3,182.1),
      quiet:[{x:-649,z:244,radius:42}],
      place:{
        check:{pause:{kind:'stop',at:p(-649.0,243.6)},when:{actor:'cyclist',at:p(-652.2,264.6)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(-649.0,243.6)},when:{actor:'cyclist',at:p(-636.8,210.9)},frame:{yaw:-170,pitch:26},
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
      id:'square-right',
      turn:'right',
      title:'Right turn across oncoming traffic',
      where:'Bridge Street, right into The Square',
      instruction:'Take the next road on the right, please.',
      instructAt:p(-514.2,-111.3),
      starts:[{actor:'square-right-car',at:p(-514.2,-111.3),delay:0}],
      endAt:p(-549.5,-232.4),
      quiet:[{x:-569,z:-204,radius:14},{x:-587,z:-242,radius:22},{x:-514,z:-111,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(-550.0,-169.6)},frame:{yaw:0,pitch:20},state:'On Bridge Street.'},
        centre:{pause:{kind:'stop',at:p(-569.1,-203.6)},when:{actor:'square-right-car',at:p(-587.2,-241.6)},frame:{yaw:0,pitch:32},
          state:'Waiting to turn right into The Square.'},
        clear:{pause:{kind:'stop',at:p(-569.1,-203.6)},when:{actor:'square-right-car',at:p(-558.8,-191.1)},frame:{yaw:40,pitch:32},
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
              message:'The blue car was coming towards you, close. Turning across it would have made it brake hard or hit you. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights only tells others you are there: never use it to ask for, or give, priority.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the blue car coming towards you has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into The Square',
              message:'Look into The Square before you turn: someone may be walking across its mouth.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The blue car had gone by and nothing else was coming: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Check The Square is clear, then turn: the blue car had gone by.'
        }
      ]
    },
    {
      id:'rose-lane-mini',
      title:'Mini-roundabout, ahead',
      where:'Coalmarket at Rose Lane, ahead on to Shedden Park Road',
      instruction:'At the mini-roundabout, follow the road ahead, please.',
      instructAt:p(-421.3,-315.1),
      starts:[{actor:'rose-lane-mini-car',at:p(-421.3,-315.1),delay:0}],
      endAt:p(-288.7,-314.1),
      quiet:[{x:-316,z:-312,radius:16},{x:-345,z:-310,radius:14},{x:-292,z:-318,radius:20}],
      place:{
        approach:{pause:{kind:'moving',at:p(-355.4,-311.4)},frame:{yaw:0,pitch:22},state:'On Coalmarket, the mini-roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(-327.5,-309.9)},when:{actor:'rose-lane-mini-car',at:p(-297.9,-307.1)},frame:{yaw:-60,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-327.5,-309.9)},when:{actor:'rose-lane-mini-car',at:p(-319.7,-330.8)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-left','mirror-right'],
          rules:[
            {kind:'required',id:'mirror',anyOf:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'No mirror on the approach',
              message:'Check the interior mirror as you slow for the mini-roundabout: you need to know how close the traffic behind is.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:NOT_TURNING},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'serious',heading:'Signals - correctly',title:'Signalled left too soon',
              message:'A left signal on the approach says you are taking the first exit: signal left only once you are past it.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up into the mini-roundabout',
              message:'Slow down for the mini-roundabout: you may have to give way to traffic coming round from the right.'}}
          ],
          accepted:[['mirror-interior'],['mirror-interior','mirror-left']],
          next:{then:'line'},
          explain:'Interior mirror and no signal on the approach: you were going ahead.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Waiting was right, but look right first so you know what you are waiting for.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the red car',
              message:'The red car was coming towards you and turning right at the mini-roundabout, across your way. Give way to it. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the red car\'s way',
              message:'Edging out put the car in the red car\'s way. Wait at the line until it has gone by.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the red car coming towards you was turning right, across your way.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['look-left','mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Look right again just before you go: another car may be coming round.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The red car had gone by and nothing else was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the red car had gone by.'
        }
      ]
    },
    {
      id:'coldstream-roundabout',
      turn:'right',
      title:'Roundabout, turn right (third exit)',
      where:'Shedden Park Road at the Coldstream Road roundabout, right on to Bullet Loan',
      instruction:'At the roundabout, take the third exit, please.',
      instructAt:p(-159.2,-420.2),
      starts:[{actor:'coldstream-roundabout-car',at:p(-159.2,-420.2),delay:0}],
      endAt:p(-46.0,-484.3),
      quiet:[{x:-78,z:-504,radius:15},{x:-100,z:-478,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(-107.1,-470.9)},frame:{yaw:0,pitch:22},state:'On Shedden Park Road, the roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(-89.9,-492.6)},when:{actor:'coldstream-roundabout-car',at:p(-64.0,-489.6)},frame:{yaw:-60,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-89.9,-492.6)},when:{actor:'coldstream-roundabout-car',at:p(-96.7,-516.3)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right on the approach: you are taking the third exit.'}},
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
              message:'Waiting was right, but look right first so you know what you are waiting for.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the black car',
              message:'The black car was coming round the roundabout from your right, close. Give way to traffic on the roundabout. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the black car\'s way',
              message:'Edging out put the car in the black car\'s way. Wait at the line until it has gone by.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the black car coming round from your right was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['look-left','mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Look right again just before you go: another car may be coming round.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The black car had gone by and nothing else was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the black car had gone by.'
        }
      ]
    },
    {
      id:'rotary-crossing',
      title:'Pedestrian crossing',
      where:'Rotary Way, the signal crossing',
      instruction:'Follow the road ahead, please.',
      instructAt:p(-130.8,548.2),
      starts:[{actor:'rotary-crossing-pedestrian',at:p(-130.8,548.2),delay:0}],
      lights:p(-187.32,590.02),
      endAt:p(-205.1,607.7),
      quiet:[{x:-187,z:590,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(-150.5,563.5)},lights:'red',frame:{yaw:0,pitch:24},state:'On Rotary Way, the crossing ahead.'},
        line:{pause:{kind:'stop',at:p(-178.9,585.6)},lights:'red',when:{actor:'rotary-crossing-pedestrian',at:p(-186.6,590.9)},frame:{yaw:0,pitch:30},
          state:'Stopped at the crossing.'},
        clear:{pause:{kind:'stop',at:p(-178.9,585.6)},lights:'red',when:{actor:'rotary-crossing-pedestrian',at:p(-191.3,585.0)},frame:{yaw:0,pitch:30},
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
    }
  ]
},BEFORE));
