import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {CARMINOW_CAR,CYCLIST,LEAVE_CAR,LOST_CAR,RING_CAR,STNIC_CAR,WAITING_CAR} from './bodminRoute3Paths';

/**
 * Bodmin route 3, Lostwithiel Road and Beacon Road: eight challenges from the test centre at Walker Lines: right out of
 * the test centre on to Beatrice Road, Normandy Way south, right out of it on to Carminow Road, Respryn Road, left out of
 * it on to Lostwithiel Road, the third exit at the Halgavor Park roundabout, ahead at the College Lane mini-roundabout,
 * Beacon Road, pulling up and moving off on it, Crinnick's Hill and right from it on to St Nicholas Street, then
 * Lostwithiel Road and Normandy Way towards the test centre. Chosen from the map and the published evidence
 * (content/packs/bodmin/ROUTES.md). Scene bodmin-route-3 (OpenStreetMap). A practice route, not a confirmed test route.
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
const SPEED_UP:Fault={level:'serious',heading:'Junctions - approach speed',title:'Sped up into the roundabout',
  message:'Approach a roundabout at a speed you can stop from at the line: traffic was coming round from the right.'};

/** One decision before and one after at each challenge (the owner's rule, beforeAfter.ts), the first on the move unless
 * the hazard is in view only at the line. */
const BEFORE:Record<string,BeforeMerge>={
  // (At the line: the hedges on the corner hide Carminow Road until there.)
  'carminow-emerge':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(591.5,678.1)},when:{actor:'carminow-car',at:p(571.6,683.6)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the end of Normandy Way.'}},
  // (At the line: the houses on the corner hide Lostwithiel Road until there.)
  'lostwithiel-emerge':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(171,363.5)},when:{actor:'lost-car',at:p(155.6,346.9)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the end of Respryn Road.'}},
  // (At the line: the roundabout's island and its planting hide the traffic coming round until there.)
  'halgavor-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(294.2,781.8)},when:{actor:'ring-car',at:p(285.8,790.5)},frame:{yaw:-55,pitch:40,shift:-4},
    state:'At the give way line of the roundabout.'}},
  // (At the line: the walls on the corner hide St Nicholas Street until there.)
  'st-nicholas-emerge':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-430,-800.4)},when:{actor:'stnic-car',at:p(-421.5,-779.9)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the end of Crinnick\'s Hill.'}}
};

export const BODMIN_ROUTE_3:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'bodmin-3',
  title:'Bodmin: Lostwithiel Road and Beacon Road',
  scene:'bodmin-route-3',
  briefing:'Bodmin, Lostwithiel Road and Beacon Road: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:473.7,z:323.1,headingDeg:138.56},
  // The test centre's way out, Beatrice Road, Normandy Way south, Carminow Road and Respryn Road west, Lostwithiel Road
  // south, round the Halgavor Park roundabout and back north through the College Lane mini-roundabout, Beacon Road,
  // Crinnick's Hill, St Nicholas Street south, Lostwithiel Road and Normandy Way.
  through:pts([[516.7,556.1],[580.7,680.1],[385.7,558.1],[185.7,412.1],[281.7,795.1],[243.7,586.1],[47.7,167.1],[-19.3,35.1],[-179.3,-115.9],[-394.3,-138.9],[-552.3,-340.9],[-587.3,-560.9],[-479.3,-718.9],[-369.3,-533.9],[-145.3,-186.9],[-27.3,23.1],[162.7,73.1]]),
  // Pulled in to the kerb on Beacon Road. And wide of the corners turning left from Beatrice Road into Normandy Way and
  // from Respryn Road on to Lostwithiel Road.
  shifts:[{from:p(-556.1,-403.1),to:p(-556.8,-433),left:.35},{from:p(187.2,364.7),to:p(169.9,364.3),left:-1},{from:p(456.4,364.1),to:p(454.6,370.5),left:-.9}],
  actors:[
    {id:'leave-car',name:'orange car',colour:'#cc5a14',speed:9,path:pts(LEAVE_CAR)},
    {id:'carminow-car',name:'red car',colour:'#b91c1c',speed:10,path:pts(CARMINOW_CAR)},
    {id:'lost-car',name:'blue car',colour:'#1e3a8a',speed:10,path:pts(LOST_CAR)},
    {id:'ring-car',name:'black car',colour:'#1f2328',speed:7,path:pts(RING_CAR)},
    {id:'waiting-car',name:'green car',colour:'#166534',speed:7,waits:true,path:pts(WAITING_CAR)},
    // Behind the car along Beacon Road, past it at the kerb, and on.
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    {id:'stnic-car',name:'white car',colour:'#e5e7eb',speed:9,path:pts(STNIC_CAR)}
  ],
  challenges:[
    {
      id:'leave-test-centre',
      turn:'right',
      title:'Leaving the test centre',
      where:'The test centre\'s way out, right on to Beatrice Road',
      instruction:'When you\'re ready, drive out of the test centre and turn right, please.',
      instructAt:p(474.5,322.8),
      // (Set going as the car moves off, so it comes up Beatrice Road as the car reaches the line.)
      starts:[{actor:'leave-car',at:p(474.5,322.8),delay:0}],
      endAt:p(458.5,362.8),
      // The way out, Beatrice Road to the right, where the orange car comes from, and to the left, where it goes.
      quiet:[{x:486.6,z:339.6,radius:16},{x:462.6,z:356.6,radius:20},{x:518.6,z:314.6,radius:22}],
      place:{
        line:{pause:{kind:'stop',at:p(485.1,334.7)},when:{actor:'leave-car',at:p(470.6,351.6)},frame:{yaw:-60,pitch:32},
          state:'At the end of the way out, at the edge of Beatrice Road.'},
        clear:{pause:{kind:'stop',at:p(485.1,334.7)},when:{actor:'leave-car',at:p(506,323.5)},frame:{yaw:-20,pitch:32},
          state:'Still at the edge of Beatrice Road.'}
      },
      stages:[
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-right','signal-right','signal-left','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: the traffic coming up Beatrice Road from the right is in the lane you cross.'}},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right so the drivers on Beatrice Road know what you are doing.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the orange car',
              message:'The orange car coming up Beatrice Road from the right was close, in the lane you were crossing. Wait for it to pass. The examiner had to stop the car.'}}
          ],
          accepted:[['look-right','signal-right','give-way'],['signal-right','look-right','give-way'],['look-right','look-left','signal-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Signal right and wait: the orange car coming up Beatrice Road from the right was close, in the lane you cross.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go','horn'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the orange car went by. Look right again just before you go.'}},
            {kind:'required',id:'fresh-look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too: turning right, you join the far lane, and its traffic comes down Beatrice Road from the left.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The orange car had gone by and Beatrice Road was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the orange car had gone by and Beatrice Road was clear.'
        }
      ]
    },
    {
      id:'carminow-emerge',
      turn:'right',
      title:'Emerging, right turn',
      where:'Normandy Way, right at its end on to Carminow Road',
      instruction:'At the end of the road, turn right, please.',
      instructAt:p(560.9,612.3),
      // (Set going as the car comes down Normandy Way, so it comes along Carminow Road as the car gets to the line.)
      starts:[{actor:'carminow-car',at:p(560.9,612.3),delay:0}],
      endAt:p(541.3,694.1),
      // The junction, Carminow Road to the right, where the red car comes from, and to the left, where it goes.
      quiet:[{x:590,z:684,radius:20},{x:555,z:690,radius:22},{x:625,z:678,radius:22}],
      place:{
        approach:{pause:{kind:'moving',at:p(584.4,646.2)},frame:{yaw:0,pitch:22},state:'Approaching the end of Normandy Way at 30 mph.'},
        line:{pause:{kind:'stop',at:p(591.5,678.1)},when:{actor:'carminow-car',at:p(571.6,683.6)},frame:{yaw:-70,pitch:26},state:'At the end of Normandy Way.'},
        clear:{pause:{kind:'stop',at:p(591.5,678.1)},when:{actor:'carminow-car',at:p(619.5,678.6)},frame:{yaw:-20,pitch:26},state:'Still at the end of Normandy Way.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right on the approach, so the traffic on Carminow Road knows where you are going.'}},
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
              message:'Look right first: turning right, you cross the near lane of Carminow Road, and its traffic comes from the right, from Respryn Road.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the red car',
              message:'The red car coming along Carminow Road from the right was close, in the lane you were crossing. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the red car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the red car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the red car coming along Carminow Road from the right was close, in the lane you cross.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the red car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: turning right, you join the far lane, and its traffic comes along Carminow Road from Carminow Cross on the left.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The red car had gone by towards Carminow Cross and Carminow Road was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the red car had gone by and Carminow Road was clear both ways.'
        }
      ]
    },
    {
      id:'lostwithiel-emerge',
      turn:'left',
      title:'Emerging, left turn',
      where:'Respryn Road, left at its end on to Lostwithiel Road',
      instruction:'Take the next road on the left. Then at the end of the road, turn left.',
      instructAt:p(231,403.6),
      // (Set going as the car comes along Respryn Road, so it comes down Lostwithiel Road as the car gets to the line.)
      starts:[{actor:'lost-car',at:p(252.8,421.2),delay:0}],
      endAt:p(186.8,412),
      // The junction, Lostwithiel Road to the right, where the blue car comes from, and to the left, where it goes.
      quiet:[{x:166,z:364,radius:20},{x:150,z:338,radius:22},{x:180,z:395,radius:22}],
      place:{
        approach:{pause:{kind:'moving',at:p(207.5,382.6)},frame:{yaw:0,pitch:22},state:'Approaching the end of Respryn Road at 30 mph.'},
        line:{pause:{kind:'stop',at:p(171,363.5)},when:{actor:'lost-car',at:p(155.6,346.9)},frame:{yaw:-70,pitch:26},state:'At the end of Respryn Road.'},
        clear:{pause:{kind:'stop',at:p(171,363.5)},when:{actor:'lost-car',at:p(174.6,384.5)},frame:{yaw:-30,pitch:26},state:'Still at the end of Respryn Road.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left on the approach, so the traffic on Lostwithiel Road knows where you are going.'}},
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
              message:'Look right first: the traffic in the lane you join comes from the right, down Lostwithiel Road.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the blue car',
              message:'The blue car coming down Lostwithiel Road from the right was close, in the lane you were joining. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the blue car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the blue car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the blue car coming down Lostwithiel Road from the right was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the blue car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: something may be overtaking towards you up Lostwithiel Road.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The blue car had gone by and Lostwithiel Road was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the blue car had gone by and Lostwithiel Road was clear.'
        }
      ]
    },
    {
      id:'halgavor-roundabout',
      turn:'right',
      title:'Roundabout, third exit',
      where:'Lostwithiel Road at the Halgavor Park roundabout, third exit back on to Lostwithiel Road north',
      instruction:'At the roundabout, take the third exit, please.',
      instructAt:p(269.4,657.6),
      // (Set going as the car comes down Lostwithiel Road: paced to come round as the car stops at the line.)
      starts:[{actor:'ring-car',at:p(269.4,657.6),delay:0}],
      endAt:p(283.3,755.2),
      // The roundabout, Halgavor Park, where the black car comes from, and Lostwithiel Road south, where it goes.
      quiet:[{x:293,z:795,radius:30},{x:255,z:800,radius:18},{x:300,z:840,radius:24},{x:285,z:745,radius:30}],
      place:{
        approach:{pause:{kind:'moving',at:p(284.2,737.3)},frame:{yaw:0,pitch:22},state:'Approaching the roundabout at 30 mph.'},
        line:{pause:{kind:'stop',at:p(294.2,781.8)},when:{actor:'ring-car',at:p(285.8,790.5)},frame:{yaw:-55,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(294.2,781.8)},when:{actor:'ring-car',at:p(303.5,805.3)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left','speed-up'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the third exit',
              message:'The third exit, back up Lostwithiel Road, is past straight ahead: signal right on the approach, then left once you pass Halgavor Park.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:SPEED_UP}
          ],
          accepted:[['mirror-interior','mirror-right','signal-right'],['mirror-right','mirror-interior','signal-right']],
          next:{then:'line'},
          explain:'Interior and right mirrors, then signal right: the third exit is past straight ahead.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a roundabout you give way to traffic coming round from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the black car',
              message:'The black car coming round the roundabout from Halgavor Park, on your right, was close and crossing your way in. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the black car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the black car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the black car coming round from Halgavor Park, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-right','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the black car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The black car had gone off along Lostwithiel Road south and nothing more was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go'],['look-right','mirror-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the black car had gone off along Lostwithiel Road south.'
        }
      ]
    },
    {
      id:'college-mini',
      title:'Mini-roundabout, ahead',
      where:'Lostwithiel Road at the College Lane mini-roundabout, ahead',
      instruction:'At the mini-roundabout, follow the road ahead, please.',
      instructAt:p(98.6,251.7),
      // (Seen waiting at College Lane's line from the approach; set going once the car is round.)
      starts:[{actor:'waiting-car',at:p(34.2,139),delay:1}],
      endAt:p(34.2,139),
      // The mini-roundabout, College Lane, where the green car waits, and Lostwithiel Road north.
      // (And Beacon Road's end at Harleigh Terrace, kept quiet until the car is past: in traffic, a car from Harleigh
      // Road met it there.)
      quiet:[{x:48,z:167,radius:18},{x:30,z:120,radius:20},{x:25,z:170,radius:16},{x:-268,z:-121,radius:24}],
      quietUntil:p(-321,-123),
      place:{
        approach:{pause:{kind:'moving',at:p(74.1,208.5)},frame:{yaw:-10,pitch:30,shift:-2},
          state:'On Lostwithiel Road at the mini-roundabout. Nothing is coming from the right; a car waits at College Lane, on your left.'}
      },
      stages:[
        {
          id:'approach',safe:'go',go:'go',wait:'give-way',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','look-right','look-left','give-way','go'],
          neutral:['mirror-left','mirror-right','look-left'],
          rules:[
            {kind:'required',id:'mirror',anyOf:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'No mirror on the approach',
              message:'Check the interior mirror as you slow for the mini-roundabout: you need to know how close the traffic behind is.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for a turn you are not making',
              message:'You are going ahead on Lostwithiel Road: a left signal on the approach says you are taking College Lane.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for a turn you are not making',
              message:'You are going ahead on Lostwithiel Road: a right signal says you are going all the way round.'}},
            {kind:'required',id:'look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look right',
              message:'Look right before you go on to the mini-roundabout: traffic coming from the right has priority.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Gave way when there was no need',
              message:'Nothing was coming from the right. The green car waiting at College Lane, on your left, gives way to you: there was no one to give way to.'}}
          ],
          accepted:[['mirror-interior','look-right','go'],['mirror-interior','look-right','look-left','go']],
          next:{go:'done'},
          explain:'Interior mirror, no signal, look right, then carry on without stopping: nothing was coming from the right, and the green car waiting on your left gives way to you.'
        }
      ]
    },
    {
      id:'beacon-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Beacon Road, north of Bosvenna View',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(-555.1,-364.2),
      starts:[{actor:'cyclist',at:p(-555.1,-364.2),delay:0}],
      endAt:p(-556.8,-433),
      selfCancel:false,
      // The pull-up, and the lane on the right on the way to it.
      quiet:[{x:-557,z:-433,radius:34},{x:-556,z:-405,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(-556.1,-403.1)},frame:{yaw:-15,pitch:28},state:'On Beacon Road at 30 mph.'},
        stopped:{pause:{kind:'stop',at:p(-556.8,-433)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
              message:'Choose where to stop before you pull in: on the straight, clear of the junction.'}},
            {kind:'distractor',id:'at-junction',action:'stop-at-junction',fault:{level:'serious',heading:'Normal stops',title:'Stopped at a junction',
              message:'Never stop within 10 metres of a junction: drivers turning in from Bosvenna View could not see past you.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A right signal says you are turning right: to pull in on the left, signal left.'}}
          ],
          accepted:[['mirror-interior','mirror-left','stop-past-junction','signal-left'],['stop-past-junction','mirror-interior','mirror-left','signal-left']],
          next:{then:'stopped'},
          explain:'Choose a place on the straight, clear of the junction; mirrors, then signal left.'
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
      id:'beacon-move-off',
      turn:'right',
      title:'Moving off',
      where:'Beacon Road, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(-556.8,-433),
      // (Also here, for practising this challenge on its own.)
      starts:[{actor:'cyclist',at:p(-555.1,-364.2),delay:0}],
      endAt:p(-564.3,-482.7),
      quiet:[{x:-557,z:-433,radius:50},{x:-564,z:-483,radius:20}],
      place:{
        check:{pause:{kind:'stop',at:p(-556.8,-433)},when:{actor:'cyclist',at:p(-554.2,-418.1)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(-556.8,-433)},when:{actor:'cyclist',at:p(-559.2,-459.6)},frame:{yaw:-170,pitch:26},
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
              message:'The cyclist had gone by, on along Beacon Road, and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the cyclist had gone by.'
        }
      ]
    },
    {
      id:'st-nicholas-emerge',
      turn:'right',
      title:'Emerging, right turn',
      where:'Crinnick\'s Hill, right at its end on to St Nicholas Street',
      instruction:'At the end of the road, turn right, please.',
      instructAt:p(-486.8,-707.5),
      // (Set going as the car comes up Crinnick's Hill, so it is there whatever held the car up on the way.)
      starts:[{actor:'stnic-car',at:p(-486.8,-707.5),delay:0}],
      endAt:p(-412,-749.3),
      // The junction, St Nicholas Street to the right, where the white car comes from, and Turf Street, where it goes.
      quiet:[{x:-424,z:-802,radius:20},{x:-419,z:-770,radius:22},{x:-412,z:-835,radius:22},{x:-460,z:-748,radius:26},{x:-440,z:-785,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(-465.6,-740)},frame:{yaw:0,pitch:22},state:'Approaching the end of Crinnick\'s Hill.'},
        line:{pause:{kind:'stop',at:p(-430,-800.4)},when:{actor:'stnic-car',at:p(-421.5,-779.9)},frame:{yaw:-70,pitch:26},state:'At the end of Crinnick\'s Hill.'},
        clear:{pause:{kind:'stop',at:p(-430,-800.4)},when:{actor:'stnic-car',at:p(-418.6,-824.2)},frame:{yaw:-20,pitch:26},state:'Still at the end of Crinnick\'s Hill.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right on the approach, so the traffic on St Nicholas Street knows where you are going.'}},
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
              message:'Look right first: turning right, you cross the near lane of St Nicholas Street, and its traffic comes up from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the white car',
              message:'The white car coming up St Nicholas Street from the right was close, in the lane you were crossing. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the white car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the white car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the white car coming up St Nicholas Street from the right was close, in the lane you cross.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the white car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: turning right, you join the far lane, and its traffic comes down from Turf Street on the left.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The white car had gone by towards Turf Street and St Nicholas Street was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the white car had gone by and St Nicholas Street was clear both ways.'
        }
      ]
    }
  ]
},BEFORE));
