import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {ALMA_RIGHT_CAR,CYCLIST,GLENCLOY_LEFT_PEDESTRIAN,GLENCLOY_LEFT_RETURN_CAR,SHEEAN_RIGHT_CAR,SHORE_LEFT_CAR,SHORE_PEDESTRIAN} from './brodickIsleOfArranRoute1Paths';

/**
 * Brodick, Alma Road and Shore Road: eight challenges on a loop from the test centre: left on to Shore Road, left into Glencloy Road with someone crossing it, right into Sheean Drive, left back on to Glencloy Road, pulling up and moving off on Shore Road, a pedestrian on Shore Road, and right into Alma Road across oncoming traffic. Chosen from the map and the published evidence (content/packs/brodick-isle-of-arran/ROUTES.md). Scene brodick-isle-of-arran-route-1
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
  'shore-left':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-70.8,61.0)},when:{actor:'shore-left-car',at:p(-43.8,51.0)},frame:{yaw:-65,pitch:40,shift:4},
    state:'At the end of Alma Road, at the edge of Shore Road.'}},
  'glencloy-left':{first:'approach',second:'mouth',place:{pause:{kind:'stop',at:p(-443.8,-187.2)},when:{actor:'glencloy-left-pedestrian',at:p(-456.5,-188.7)},panel:'right',frame:{yaw:10,pitch:40,shift:-2},
    state:'Waiting to turn left into Glencloy Road.'}},
  'sheean-right':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(-651.4,20.5)},when:{actor:'sheean-right-car',at:p(-694.9,61.4)},frame:{yaw:-10,pitch:40,shift:-4},
    state:'Waiting to turn right into Sheean Drive.'}},
  'glencloy-left-return':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-558.0,-92.1)},when:{actor:'glencloy-left-return-car',at:p(-571.5,-68.1)},frame:{yaw:-60,pitch:40,shift:2},
    state:'At the end of Sheean Drive, at the edge of Glencloy Road.'}},
  'alma-right':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(500.9,149.0)},when:{actor:'alma-right-car',at:p(536.2,165.0)},frame:{yaw:-10,pitch:40,shift:-4},
    state:'Waiting to turn right into Alma Road.'}}
};

export const BRODICK_ISLE_OF_ARRAN_ROUTE_1:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'brodick-isle-of-arran-1',
  title:'Brodick: Alma Road and Shore Road',
  scene:'brodick-isle-of-arran-route-1',
  briefing:'Brodick: Alma Road and Shore Road: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:210,z:238,headingDeg:285},
  through:pts([[-6,142],[-256,70],[-400,-80],[-480,-165],[-600,-35],[-690,15],[-710,-64],[-630,-134],[-480,-165],[-400,-80],[131,70],[473,146],[502,200],[210,238]]),
  shifts:[{from:p(-268.3,69.3),to:p(-243.5,66.4),left:0.5}],
  actors:[
    {id:'shore-left-car',name:'white car',colour:'#e5e7eb',speed:9,path:pts(SHORE_LEFT_CAR)},
    {id:'glencloy-left-pedestrian',name:'pedestrian',colour:'#b45309',speed:1.3,kind:'pedestrian',path:pts(GLENCLOY_LEFT_PEDESTRIAN)},
    {id:'sheean-right-car',name:'grey car',colour:'#9ca3af',speed:9,path:pts(SHEEAN_RIGHT_CAR)},
    {id:'glencloy-left-return-car',name:'blue car',colour:'#1e3a8a',speed:9,path:pts(GLENCLOY_LEFT_RETURN_CAR)},
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    {id:'shore-pedestrian',name:'pedestrian',colour:'#7c3aed',speed:1.3,kind:'pedestrian',path:pts(SHORE_PEDESTRIAN)},
    {id:'alma-right-car',name:'red car',colour:'#b91c1c',speed:9,path:pts(ALMA_RIGHT_CAR)}
  ],
  challenges:[
    {
      id:'shore-left',
      turn:'left',
      title:'Emerging, left turn',
      where:'The end of Alma Road, left on to Shore Road',
      instruction:'At the end of the road, turn left, please.',
      instructAt:p(-26.0,120.9),
      starts:[{actor:'shore-left-car',at:p(-26.0,120.9),delay:0}],
      endAt:p(-127.3,59.7),
      quiet:[{x:-71,z:61,radius:18},{x:-44,z:51,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(-60.1,75.3)},frame:{yaw:0,pitch:22},state:'On Alma Road, Shore Road ahead.'},
        line:{pause:{kind:'stop',at:p(-70.8,61.0)},when:{actor:'shore-left-car',at:p(-43.8,51.0)},frame:{yaw:-60,pitch:26},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-70.8,61.0)},when:{actor:'shore-left-car',at:p(-100.7,57.0)},frame:{yaw:10,pitch:26},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left as you come to the end, so the drivers on Shore Road know where you are going.'}},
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
              message:'Look right first: turning left, you join the lane of the traffic coming along Shore Road from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the white car',
              message:'The white car coming along Shore Road from the right was close, in the lane you were joining. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the white car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the white car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the white car coming along Shore Road from the right was close.'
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
              message:'The white car had gone by and Shore Road was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the white car had gone by.'
        }
      ]
    },
    {
      id:'glencloy-left',
      turn:'left',
      title:'Left turn, someone crossing the side road',
      where:'Shore Road, left into Glencloy Road',
      instruction:'Take the next road on the left, please.',
      instructAt:p(-416.7,-113.0),
      starts:[{actor:'glencloy-left-pedestrian',at:p(-416.7,-113.0),delay:0}],
      endAt:p(-478.8,-163.1),
      quiet:[{x:-456,z:-188,radius:20},{x:-448,z:-195,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(-435.7,-164.6)},frame:{yaw:0,pitch:22},state:'On Shore Road, Glencloy Road ahead on the left.'},
        mouth:{pause:{kind:'stop',at:p(-443.8,-187.2)},when:{actor:'glencloy-left-pedestrian',at:p(-456.5,-188.7)},frame:{yaw:10,pitch:30},
          state:'Waiting to turn left into Glencloy Road.'},
        clear:{pause:{kind:'stop',at:p(-443.8,-187.2)},when:{actor:'glencloy-left-pedestrian',at:p(-453.0,-185.5)},frame:{yaw:10,pitch:30},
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
              message:'Signal left in good time for Glencloy Road.'}},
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
              message:'The pedestrian was crossing the end of Glencloy Road. Someone already crossing a road you turn into has priority: wait for them. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:PED_HORN}
          ],
          accepted:[['give-way'],['look-left','give-way'],['look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the pedestrian was crossing the end of Glencloy Road, and they have priority.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior','look-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Glencloy Road',
              message:'Before you turn, look into Glencloy Road again: someone else may be about to cross.'}},
            {kind:'required',id:'mirror-left',anyOf:['mirror-left'],when:'go',fault:{level:'minor',heading:'Use of mirrors - change direction',title:'No left mirror before turning',
              message:'Check the left mirror just before you turn: a cyclist may have come up beside you while you waited.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited with the way clear',
              message:'The pedestrian was across and Glencloy Road was clear: this was the time to turn.'}}
          ],
          accepted:[['look-left','mirror-left','go'],['mirror-left','look-left','go'],['look-right','look-left','mirror-left','go']],
          next:{go:'done'},
          explain:'Look into Glencloy Road again and check the left mirror, then go: the pedestrian was across.'
        }
      ]
    },
    {
      id:'sheean-right',
      turn:'right',
      title:'Right turn across oncoming traffic',
      where:'Glencloy Road, right into Sheean Drive',
      instruction:'Take the next road on the right, please.',
      instructAt:p(-612.1,-23.7),
      starts:[{actor:'sheean-right-car',at:p(-612.1,-23.7),delay:0}],
      endAt:p(-693.0,19.9),
      quiet:[{x:-651,z:21,radius:14},{x:-695,z:61,radius:22},{x:-612,z:-24,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(-635.8,2.3)},frame:{yaw:0,pitch:20},state:'On Glencloy Road.'},
        centre:{pause:{kind:'stop',at:p(-651.4,20.5)},when:{actor:'sheean-right-car',at:p(-694.9,61.4)},frame:{yaw:0,pitch:32},
          state:'Waiting to turn right into Sheean Drive.'},
        clear:{pause:{kind:'stop',at:p(-651.4,20.5)},when:{actor:'sheean-right-car',at:p(-639.1,3.1)},frame:{yaw:40,pitch:32},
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
              message:'The grey car was coming along Glencloy Road towards you, close. Turning across it would have made it brake hard or hit you. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights only tells others you are there: never use it to ask for, or give, priority.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the grey car coming along Glencloy Road towards you has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Sheean Drive',
              message:'Look into Sheean Drive before you turn: someone may be walking across its mouth.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The grey car had gone by and nothing else was coming: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Check Sheean Drive is clear, then turn: the grey car had gone by.'
        }
      ]
    },
    {
      id:'glencloy-left-return',
      turn:'left',
      title:'Emerging, left turn',
      where:'The end of Sheean Drive, left on to Glencloy Road',
      instruction:'At the end of the road, turn left, please.',
      instructAt:p(-631.4,-135.5),
      starts:[{actor:'glencloy-left-return-car',at:p(-631.4,-135.5),delay:0}],
      endAt:p(-519.4,-123.7),
      quiet:[{x:-558,z:-92,radius:18},{x:-572,z:-68,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(-573.6,-101.1)},frame:{yaw:0,pitch:22},state:'On Sheean Drive, Glencloy Road ahead.'},
        line:{pause:{kind:'stop',at:p(-558.0,-92.1)},when:{actor:'glencloy-left-return-car',at:p(-571.5,-68.1)},frame:{yaw:-60,pitch:26},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-558.0,-92.1)},when:{actor:'glencloy-left-return-car',at:p(-532.4,-109.8)},frame:{yaw:10,pitch:26},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left as you come to the end, so the drivers on Glencloy Road know where you are going.'}},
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
              message:'Look right first: turning left, you join the lane of the traffic coming along Glencloy Road from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the blue car',
              message:'The blue car coming along Glencloy Road from the right was close, in the lane you were joining. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the blue car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the blue car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the blue car coming along Glencloy Road from the right was close.'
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
              message:'The blue car had gone by and Glencloy Road was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the blue car had gone by.'
        }
      ]
    },
    {
      id:'shore-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Shore Road, on the straight',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(-313.1,73.2),
      starts:[{actor:'cyclist',at:p(-313.1,73.2),delay:0}],
      endAt:p(-243.5,66.4),
      selfCancel:false,
      quiet:[{x:-243,z:66,radius:36}],
      place:{
        approach:{pause:{kind:'moving',at:p(-268.3,69.3)},frame:{yaw:-15,pitch:28},state:'On Shore Road.'},
        stopped:{pause:{kind:'stop',at:p(-243.5,66.4)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
      id:'shore-move-off',
      turn:'right',
      title:'Moving off',
      where:'Shore Road, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(-243.5,66.4),
      starts:[{actor:'cyclist',at:p(-313.1,73.2),delay:0}],
      endAt:p(-208.6,63.4),
      quietUntil:p(-168.7,59.9),
      quiet:[{x:-243,z:66,radius:42}],
      place:{
        check:{pause:{kind:'stop',at:p(-243.5,66.4)},when:{actor:'cyclist',at:p(-264.2,70.1)},frame:{yaw:-155,pitch:28},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(-243.5,66.4)},when:{actor:'cyclist',at:p(-208.7,63.4)},frame:{yaw:-170,pitch:26},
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
      id:'shore-pedestrian',
      title:'Pedestrian stepping out',
      where:'Shore Road, someone stepping out',
      instruction:'Follow the road ahead, please.',
      instructAt:p(111.0,63.7),
      starts:[{actor:'shore-pedestrian',at:p(111.0,63.7),delay:0}],
      endAt:p(216.8,89.8),
      quiet:[{x:181,z:81,radius:26}],
      place:{
        approach:{pause:{kind:'moving',at:p(144.1,71.5)},when:{actor:'shore-pedestrian',at:p(181.4,79.0)},frame:{yaw:0,pitch:28,shift:2},
          state:'On Shore Road.'},
        held:{pause:{kind:'stop',at:p(165.4,76.8)},when:{actor:'shore-pedestrian',at:p(179.6,85.8)},frame:{yaw:0,pitch:26},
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
      id:'alma-right',
      turn:'right',
      title:'Right turn across oncoming traffic',
      where:'Shore Road, right into Alma Road',
      instruction:'Take the next road on the right, please.',
      instructAt:p(421.3,137.5),
      starts:[{actor:'alma-right-car',at:p(421.3,137.5),delay:0}],
      endAt:p(506.3,181.2),
      quiet:[{x:501,z:149,radius:14},{x:536,z:165,radius:22},{x:421,z:137,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(477.3,145.0)},frame:{yaw:0,pitch:20},state:'On Shore Road.'},
        centre:{pause:{kind:'stop',at:p(500.9,149.0)},when:{actor:'alma-right-car',at:p(536.2,165.0)},frame:{yaw:0,pitch:32},
          state:'Waiting to turn right into Alma Road.'},
        clear:{pause:{kind:'stop',at:p(500.9,149.0)},when:{actor:'alma-right-car',at:p(479.5,148.8)},frame:{yaw:40,pitch:32},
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
              message:'The red car was coming along Shore Road towards you, close. Turning across it would have made it brake hard or hit you. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights only tells others you are there: never use it to ask for, or give, priority.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the red car coming along Shore Road towards you has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Alma Road',
              message:'Look into Alma Road before you turn: someone may be walking across its mouth.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The red car had gone by and nothing else was coming: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Check Alma Road is clear, then turn: the red car had gone by.'
        }
      ]
    }
  ]
},BEFORE));
