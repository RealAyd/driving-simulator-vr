import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {CARMINOW_CAR,CYCLIST,GILBERT_CAR,LEAVE_CAR,MINI_CAR,ONCOMING_CAR,RING_CAR} from './bodminRoute2Paths';

/**
 * Bodmin route 2, Carminow Cross and Priory Road: eight challenges from the test centre at Walker Lines: right out of
 * the test centre on to Beatrice Road, Normandy Way, left out of it on to Carminow Road, left at Carminow Cross on to the
 * A38, Priory Road west through the Gilbert Road roundabout, left at the Turf Street mini-roundabout, St Nicholas
 * Street, pulling up and moving off on Castle Canyke Road, and right from it into Beatrice Road towards the test centre.
 * Chosen from the map and the published evidence (content/packs/bodmin/ROUTES.md). Scene bodmin-route-2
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
  // (At the line: the hedges on the corner hide Carminow Road until there.)
  'carminow-emerge':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(143.1,819.1)},when:{actor:'carminow-car',at:p(117.4,825.9)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the end of Normandy Way.'}},
  // (At the line: the roundabout's island and its banks hide the traffic coming round until there.)
  'carminow-cross':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(776.4,485.2)},when:{actor:'ring-car',at:p(789.7,494.8)},frame:{yaw:-55,pitch:40,shift:-4},
    state:'At the give way line of Carminow Cross.'}},
  // (At the line: the walls on the corner hide the roundabout's far side until there.)
  'gilbert-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-212.6,-475.8)},when:{actor:'gilbert-car',at:p(-221.5,-489.6)},frame:{yaw:-50,pitch:40,shift:-4},
    state:'At the give way line of the Gilbert Road roundabout.'}},
  // (At the line: the buildings on the corner hide Turf Street until there.)
  'turf-mini':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-786.3,-796.4)},when:{actor:'mini-car',at:p(-789.5,-818)},frame:{yaw:-50,pitch:40,shift:-4},
    state:'At the give way line of the Turf Street mini-roundabout.'}},
  // (In the road: the oncoming car, not the map, sets when the car gets there.)
  'beatrice-turn':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(159,381.4)},when:{actor:'oncoming-car',at:p(192.6,402.9)},frame:{yaw:0,pitch:40,shift:-4},
    state:'Waiting on Castle Canyke Road to turn right into Beatrice Road.'}}
};

export const BODMIN_ROUTE_2:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'bodmin-2',
  title:'Bodmin: Carminow Cross and Priory Road',
  scene:'bodmin-route-2',
  briefing:'Bodmin, Carminow Cross and Priory Road: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:25.9,z:464.2,headingDeg:138.56},
  // The test centre's way out, Beatrice Road, Normandy Way south, Carminow Road, Carminow Cross, the A38 north, Priory
  // Road west through the Gilbert Road and Launceston Road roundabouts and over the signal crossing, the Turf Street
  // mini-roundabout, Turf Street, St Nicholas Street, Castle Canyke Road south-east and into Beatrice Road.
  through:pts([[28,594],[293,782],[775,491],[477,-217],[-9,-375],[-406,-568],[-720,-779],[-832,-742],[-857,-579],[-764,-287],[-617,-156],
    [-327,19],[-144,173],[55,323],[100,435]]),
  // Pulled in to the kerb on Castle Canyke Road, on the stretch with no cars parked (room for the cyclist to pass). And
  // kept left of the bollards on the splitters' noses, into and out of the Gilbert Road roundabout; and wide of the
  // corner turning left from Beatrice Road into Normandy Way.
  shifts:[{from:p(158.4,382.7),to:p(160,383.6),left:1},{from:p(-574.8,-130.1),to:p(-545.6,-110.9),left:.35},{from:p(-207.94,-472.57),to:p(-220.91,-479.71),left:1},
    {from:p(-241.06,-481.48),to:p(-252.34,-488.47),left:1},{from:p(7.8,505.5),to:p(6,511.9),left:-.9}],
  actors:[
    {id:'leave-car',name:'orange car',colour:'#cc5a14',speed:9,path:pts(LEAVE_CAR)},
    {id:'carminow-car',name:'red car',colour:'#b91c1c',speed:11,path:pts(CARMINOW_CAR)},
    {id:'ring-car',name:'blue car',colour:'#1e3a8a',speed:10,path:pts(RING_CAR)},
    {id:'gilbert-car',name:'black car',colour:'#1f2328',speed:8,path:pts(GILBERT_CAR)},
    {id:'mini-car',name:'green car',colour:'#166534',speed:7,path:pts(MINI_CAR)},
    // Behind the car along Castle Canyke Road, past it at the kerb, and on.
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    {id:'oncoming-car',name:'white car',colour:'#e5e7eb',speed:9,path:pts(ONCOMING_CAR)}
  ],
  challenges:[
    {
      id:'leave-test-centre',
      turn:'right',
      title:'Leaving the test centre',
      where:'The test centre\'s way out, right on to Beatrice Road',
      instruction:'When you\'re ready, drive out of the test centre and turn right, please.',
      instructAt:p(25.9,464.2),
      // (Set going as the car moves off, so it comes up Beatrice Road as the car reaches the line.)
      starts:[{actor:'leave-car',at:p(25.9,464.2),delay:0}],
      endAt:p(9.9,504.2),
      // The way out, Beatrice Road to the right, where the orange car comes from, and to the left, where it goes.
      quiet:[{x:38,z:481,radius:16},{x:14,z:498,radius:20},{x:70,z:456,radius:22}],
      place:{
        line:{pause:{kind:'stop',at:p(36.5,476.1)},when:{actor:'leave-car',at:p(22,493)},frame:{yaw:-60,pitch:32},
          state:'At the end of the way out, at the edge of Beatrice Road.'},
        clear:{pause:{kind:'stop',at:p(36.5,476.1)},when:{actor:'leave-car',at:p(57.4,464.9)},frame:{yaw:-20,pitch:32},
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
      turn:'left',
      title:'Emerging, left turn',
      where:'Normandy Way, left on to Carminow Road',
      instruction:'At the end of the road, turn left, please.',
      instructAt:p(119.2,763.2),
      // (Set going as the car comes down Normandy Way, so it comes along Carminow Road as the car gets to the line.)
      starts:[{actor:'carminow-car',at:p(119.2,763.2),delay:0}],
      endAt:p(205.8,809.7),
      // The junction, Carminow Road to the right, where the red car comes from, and to the left, where it goes.
      quiet:[{x:142,z:826,radius:20},{x:105,z:833,radius:22},{x:190,z:815,radius:22}],
      place:{
        approach:{pause:{kind:'moving',at:p(135.6,788.3)},frame:{yaw:0,pitch:22},state:'Approaching the end of Normandy Way at 30 mph.'},
        line:{pause:{kind:'stop',at:p(143.1,819.1)},when:{actor:'carminow-car',at:p(117.4,825.9)},frame:{yaw:-70,pitch:26},state:'At the end of Normandy Way.'},
        clear:{pause:{kind:'stop',at:p(143.1,819.1)},when:{actor:'carminow-car',at:p(165.4,820.9)},frame:{yaw:-30,pitch:26},state:'Still at the end of Normandy Way.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left on the approach, so the traffic on Carminow Road knows where you are going.'}},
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
              message:'Look right first: the traffic in the lane you join comes from the right, along Carminow Road from Respryn Road.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the red car',
              message:'The red car coming along Carminow Road from the right was close, in the lane you were joining. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the red car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the red car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the red car coming along Carminow Road from the right was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the red car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: something may be overtaking towards you along Carminow Road.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The red car had gone by and Carminow Road was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the red car had gone by and Carminow Road was clear.'
        }
      ]
    },
    {
      id:'carminow-cross',
      turn:'left',
      title:'Roundabout, first exit',
      where:'Carminow Road at Carminow Cross, first exit on to the A38 north',
      instruction:'At the roundabout, take the first exit, please.',
      instructAt:p(736.9,536.5),
      // (Set going as the car comes along Carminow Road: paced to come round as the car stops at the line.)
      starts:[{actor:'ring-car',at:p(410.2,729.1),delay:0}],
      endAt:p(813.3,388.4),
      // The roundabout, the A30 to the south, where the blue car comes from, and the car's approach.
      // (And the side road joining Carminow Road 40 m before the direction is given: in traffic, cars knotted there.)
      quiet:[{x:820,z:480,radius:46},{x:868,z:575,radius:24},{x:765,z:500,radius:16},{x:700,z:558,radius:26}],
      place:{
        approach:{pause:{kind:'moving',at:p(757.1,514.4)},frame:{yaw:0,pitch:22},state:'Approaching Carminow Cross.'},
        line:{pause:{kind:'stop',at:p(776.4,485.2)},when:{actor:'ring-car',at:p(789.7,494.8)},frame:{yaw:-55,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(776.4,485.2)},when:{actor:'ring-car',at:p(808.4,445.6)},frame:{yaw:-20,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the first exit',
              message:'For the first exit, signal left on the approach, so everyone at the roundabout knows you are leaving on to the A38 north.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up into the roundabout',
              message:'Approach a roundabout at a speed you can stop from at the line: traffic was coming round from the right.'}}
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
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the blue car',
              message:'The blue car coming round Carminow Cross from the A30, on your right, was close and crossing your way in. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the blue car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the blue car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the blue car coming round from the A30, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-left','give-way','go'],
          neutral:['look-left','mirror-left'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the blue car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The blue car had gone on round towards the A38 east and nothing more was coming: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the blue car had gone on round.'
        }
      ]
    },
    {
      id:'gilbert-roundabout',
      title:'Roundabout, ahead',
      where:'Priory Road at the Gilbert Road roundabout, ahead (second exit) on Priory Road',
      instruction:'At the roundabout, follow the road ahead, the second exit, please.',
      instructAt:p(-164.6,-445.3),
      // (Set going as the car comes along Priory Road: paced to come round as the car stops at the line.)
      starts:[{actor:'gilbert-car',at:p(-164.6,-445.3),delay:0}],
      endAt:p(-248.5,-488),
      // The roundabout, Priory Road west, where the black car comes from, and Gilbert Road, where it goes.
      quiet:[{x:-230,z:-486,radius:18},{x:-262,z:-494,radius:18},{x:-240,z:-455,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(-198.3,-466.7)},frame:{yaw:0,pitch:22},state:'Approaching the Gilbert Road roundabout at 30 mph.'},
        line:{pause:{kind:'stop',at:p(-212.6,-475.8)},when:{actor:'gilbert-car',at:p(-221.5,-489.6)},frame:{yaw:-50,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-212.6,-475.8)},when:{actor:'gilbert-car',at:p(-234.7,-470)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-left','mirror-right'],
          rules:[
            {kind:'required',id:'mirror',anyOf:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'No mirror on the approach',
              message:'Check the interior mirror as you slow for the roundabout: you need to know how close the traffic behind is.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for a turn you are not making',
              message:'You are going ahead on Priory Road: a left signal on the approach says you are taking Gilbert Road, the first exit.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for a turn you are not making',
              message:'You are going ahead on Priory Road: a right signal says you are going all the way round.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up into the roundabout',
              message:'Approach a roundabout at a speed you can stop from at the line: traffic was coming round from the right.'}}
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
              message:'Look right first: at a roundabout you give way to traffic coming round from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the black car',
              message:'The black car coming round the roundabout from Priory Road, on your right, was close and crossing your way in. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the black car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the black car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the black car coming round from Priory Road, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the black car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The black car had gone off along Gilbert Road and nothing more was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go ahead: the black car had gone off along Gilbert Road.'
        }
      ]
    },
    {
      id:'turf-mini',
      turn:'left',
      title:'Mini-roundabout, turn left',
      where:'Priory Road at the Turf Street mini-roundabout, left on to Turf Street',
      instruction:'At the mini-roundabout, turn left, please.',
      instructAt:p(-730.1,-778.6),
      // (Set going as the car comes along Priory Road, so it is there whatever traffic, or the crossing, held the car up.)
      starts:[{actor:'mini-car',at:p(-730.1,-778.6),delay:0}],
      endAt:p(-819.7,-766.7),
      // The mini-roundabout, Turf Street to the right (north), where the green car comes from, Turf Street to the left,
      // where it goes, and the car's own approach.
      quiet:[{x:-794,z:-803,radius:14},{x:-792,z:-830,radius:16},{x:-815,z:-775,radius:14},{x:-770,z:-790,radius:12}],
      place:{
        approach:{pause:{kind:'moving',at:p(-759.2,-785.9)},frame:{yaw:0,pitch:22},state:'Approaching the mini-roundabout at 30 mph.'},
        line:{pause:{kind:'stop',at:p(-786.3,-796.4)},when:{actor:'mini-car',at:p(-789.5,-818)},frame:{yaw:-50,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-786.3,-796.4)},when:{actor:'mini-car',at:p(-809.2,-784.9)},frame:{yaw:10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Turning left at a mini-roundabout, signal left on the approach, so the drivers at the other entries know where you are going.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up to the mini-roundabout',
              message:'Slow down for a mini-roundabout: the green car was coming down Turf Street to it from the right.'}}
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
              message:'Look right first: at a mini-roundabout you give way to traffic coming from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the green car',
              message:'The green car coming down Turf Street, on your right, was at the mini-roundabout, going over it across your way. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the green car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the green car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the green car coming down Turf Street, on your right, was there first, crossing in front of you.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-left','give-way','go'],
          neutral:['look-left','mirror-left'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the green car went over. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The green car had gone on down Turf Street and nothing more was coming: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go'],['look-right','mirror-left','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the green car had gone on down Turf Street.'
        }
      ]
    },
    {
      id:'castle-canyke-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Castle Canyke Road, south-east of St Nicholas Street',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(-608.2,-152.1),
      starts:[{actor:'cyclist',at:p(-608.2,-152.1),delay:0}],
      endAt:p(-545.6,-110.9),
      selfCancel:false,
      // The pull-up, and the lane on the right on the way to it.
      quiet:[{x:-546,z:-111,radius:34},{x:-572,z:-128,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(-574.8,-130.1)},frame:{yaw:-15,pitch:28},state:'On Castle Canyke Road at 30 mph.'},
        stopped:{pause:{kind:'stop',at:p(-545.6,-110.9)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
              message:'Choose where to stop before you pull in: on the straight, clear of the junction and the parked cars.'}},
            {kind:'distractor',id:'at-junction',action:'stop-at-junction',fault:{level:'serious',heading:'Normal stops',title:'Stopped at a junction',
              message:'Never stop within 10 metres of a junction: drivers turning in from St Nicholas Street could not see past you.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A right signal says you are turning right: to pull in on the left, signal left.'}}
          ],
          accepted:[['mirror-interior','mirror-left','stop-past-junction','signal-left'],['stop-past-junction','mirror-interior','mirror-left','signal-left']],
          next:{then:'stopped'},
          explain:'Choose a place on the straight, clear of the junction and the parked cars; mirrors, then signal left.'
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
      id:'castle-canyke-move-off',
      turn:'right',
      title:'Moving off',
      where:'Castle Canyke Road, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(-545.6,-110.9),
      // (Also here, for practising this challenge on its own.)
      starts:[{actor:'cyclist',at:p(-608.2,-152.1),delay:0}],
      endAt:p(-492.6,-73.3),
      quiet:[{x:-546,z:-111,radius:50},{x:-495,z:-75,radius:20}],
      place:{
        check:{pause:{kind:'stop',at:p(-545.6,-110.9)},when:{actor:'cyclist',at:p(-558.6,-117.8)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(-545.6,-110.9)},when:{actor:'cyclist',at:p(-522.3,-96.2)},frame:{yaw:-170,pitch:26},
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
              message:'The cyclist had gone by, on along Castle Canyke Road, and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the cyclist had gone by.'
        }
      ]
    },
    {
      id:'beatrice-turn',
      turn:'right',
      title:'Right turn across oncoming traffic',
      where:'Castle Canyke Road, right into Beatrice Road',
      instruction:'Take the next road on the right, please.',
      instructAt:p(111.4,353.8),
      // (Set going before the direction is given, so it comes along Castle Canyke Road as the car comes up to wait.)
      starts:[{actor:'oncoming-car',at:p(51.2,318.2),delay:0}],
      endAt:p(120.6,420.1),
      // The junction, Castle Canyke Road to the south-east, where the white car comes from, and Beatrice Road.
      quiet:[{x:165,z:388,radius:20},{x:200,z:405,radius:24},{x:135,z:410,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(137.4,368.8)},frame:{yaw:0,pitch:20},state:'On Castle Canyke Road at 30 mph.'},
        centre:{pause:{kind:'stop',at:p(159,381.4)},when:{actor:'oncoming-car',at:p(192.6,402.9)},frame:{yaw:0,pitch:32},
          state:'Waiting to turn right into Beatrice Road.'},
        clear:{pause:{kind:'stop',at:p(159,381.4)},when:{actor:'oncoming-car',at:p(145,376.8)},frame:{yaw:40,pitch:32},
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
            {kind:'required',id:'no-position',anyOf:['position-right'],fault:{level:'minor',heading:'Positioning - normal driving',title:'Not positioned for the right turn',
              message:'Move to just left of the middle of the road to turn right: anyone behind can pass on your left.'}},
            {kind:'before',id:'signal-before-position',action:'position-right',needs:['signal-right'],fault:{level:'minor',heading:'Signals - timed',title:'Moved over before signalling',
              message:'Mirrors, signal, then position: signal before you move over.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT}
          ],
          accepted:[['mirror-interior','mirror-right','signal-right','position-right'],['mirror-right','mirror-interior','signal-right','position-right']],
          next:{then:'centre'},
          explain:'Interior and right mirrors, signal right, then position just left of the middle of the road.'
        },
        {
          id:'centre',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-right','give-way','go','flash-lights'],
          neutral:['look-right','look-left','mirror-right'],
          rules:[
            {kind:'unsafe',id:'turned-across',action:'go',fault:{level:'dangerous',heading:'Judgement - crossing',title:'Turned across the oncoming car',
              message:'The white car coming along Castle Canyke Road towards you was a few seconds away, and turning right you give way to it. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights means only "I am here". Others may read it as an invitation, and nobody should act on it.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the white car coming along Castle Canyke Road towards you has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Beatrice Road',
              message:'Before you turn, look into the road you are turning into (on your right): someone may be crossing its mouth.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The white car had gone by and nothing more was coming: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Check Beatrice Road is clear to turn into, then go: the white car had gone by.'
        }
      ]
    }
  ]
},BEFORE));
