import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {CARN_ROUNDABOUT_CAR,CHARLESTOWN_LEFT_PEDESTRIAN,CHARLESTOWN_PEDESTRIAN_THREE,CHARLESTOWN_PEDESTRIAN_TWO,CYCLIST,DIVINITY_RIGHT_CAR,DIVINITY_TURN_CAR} from './craigavonRoute1Paths';

/**
 * Craigavon, Carn Road and Charlestown Road: eight challenges on a loop from the test centre. Chosen from the map and the published evidence (content/packs/craigavon/ROUTES.md). Scene craigavon-route-1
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
  'charlestown-left':{first:'approach',second:'mouth',place:{pause:{kind:'stop',at:p(257.6,-874.8)},when:{actor:'charlestown-left-pedestrian',at:p(242.5,-883.2)},panel:'right',frame:{yaw:10,pitch:40,shift:-2},
    state:'Waiting to turn left into Charlestown Road.'}},
  'divinity-right':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(270.6,-373.2)},when:{actor:'divinity-right-car',at:p(285.1,-404.8)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the end of Diviny Drive, at the edge of Carn Road.'}},
  'carn-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-257.0,-209.1)},when:{actor:'carn-roundabout-car',at:p(-272.3,-228.0)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line of the roundabout.'}},
  'divinity-turn':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(257.8,-371.6)},when:{actor:'divinity-turn-car',at:p(283.6,-402.7)},frame:{yaw:-10,pitch:40,shift:-4},
    state:'Waiting to turn right into Diviny Drive.'}}
};

export const CRAIGAVON_ROUTE_1:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'craigavon-1',
  title:'Craigavon: Carn Road and Charlestown Road',
  scene:'craigavon-route-1',
  briefing:'Craigavon: Carn Road and Charlestown Road: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVA result.',
  start:{x:422.8,z:-233,headingDeg:312},
  through:pts([[398,-258],[339,-481],[312,-723],[183,-857],[198,-726],[178,-624],[21,-423],[-87,-225],[-139,-232],[-250,-215],[-256,-227],[-139,-232],[-87,-225],[66,-225],[204,-301],[265,-376],[380,-275]]),
  shifts:[{from:p(-168.7,-236.3),to:p(-143.8,-235.1),left:.5}],
  // (Charlestown Road, past the parked cars either side of the bend: with everyday cars coming in from the far end as the learner came, two queues
  // stood head-on between them, the learner in one for five minutes.)
  clear:[{x:197,z:-700,radius:18,from:p(312,-717),to:p(198,-690)}],
  actors:[
    {id:'divinity-right-car',name:'white car',colour:'#e5e7eb',speed:9,path:pts(DIVINITY_RIGHT_CAR)},
    {id:'charlestown-left-pedestrian',name:'pedestrian',colour:'#b45309',speed:1.3,kind:'pedestrian',path:pts(CHARLESTOWN_LEFT_PEDESTRIAN)},
    {id:'charlestown-pedestrian-two',name:'pedestrian',colour:'#7c3aed',speed:1.3,kind:'pedestrian',path:pts(CHARLESTOWN_PEDESTRIAN_TWO)},
    {id:'charlestown-pedestrian-three',name:'pedestrian',colour:'#0e7490',speed:1.3,kind:'pedestrian',path:pts(CHARLESTOWN_PEDESTRIAN_THREE)},
    {id:'carn-roundabout-car',name:'grey car',colour:'#9ca3af',speed:8,path:pts(CARN_ROUNDABOUT_CAR)},
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    {id:'divinity-turn-car',name:'blue car',colour:'#1e3a8a',speed:9,path:pts(DIVINITY_TURN_CAR)}
  ],
  challenges:[
    {
      id:'divinity-right',
      turn:'right',
      title:'Emerging, right turn',
      where:'The end of Diviny Drive, right on to Carn Road',
      instruction:'At the end of the road, turn right, please.',
      instructAt:p(342.1,-307.7),
      starts:[{actor:'divinity-right-car',at:p(342.1,-307.7),delay:0}],
      endAt:p(293.3,-421.6),
      quiet:[{x:271,z:-373,radius:18},{x:285,z:-405,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(283.7,-360.9)},frame:{yaw:0,pitch:22},state:'On Diviny Drive, Carn Road ahead.'},
        line:{pause:{kind:'stop',at:p(270.6,-373.2)},when:{actor:'divinity-right-car',at:p(285.1,-404.8)},frame:{yaw:-60,pitch:26},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(270.6,-373.2)},when:{actor:'divinity-right-car',at:p(254.2,-359.8)},frame:{yaw:-10,pitch:26},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right as you come to the end, so the drivers on Carn Road know where you are going.'}},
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
              message:'Look right first: turning right, the traffic in the near lane, which you cross, comes along Carn Road from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the white car',
              message:'The white car coming along Carn Road from the right was close, in the lane you were crossing. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the white car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the white car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the white car coming along Carn Road from the right was close.'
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
              message:'The white car had gone by and Carn Road was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the white car had gone by.'
        }
      ]
    },
    {
      id:'charlestown-left',
      turn:'left',
      title:'Left turn, someone crossing the side road',
      where:'Charlestown New Road, left into Charlestown Road',
      instruction:'Take the next road on the left, please.',
      instructAt:p(291.6,-775.4),
      starts:[{actor:'charlestown-left-pedestrian',at:p(291.6,-775.4),delay:0}],
      endAt:p(212.9,-872.1),
      quiet:[{x:243,z:-882,radius:20},{x:256,z:-884,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(265.6,-851.1)},frame:{yaw:0,pitch:22},state:'On Charlestown New Road, Charlestown Road ahead on the left.'},
        mouth:{pause:{kind:'stop',at:p(257.6,-874.8)},when:{actor:'charlestown-left-pedestrian',at:p(242.5,-883.2)},frame:{yaw:10,pitch:30},
          state:'Waiting to turn left into Charlestown Road.'},
        clear:{pause:{kind:'stop',at:p(257.6,-874.8)},when:{actor:'charlestown-left-pedestrian',at:p(243.9,-877.5)},frame:{yaw:10,pitch:30},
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
              message:'Signal left in good time for Charlestown Road.'}},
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
              message:'The pedestrian was crossing the end of Charlestown Road. Someone already crossing a road you turn into has priority: wait for them. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:PED_HORN}
          ],
          accepted:[['give-way'],['look-left','give-way'],['look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the pedestrian was crossing the end of Charlestown Road, and they have priority.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior','look-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Charlestown Road',
              message:'Before you turn, look into Charlestown Road again: someone else may be about to cross.'}},
            {kind:'required',id:'mirror-left',anyOf:['mirror-left'],when:'go',fault:{level:'minor',heading:'Use of mirrors - change direction',title:'No left mirror before turning',
              message:'Check the left mirror just before you turn: a cyclist may have come up beside you while you waited.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited with the way clear',
              message:'The pedestrian was across and Charlestown Road was clear: this was the time to turn.'}}
          ],
          accepted:[['look-left','mirror-left','go'],['mirror-left','look-left','go'],['look-right','look-left','mirror-left','go']],
          next:{go:'done'},
          explain:'Look into Charlestown Road again and check the left mirror, then go: the pedestrian was across.'
        }
      ]
    },
    {
      id:'charlestown-pedestrian-two',
      title:'Pedestrian stepping out',
      where:'Charlestown Road, someone stepping out',
      instruction:'Follow the road ahead, please.',
      instructAt:p(175.6,-612.2),
      starts:[{actor:'charlestown-pedestrian-two',at:p(175.6,-612.2),delay:0}],
      endAt:p(122.8,-525.1),
      quiet:[{x:147,z:-553,radius:26}],
      place:{
        approach:{pause:{kind:'moving',at:p(169.9,-597.3)},when:{actor:'charlestown-pedestrian-two',at:p(148.2,-552.2)},frame:{yaw:0,pitch:28},
          state:'On Charlestown Road.'},
        held:{pause:{kind:'stop',at:p(155.2,-566.7)},when:{actor:'charlestown-pedestrian-two',at:p(142.3,-556.0)},frame:{yaw:0,pitch:26},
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
      id:'charlestown-pedestrian-three',
      title:'Pedestrian stepping out',
      where:'Charlestown Road, someone stepping out',
      instruction:'Follow the road ahead, please.',
      instructAt:p(2.3,-374.2),
      starts:[{actor:'charlestown-pedestrian-three',at:p(2.3,-374.2),delay:0}],
      endAt:p(-35.5,-281.6),
      quiet:[{x:-21,z:-316,radius:26}],
      place:{
        approach:{pause:{kind:'moving',at:p(-2.5,-362.1)},when:{actor:'charlestown-pedestrian-three',at:p(-19.9,-315.1)},frame:{yaw:0,pitch:28},
          state:'On Charlestown Road.'},
        held:{pause:{kind:'stop',at:p(-15.2,-330.6)},when:{actor:'charlestown-pedestrian-three',at:p(-26.2,-318.1)},frame:{yaw:0,pitch:26},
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
      id:'carn-roundabout',
      turn:'right',
      title:'Roundabout, turn right (third exit)',
      where:'Carn Road at the Carn Roundabout, right on to Carn Road',
      instruction:'At the roundabout, take the third exit, please.',
      instructAt:p(-194.5,-233.0),
      starts:[{actor:'carn-roundabout-car',at:p(-194.5,-233.0),delay:0}],
      endAt:p(-248.2,-226.6),
      quiet:[{x:-321,z:-191,radius:66},{x:-244,z:-221,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(-235.0,-225.8)},frame:{yaw:0,pitch:22},state:'On Carn Road, the roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(-257.0,-209.1)},when:{actor:'carn-roundabout-car',at:p(-272.3,-228.0)},frame:{yaw:-60,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-257.0,-209.1)},when:{actor:'carn-roundabout-car',at:p(-264.3,-187.5)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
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
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the grey car',
              message:'The grey car was coming round the roundabout from your right, close. Give way to traffic on the roundabout. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the grey car\'s way',
              message:'Edging out put the car in the grey car\'s way. Wait at the line until it has gone by.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the grey car coming round from your right was close.'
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
      id:'carn-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Carn Road, on the straight',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(-203.6,-234.0),
      starts:[{actor:'cyclist',at:p(-203.6,-234.0),delay:0}],
      endAt:p(-143.8,-235.1),
      selfCancel:false,
      quiet:[{x:-144,z:-235,radius:36}],
      place:{
        approach:{pause:{kind:'moving',at:p(-168.7,-236.3)},frame:{yaw:-15,pitch:28},state:'On Carn Road.'},
        stopped:{pause:{kind:'stop',at:p(-143.8,-235.1)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
      id:'carn-move-off',
      turn:'right',
      title:'Moving off',
      where:'Carn Road, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(-143.8,-235.1),
      starts:[{actor:'cyclist',at:p(-203.6,-234.0),delay:0}],
      endAt:p(-109.1,-229.8),
      quietUntil:p(-69.6,-224.1),
      quiet:[{x:-144,z:-235,radius:42}],
      place:{
        check:{pause:{kind:'stop',at:p(-143.8,-235.1)},when:{actor:'cyclist',at:p(-164.8,-235.1)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(-143.8,-235.1)},when:{actor:'cyclist',at:p(-109.2,-229.8)},frame:{yaw:-170,pitch:26},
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
      id:'divinity-turn',
      turn:'right',
      title:'Right turn across oncoming traffic',
      where:'Carn Road, right into Diviny Drive',
      instruction:'Take the next road on the right, please.',
      instructAt:p(216.5,-316.6),
      starts:[{actor:'divinity-turn-car',at:p(216.5,-316.6),delay:0}],
      endAt:p(280.0,-365.8),
      quiet:[{x:254,z:-365,radius:14},{x:284,z:-403,radius:22},{x:217,z:-317,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(239.3,-345.4)},frame:{yaw:0,pitch:20},state:'On Carn Road.'},
        centre:{pause:{kind:'stop',at:p(257.8,-371.6)},when:{actor:'divinity-turn-car',at:p(283.6,-402.7)},frame:{yaw:0,pitch:32},
          state:'Waiting to turn right into Diviny Drive.'},
        clear:{pause:{kind:'stop',at:p(257.8,-371.6)},when:{actor:'divinity-turn-car',at:p(243.9,-346.0)},frame:{yaw:40,pitch:32},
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
              message:'The blue car was coming along Carn Road towards you, close. Turning across it would have made it brake hard or hit you. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights only tells others you are there: never use it to ask for, or give, priority.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the blue car coming along Carn Road towards you has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Diviny Drive',
              message:'Look into Diviny Drive before you turn: someone may be walking across its mouth.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The blue car had gone by and nothing else was coming: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Check Diviny Drive is clear, then turn: the blue car had gone by.'
        }
      ]
    }
  ]
},BEFORE));
