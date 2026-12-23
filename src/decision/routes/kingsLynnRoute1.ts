import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {ELVINGTON_CAR,GAYTON_CAR,JUBILEE_CAR,ROLLESBY_CAR,SOUTH_GATES_CAR,VANCOUVER_CAR} from './kingsLynnRoute1Paths';

/**
 * Kings Lynn, Queen Elizabeth Way and Gaywood: eight challenges from the test centre on Rollesby Road, Hardwick Industrial
 * Estate: right out of the test centre on to Rollesby Road, the first exits at the Jubilee Roundabout and at Queen
 * Elizabeth Way's roundabout with Gayton Road, ahead at the Elvington mini-roundabout, the signal crossing at the Queen
 * * Mary Road lights on Gayton Road, left at the Tennyson Avenue lights over a crossing, right at the Goodwins Road and
 * Vancouver Avenue mini-roundabout, and the first exit at the South Gates Roundabout. Chosen from the map and the
 * published evidence (content/packs/kings-lynn/ROUTES.md). Scene kings-lynn-route-1 (OpenStreetMap). A practice route,
 * not a confirmed test route.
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
const PED_HORN:Fault={level:'serious',heading:'Use of horn',title:'Horn at a pedestrian',
  message:'Never sound the horn at someone crossing: it can startle them in the road.'};
const SPEED_UP={kind:'distractor' as const,id:'speed-up',action:'speed-up',fault:{level:'serious' as const,heading:'Junctions - approach speed',title:'Sped up into the roundabout',
  message:'Approach a roundabout at a speed you can stop from at the line: traffic was coming round from the right.'}};
void PED_HORN;void HORN;void WRONG_LEFT;void WRONG_RIGHT;

/** One decision before and one after at each challenge (the owner's rule, beforeAfter.ts), taken at the line where the
 * junction and what is coming are both in view. */
const BEFORE:Record<string,BeforeMerge>={
  'leave-test-centre':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-365.4,122.6)},when:{actor:'rollesby-car',at:p(-386.6,117.5)},frame:{yaw:-70,pitch:40,shift:-4},
    state:'At the end of the test centre\'s way out, at the edge of Rollesby Road.'}},
  'jubilee-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(50.1,709.6)},when:{actor:'jubilee-car',at:p(45.6,726.5)},frame:{yaw:-45,pitch:40,shift:-4},
    state:'At the give way line of the Jubilee Roundabout.'}},
  'gayton-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(1465.7,-663.6)},when:{actor:'gayton-car',at:p(1482.8,-663.7)},frame:{yaw:-45,pitch:40,shift:-4},
    state:'At the give way line of the Gayton Road roundabout.'}},
  'elvington-mini':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(986.2,-809.3)},when:{actor:'elvington-car',at:p(977.4,-832.9)},frame:{yaw:-40,pitch:40,shift:-4},
    state:'At the give way line of the Elvington mini-roundabout.'}},
  'gayton-road-crossing':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(-336.6,-1021.0)},lights:'red',when:{actor:'gayton-pedestrian',at:p(-366.2,-1017.9)},frame:{yaw:0,pitch:52,shift:-6},
    state:'On Gayton Road, the crossing at the Queen Mary Road lights just ahead, at red.'}},
  'tennyson-lights':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(-993.9,-1012.4)},lights:'red',when:{actor:'tennyson-pedestrian',at:p(-1028.3,-990.5)},frame:{yaw:0,pitch:52,shift:-6},
    state:'On Gaywood Road, the Tennyson Avenue lights just ahead, at red.'}},
  'goodwins-mini':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-1215.7,110.7)},when:{actor:'vancouver-car',at:p(-1235.1,112.9)},frame:{yaw:-55,pitch:40,shift:-4},
    state:'At the give way line of the Vancouver Avenue mini-roundabout.'}},
  'south-gates-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-1650.3,343.9)},when:{actor:'south-gates-car',at:p(-1667.9,338.7)},frame:{yaw:-45,pitch:40,shift:-4},
    state:'At the give way line of the South Gates Roundabout.'}}
};

export const KINGS_LYNN_ROUTE_1:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'kings-lynn-1',
  title:'Kings Lynn: Queen Elizabeth Way and Gaywood',
  scene:'kings-lynn-route-1',
  briefing:'Kings Lynn, Queen Elizabeth Way and Gaywood: decisions only\n\nThe car drives itself. At each challenge the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:-376,z:105.9,headingDeg:117},
  // Out of the test centre on to Rollesby Road, Oldmedow Road and Scania Way south, Greenyard Way to the Jubilee Roundabout, Queen Elizabeth Way north to Gayton Road, Gayton Road west through Gaywood, Lynn Road, Gaywood Road, Tennyson Avenue and Tennyson Road south, Goodwins Road, Vancouver Avenue, the South Gates Roundabout, Hardwick Road east, Hansa Road, Oldmedow Road, Rollesby Road and back in.
  through:pts([[-366,116],[-528,409],[-660,650],[-640,710],[-359,603],[365,548],[1027,26],[1266,-742],[805,-845],[372,-931],[-202,-1008],[-562,-1040],[-910,-1040],[-1049,-779],[-1089,-403],[-1216,13],[-1299,162],[-1551,269],[-1582,401],[-1366,633],[-1061,684],[-856,683],[-528,409],[-378,124],[-366,112],[-345,70]]),
  shifts:[{from:p(1445.7,-689.6),to:p(1411.5,-704.9),left:0.6},{from:p(-1104.0,837.6),to:p(-1037.0,797.8),left:1.5}],
  actors:[
    {id:'rollesby-car',name:'white car',colour:'#e5e7eb',speed:8,path:pts(ROLLESBY_CAR)},
    {id:'jubilee-car',name:'grey car',colour:'#6b7280',speed:10,path:pts(JUBILEE_CAR)},
    {id:'gayton-car',name:'red car',colour:'#b91c1c',speed:9,path:pts(GAYTON_CAR)},
    {id:'elvington-car',name:'blue car',colour:'#2563eb',speed:6,path:pts(ELVINGTON_CAR)},
    {id:'gayton-pedestrian',name:'pedestrian',colour:'#4b5563',speed:1.3,kind:'pedestrian',waits:true,path:pts([[-366.4,-1016.1],[-366.2,-1017.9],[-366.0,-1019.1],[-365.6,-1022.0],[-365.1,-1025.7],[-364.9,-1027.5]])},
    {id:'tennyson-pedestrian',name:'pedestrian',colour:'#7c3aed',speed:1.3,kind:'pedestrian',waits:true,path:pts([[-1026.5,-990.3],[-1028.3,-990.5],[-1030.0,-990.7],[-1033.0,-991.0],[-1034.7,-991.1],[-1036.5,-991.3]])},
    {id:'vancouver-car',name:'orange car',colour:'#ea580c',speed:7,path:pts(VANCOUVER_CAR)},
    {id:'south-gates-car',name:'green car',colour:'#16a34a',speed:8,path:pts(SOUTH_GATES_CAR)}
  ],
  challenges:[
    {
      id:'leave-test-centre',
      turn:'right',
      title:'Leaving the test centre: emerging, right turn',
      where:'The test centre\'s way out, right on to Rollesby Road',
      instruction:'When you\'re ready, drive out of the test centre and turn right, please.',
      instructAt:p(-375.6,105.0),
      // (The start of the car's planned line. Set going as the car moves off, so it comes along Rollesby Road from Oldmedow Road as the car reaches the end.)
      starts:[{actor:'rollesby-car',at:p(-375.6,105.0),delay:0}],
      endAt:p(-385.5,121.3),
      quiet:[{x:-368,z:125,radius:14},{x:-395,z:116,radius:24},{x:-345,z:140,radius:22}],
      place:{
        approach:{pause:{kind:'moving',at:p(-364.5,113.0)},frame:{yaw:0,pitch:22},state:'Driving out of the test centre.'},
        line:{pause:{kind:'stop',at:p(-365.4,122.6)},when:{actor:'rollesby-car',at:p(-386.6,117.5)},frame:{yaw:-70,pitch:28},state:'At the edge of Rollesby Road.'},
        clear:{pause:{kind:'stop',at:p(-365.4,122.6)},when:{actor:'rollesby-car',at:p(-350.9,135.6)},frame:{yaw:-15,pitch:28},state:'Still at the edge of Rollesby Road.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right as you come to the end, so the drivers on Rollesby Road know where you are going.'}},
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
              message:'Look right first: the traffic in the near lane of Rollesby Road, which you cross, comes from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the white car',
              message:'The white car coming along Rollesby Road from the right was close, in the lane you were crossing. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the white car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the white car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the white car coming along Rollesby Road from the right was close, in the lane you cross.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the white car went by. Look right again just before you go.'}},
            {kind:'required',id:'fresh-look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too: turning right, you join the far lane, and its traffic comes from the left.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The white car had gone by and Rollesby Road was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the white car had gone by and Rollesby Road was clear both ways.'
        }
      ]
    },
    {
      id:'jubilee-roundabout',
      turn:'left',
      title:'Roundabout, left turn',
      where:'Greenyard Way at the Jubilee Roundabout, first exit, on to Queen Elizabeth Way north',
      instruction:'At the roundabout, take the first exit, please.',
      instructAt:p(-66.4,606.8),
      // (Set going as the car comes along Greenyard Way, so it comes round whatever held the car up.)
      starts:[{actor:'jubilee-car',at:p(-66.4,606.8),delay:0}],
      endAt:p(92.8,699.0),
      quiet:[{x:53,z:710,radius:12},{x:30,z:760,radius:18},{x:-10,z:785,radius:18},{x:80,z:705,radius:16},{x:140,z:685,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(28.1,704.4)},frame:{yaw:0,pitch:22},state:'On Greenyard Way, the Jubilee Roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(50.1,709.6)},when:{actor:'jubilee-car',at:p(45.6,726.5)},frame:{yaw:-45,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(50.1,709.6)},when:{actor:'jubilee-car',at:p(73.8,707.3)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the first exit',
              message:'Signal left on the way in: you are taking the first exit, Queen Elizabeth Way north.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT},
            SPEED_UP
          ],
          accepted:[['mirror-interior','mirror-left','signal-left'],['mirror-left','mirror-interior','signal-left']],
          next:{then:'line'},
          explain:'Interior and left mirrors, then signal left: the first exit is Queen Elizabeth Way north.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a roundabout you give way to traffic coming round from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the grey car',
              message:'The grey car coming round the Jubilee Roundabout from Queen Elizabeth Way south, on your right, was close, crossing your way in. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the grey car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the grey car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the grey car coming round from Queen Elizabeth Way south, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['look-left','mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the grey car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The grey car had gone off up Queen Elizabeth Way and nothing more was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the grey car had gone off up Queen Elizabeth Way, the way you are going.'
        }
      ]
    },
    {
      id:'gayton-roundabout',
      turn:'left',
      title:'Roundabout, left turn',
      where:'Queen Elizabeth Way at its roundabout with Gayton Road and Lynn Road, first exit, on to Gayton Road',
      instruction:'At the roundabout, take the first exit, please.',
      instructAt:p(1402.1,-517.3),
      // (Set going as the car comes up Queen Elizabeth Way, so it comes round whatever held the car up.)
      starts:[{actor:'gayton-car',at:p(1402.1,-517.3),delay:0}],
      endAt:p(1434.0,-697.2),
      quietUntil:p(1386.4,-711.4),
      quiet:[{x:1465,z:-667,radius:12},{x:1500,z:-668,radius:18},{x:1540,z:-672,radius:20},{x:1450,z:-685,radius:16},{x:1425,z:-703,radius:24},{x:1470,z:-678,radius:30},{x:1459,z:-623,radius:20}],
      place:{
        approach:{pause:{kind:'moving',at:p(1463.5,-637.1)},frame:{yaw:0,pitch:22},state:'On Queen Elizabeth Way, the roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(1465.7,-663.6)},when:{actor:'gayton-car',at:p(1482.8,-663.7)},frame:{yaw:-45,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(1465.7,-663.6)},when:{actor:'gayton-car',at:p(1454.0,-682.9)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the first exit',
              message:'Signal left on the way in: you are taking the first exit, Gayton Road.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT},
            SPEED_UP
          ],
          accepted:[['mirror-interior','mirror-left','signal-left'],['mirror-left','mirror-interior','signal-left']],
          next:{then:'line'},
          explain:'Interior and left mirrors, then signal left: the first exit is Gayton Road.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a roundabout you give way to traffic coming round from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the red car',
              message:'The red car coming round the roundabout from Lynn Road, on your right, was close, crossing your way in. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the red car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the red car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the red car coming round from Lynn Road, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['look-left','mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the red car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The red car had gone off along Gayton Road and nothing more was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the red car had gone off along Gayton Road, the way you are going.'
        }
      ]
    },
    {
      id:'elvington-mini',
      title:'Mini-roundabout, ahead',
      where:'Gayton Road at the Elvington mini-roundabout, ahead on Gayton Road',
      instruction:'At the mini-roundabout, follow the road ahead, please.',
      instructAt:p(1143.0,-770.9),
      // (Set going as the car comes along Gayton Road, so it comes whatever held the car up.)
      starts:[{actor:'elvington-car',at:p(1143.0,-770.9),delay:0}],
      endAt:p(945.6,-815.3),
      quiet:[{x:972,z:-814,radius:16},{x:985,z:-860,radius:20},{x:1010,z:-805,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(1006.8,-803.3)},frame:{yaw:0,pitch:22},state:'Approaching the Elvington mini-roundabout at 30 mph.'},
        line:{pause:{kind:'stop',at:p(986.2,-809.3)},when:{actor:'elvington-car',at:p(977.4,-832.9)},frame:{yaw:-40,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(986.2,-809.3)},when:{actor:'elvington-car',at:p(957.8,-813.9)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-left','mirror-right','signal-left'],
          rules:[
            {kind:'required',id:'mirror',anyOf:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'No mirror on the approach',
              message:'Check the interior mirror as you slow for the mini-roundabout: you need to know how close the traffic behind is.'}},
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for a turn you are not making',
              message:'You are going straight on along Gayton Road: a right signal says you are turning into Elvington.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up to the mini-roundabout',
              message:'Slow down for a mini-roundabout: the blue car was already coming to it from the right.'}}
          ],
          accepted:[['mirror-interior'],['mirror-interior','mirror-left'],['mirror-interior','mirror-left','signal-left']],
          next:{then:'line'},
          explain:'Interior mirror: Gayton Road ahead is the first exit, so a left signal is right, and none is fine too.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a mini-roundabout you give way to traffic coming round from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the blue car',
              message:'The blue car coming out of Elvington, on your right, was already on the mini-roundabout, going round to turn right along Gayton Road, across your way. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the blue car\'s way',
              message:'The blue car was already at the mini-roundabout: creeping forward only puts the front of the car into its way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the blue car from Elvington, on your right, was already on the mini-roundabout.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['look-left','mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the blue car went round. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The blue car had gone off along Gayton Road ahead of you and nothing more was coming: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the blue car had gone round and off along Gayton Road ahead of you.'
        }
      ]
    },
    {
      id:'gayton-road-crossing',
      title:'Pedestrian crossing at the traffic lights',
      where:'Gayton Road, the signal crossing at the Queen Mary Road lights',
      instruction:'Follow the road ahead, please.',
      instructAt:p(-192.6,-1004.7),
      // (Set going as the car comes along Gayton Road, so they are on it as the car arrives, whatever held it up.)
      starts:[{actor:'gayton-pedestrian',at:p(-192.6,-1004.7),delay:0}],
      lights:p(-362.8,-1020.3),lightsAll:true,
      endAt:p(-389.8,-1008.6),
      quiet:[{x:-366,z:-1021,radius:16},{x:-329,z:-1020,radius:18},{x:-402,z:-1002,radius:22}],
      place:{
        approach:{pause:{kind:'moving',at:p(-328.6,-1020.2)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the Queen Mary Road lights at 30 mph.'},
        line:{pause:{kind:'stop',at:p(-357.8,-1020.1)},lights:'red',when:{actor:'gayton-pedestrian',at:p(-366.0,-1019.1)},frame:{yaw:0,pitch:30},state:'Stopped at the crossing.'},
        clear:{pause:{kind:'stop',at:p(-357.8,-1020.1)},lights:'red',when:{actor:'gayton-pedestrian',at:p(-364.9,-1027.5)},frame:{yaw:0,pitch:30},state:'Still at the crossing.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','slow-down','speed-up','horn'],
          neutral:['mirror-left','mirror-right'],
          rules:[
            {kind:'before',id:'mirror-before-slowing',action:'slow-down',needs:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'Slowed before the mirror',
              message:'Check the interior mirror before you slow down: you need to know how close the traffic behind is.'}},
            {kind:'before',id:'mirror-before-stopping',action:'give-way',needs:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'Stopped before the mirror',
              message:'Check the interior mirror before you slow down to stop: you need to know how close the traffic behind is.'}},
            {kind:'required',id:'no-slowing',anyOf:['slow-down','give-way'],fault:{level:'serious',heading:'Response to signals - traffic lights',title:'Did not slow for the red light',
              message:'The lights at Queen Mary Road were red. Slow down in good time to stop at the line.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Sped up at a red light',
              message:'The lights were red with someone stepping on to the crossing. Speeding up to get through would put them at risk.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['mirror-interior','slow-down'],['mirror-interior','mirror-left','slow-down']],
          next:{then:'line'},
          explain:'Interior mirror, then slow down: the lights were red, with someone crossing.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go','horn'],
          neutral:['look-right','look-left','mirror-interior'],
          rules:[
            {kind:'unsafe',id:'red-light',action:'go',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Went through a red light',
              message:'The lights were red and the pedestrian was crossing in front of you. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:PED_HORN}
          ],
          accepted:[['give-way'],['look-right','give-way'],['look-left','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait at the line: the lights were red and the pedestrian was crossing.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'check-crossing',anyOf:['look-right','look-left'],when:'go',fault:{level:'minor',heading:'Pedestrian crossings',title:'No check before going',
              message:'Green means go only if the way is clear. Check the crossing both ways for anyone late across before you move off.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited at a green light',
              message:'The lights were green and the crossing was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Check the crossing both ways, then go: the lights were green and the pedestrian was across.'
        }
      ]
    },
    {
      id:'tennyson-lights',
      turn:'left',
      title:'Pedestrian crossing at the lights, left turn',
      where:'Gaywood Road at the Tennyson Avenue lights, left into Tennyson Avenue',
      instruction:'At the traffic lights, turn left, please.',
      instructAt:p(-853.4,-1041.9),
      // (Set going as the car comes along Gaywood Road, so they are on the crossing as the car arrives, whatever held it up.)
      starts:[{actor:'tennyson-pedestrian',at:p(-853.4,-1041.9),delay:0}],
      lights:p(-1020.5,-1010.0),lightsAll:true,
      endAt:p(-1033.6,-968.9),
      quiet:[{x:-1031,z:-991,radius:16},{x:-989,z:-1013,radius:18},{x:-1030,z:-1012,radius:18},{x:-923,z:-1036,radius:22},{x:-956,z:-1024,radius:22}],
      place:{
        approach:{pause:{kind:'moving',at:p(-985.0,-1013.7)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the Tennyson Avenue lights on Gaywood Road at 30 mph.'},
        line:{pause:{kind:'stop',at:p(-1014.7,-1010.0)},lights:'red',when:{actor:'tennyson-pedestrian',at:p(-1030.0,-990.7)},frame:{yaw:0,pitch:30},state:'Stopped at the crossing.'},
        clear:{pause:{kind:'stop',at:p(-1014.7,-1010.0)},lights:'red',when:{actor:'tennyson-pedestrian',at:p(-1036.5,-991.3)},frame:{yaw:0,pitch:30},state:'Still at the crossing.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','slow-down','speed-up','horn'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left on the approach to the lights, so the drivers behind and the people crossing know where you are going.'}},
            {kind:'before',id:'mirror-before-slowing',action:'slow-down',needs:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'Slowed before the mirror',
              message:'Check the interior mirror before you slow down: you need to know how close the traffic behind is.'}},
            {kind:'required',id:'no-slowing',anyOf:['slow-down','give-way'],fault:{level:'serious',heading:'Response to signals - traffic lights',title:'Did not slow for the red light',
              message:'The lights at Tennyson Avenue were red. Slow down in good time to stop at the line.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Sped up at a red light',
              message:'The lights were red with someone stepping on to the crossing. Speeding up to get through would put them at risk.'}},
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
              message:'The lights were red and the pedestrian was crossing in front of you. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:PED_HORN}
          ],
          accepted:[['give-way'],['look-right','give-way'],['look-left','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait at the line: the lights were red and the pedestrian was crossing.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','mirror-left','give-way','go'],
          neutral:['mirror-interior','mirror-left'],
          rules:[
            {kind:'required',id:'check-crossing',anyOf:['look-right','look-left'],when:'go',fault:{level:'minor',heading:'Pedestrian crossings',title:'No check before going',
              message:'Green means go only if the way is clear. Check the crossing both ways for anyone late across before you move off.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited at a green light',
              message:'The lights were green and the crossing was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Check the crossing both ways, then go: the lights were green and the pedestrian was across Tennyson Avenue.'
        }
      ]
    },
    {
      id:'goodwins-mini',
      title:'Mini-roundabout, first exit',
      where:'Goodwins Road at the Vancouver Avenue mini-roundabout, first exit, ahead into Vancouver Avenue',
      instruction:'At the mini-roundabout, take the first exit, please.',
      instructAt:p(-1222.6,-27.6),
      // (Set going as the car comes down Goodwins Road, so it comes along Goodwins Road from the west whatever held the car up.)
      starts:[{actor:'vancouver-car',at:p(-1222.6,-27.6),delay:0}],
      endAt:p(-1245.0,140.0),
      quiet:[{x:-1227,z:121,radius:16},{x:-1290,z:160,radius:22},{x:-1250,z:90,radius:18},
        // (The way out of the South Gates Roundabout, where traffic waits at the lights: clear before the next challenge's car comes round.)
        {x:-1640,z:365,radius:20}],
      quietUntil:p(-1503.4,246.1),
      place:{
        approach:{pause:{kind:'moving',at:p(-1202.0,89.4)},frame:{yaw:0,pitch:20},state:'Approaching the mini-roundabout at 30 mph.'},
        line:{pause:{kind:'stop',at:p(-1215.7,110.7)},when:{actor:'vancouver-car',at:p(-1235.1,112.9)},frame:{yaw:-55,pitch:34},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-1215.7,110.7)},when:{actor:'vancouver-car',at:p(-1252.4,144.5)},frame:{yaw:-20,pitch:36},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left','mirror-right','signal-left'],
          rules:[
            {kind:'required',id:'mirror',anyOf:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'No mirror on the approach',
              message:'Check the interior mirror as you slow for the mini-roundabout: you need to know how close the traffic behind is.'}},
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for a turn you are not making',
              message:'Vancouver Avenue, just right of straight on, is the first exit: a right signal says you are going round to Goodwins Road west.'}}
          ],
          accepted:[['mirror-interior'],['mirror-interior','mirror-left'],['mirror-interior','mirror-left','signal-left']],
          next:{then:'line'},
          explain:'Interior mirror: Vancouver Avenue is the first exit, nearly straight on, so a left signal is right, and none is fine too.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go','horn'],
          neutral:['look-left','mirror-interior'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a mini-roundabout you give way to traffic from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the orange car',
              message:'The orange car coming along Goodwins Road from the west, on your right, was going round the mini-roundabout into Vancouver Avenue, across your way. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['look-right','look-left','give-way'],['look-right','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the orange car coming along Goodwins Road from the west, on your right, was coming round the mini-roundabout.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go','horn'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the orange car went round. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The orange car had gone into Vancouver Avenue and nothing more was coming from the right: this was the time to go.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['look-right','look-left','go'],['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the orange car had gone into Vancouver Avenue ahead of you.'
        }
      ]
    },
    {
      id:'south-gates-roundabout',
      turn:'left',
      title:'Roundabout, left turn',
      where:'Vancouver Avenue at the South Gates Roundabout, first exit, on to Hardwick Road',
      instruction:'At the roundabout, take the first exit, please.',
      instructAt:p(-1503.4,246.1),
      // (Set going as the car comes along Vancouver Avenue, so it comes round whatever held the car up.)
      starts:[{actor:'south-gates-car',at:p(-1503.4,246.1),delay:0}],
      endAt:p(-1632.8,376.1),
      quiet:[{x:-1652,z:347,radius:12},{x:-1672,z:330,radius:16},{x:-1680,z:290,radius:18},{x:-1640,z:365,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(-1637.6,323.2)},frame:{yaw:0,pitch:22},state:'On Vancouver Avenue, the South Gates Roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(-1650.3,343.9)},when:{actor:'south-gates-car',at:p(-1667.9,338.7)},frame:{yaw:-45,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-1650.3,343.9)},when:{actor:'south-gates-car',at:p(-1645.6,365.4)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the first exit',
              message:'Signal left on the way in: you are taking the first exit, Hardwick Road.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT},
            SPEED_UP
          ],
          accepted:[['mirror-interior','mirror-left','signal-left'],['mirror-left','mirror-interior','signal-left']],
          next:{then:'line'},
          explain:'Interior and left mirrors, then signal left: the first exit is Hardwick Road.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a roundabout you give way to traffic coming round from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the green car',
              message:'The green car coming round the South Gates Roundabout from the town side, on your right, was close, crossing your way in. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the green car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the green car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the green car coming round from the town side, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['look-left','mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the green car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The green car had gone off along Hardwick Road and nothing more was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the green car had gone off along Hardwick Road, the way you are going.'
        }
      ]
    }
  ]
},BEFORE));
