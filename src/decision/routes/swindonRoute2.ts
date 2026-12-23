import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {BUFFER_CAR,CYCLIST,MINI_CAR,CENTURY_CAR,ONCOMING_CAR,PEATMOOR_CAR,SPARCELLS_CAR} from './swindonRoute2Paths';

/**
 * Swindon, Sparcells and Purton Road: eight challenges from the test centre at 1 Fenn Close, Peatmoor: left out of
 * Fenn Close on to Peatmoor Way, right at the Pepperbox Hill mini-roundabout into Tower Road, left out of The Buffer on
 * to Cowleaze, the first exit at the Sparcells roundabout on to Purton Road, right off Purton Road into Mustang Way,
 * pulling up and moving off on Mustang Way, and the third exit at the Century Road roundabout on the way back.
 * Chosen from the map and the published evidence (content/packs/swindon/ROUTES.md). Scene swindon-route-2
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

/** One decision before and one after at each challenge (the owner's rule, beforeAfter.ts), the first on the move unless
 * the hazard is in view only at the line, or the moment is set by where the car waits. */
const BEFORE:Record<string,BeforeMerge>={
  // (At the line: the hedges on the corners of Fenn Close hide Peatmoor Way to the right until there.)
  'leave-test-centre':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(113.1,478.4)},when:{actor:'peatmoor-car',at:p(83.6,492.1)},frame:{yaw:-70,pitch:40,shift:-4},
    state:'At the end of Fenn Close, at the edge of Peatmoor Way.'}},
  // (At the line: the houses on the corner hide Tower Road until there.)
  'pepperbox-mini':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(37.6,94.1)},when:{actor:'mini-car',at:p(27.9,79.8)},frame:{yaw:-40,pitch:40,shift:-4},
    state:'At the give way line of the mini-roundabout.'}},
  // (At the line: the houses and hedges on the corner hide Cowleaze to the right until there.)
  'buffer-emerge':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-253.2,-394.8)},when:{actor:'buffer-car',at:p(-273.8,-415.2)},frame:{yaw:-70,pitch:40,shift:-4},
    state:'At the end of The Buffer, at the edge of Cowleaze.'}},
  // (At the line: the island's planting hides the traffic coming round from Mead Way until there.)
  'sparcells-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(134.5,-216.3)},when:{actor:'sparcells-car',at:p(132.6,-196.7)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line of the Sparcells roundabout.'}},
  // (In the road: waiting to turn, with the oncoming car in view.)
  'mustang-right':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(451,-495.9)},when:{actor:'oncoming-car',at:p(497.1,-521.3)},frame:{yaw:0,pitch:32,shift:-4},
    state:'Waiting on Purton Road to turn right into Mustang Way.'}},
  // (At the line: the island's planting hides the traffic coming round from Peatmoor Way until there.)
  'century-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-90.5,503.2)},when:{actor:'century-car',at:p(-59.8,496)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line of the Century Road roundabout.'}}
};

export const SWINDON_ROUTE_2:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'swindon-2',
  title:'Swindon: Sparcells and Purton Road',
  scene:'swindon-route-2',
  briefing:'Swindon, Sparcells and Purton Road: decisions only\n\nThe car drives itself. At each challenge the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:80.5,z:464.5,headingDeg:0},
  // The test centre's car park, Fenn Close, Peatmoor Way east to the Wild Duck Mead roundabout, Mead Way north to the
  // Pepperbox roundabout, Pepperbox Hill to the mini-roundabout, Tower Road and Horcott Road north, Ratcoombe Road,
  // Letterage Road, Swinley Drive and The Buffer to Cowleaze, Cowleaze east to the Sparcells roundabout, Purton Road
  // north-east to Mustang Way, round Mustang Way and back, Purton Road south-west to the Sparcells roundabout, Mead Way
  // south through the Pepperbox, Wild Duck Mead and Hillmead roundabouts, Hillmead Drive round to the Century Road
  // roundabout, Peatmoor Way east, and left back up Fenn Close.
  through:pts([[90.3,447],[112.3,460],[180.3,471],[124.3,300],[70.3,95],[26.3,70],[-0.7,-70],[-46.7,-156],[11.3,-372],[126.3,-216],
    [378.3,-456],[486.3,-455],[439.3,-417],[475.3,-490],[378.3,-456],[170.3,-238],[100.3,-70],[124.3,300],
    [261,535],[206,662],[50,493],[111.3,470],[111.3,442]]),
  // Pulled in to the kerb on Mustang Way between Bashkir Close and Oldenburg Close (no side roads along this stretch,
  // and room for the cyclist to pass).
  shifts:[{from:p(472.8,-307.2),to:p(442.6,-303.8),left:.5},
    // (Up Tower Road, clear of the car parked on the left, and wide of the kerb round the corner after it.)
    {from:p(22,48.3),to:p(19.1,40),left:-.5},{from:p(14.9,32),to:p(11,28.5),left:-.5},
    // (Left at the corner of Mustang Way, wide of its kerb, which the line clipped.)
    {from:p(481.5,-436.5),to:p(484.6,-439.5),left:-.8}],
  actors:[
    {id:'peatmoor-car',name:'white car',colour:'#e5e7eb',speed:10,path:pts(PEATMOOR_CAR)},
    {id:'mini-car',name:'yellow car',colour:'#eab308',speed:6,path:pts(MINI_CAR)},
    {id:'buffer-car',name:'blue car',colour:'#2563eb',speed:8,path:pts(BUFFER_CAR)},
    {id:'sparcells-car',name:'green car',colour:'#16a34a',speed:8,path:pts(SPARCELLS_CAR)},
    {id:'oncoming-car',name:'silver car',colour:'#9ca3af',speed:10,path:pts(ONCOMING_CAR)},
    // Along Mustang Way from behind the car at the kerb, past it, and on west.
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6,kind:'cyclist',path:pts(CYCLIST)},
    {id:'century-car',name:'black car',colour:'#1f2328',speed:8,path:pts(CENTURY_CAR)}
  ],
  challenges:[
    {
      id:'leave-test-centre',
      turn:'left',
      title:'Leaving the test centre: emerging, left turn',
      where:'The end of Fenn Close, left on to Peatmoor Way',
      instruction:'When you\'re ready, drive out of the test centre and turn left, please.',
      // (The start of the car's planned line, in the car park.)
      instructAt:p(78.9,464.4),
      // (Set going as the car moves off, so it comes along Peatmoor Way as the car reaches the end of Fenn Close.)
      starts:[{actor:'peatmoor-car',at:p(78.9,464.4),delay:0}],
      endAt:p(146.5,479.1),
      // The end of Fenn Close, Peatmoor Way to the right, where the white car comes from, and to the left, where it goes.
      // (And the Pepperbox mini-roundabout, the next challenge, cleared in good time.)
      quietUntil:p(73.8,95.3),
      quiet:[{x:27,z:93,radius:14},{x:114,z:484,radius:14},{x:80,z:492,radius:28},{x:148,z:478,radius:24}],
      place:{
        approach:{pause:{kind:'moving',at:p(112.2,459.6)},frame:{yaw:0,pitch:22},state:'Driving down Fenn Close from the test centre.'},
        line:{pause:{kind:'stop',at:p(113.1,478.4)},when:{actor:'peatmoor-car',at:p(83.6,492.1)},frame:{yaw:-70,pitch:26},state:'At the edge of Peatmoor Way.'},
        clear:{pause:{kind:'stop',at:p(113.1,478.4)},when:{actor:'peatmoor-car',at:p(144.5,479.7)},frame:{yaw:-20,pitch:26},state:'Still at the edge of Peatmoor Way.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left as you come to the end of Fenn Close, so the drivers on Peatmoor Way know where you are going.'}},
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
              message:'Look right first: the traffic in the near lane of Peatmoor Way, the lane you join, comes from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the white car',
              message:'The white car coming along Peatmoor Way from the right at 40 mph was close, in the lane you were joining. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the white car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the white car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the white car coming along Peatmoor Way from the right was close, in the lane you join.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the white car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: traffic coming off the Wild Duck Mead roundabout, and anyone crossing the end of Fenn Close.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The white car had gone by and Peatmoor Way was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the white car had gone by and Peatmoor Way was clear.'
        }
      ]
    },
    {
      id:'pepperbox-mini',
      turn:'right',
      title:'Mini-roundabout, right turn',
      where:'Pepperbox Hill at the mini-roundabout, right into Tower Road',
      instruction:'At the mini-roundabout, turn right, please.',
      instructAt:p(73.8,95.3),
      // (Set going as the car comes off the Pepperbox roundabout, so it comes down Tower Road whatever held the car up.)
      starts:[{actor:'mini-car',at:p(73.8,95.3),delay:0}],
      endAt:p(23.1,57.2),
      // The mini-roundabout, Tower Road, where the yellow car comes from, and Pepperbox Hill west, where it goes.
      quiet:[{x:27,z:93,radius:12},{x:28,z:72,radius:14},{x:5,z:96,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(54.1,93.7)},frame:{yaw:0,pitch:22},state:'On Pepperbox Hill, the mini-roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(37.6,94.1)},when:{actor:'mini-car',at:p(27.9,79.8)},frame:{yaw:-40,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(37.6,94.1)},when:{actor:'mini-car',at:p(-1,96.2)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right on the way to the mini-roundabout: you are turning right into Tower Road.'}},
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
              message:'Look right first: at a mini-roundabout you give way to traffic coming from the right, here out of Tower Road.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the yellow car',
              message:'The yellow car coming down Tower Road, on your right, was at the mini-roundabout and crossing your way. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the yellow car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the yellow car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the yellow car coming out of Tower Road, on your right, was at the mini-roundabout.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['look-left','mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the yellow car went by. Look right again into Tower Road just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The yellow car had gone off along Pepperbox Hill and nothing more was coming: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go'],['look-right','look-left','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the yellow car had gone off along Pepperbox Hill.'
        }
      ]
    },
    {
      id:'buffer-emerge',
      turn:'left',
      title:'Emerging, left turn',
      where:'The end of The Buffer, left on to Cowleaze',
      instruction:'At the end of the road, turn left, please.',
      instructAt:p(-283.9,-317),
      // (Set going as the car comes down The Buffer, so it is there whatever held the car up on the way.)
      starts:[{actor:'buffer-car',at:p(-283.9,-317),delay:0}],
      endAt:p(-210.4,-395.6),
      // The junction, Cowleaze to the right, where the blue car comes from, and to the left, where it goes.
      quiet:[{x:-249,z:-400,radius:14},{x:-280,z:-418,radius:26},{x:-215,z:-396,radius:24}],
      place:{
        approach:{pause:{kind:'moving',at:p(-264.8,-373.1)},frame:{yaw:0,pitch:22},state:'Coming to the end of The Buffer.'},
        line:{pause:{kind:'stop',at:p(-253.2,-394.8)},when:{actor:'buffer-car',at:p(-273.8,-415.2)},frame:{yaw:-70,pitch:28},state:'At the end of The Buffer.'},
        clear:{pause:{kind:'stop',at:p(-253.2,-394.8)},when:{actor:'buffer-car',at:p(-215.5,-395.7)},frame:{yaw:-20,pitch:28},state:'Still at the end of The Buffer.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left as you come to the end, so the drivers on Cowleaze know where you are going.'}},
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
              message:'Look right first: the traffic in the near lane of Cowleaze, the lane you join, comes from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the blue car',
              message:'The blue car coming along Cowleaze from the right was close, in the lane you were joining. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the blue car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the blue car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the blue car coming along Cowleaze from the right was close, in the lane you join.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the blue car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: traffic coming the other way along Cowleaze, and anyone crossing the end of The Buffer.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The blue car had gone by and Cowleaze was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the blue car had gone by and Cowleaze was clear.'
        }
      ]
    },
    {
      id:'sparcells-roundabout',
      turn:'left',
      title:'Roundabout, left turn',
      where:'Cowleaze at the Sparcells roundabout, first exit, on to Purton Road',
      instruction:'At the roundabout, take the first exit, please.',
      instructAt:p(91.7,-228.2),
      // (Set going as the car comes along Cowleaze, so it comes round whatever held the car up on the way.)
      starts:[{actor:'sparcells-car',at:p(91.7,-228.2),delay:0}],
      endAt:p(164.2,-233.2),
      // The entry, the roundabout's south side, where the green car comes round from Mead Way, Mead Way's way in, and
      // Purton Road, where the green car and the car go.
      quiet:[{x:136,z:-216,radius:12},{x:134,z:-200,radius:14},{x:128,z:-172,radius:16},{x:172,z:-243,radius:20}],
      place:{
        approach:{pause:{kind:'moving',at:p(110,-221.1)},frame:{yaw:0,pitch:22},state:'On Cowleaze, the Sparcells roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(134.5,-216.3)},when:{actor:'sparcells-car',at:p(132.6,-196.7)},frame:{yaw:-60,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(134.5,-216.3)},when:{actor:'sparcells-car',at:p(170.8,-240.3)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the first exit',
              message:'Signal left on the way in: you are taking the first exit, Purton Road.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up into the roundabout',
              message:'Approach a roundabout at a speed you can stop from at the line: traffic was coming round from the right.'}}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left'],['mirror-left','mirror-interior','signal-left']],
          next:{then:'line'},
          explain:'Interior and left mirrors, then signal left: the first exit is Purton Road.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a roundabout you give way to traffic coming round from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the green car',
              message:'The green car coming round the roundabout from Mead Way, on your right, was close, crossing your way in. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the green car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the green car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the green car coming round from Mead Way, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['look-left','mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the green car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The green car had gone off up Purton Road and nothing more was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the green car had gone round ahead of you, off up Purton Road.'
        }
      ]
    },
    {
      id:'mustang-right',
      turn:'right',
      title:'Right turn across oncoming traffic',
      where:'Purton Road, right into Mustang Way',
      instruction:'Take the next road on the right, please.',
      instructAt:p(393.3,-466),
      // (Set going as the car comes up Purton Road, so it is there whatever held the car up on the way.)
      starts:[{actor:'oncoming-car',at:p(393.3,-466),delay:0}],
      endAt:p(476.3,-475.2),
      // The junction, Purton Road ahead, where the silver car comes from, behind the car, where it goes, and Mustang Way.
      quiet:[{x:460,z:-498,radius:14},{x:500,z:-523,radius:26},{x:410,z:-472,radius:22},{x:472,z:-482,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(429.1,-484.4)},frame:{yaw:0,pitch:20},state:'On Purton Road, past the crossing, Mustang Way ahead on the right.'},
        centre:{pause:{kind:'stop',at:p(451,-495.9)},when:{actor:'oncoming-car',at:p(497.1,-521.3)},frame:{yaw:0,pitch:32},
          state:'Waiting to turn right into Mustang Way.'},
        clear:{pause:{kind:'stop',at:p(451,-495.9)},when:{actor:'oncoming-car',at:p(406.1,-469.4)},frame:{yaw:-40,pitch:32},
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
              message:'Signal right in good time so the drivers behind and coming the other way know you are turning.'}},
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
              message:'The silver car coming down Purton Road towards you at 40 mph was a few seconds away, and turning right you give way to it. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights means only "I am here". Others may read it as an invitation, and nobody should act on it.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the silver car coming down Purton Road towards you has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Mustang Way',
              message:'Before you turn, look into the road you are turning into (on your right): someone may be crossing its mouth.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The silver car had gone by and nothing more was coming down Purton Road: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go'],['look-right','look-left','go']],
          next:{go:'done'},
          explain:'Look into Mustang Way, then go: the silver car had gone by.'
        }
      ]
    },
    {
      id:'mustang-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Mustang Way, between Bashkir Close and Oldenburg Close',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(504.5,-308.1),
      // (The cyclist is set going by the move-off, once the car is stopped.)
      starts:[],
      endAt:p(447.3,-304.6),
      selfCancel:false,
      // The pull-up, and the stretch of Mustang Way behind it.
      quiet:[{x:454,z:-306,radius:34},{x:482,z:-307,radius:30}],
      place:{
        approach:{pause:{kind:'moving',at:p(477.7,-307.1)},frame:{yaw:-15,pitch:28},state:'On Mustang Way, past Bashkir Close.'},
        stopped:{pause:{kind:'stop',at:p(447.3,-304.6)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
              message:'Choose where to stop before you pull in: on the straight, well clear of Bashkir Close and Oldenburg Close.'}},
            {kind:'distractor',id:'at-junction',action:'stop-at-junction',fault:{level:'serious',heading:'Normal stops',title:'Stopped at a junction',
              message:'Never stop within 10 metres of a junction: drivers coming out of a side road could not see past you.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A right signal says you are turning right: to pull in on the left, signal left.'}}
          ],
          accepted:[['mirror-interior','mirror-left','stop-past-junction','signal-left'],['stop-past-junction','mirror-interior','mirror-left','signal-left']],
          next:{then:'stopped'},
          explain:'Choose a place on the straight, clear of the side roads; mirrors, then signal left.'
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
      id:'mustang-move-off',
      turn:'right',
      title:'Moving off',
      where:'Mustang Way, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(447.3,-304.6),
      // (Set going as the car stops at the kerb, 80 m behind it.)
      starts:[{actor:'cyclist',at:p(447.3,-304.6),delay:0}],
      endAt:p(421.4,-290.3),
      // (And the two tight bends further on, where there is no room to meet a car.)
      quietUntil:p(479,-468),
      quiet:[{x:432,z:-426,radius:16},{x:482,z:-437,radius:16},{x:447,z:-305,radius:40},{x:482,z:-307,radius:30}],
      place:{
        check:{pause:{kind:'stop',at:p(447.3,-304.6)},when:{actor:'cyclist',at:p(463.8,-310.1)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(447.3,-304.6)},when:{actor:'cyclist',at:p(431.5,-297)},frame:{yaw:-170,pitch:26},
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
              message:'The cyclist had gone by, on along Mustang Way, and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the cyclist had gone by.'
        }
      ]
    },
    {
      id:'century-roundabout',
      turn:'right',
      title:'Roundabout, right turn',
      where:'Hillmead Drive at the Century Road roundabout, third exit, on to Peatmoor Way east',
      instruction:'At the roundabout, take the third exit, please.',
      instructAt:p(-88,567.2),
      // (Set going as the car comes up Hillmead Drive, so it comes round whatever held the car up on the way.)
      starts:[{actor:'century-car',at:p(-88,567.2),delay:0}],
      endAt:p(-47.8,490.1),
      // The entry, the roundabout's east and south sides, where the black car comes round from Peatmoor Way, Peatmoor
      // Way's way in from the east, and Peatmoor Way west, where it goes.
      // (And the way back into the test centre.)
      quietUntil:p(110,452),
      quiet:[{x:112,z:458,radius:16},{x:-90,z:503,radius:12},{x:-78,z:501,radius:12},{x:-55,z:494,radius:18},{x:-110,z:489,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(-84.7,537.4)},frame:{yaw:0,pitch:22},state:'On Hillmead Drive, the Century Road roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(-90.5,503.2)},when:{actor:'century-car',at:p(-59.8,496)},frame:{yaw:-60,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-90.5,503.2)},when:{actor:'century-car',at:p(-121.5,486.8)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left','speed-up'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the third exit',
              message:'Signal right on the way in: your exit, Peatmoor Way east, is past 12 o\'clock.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A left signal says you are taking the first exit, Peatmoor Way west: everyone round you would be misled.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up into the roundabout',
              message:'Approach a roundabout at a speed you can stop from at the line: traffic was coming round from the right.'}}
          ],
          accepted:[['mirror-interior','mirror-right','signal-right'],['mirror-right','mirror-interior','signal-right']],
          next:{then:'line'},
          explain:'Interior and right mirrors, then signal right: the third exit is past 12 o\'clock.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a roundabout you give way to traffic coming round from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the black car',
              message:'The black car coming round the roundabout from Peatmoor Way, on your right, was close, crossing your way in. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the black car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the black car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the black car coming round from Peatmoor Way, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['look-left','mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the black car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The black car had gone off along Peatmoor Way to the west and nothing more was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the black car had gone off along Peatmoor Way. Keep the right signal on until you pass Century Road, the exit before yours.'
        }
      ]
    }
  ]
},BEFORE));
