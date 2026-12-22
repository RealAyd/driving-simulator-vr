import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {BOND_CAR,BOROUGHBRIDGE_CAR,CYCLIST,GCW_CAR,HALFPENNY_CAR,KING_JAMES_PEDESTRIAN,YORK_PEDESTRIAN} from './knaresboroughRoute2Paths';

/**
 * Knaresborough, the town centre and Chain Lane: eight challenges from the test centre at Grimbald Crag Court: right out
 * of Grimbald Crag Close on to Grimbald Crag Way, left at the York Road lights from Wetherby Road, the King James Road
 * lights on York Road, the second exit at the Bond End mini-roundabout, right into Stockwell Road, ahead at the Chain Lane
 * mini-roundabouts, and pulling up and moving off on Chain Lane. Wetherby Road, York Place, High Street, Boroughbridge
 * Road and Stockwell Lane are driven between them, and back over Grimbald Bridge to the test centre. Chosen from the map
 * and the published evidence (content/packs/knaresborough/ROUTES.md). Scene knaresborough-route-2 (OpenStreetMap). A
 * practice route, not a confirmed test route.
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
const RED_SLOW:Fault={level:'minor',heading:'Use of mirrors - change speed',title:'Slowed before the mirror',
  message:'Check the interior mirror before you slow down: you need to know how close the traffic behind is.'};

/** One decision before and one after at each challenge (the owner's rule, beforeAfter.ts), the first on the move unless
 * the hazard is in view only at the line, or the moment is set by where the car waits. */
const BEFORE:Record<string,BeforeMerge>={
  // (At the line: the hedge and trees on the corner hide Grimbald Crag Way to the right until there.)
  'gcw-emerge':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(679.9,754.2)},when:{actor:'gcw-car',at:p(655.9,757.7)},frame:{yaw:70,pitch:40,shift:-4},
    state:'At the end of Grimbald Crag Close, at the edge of Grimbald Crag Way.'}},
  'york-road-lights':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(166.9,148.5)},lights:'red',when:{actor:'york-pedestrian',at:p(118.7,110.5)},frame:{yaw:0,pitch:52,shift:-6},
    state:'On Wetherby Road, the York Road lights ahead. They are red.'}},
  'king-james-crossing':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(-245.1,82.5)},lights:'red',when:{actor:'king-james-pedestrian',at:p(-295.3,63.3)},frame:{yaw:0,pitch:52,shift:-6},
    state:'On York Road, the King James Road lights ahead. They are red.'}},
  'bond-end-mini':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-911,-525.6)},when:{actor:'bond-car',at:p(-905.9,-542.5)},frame:{yaw:30,pitch:40,shift:-4},
    state:'At the give way line of the Bond End mini-roundabout.'}},
  // (In the road: waiting to turn, with the oncoming car in view.)
  'stockwell-right':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(-783.5,-774.3)},when:{actor:'boroughbridge-car',at:p(-774.8,-792.9)},frame:{yaw:0,pitch:32,shift:-4},
    state:'Waiting on Boroughbridge Road to turn right into Stockwell Road.'}},
  'chain-lane-mini':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(6.2,-563)},when:{actor:'halfpenny-car',at:p(15.6,-573.9)},frame:{yaw:40,pitch:40,shift:-4},
    state:'At the give way line of the first Chain Lane mini-roundabout.'}}
};

export const KNARESBOROUGH_ROUTE_2:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'knaresborough-2',
  title:'Knaresborough: the town centre and Chain Lane',
  scene:'knaresborough-route-2',
  briefing:'Knaresborough, the town centre and Chain Lane: decisions only\n\nThe car drives itself. At each challenge the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  // In the test centre's car park, on its way out, facing Grimbald Crag Close.
  start:{x:837.3,z:573.2,headingDeg:303.4},
  // The car park's way out, Grimbald Crag Close to Grimbald Crag Way, Wetherby Road north over Grimbald Bridge to the York
  // Road lights, York Road and York Place west to the High Street lights, High Street to Bond End, Boroughbridge Road,
  // Stockwell Road, Stockwell Lane east to the Chain Lane mini-roundabouts, Chain Lane south, straight over the York
  // Road lights into Wetherby Road, and back by Grimbald Crag Way and Grimbald Crag Close into the car park.
  through:pts([[742,650],[575.3,748.9],[250.3,207.9],[-391,1],[-684,-230],[-826,-613],[-721,-701],[-493,-422],[-356,-416],[-184,-482],[10,-563],[62,-528],[88,-230],[309.3,272.9],[633,754],[742,650],[863.3,573.9]]),
  // Pulled in to the kerb on Chain Lane (King's Road 40 m behind, Manor Drive 50 m ahead, and room for the cyclist to pass).
  // (And wide of the kerb's corner turning out of the car park, and of the street name sign between the Chain Lane
  // mini-roundabouts.)
  shifts:[{from:p(94.8,-296.9),to:p(91.8,-274.2),left:.5},{from:p(819.8,563.4),to:p(806.9,565),left:-1.2},{from:p(14.3,-572.9),to:p(22.5,-570.6),left:-1.2},
    // (Left from the York Road lights: wide of the corner's kerb, which the car's line clipped turning from the stop.)
    {from:p(124.6,114.9),to:p(115.2,106.9),left:-.8}],
  actors:[
    {id:'gcw-car',name:'white car',colour:'#e5e7eb',speed:8,path:pts(GCW_CAR)},
    {id:'york-pedestrian',name:'pedestrian',colour:'#4b5563',speed:1.3,kind:'pedestrian',path:pts(YORK_PEDESTRIAN)},
    {id:'king-james-pedestrian',name:'pedestrian',colour:'#7c3aed',speed:1.3,kind:'pedestrian',path:pts(KING_JAMES_PEDESTRIAN)},
    {id:'bond-car',name:'red car',colour:'#dc2626',speed:6,path:pts(BOND_CAR)},
    {id:'boroughbridge-car',name:'silver car',colour:'#9ca3af',speed:8,path:pts(BOROUGHBRIDGE_CAR)},
    {id:'halfpenny-car',name:'blue car',colour:'#2563eb',speed:6,path:pts(HALFPENNY_CAR)},
    // Along Chain Lane from behind the car at the kerb, past it, and on south.
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)}
  ],
  challenges:[
    {
      id:'gcw-emerge',
      turn:'right',
      title:'Emerging, right turn',
      where:'The end of Grimbald Crag Close, right on to Grimbald Crag Way',
      instruction:'When you\'re ready, drive out of the test centre and turn left, then at the end of the road, turn right, please.',
      // (The start of the car's planned line.)
      instructAt:p(836.4,574.5),
      // (Set going as the car comes down Grimbald Crag Close, so it comes along Grimbald Crag Way as the car reaches the end.)
      starts:[{actor:'gcw-car',at:p(720.8,678.9),delay:0}],
      endAt:p(653.1,760.6),
      // The end of Grimbald Crag Close, Grimbald Crag Way to the right, where the white car comes from, and to the left,
      // where it goes; and the car park's way out on Grimbald Crag Close.
      quiet:[{x:677,z:760,radius:14},{x:650,z:757,radius:22},{x:705,z:770,radius:18},{x:810,z:556,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(689.7,718.1)},frame:{yaw:0,pitch:22},state:'On Grimbald Crag Close, Grimbald Crag Way ahead.'},
        line:{pause:{kind:'stop',at:p(679.9,754.2)},when:{actor:'gcw-car',at:p(655.9,757.7)},frame:{yaw:70,pitch:26},state:'At the edge of Grimbald Crag Way.'},
        clear:{pause:{kind:'stop',at:p(679.9,754.2)},when:{actor:'gcw-car',at:p(704.9,770.7)},frame:{yaw:20,pitch:26},state:'Still at the edge of Grimbald Crag Way.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right as you come to the end, so the drivers on Grimbald Crag Way know where you are going.'}},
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
              message:'Look right first: the traffic in the near lane of Grimbald Crag Way, which you cross, comes from the right, from Wetherby Road.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the white car',
              message:'The white car coming along Grimbald Crag Way from the right was close, in the lane you were crossing. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the white car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the white car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the white car coming along Grimbald Crag Way from the right was close, in the lane you cross.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the white car went by. Look right again just before you go.'}},
            {kind:'required',id:'fresh-look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too: turning right, you join the far lane, and its traffic comes from the left, from the A658 roundabout.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The white car had gone by and Grimbald Crag Way was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the white car had gone by and Grimbald Crag Way was clear both ways.'
        }
      ]
    },
    {
      id:'york-road-lights',
      turn:'left',
      title:'Traffic lights, left turn',
      where:'Wetherby Road at the York Road lights, left on to York Road towards the town centre',
      instruction:'At the traffic lights, turn left, please.',
      instructAt:p(206.6,179),
      // (Set going as the car comes up Wetherby Road, so they are crossing as the car arrives, whatever held it up.)
      starts:[{actor:'york-pedestrian',at:p(206.6,179),delay:0}],
      lights:p(122.6,111),lightsAll:true,
      endAt:p(81.8,107.1),
      // Where the pedestrian crosses, in front of the stop line, and Wetherby Road behind the car.
      quiet:[{x:121,z:108,radius:4},{x:150,z:132,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(166.9,148.5)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the York Road lights on Wetherby Road at 30 mph.'},
        line:{pause:{kind:'stop',at:p(126.1,116.2)},lights:'red',when:{actor:'york-pedestrian',at:p(121.6,107.3)},frame:{yaw:-30,pitch:30},state:'Stopped at the lights.'},
        clear:{pause:{kind:'stop',at:p(126.1,116.2)},lights:'red',when:{actor:'york-pedestrian',at:p(124.4,104.0)},frame:{yaw:-30,pitch:30},state:'Still at the lights.'}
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
            {kind:'before',id:'mirror-before-slowing',action:'slow-down',needs:['mirror-interior'],fault:RED_SLOW},
            {kind:'required',id:'no-slowing',anyOf:['slow-down','give-way'],fault:{level:'serious',heading:'Response to signals - traffic lights',title:'Did not slow for the red light',
              message:'The lights at York Road were red. Slow down in good time to stop at the line.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Sped up at a red light',
              message:'The lights were red with someone stepping out across the end of Wetherby Road. Speeding up to get through would put them at risk.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left','slow-down'],['mirror-left','mirror-interior','signal-left','slow-down']],
          next:{then:'line'},
          explain:'Interior and left mirrors, signal left, then slow down: the lights were red, with someone crossing in front of the line.'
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
          explain:'Wait at the line: the lights were red and the pedestrian was crossing in front of you.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','mirror-left','give-way','go'],
          neutral:['mirror-interior','mirror-left'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into York Road',
              message:'Green means go only if the way is clear. Look into York Road, the road you turn into, for anyone late across before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited at a green light',
              message:'The lights were green and York Road was clear: this was the time to go.'}}
          ],
          accepted:[['look-left','go'],['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look into York Road, then go: the lights were green and the pedestrian was across.'
        }
      ]
    },
    {
      id:'king-james-crossing',
      title:'Pedestrian crossing at the traffic lights',
      where:'York Road, the signal crossing at the King James Road lights',
      instruction:'Follow the road ahead, please.',
      instructAt:p(-207.4,95.7),
      // (Set going as the car comes along York Road, so they are on it as the car arrives, whatever held it up.)
      starts:[{actor:'king-james-pedestrian',at:p(-207.4,95.7),delay:0}],
      lights:p(-291.5,60.1),
      endAt:p(-317.4,48.6),
      quiet:[{x:-292.5,z:59,radius:6},{x:-268,z:72,radius:18},{x:-316,z:48,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(-245.1,82.5)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the King James Road lights at 30 mph.'},
        line:{pause:{kind:'stop',at:p(-288.1,63.7)},lights:'red',when:{actor:'king-james-pedestrian',at:p(-293,58.5)},frame:{yaw:0,pitch:30},
          state:'Stopped at the crossing.'},
        clear:{pause:{kind:'stop',at:p(-288.1,63.7)},lights:'red',when:{actor:'king-james-pedestrian',at:p(-290.7,53.7)},frame:{yaw:0,pitch:30},
          state:'Still at the crossing.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','slow-down','speed-up','horn'],
          neutral:['mirror-left','mirror-right'],
          rules:[
            {kind:'before',id:'mirror-before-slowing',action:'slow-down',needs:['mirror-interior'],fault:RED_SLOW},
            {kind:'before',id:'mirror-before-stopping',action:'give-way',needs:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'Stopped before the mirror',
              message:'Check the interior mirror before you slow down to stop: you need to know how close the traffic behind is.'}},
            {kind:'required',id:'no-slowing',anyOf:['slow-down','give-way'],fault:{level:'serious',heading:'Response to signals - traffic lights',title:'Did not slow for the red light',
              message:'The crossing\'s lights were red. Slow down in good time to stop at the line.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Sped up at a red light',
              message:'The lights were red with someone waiting to cross. Speeding up to get through would put them at risk.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['mirror-interior','slow-down'],['mirror-interior','mirror-left','slow-down']],
          next:{then:'line'},
          explain:'Interior mirror, then slow down: the crossing was at red, with someone waiting to cross.'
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
      id:'bond-end-mini',
      turn:'right',
      title:'Mini-roundabout, right turn',
      where:'High Street at the Bond End mini-roundabout, second exit, on to Boroughbridge Road',
      instruction:'At the mini-roundabout, take the second exit, please.',
      instructAt:p(-879.7,-467),
      // (Set going as the car comes up High Street, so it comes round whatever held the car up.)
      starts:[{actor:'bond-car',at:p(-879.7,-467),delay:0}],
      endAt:p(-891.1,-560.4),
      // The mini-roundabout, Boroughbridge Road, where the red car comes from, and Bond End, where it goes.
      quiet:[{x:-914,z:-537,radius:6},{x:-890,z:-557,radius:18},{x:-935,z:-534,radius:16},{x:-905,z:-515,radius:12}],
      place:{
        approach:{pause:{kind:'moving',at:p(-894.2,-493.3)},frame:{yaw:0,pitch:20},state:'On High Street, the Bond End mini-roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(-911,-525.6)},when:{actor:'bond-car',at:p(-905.9,-542.5)},frame:{yaw:30,pitch:34},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-911,-525.6)},when:{actor:'bond-car',at:p(-922.3,-534.9)},frame:{yaw:-20,pitch:36},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the second exit',
              message:'Signal right on the way in: your exit, on to Boroughbridge Road, is past 12 o\'clock.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A left signal says you are leaving at the first exit, along Bond End: the drivers waiting there would pull out expecting it.'}}
          ],
          accepted:[['mirror-interior','mirror-right','signal-right'],['mirror-right','mirror-interior','signal-right']],
          next:{then:'line'},
          explain:'Interior and right mirrors, then signal right: the second exit is past 12 o\'clock.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go','horn'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a mini-roundabout you give way to traffic from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the red car',
              message:'The red car coming in from Boroughbridge Road, on your right, was going round the mini-roundabout across your way, to Bond End. Give way to it. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['look-right','look-left','give-way'],['look-right','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the red car from Boroughbridge Road, on your right, was coming round the mini-roundabout.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go','horn'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the red car went round. Look right again, along Boroughbridge Road, just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The red car had gone off along Bond End and nothing more was coming: this was the time to go.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['look-right','look-left','go'],['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the red car had gone off along Bond End.'
        }
      ]
    },
    {
      id:'stockwell-right',
      turn:'right',
      title:'Right turn across oncoming traffic',
      where:'Boroughbridge Road, right into Stockwell Road',
      instruction:'Take the next road on the right, please.',
      instructAt:p(-800.2,-716.7),
      // (Set going close in: the silver car comes down Boroughbridge Road towards the car.)
      starts:[{actor:'boroughbridge-car',at:p(-800.2,-716.7),delay:0}],
      endAt:p(-761,-765),
      // (Kept to until the car is on Stockwell Lane: with traffic, pattern 4, a car turning out of Stockwell Lane into
      // Stockwell Road met the car turning in face to face and both waited for good.)
      quietUntil:p(-429.1,-373.6),
      // The mouth of Stockwell Road, Boroughbridge Road ahead, where the silver car comes from, and behind the car, where
      // it goes; and the corner of Stockwell Road and Stockwell Lane.
      quiet:[{x:-777,z:-787,radius:14},{x:-772,z:-808,radius:22},{x:-788,z:-752,radius:16},{x:-765,z:-772,radius:14},{x:-451,z:-360,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(-794.6,-735.9)},frame:{yaw:0,pitch:20},state:'On Boroughbridge Road, Stockwell Road ahead on the right.'},
        centre:{pause:{kind:'stop',at:p(-783.5,-774.3)},when:{actor:'boroughbridge-car',at:p(-774.8,-792.9)},frame:{yaw:0,pitch:32},
          state:'Waiting to turn right into Stockwell Road.'},
        clear:{pause:{kind:'stop',at:p(-783.5,-774.3)},when:{actor:'boroughbridge-car',at:p(-787,-749.6)},frame:{yaw:-40,pitch:32},
          state:'Still waiting to turn right.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left','position-right'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right in good time so the drivers behind and coming the other way know you are turning.'}},
            {kind:'before',id:'signal-before-position',action:'position-right',needs:['signal-right'],fault:{level:'minor',heading:'Signals - timed',title:'Moved over before signalling',
              message:'Mirrors, signal, then position: signal before you move over.'}},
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
              message:'The silver car coming down Boroughbridge Road towards you was a few seconds away, and turning right you give way to it. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights means only "I am here". Others may read it as an invitation, and nobody should act on it.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the silver car coming down Boroughbridge Road towards you has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Stockwell Road',
              message:'Before you turn, look into the road you are turning into (on your right): someone may be walking across its mouth.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The silver car had gone by and nothing more was coming: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go'],['look-right','look-left','go']],
          next:{go:'done'},
          explain:'Look into Stockwell Road, then go: the silver car had gone by.'
        }
      ]
    },
    {
      id:'chain-lane-mini',
      title:'Mini-roundabout, ahead',
      where:'Stockwell Lane at the first of the Chain Lane mini-roundabouts, straight on, then right at the second into Chain Lane',
      instruction:'At the mini-roundabouts, go straight on at the first, then turn right at the second, please.',
      instructAt:p(-87.2,-522.1),
      // (Set going as the car comes along Stockwell Lane, so it comes whatever held the car up.)
      starts:[{actor:'halfpenny-car',at:p(-87.2,-522.1),delay:0}],
      endAt:p(34.8,-574.4),
      // Both mini-roundabouts, Halfpenny Lane, where the blue car comes from, and Stockwell Lane behind the car, where it
      // goes; and the mouth of Park Lane.
      quiet:[{x:16,z:-569,radius:12},{x:34,z:-570,radius:12},{x:8,z:-595,radius:18},{x:-8,z:-553,radius:14},{x:48,z:-580,radius:12}],
      place:{
        approach:{pause:{kind:'moving',at:p(-32.1,-545.8)},frame:{yaw:0,pitch:22},state:'On Stockwell Lane, the Chain Lane mini-roundabouts ahead.'},
        line:{pause:{kind:'stop',at:p(6.2,-563)},when:{actor:'halfpenny-car',at:p(15.6,-573.9)},frame:{yaw:40,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(6.2,-563)},when:{actor:'halfpenny-car',at:p(-3.5,-555.1)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-left','mirror-right','signal-right'],
          rules:[
            {kind:'required',id:'mirror',anyOf:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'No mirror on the approach',
              message:'Check the interior mirror as you slow for the mini-roundabouts: you need to know how close the traffic behind is.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for a turn you are not making',
              message:'You are going straight on, then right: a left signal says you are turning into Halfpenny Lane.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up to the mini-roundabouts',
              message:'Slow down for a mini-roundabout: the blue car was already coming on to it from Halfpenny Lane, on the left.'}}
          ],
          accepted:[['mirror-interior'],['mirror-interior','mirror-right']],
          next:{then:'line'},
          explain:'Interior mirror and no left signal: straight on at the first, then right at the second.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-right'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-left'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking left',
              message:'Look left too: the blue car from Halfpenny Lane, on your left, was already on the mini-roundabout, across your way.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the blue car',
              message:'The blue car coming down Halfpenny Lane, on your left, was already on the mini-roundabout, going round to Stockwell Lane. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the blue car\'s way',
              message:'The blue car was already at the mini-roundabout: creeping forward only puts the front of the car into its way.'}}
          ],
          accepted:[['look-left','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the blue car from Halfpenny Lane, on your left, was already on the mini-roundabout.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look left',
              message:'Your last look left was before the blue car went round. Look left again, up Halfpenny Lane, just before you go.'}},
            {kind:'required',id:'look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look right',
              message:'Look right too before you go: at a mini-roundabout the traffic from the right has priority.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The blue car had gone off along Stockwell Lane behind you and nothing more was coming: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look left and right again, then go: the blue car had gone round and off along Stockwell Lane behind you.'
        }
      ]
    },
    {
      id:'chain-lane-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Chain Lane, south of King\'s Road',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(102.6,-322.7),
      // (The cyclist is set going by the move-off, once the car is stopped.)
      starts:[],
      endAt:p(91.8,-274.2),
      selfCancel:false,
      // The pull-up, and the stretch of Chain Lane behind it.
      quiet:[{x:92,z:-274,radius:34},{x:100,z:-310,radius:30}],
      place:{
        approach:{pause:{kind:'moving',at:p(97.9,-308.6)},frame:{yaw:-15,pitch:28},state:'On Chain Lane, past King\'s Road.'},
        stopped:{pause:{kind:'stop',at:p(91.8,-274.2)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
              message:'Choose where to stop before you pull in: on the straight, well clear of junctions and driveways.'}},
            {kind:'distractor',id:'at-junction',action:'stop-at-junction',fault:{level:'serious',heading:'Normal stops',title:'Stopped at a junction',
              message:'Never stop within 10 metres of a junction, or opposite one: drivers coming out of King\'s Road or Manor Drive could not see past you.'}},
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
      id:'chain-lane-move-off',
      turn:'right',
      title:'Moving off',
      where:'Chain Lane, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(91.8,-274.2),
      // (Set going as the car stops at the kerb, 70 m behind it.)
      starts:[{actor:'cyclist',at:p(91.8,-274.2),delay:0}],
      endAt:p(89.7,-239.3),
      quiet:[{x:92,z:-274,radius:40},{x:100,z:-310,radius:30}],
      place:{
        check:{pause:{kind:'stop',at:p(91.8,-274.2)},when:{actor:'cyclist',at:p(91.4,-290.5)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(91.8,-274.2)},when:{actor:'cyclist',at:p(88.8,-257.4)},frame:{yaw:-170,pitch:26},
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
              message:'The cyclist had gone by, on down Chain Lane, and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the cyclist had gone by.'
        }
      ]
    }
  ]
},BEFORE));
