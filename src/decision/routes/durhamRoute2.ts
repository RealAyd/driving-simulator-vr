import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {BROWNEY_CAR,COCK_CAR,CYCLIST,LEAVE_CAR,STONE_CAR} from './durhamRoute2Paths';

/**
 * Durham route 2, the A167 and Stone Bridge: eight challenges from the test centre at Whitfield Court, Meadowfield: left
 * out of Whitfield Court on to St. John's Road, Browney Lane east to the A167, the first exit at the Browney Lane
 * roundabout, north up the A167 and the first exit at the Cock o' the North roundabout, left at the Lowes Barn Bank
 * lights, the first exit at the Stone Bridge roundabout down the A690, pulling up and moving off on the A690, and back
 * through Langley Moor and Meadowfield, left into St. John's Road and left into Whitfield Court. Chosen from the map and
 * the published evidence (content/packs/durham/ROUTES.md). Scene durham-route-2 (OpenStreetMap). A practice route, not a
 * confirmed test route.
 */
const pts=(a:readonly (readonly number[])[]):Vec2[]=>a.map(([x,z])=>({x:x!,z:z!}));
const p=(x:number,z:number):Vec2=>({x,z});

const MIRRORS_FIRST:Fault={level:'minor',heading:'Use of mirrors - signalling',title:'Signalled before the mirrors',
  message:'Mirrors first, then signal: you need to know who your signal is for.'};
const HORN:Fault={level:'feedback',heading:'Use of horn',title:'Horn not needed',
  message:'Use the horn only to warn others of your presence when they may not have seen you.'};
const WRONG_LEFT:Fault={level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
  message:'You are turning left: a right signal tells everyone you are going the other way.'};
const PED_HORN:Fault={level:'serious',heading:'Use of horn',title:'Horn at a pedestrian',
  message:'Never sound the horn at someone crossing: it can startle them in the road.'};

/** One decision before and one after at each challenge (the owner's rule, beforeAfter.ts), the first on the move unless
 * the hazard is in view only at the line. */
const BEFORE:Record<string,BeforeMerge>={
  // (At the line: the ring's island and the trees beside it hide the car coming round until there.)
  'browney-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(854.2,1769.2)},when:{actor:'browney-car',at:p(863,1786)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line of the Browney Lane roundabout.'}},
  'cock-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(703.7,-103.4)},when:{actor:'cock-car',at:p(726.8,-116)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line of the Cock o\' the North roundabout.'}},
  // (On the move, just past the stop line, from where its own light is dark: the crossing in Lowes Barn Bank is in view to the left.)
  'lowes-barn-lights':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(608.6,-1663.9)},when:{actor:'lowes-pedestrian',at:p(596.6,-1677.5)},frame:{yaw:30,pitch:44,shift:4},
    state:'Turning left into Lowes Barn Bank. The light behind you is green, and someone is on the crossing.'}},
  'stone-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(119.6,-1717.2)},when:{actor:'stone-car',at:p(101.3,-1713.8)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line of the Stone Bridge roundabout.'}},
  'whitfield-left':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(-589.7,532)},when:{actor:'whitfield-pedestrian',at:p(-581.5,562)},frame:{yaw:30,pitch:44,shift:4},
    state:'On St. John\'s Road, Whitfield Court ahead on the left. Someone is crossing its mouth.'}}
};

export const DURHAM_ROUTE_2:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'durham-2',
  title:'Durham route 2',
  scene:'durham-route-2',
  briefing:'Durham route 2: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:-526.19,z:562.57,headingDeg:266.97},
  // Whitfield Court, St. John's Road south, Browney Lane, the Browney Lane roundabout, the A167 north, the Cock o' the
  // North roundabout, Douglas Gardens and Elvet Moor (the A167), the Lowes Barn Bank lights, Lowes Barn Bank, the Stone
  // Bridge roundabout, the A690 through Langley Moor (High Street) and Meadowfield, St. John's Road and Whitfield Court.
  through:pts([[-579,676],[-373,1262],[500,1820],[903,1664],[874,1114],[709,-33],[600,-700],[608,-1135],[609,-1500],[400,-1662],[73,-1634],[-199,-1374],[-337,-1016],[-814,-320],[-771,50],[-589,500],[-545,558]]),
  // Pulled in to the kerb on the A690 south of Stone Bridge (no cars parked along it: room for the cyclist to pass). And
  // kept left of the bollards on the Stone Bridge roundabout's splitter islands, on the way on to it from Lowes Barn
  // Bank and the way off down the A690 (each came within reach of the car's side on the planned line).
  // Wide on the ring before that sharp way off, as the car cuts its corner.
  shifts:[{from:p(-86.9,-1470.5),to:p(-107.8,-1455),left:.6}
    ],
  // Meadowfield, past the parked cars and the side road: everyday cars from both ways and out of it stood nose to nose, and the car behind them.
  clear:[{x:-702,z:97,radius:34,from:p(-863.4,-103.8),to:p(-654.3,117.8)},{x:-636,z:134,radius:36,from:p(-863.4,-103.8),to:p(-621.1,186)}],
  actors:[
    {id:'leave-car',name:'orange car',colour:'#cc5a14',speed:9,path:pts(LEAVE_CAR)},
    {id:'browney-car',name:'black car',colour:'#1f2328',speed:6.5,path:pts(BROWNEY_CAR)},
    {id:'cock-car',name:'red car',colour:'#b91c1c',speed:9,path:pts(COCK_CAR)},
    // On the crossing over Lowes Barn Bank, from the kerb on the car's left as it turns, across its way.
    {id:'lowes-pedestrian',name:'pedestrian',colour:'#1d4ed8',speed:1.3,kind:'pedestrian',waits:true,path:pts([[596.6,-1676],[596.6,-1685.2]])},
    {id:'stone-car',name:'blue car',colour:'#1e3a8a',speed:8,path:pts(STONE_CAR),signals:[{from:p(92,-1715.5),to:p(111.9,-1694.2),side:'right'}]},
    // Behind the car along the A690, out round it at the kerb, and on.
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    // Along St. John's Road's footway, across the mouth of Whitfield Court in front of the car.
    {id:'whitfield-pedestrian',name:'pedestrian',colour:'#7c2d12',speed:1.3,kind:'pedestrian',waits:true,path:pts([[-581.5,560.4],[-581.5,568.5]])}
  ],
  challenges:[
    {
      id:'leave-test-centre',
      turn:'left',
      title:'Leaving the test centre, emerging left',
      where:'Whitfield Court, left on to St. John\'s Road',
      instruction:'When you\'re ready, drive out of the test centre and turn left, please.',
      // (Given 20 m along Whitfield Court, not at the start: the drive ends back in Whitfield Court, in the other lane.)
      instructAt:p(-546.2,563.6),
      // (Set going as the car nears the end of Whitfield Court, so it comes up as the car stops at the line.)
      starts:[{actor:'leave-car',at:p(-571.1,564.6),delay:0}],
      endAt:p(-586.6,595.3),
      // The end of Whitfield Court, St. John's Road to the right, where the orange car comes from, and to the left.
      quiet:[{x:-587,z:564,radius:14},{x:-589,z:532,radius:24},{x:-585,z:595,radius:18}],
      place:{
        line:{pause:{kind:'stop',at:p(-582.3,564.7)},when:{actor:'leave-car',at:p(-588.4,542)},frame:{yaw:-60,pitch:32},
          state:'At the end of Whitfield Court, at the edge of St. John\'s Road.'},
        clear:{pause:{kind:'stop',at:p(-582.3,564.7)},when:{actor:'leave-car',at:p(-587.4,584)},frame:{yaw:-20,pitch:32},
          state:'Still at the end of Whitfield Court.'}
      },
      stages:[
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-left','signal-left','signal-right','give-way','go'],
          neutral:['look-left','mirror-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: turning left, you join the lane of traffic coming down St. John\'s Road from the right.'}},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left so the drivers on St. John\'s Road know what you are doing.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the orange car',
              message:'The orange car coming down St. John\'s Road from the right was a few seconds away in the lane you were joining. Wait for it to pass. The examiner had to stop the car.'}}
          ],
          accepted:[['look-right','signal-left','give-way'],['signal-left','look-right','give-way'],['look-right','look-left','signal-left','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Signal left and wait: the orange car coming down St. John\'s Road from the right was close, in the lane you were joining.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go','horn'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the orange car went by. Look right again just before you go.'}},
            {kind:'required',id:'fresh-look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: something may be overtaking up St. John\'s Road in your way, past the parked cars.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The orange car had gone by and St. John\'s Road was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the orange car had gone by and St. John\'s Road was clear both ways.'
        }
      ]
    },
    {
      id:'browney-roundabout',
      turn:'left',
      title:'Roundabout, first exit',
      where:'Browney Lane at the A167 roundabout, first exit north on to the A167',
      instruction:'At the roundabout, take the first exit, please.',
      instructAt:p(636.3,1845.4),
      // (Set going as the car comes up to the line, so it is there whatever traffic held the car up on the way.)
      starts:[{actor:'browney-car',at:p(735.7,1816.7),delay:0}],
      endAt:p(885.2,1726.7),
      // The entry, the ring to the right, where the black car comes round from the A167 south, and the A167 north.
      quiet:[{x:866,z:1770,radius:14},{x:878,z:1800,radius:16},{x:880,z:1830,radius:16},{x:880,z:1740,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(732,1818.4)},frame:{yaw:0,pitch:22},state:'On Browney Lane, the A167 roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(854.2,1769.2)},when:{actor:'browney-car',at:p(863,1786)},frame:{yaw:-60,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(854.2,1769.2)},when:{actor:'browney-car',at:p(882.7,1732.7)},frame:{yaw:-20,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the first exit',
              message:'Taking the first exit, signal left on the approach, so the traffic round the roundabout knows you are leaving there.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up into the roundabout',
              message:'Coming off a 60 mph road, slow down in good time: approach a roundabout at a speed you can stop from at the line.'}}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left'],['mirror-left','mirror-interior','signal-left']],
          next:{then:'line'},
          explain:'Interior and left mirrors, then signal left for the first exit.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a roundabout you give way to traffic coming round from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the black car',
              message:'The black car coming round from the A167 south, on your right, was crossing your entry to go north. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the black car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the black car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the black car coming round from the A167 south, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-left','give-way','go'],
          neutral:['look-left','mirror-left'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the black car went round. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The black car had gone out north ahead of you and nothing more was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go'],['look-right','mirror-left','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the black car had gone out north ahead of you.'
        }
      ]
    },
    {
      id:'cock-roundabout',
      turn:'left',
      title:'Roundabout, first exit',
      where:'The A167 at the Cock o\' the North roundabout, first exit, on north',
      instruction:'At the roundabout, take the first exit, please.',
      instructAt:p(710.8,147.1),
      // (Set going as the car comes up to the line, so it is there whatever traffic held the car up on the way.)
      starts:[{actor:'cock-car',at:p(708,-9.8),delay:0}],
      endAt:p(693.6,-150.4),
      // The entry, the ring to the right, where the red car comes round from South Road, and the A167 north.
      quiet:[{x:703,z:-113,radius:12},{x:722,z:-120,radius:16},{x:753,z:-147,radius:10},{x:697,z:-138,radius:12}],
      place:{
        approach:{pause:{kind:'moving',at:p(709.3,47.1)},frame:{yaw:0,pitch:22},state:'On the A167 dual carriageway, the Cock o\' the North roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(703.7,-103.4)},when:{actor:'cock-car',at:p(726.8,-116)},frame:{yaw:-60,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(703.7,-103.4)},when:{actor:'cock-car',at:p(694.8,-146.9)},frame:{yaw:-20,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the first exit',
              message:'The A167 north is the first exit: signal left on the approach, so the traffic coming round from South Road knows you are leaving there.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up into the roundabout',
              message:'Off a 70 mph dual carriageway, check your speed early: approach the roundabout at a speed you can stop from at the line.'}}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left'],['mirror-left','mirror-interior','signal-left']],
          next:{then:'line'},
          explain:'Interior and left mirrors, then signal left: the A167 north is the first exit.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a roundabout you give way to traffic coming round from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the red car',
              message:'The red car coming round from South Road, on your right, was crossing your entry to go north. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the red car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the red car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the red car coming round from South Road, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-left','give-way','go'],
          neutral:['look-left','mirror-left'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the red car went round. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The red car had gone out north ahead of you and nothing more was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go'],['look-right','mirror-left','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the red car had gone out north ahead of you.'
        }
      ]
    },
    {
      id:'lowes-barn-lights',
      turn:'left',
      title:'Traffic lights, left turn',
      where:'The A167 at the Lowes Barn Bank and Potters Bank lights, left into Lowes Barn Bank',
      instruction:'At the traffic lights, turn left, please.',
      instructAt:p(607.5,-1526.3),
      // (Set going as the car comes up to the lights, so they are on the crossing as it turns.)
      starts:[{actor:'lowes-pedestrian',at:p(611.7,-1626.2),delay:0}],
      lights:p(614.3,-1660.6),lightsAll:true,
      endAt:p(573.9,-1672.5),
      // The junction, the crossing in Lowes Barn Bank, and Lowes Barn Bank just past it.
      quiet:[{x:610,z:-1678,radius:14},{x:596,z:-1681,radius:8},{x:578,z:-1676,radius:12}],
      place:{
        approach:{pause:{kind:'moving',at:p(609.2,-1576.3)},frame:{yaw:0,pitch:22},state:'On the A167, the Lowes Barn Bank lights ahead on green.'},
        line:{pause:{kind:'stop',at:p(603,-1679.1)},when:{actor:'lowes-pedestrian',at:p(596.6,-1677.5)},panel:'right',frame:{yaw:0,pitch:30},
          state:'Turning into Lowes Barn Bank, the crossing just ahead.'},
        clear:{pause:{kind:'stop',at:p(603,-1679.1)},when:{actor:'lowes-pedestrian',at:p(596.6,-1682.5)},frame:{yaw:0,pitch:30},
          state:'Still waiting at the crossing in Lowes Barn Bank.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left in good time so the drivers behind, and anyone at the crossing, know you are turning.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Response to signals - traffic lights',title:'Sped up for the green light',
              message:'Green means go only if the way is clear: someone was on the crossing in the road you were turning into.'}}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left'],['mirror-left','mirror-interior','signal-left']],
          next:{then:'line'},
          explain:'Interior and left mirrors, then signal left for Lowes Barn Bank.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go','horn'],
          neutral:['look-right','look-left','mirror-interior'],
          rules:[
            {kind:'unsafe',id:'pedestrian',action:'go',fault:{level:'dangerous',heading:'Junctions - turning left',title:'Turned into the pedestrian',
              message:'Someone was crossing Lowes Barn Bank, the road you were turning into: they have priority. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:PED_HORN}
          ],
          accepted:[['give-way'],['look-left','give-way'],['look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: someone was crossing Lowes Barn Bank, the road you were turning into, and they have priority.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'check-crossing',anyOf:['look-right','look-left'],when:'go',fault:{level:'minor',heading:'Pedestrian crossings',title:'No check before going',
              message:'Check the crossing both ways for anyone else stepping out before you go on.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited at a clear crossing',
              message:'The pedestrian was across and the crossing was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Check the crossing both ways, then go: the pedestrian was across.'
        }
      ]
    },
    {
      id:'stone-roundabout',
      turn:'left',
      title:'Roundabout, first exit',
      where:'Lowes Barn Bank at the Stone Bridge roundabout, first exit on to the A690',
      instruction:'At the roundabout, take the first exit, please.',
      instructAt:p(155.3,-1748.9),
      // (Set going as the car comes up to the line, so it is there whatever traffic held the car up on the way.)
      starts:[{actor:'stone-car',at:p(195.4,-1729.3),delay:0}],
      endAt:p(95.9,-1671.4),
      // The entry, the ring to the right, where the blue car comes round from Broom Lane, and the A690 south; and the
      // A690 and Neville's Cross Bank junction just before it.
      quiet:[{x:106,z:-1706,radius:14},{x:85,z:-1722,radius:16},{x:100,z:-1680,radius:14},{x:150,z:-1748,radius:12}],
      place:{
        approach:{pause:{kind:'moving',at:p(191.1,-1732.4)},frame:{yaw:0,pitch:22},state:'On Lowes Barn Bank, the Stone Bridge roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(119.6,-1717.2)},when:{actor:'stone-car',at:p(101.3,-1713.8)},frame:{yaw:-60,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(119.6,-1717.2)},when:{actor:'stone-car',at:p(101,-1686.4)},frame:{yaw:-20,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the first exit',
              message:'Taking the first exit, signal left on the approach, so the traffic round the roundabout knows you are leaving there.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left'],['mirror-left','mirror-interior','signal-left']],
          next:{then:'line'},
          explain:'Interior and left mirrors, then signal left for the A690.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a roundabout you give way to traffic coming round from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the blue car',
              message:'The blue car coming round from Broom Lane, on your right, was crossing your entry, signalling right for the A690. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the blue car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the blue car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the blue car coming round from Broom Lane, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-left','give-way','go'],
          neutral:['look-left','mirror-left'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the blue car went round. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The blue car had gone out down the A690 ahead of you and nothing more was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go'],['look-right','mirror-left','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the blue car had gone out down the A690 ahead of you.'
        }
      ]
    },
    {
      id:'a690-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'The A690 between Stone Bridge and Langley Moor',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(39.7,-1589),
      // (Set going as the car comes to its stop, from 50 m behind: started sooner, it would be past before the car stopped
      // whenever traffic held the car up on the way.)
      starts:[{actor:'cyclist',at:p(-102.9,-1458.5),delay:0}],
      endAt:p(-107.8,-1455),
      selfCancel:false,
      // The pull-up, and the A690 behind it.
      quiet:[{x:-108,z:-1455,radius:34},{x:-80,z:-1476,radius:22}],
      place:{
        approach:{pause:{kind:'moving',at:p(-86.9,-1470.5)},frame:{yaw:-15,pitch:28},state:'On the A690.'},
        stopped:{pause:{kind:'stop',at:p(-107.8,-1455)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
              message:'Choose where to stop before you pull in: on a straight stretch with a clear view, clear of any junction.'}},
            {kind:'distractor',id:'at-junction',action:'stop-at-junction',fault:{level:'serious',heading:'Normal stops',title:'Stopped at a junction',
              message:'Never stop opposite or within 10 metres of a junction: drivers turning in and out could not see past you.'}},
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
      id:'a690-move-off',
      turn:'right',
      title:'Moving off',
      where:'The A690, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(-107.8,-1455),
      // (Also here, for practising this challenge on its own.)
      starts:[{actor:'cyclist',at:p(-102.9,-1458.5),delay:0}],
      endAt:p(-162.9,-1411.9),
      quiet:[{x:-108,z:-1455,radius:50},{x:-150,z:-1420,radius:22}],
      place:{
        check:{pause:{kind:'stop',at:p(-107.8,-1455)},when:{actor:'cyclist',at:p(-96.6,-1465.3)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(-107.8,-1455)},when:{actor:'cyclist',at:p(-128.4,-1439.6)},frame:{yaw:-170,pitch:26},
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
              message:'The cyclist was just behind you on the A690, coming past. Let them go by before you move off. The examiner had to stop the car.'}},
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
              message:'The cyclist had gone by along the A690 and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the cyclist had gone by.'
        }
      ]
    },
    {
      id:'whitfield-left',
      turn:'left',
      title:'Left turn into the test centre',
      where:'St. John\'s Road, left into Whitfield Court',
      instruction:'Turn left into the test centre, please.',
      instructAt:p(-611.6,303.3),
      // (Set going as the car comes up St. John's Road, so they are crossing as it turns.)
      starts:[{actor:'whitfield-pedestrian',at:p(-593.7,502.3),delay:0}],
      endAt:p(-556.9,561.6),
      // The mouth of Whitfield Court, and St. John's Road just before it.
      quiet:[{x:-584,z:563,radius:12},{x:-590,z:540,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(-593.7,502.3)},frame:{yaw:0,pitch:22},state:'On St. John\'s Road, Whitfield Court ahead on the left.'},
        line:{pause:{kind:'stop',at:p(-587.5,551.9)},when:{actor:'whitfield-pedestrian',at:p(-581.5,562)},panel:'right',frame:{yaw:30,pitch:30},
          state:'At the mouth of Whitfield Court, someone crossing it.'},
        clear:{pause:{kind:'stop',at:p(-587.5,551.9)},when:{actor:'whitfield-pedestrian',at:p(-581.5,566.5)},frame:{yaw:30,pitch:30},
          state:'Still waiting to turn into Whitfield Court.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left in good time, so the drivers behind and the pedestrian know you are turning.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up for the turn',
              message:'Slow down for a turn, the more so with someone crossing the road you are turning into.'}}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left'],['mirror-left','mirror-interior','signal-left']],
          next:{then:'line'},
          explain:'Interior and left mirrors, then signal left for Whitfield Court.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go','horn'],
          neutral:['look-right','look-left','mirror-interior'],
          rules:[
            {kind:'unsafe',id:'pedestrian',action:'go',fault:{level:'dangerous',heading:'Junctions - turning left',title:'Turned into the pedestrian',
              message:'Someone was crossing the mouth of Whitfield Court, the road you were turning into: they have priority. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:PED_HORN}
          ],
          accepted:[['give-way'],['look-left','give-way'],['look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: someone was crossing the mouth of Whitfield Court, the road you were turning into, and they have priority.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-left','give-way','go'],
          neutral:['look-right','mirror-left'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Whitfield Court',
              message:'Before you turn, look into Whitfield Court for anyone else crossing or a car coming out.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe chance to turn',
              message:'The pedestrian was across and Whitfield Court was clear: this was the time to turn.'}}
          ],
          accepted:[['look-left','go'],['look-right','look-left','go'],['look-left','mirror-left','go']],
          next:{go:'done'},
          explain:'Look into Whitfield Court, then go: the pedestrian was across.'
        }
      ]
    }
  ]
},BEFORE));
