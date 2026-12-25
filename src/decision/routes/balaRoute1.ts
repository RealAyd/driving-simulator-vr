import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {CYCLIST,FFORDD_Y_GERDDI_RIGHT_CAR,HEOL_TEGID_RIGHT_CAR,STRYD_Y_FRON_RIGHT_CAR,Y_STRYD_FAWR_CROSSING_PEDESTRIAN,Y_STRYD_FAWR_LEFT_CAR,Y_STRYD_FAWR_RIGHT_CAR} from './balaRoute1Paths';

/**
 * Bala: Y Stryd Fawr and Heol Pensarn: eight challenges on a loop from the test centre: turning right on to Y Stryd Fawr, a signal crossing on Y Stryd Fawr, right into Ffordd y Gerddi across oncoming traffic, turning left on to Y Stryd Fawr, pulling up and moving off on Heol Pensarn, turning right on to Stryd y Fron and right into Heol Tegid across oncoming traffic. Chosen from the map and the published evidence (content/packs/bala/ROUTES.md). Scene bala-route-1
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
  'y-stryd-fawr-right':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-19.0,-32.8)},when:{actor:'y-stryd-fawr-right-car',at:p(0.3,-61.3)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the end of Heol Aran, at the edge of Y Stryd Fawr.'}},
  'y-stryd-fawr-crossing':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(262.6,-315.1)},lights:'red',when:{actor:'y-stryd-fawr-crossing-pedestrian',at:p(292.3,-347.1)},panel:'right',frame:{yaw:0,pitch:44,shift:4},
    state:'On Y Stryd Fawr, the crossing just ahead.'}},
  'ffordd-y-gerddi-right':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(449.4,-153.9)},when:{actor:'ffordd-y-gerddi-right-car',at:p(458.5,-113.1)},frame:{yaw:-10,pitch:40,shift:-4},
    state:'Waiting to turn right into Ffordd y Gerddi.'}},
  'y-stryd-fawr-left':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(113.6,-162.7)},when:{actor:'y-stryd-fawr-left-car',at:p(128.4,-187.0)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the end of Heol Tegid, at the edge of Y Stryd Fawr.'}},
  'stryd-y-fron-right':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-403.7,-106.6)},when:{actor:'stryd-y-fron-right-car',at:p(-378.4,-62.4)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the end of Cae Croes, at the edge of Stryd y Fron.'}},
  'heol-tegid-right':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(102.3,-166.4)},when:{actor:'heol-tegid-right-car',at:p(132.1,-190.6)},frame:{yaw:-10,pitch:40,shift:-4},
    state:'Waiting to turn right into Heol Tegid.'}}
};

export const BALA_ROUTE_1:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'bala-1',
  title:'Bala: Y Stryd Fawr and Heol Pensarn',
  scene:'bala-route-1',
  briefing:'Bala: Y Stryd Fawr and Heol Pensarn: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:55.8,z:-13.5,headingDeg:222},
  through:pts([[41,3],[1,-11],[136,-197],[323,-365],[420,-264],[373,-55],[199,-64],[42,-105],[-107,34],[-265,44],[-405,-35],[-316,20],[-107,34],[42,-105],[133,-147],[137,-103],[68,-27]]),
  shifts:[{from:p(-20.0,-33.9),to:p(-21.6,-35.8),left:-0.2},{from:p(-346.5,-6.4),to:p(-349.8,-7.5),left:-0.5},{from:p(-66.2,0.3),to:p(-84.5,17.3),left:.5}],
  actors:[
    {id:'y-stryd-fawr-right-car',name:'white car',colour:'#e5e7eb',speed:9,path:pts(Y_STRYD_FAWR_RIGHT_CAR)},
    {id:'y-stryd-fawr-crossing-pedestrian',name:'pedestrian',colour:'#b45309',speed:1.3,kind:'pedestrian',path:pts(Y_STRYD_FAWR_CROSSING_PEDESTRIAN)},
    {id:'ffordd-y-gerddi-right-car',name:'grey car',colour:'#9ca3af',speed:9,path:pts(FFORDD_Y_GERDDI_RIGHT_CAR)},
    {id:'y-stryd-fawr-left-car',name:'blue car',colour:'#1e3a8a',speed:9,path:pts(Y_STRYD_FAWR_LEFT_CAR)},
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    {id:'stryd-y-fron-right-car',name:'red car',colour:'#b91c1c',speed:9,path:pts(STRYD_Y_FRON_RIGHT_CAR)},
    {id:'heol-tegid-right-car',name:'black car',colour:'#1f2328',speed:9,path:pts(HEOL_TEGID_RIGHT_CAR)}
  ],
  challenges:[
    {
      id:'y-stryd-fawr-right',
      turn:'right',
      title:'Emerging, right turn',
      where:'The end of Heol Aran, right on to Y Stryd Fawr',
      instruction:'At the crossroads, turn right, please.',
      instructAt:p(18.7,10.6),
      starts:[{actor:'y-stryd-fawr-right-car',at:p(18.7,10.6),delay:0}],
      endAt:p(10.6,-76.4),
      quiet:[{x:-19,z:-33,radius:18},{x:0,z:-61,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(-7.1,-19.3)},frame:{yaw:0,pitch:22},state:'On Heol Aran, Y Stryd Fawr ahead.'},
        line:{pause:{kind:'stop',at:p(-19.0,-32.8)},when:{actor:'y-stryd-fawr-right-car',at:p(0.3,-61.3)},frame:{yaw:-60,pitch:26},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-19.0,-32.8)},when:{actor:'y-stryd-fawr-right-car',at:p(-39.3,-23.8)},frame:{yaw:-10,pitch:26},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right as you come to the end, so the drivers on Y Stryd Fawr know where you are going.'}},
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
              message:'Look right first: turning right, the traffic in the near lane, which you cross, comes along Y Stryd Fawr from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the white car',
              message:'The white car coming along Y Stryd Fawr from the right was close, in the lane you were crossing. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the white car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the white car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the white car coming along Y Stryd Fawr from the right was close.'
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
              message:'The white car had gone by and Y Stryd Fawr was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the white car had gone by.'
        }
      ]
    },
    {
      id:'y-stryd-fawr-crossing',
      title:'Pedestrian crossing',
      where:'Y Stryd Fawr, the signal crossing',
      instruction:'Follow the road ahead, please.',
      instructAt:p(235.8,-290.8),
      starts:[{actor:'y-stryd-fawr-crossing-pedestrian',at:p(235.8,-290.8),delay:0}],
      lights:p(296.30,-342.64),
      endAt:p(314.2,-360.1),
      quietUntil:p(432.7,-125.7),
      quiet:[{x:296,z:-343,radius:8},{x:343,z:-381,radius:30},{x:450,z:-144,radius:30}],
      place:{
        approach:{pause:{kind:'moving',at:p(262.6,-315.1)},lights:'red',frame:{yaw:0,pitch:24},state:'On Y Stryd Fawr, the crossing ahead.'},
        line:{pause:{kind:'stop',at:p(289.5,-339.0)},lights:'red',when:{actor:'y-stryd-fawr-crossing-pedestrian',at:p(295.6,-343.5)},frame:{yaw:0,pitch:30},
          state:'Stopped at the crossing.'},
        clear:{pause:{kind:'stop',at:p(289.5,-339.0)},lights:'red',when:{actor:'y-stryd-fawr-crossing-pedestrian',at:p(300.5,-337.8)},frame:{yaw:0,pitch:30},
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
      id:'ffordd-y-gerddi-right',
      turn:'right',
      title:'Right turn across oncoming traffic',
      where:'B4391, right into Ffordd y Gerddi',
      instruction:'Take the next road on the right, please.',
      instructAt:p(431.2,-231.4),
      starts:[{actor:'ffordd-y-gerddi-right-car',at:p(431.2,-231.4),delay:0}],
      endAt:p(430.7,-123.5),
      quietUntil:p(89.7,-149.1),
      quiet:[{x:449,z:-154,radius:14},{x:459,z:-113,radius:22},{x:431,z:-231,radius:16},{x:297,z:33,radius:30},{x:108,z:-166,radius:30}],
      place:{
        approach:{pause:{kind:'moving',at:p(439.7,-196.9)},frame:{yaw:0,pitch:20},state:'On the B4391.'},
        centre:{pause:{kind:'stop',at:p(449.4,-153.9)},when:{actor:'ffordd-y-gerddi-right-car',at:p(458.5,-113.1)},frame:{yaw:0,pitch:32},
          state:'Waiting to turn right into Ffordd y Gerddi.'},
        clear:{pause:{kind:'stop',at:p(449.4,-153.9)},when:{actor:'ffordd-y-gerddi-right-car',at:p(442.2,-173.7)},frame:{yaw:40,pitch:32},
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
              message:'The grey car was coming along the B4391 towards you, close. Turning across it would have made it brake hard or hit you. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights only tells others you are there: never use it to ask for, or give, priority.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the grey car coming along the B4391 towards you has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Ffordd y Gerddi',
              message:'Look into Ffordd y Gerddi before you turn: someone may be walking across its mouth.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The grey car had gone by and nothing else was coming: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Check Ffordd y Gerddi is clear, then turn: the grey car had gone by.'
        }
      ]
    },
    {
      id:'y-stryd-fawr-left',
      turn:'left',
      title:'Emerging, left turn',
      where:'The end of Heol Tegid, left on to Y Stryd Fawr',
      instruction:'At the end of the road, turn left, please.',
      instructAt:p(170.7,-103.0),
      starts:[{actor:'y-stryd-fawr-left-car',at:p(170.7,-103.0),delay:0}],
      endAt:p(71.9,-131.6),
      quiet:[{x:114,z:-163,radius:18},{x:128,z:-187,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(126.8,-150.5)},frame:{yaw:0,pitch:22},state:'On Heol Tegid, Y Stryd Fawr ahead.'},
        line:{pause:{kind:'stop',at:p(113.6,-162.7)},when:{actor:'y-stryd-fawr-left-car',at:p(128.4,-187.0)},frame:{yaw:-60,pitch:26},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(113.6,-162.7)},when:{actor:'y-stryd-fawr-left-car',at:p(87.5,-146.9)},frame:{yaw:10,pitch:26},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left as you come to the end, so the drivers on Y Stryd Fawr know where you are going.'}},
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
              message:'Look right first: turning left, you join the lane of the traffic coming along Y Stryd Fawr from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the blue car',
              message:'The blue car coming along Y Stryd Fawr from the right was close, in the lane you were joining. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the blue car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the blue car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the blue car coming along Y Stryd Fawr from the right was close.'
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
              message:'The blue car had gone by and Y Stryd Fawr was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the blue car had gone by.'
        }
      ]
    },
    {
      id:'heol-pensarn-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Heol Pensarn, on the straight',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(-50.6,-13.7),
      starts:[{actor:'cyclist',at:p(-50.6,-13.7),delay:0}],
      endAt:p(-84.5,17.3),
      selfCancel:false,
      quiet:[{x:-85,z:17,radius:36}],
      place:{
        approach:{pause:{kind:'moving',at:p(-66.2,0.3)},frame:{yaw:-15,pitch:28},state:'On Heol Pensarn.'},
        stopped:{pause:{kind:'stop',at:p(-84.5,17.3)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
      id:'heol-pensarn-move-off',
      turn:'right',
      title:'Moving off',
      where:'Heol Pensarn, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(-84.5,17.3),
      starts:[{actor:'cyclist',at:p(-50.6,-13.7),delay:0}],
      endAt:p(-111.0,40.3),
      quietUntil:p(-387.5,-86.9),
      quiet:[{x:-85,z:17,radius:42},{x:-189,z:106,radius:30},{x:-349,z:-7,radius:30},{x:-398,z:-109,radius:30}],
      place:{
        check:{pause:{kind:'stop',at:p(-84.5,17.3)},when:{actor:'cyclist',at:p(-70.1,2.1)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(-84.5,17.3)},when:{actor:'cyclist',at:p(-110.9,40.2)},frame:{yaw:-170,pitch:26},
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
      id:'stryd-y-fron-right',
      turn:'right',
      title:'Emerging, right turn',
      where:'The end of Cae Croes, right on to Stryd y Fron',
      instruction:'At the crossroads, turn right, please.',
      instructAt:p(-404.6,-29.8),
      starts:[{actor:'stryd-y-fron-right-car',at:p(-404.6,-29.8),delay:0}],
      endAt:p(-377.7,-63.9),
      quietUntil:p(128.0,-153.7),
      quiet:[{x:-404,z:-107,radius:18},{x:-378,z:-62,radius:14},{x:-187,z:104,radius:30},{x:109,z:-169,radius:30}],
      place:{
        approach:{pause:{kind:'moving',at:p(-414.0,-92.4)},frame:{yaw:0,pitch:22},state:'On Cae Croes, Stryd y Fron ahead.'},
        line:{pause:{kind:'stop',at:p(-403.7,-106.6)},when:{actor:'stryd-y-fron-right-car',at:p(-378.4,-62.4)},frame:{yaw:-60,pitch:26},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-403.7,-106.6)},when:{actor:'stryd-y-fron-right-car',at:p(-406.9,-131.9)},frame:{yaw:-10,pitch:26},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right as you come to the end, so the drivers on Stryd y Fron know where you are going.'}},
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
              message:'Look right first: turning right, the traffic in the near lane, which you cross, comes along Stryd y Fron from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the red car',
              message:'The red car coming along Stryd y Fron from the right was close, in the lane you were crossing. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the red car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the red car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the red car coming along Stryd y Fron from the right was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the red car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: you are turning into the far lane, where traffic comes from the left.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The red car had gone by and Stryd y Fron was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the red car had gone by.'
        }
      ]
    },
    {
      id:'heol-tegid-right',
      turn:'right',
      title:'Right turn across oncoming traffic',
      where:'Y Stryd Fawr, right into Heol Tegid',
      instruction:'Take the next road on the right, please.',
      instructAt:p(39.8,-105.1),
      starts:[{actor:'heol-tegid-right-car',at:p(39.8,-105.1),delay:0}],
      endAt:p(130.2,-151.6),
      quietUntil:p(137.8,-104.2),
      quiet:[{x:102,z:-166,radius:14},{x:132,z:-191,radius:22},{x:40,z:-105,radius:16},{x:154,z:-123,radius:30}],
      place:{
        approach:{pause:{kind:'moving',at:p(68.0,-132.8)},frame:{yaw:0,pitch:20},state:'On Y Stryd Fawr.'},
        centre:{pause:{kind:'stop',at:p(102.3,-166.4)},when:{actor:'heol-tegid-right-car',at:p(132.1,-190.6)},frame:{yaw:0,pitch:32},
          state:'Waiting to turn right into Heol Tegid.'},
        clear:{pause:{kind:'stop',at:p(102.3,-166.4)},when:{actor:'heol-tegid-right-car',at:p(89.8,-149.2)},frame:{yaw:40,pitch:32},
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
              message:'The black car was coming along Y Stryd Fawr towards you, close. Turning across it would have made it brake hard or hit you. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights only tells others you are there: never use it to ask for, or give, priority.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the black car coming along Y Stryd Fawr towards you has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Heol Tegid',
              message:'Look into Heol Tegid before you turn: someone may be walking across its mouth.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The black car had gone by and nothing else was coming: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Check Heol Tegid is clear, then turn: the black car had gone by.'
        }
      ]
    }
  ]
},BEFORE));
