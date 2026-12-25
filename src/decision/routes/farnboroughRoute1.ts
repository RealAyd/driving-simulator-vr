import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {AEROSPACE_CAR,ALEXANDRA_CAR,CYCLIST,HERCULES_CAR,RING_CAR} from './farnboroughRoute1Paths';

/**
 * Farnborough, Farnborough Road and Alexandra Road: eight challenges from the test centre on Hercules Way, off Aerospace
 * Boulevard: left out of the test centre on to Hercules Way, the zebra crossing on Aerospace Boulevard, ahead at the
 * Queens Gate Road lights on Government House Road, right out of Church Road West on to Alexandra Road, pulling up and
 * moving off on Alexandra Road, the third exit at St Albans Roundabout, and right off Aerospace Boulevard into Hercules
 * Way on the way back. Queen's Roundabout and Farnborough Road are driven between them. Chosen from the map and the
 * published evidence (content/packs/farnborough/ROUTES.md). Scene farnborough-route-1 (OpenStreetMap). A practice
 * route, not a confirmed test route.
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
  // (At the line: the office building on the corner hides Hercules Way to the right until there.)
  'leave-test-centre':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-756.5,581.6)},when:{actor:'hercules-car',at:p(-765.5,559.3)},frame:{yaw:-70,pitch:40,shift:-4},
    state:'At the end of the way out of the test centre, at the edge of Hercules Way.'}},
  'aerospace-zebra':{first:'approach',second:'zebra',place:{pause:{kind:'moving',at:p(-409.7,584.9)},when:{actor:'zebra-pedestrian',at:p(-387.6,575.1)},panel:'right',frame:{yaw:0,pitch:44,shift:4},
    state:'On Aerospace Boulevard, the zebra crossing just ahead.'}},
  'queens-gate-lights':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(26.2,567.5)},lights:'red',frame:{yaw:0,pitch:44,shift:-4},
    state:'Approaching the Queens Gate Road lights. They are red.'}},
  // (At the line: the houses on the corner hide Alexandra Road to the right until there.)
  'alexandra-emerge':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(667.9,-396.1)},when:{actor:'alexandra-car',at:p(677,-374)},frame:{yaw:-70,pitch:40,shift:-4},
    state:'At the end of Church Road West, at the edge of Alexandra Road.'}},
  // (At the line: the zebra and the railings on the way in hide the traffic coming round from Lynchford Road until there.)
  'st-albans-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(761.4,518.1)},when:{actor:'ring-car',at:p(742.6,526)},frame:{yaw:-50,pitch:40,shift:-4},
    state:'At the give way line of St Albans Roundabout.'}},
  // (In the road: waiting to turn, with the oncoming car in view.)
  'hercules-right':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(-747.2,650.7)},when:{actor:'aerospace-car',at:p(-777.3,651.3)},frame:{yaw:0,pitch:32,shift:-4},
    state:'Waiting on Aerospace Boulevard to turn right into Hercules Way.'}}
};

export const FARNBOROUGH_ROUTE_1:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'farnborough-1',
  title:'Farnborough: Farnborough Road and Alexandra Road',
  scene:'farnborough-route-1',
  briefing:'Farnborough, Farnborough Road and Alexandra Road: decisions only\n\nThe car drives itself. At each challenge the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  // In the test centre's car park, on its aisle, facing the way out.
  start:{x:-729.5,z:551,headingDeg:180},
  // The car park aisle and the way out to Hercules Way, Hercules Way south to Aerospace Boulevard, Aerospace Boulevard
  // and Government House Road east through the Queens Gate Road lights to Queen's Roundabout, Farnborough Road north to
  // Church Road West, Church Road West to Alexandra Road, Alexandra Road south to St Albans Roundabout, Lynchford Road
  // west to Queen's Roundabout, Government House Road and Aerospace Boulevard west, Hercules Way and the way back in.
  through:pts([[-760,625],[-600,638],[-100,565],[525,-330],[600,-391],[690,-300],[740,125],[440,598],[-100,565],[-600,632],[-760,625],[-745,580],[-729.5,551]]),
  // Pulled in to the kerb on Alexandra Road (no side road on the left along this stretch, and room for the cyclist to pass).
  // Eased away from the car parked at the left kerb before the Aerospace Boulevard roundabout (back in before the way
  // in), and off the pavement's corner on its way out; pulled in to the kerb on Alexandra Road (no side road on the left
  // along this stretch, and room for the cyclist to pass); and kept to the A3011's own carriageway where it splits
  // before Queen's Roundabout (the planned line cut across the island).
  shifts:[{from:p(-540,628.6),to:p(-526,627.5),left:-.6},{from:p(-506,625.8),to:p(-503.7,625.1),left:.3},{from:p(-483.9,607.8),to:p(-470,610.5),left:-1.5},{from:p(717.3,71),to:p(723,142.1),left:.6},
    // (Clear of the nose of Guildford Road East's island where it joins Alexandra Road at the Albert Road roundabout.)
    {from:p(702,-150),to:p(706,-128),left:.8},
    {from:p(408,605.5),to:p(372,621.5),left:3},
    // (Coming back, kept between the island's corner and the splitter's bollard on the way out of the Aerospace Boulevard
    // roundabout, west.)
    {from:p(-498.2,635.6),to:p(-500.3,632.6),left:-1.3},{from:p(-505,628.3),to:p(-515.5,629.4),left:.6}],
  actors:[
    {id:'hercules-car',name:'white car',colour:'#e5e7eb',speed:7,path:pts(HERCULES_CAR)},
    // On the zebra over Aerospace Boulevard, from the pavement on the car's left across to the central reservation.
    {id:'zebra-pedestrian',name:'pedestrian',colour:'#4b5563',speed:1.3,kind:'pedestrian',waits:true,path:pts([[-388.9,572.2],[-388.5,573.1],[-387.6,575.1],[-386.9,576.8],[-386.1,578.6],[-385.5,580]])},
    {id:'alexandra-car',name:'red car',colour:'#dc2626',speed:9,path:pts(ALEXANDRA_CAR)},
    // Along Alexandra Road from behind the car at the kerb, past it, and on south.
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    {id:'ring-car',name:'green car',colour:'#16a34a',speed:8,path:pts(RING_CAR)},
    {id:'aerospace-car',name:'silver car',colour:'#9ca3af',speed:7,waits:true,path:pts(AEROSPACE_CAR)}
  ],
  challenges:[
    {
      id:'leave-test-centre',
      turn:'left',
      title:'Leaving the test centre: emerging, left turn',
      where:'The way out of the test centre, left on to Hercules Way',
      instruction:'When you\'re ready, drive out of the test centre and turn left, please.',
      // (The start of the car's planned line.)
      instructAt:p(-728.2,550.9),
      // (Set going as the car moves off, so it comes down Hercules Way as the car reaches the end.)
      starts:[{actor:'hercules-car',at:p(-728.2,550.9),delay:0}],
      endAt:p(-759.9,616),
      // (Kept to until the car is through the Aerospace Boulevard roundabout: with traffic, pattern 4, the car waiting at
      // its give way line, beside the splitter island's bollard, touched the bollard turning in from standstill.)
      quietUntil:p(-474.1,611.7),
      // The end of the way out, Hercules Way to the right, where the white car comes from, and to the left, where it goes;
      // and the Aerospace Boulevard roundabout.
      quiet:[{x:-762,z:582,radius:14},{x:-766,z:555,radius:24},{x:-760,z:610,radius:20},{x:-490,z:622,radius:24}],
      place:{
        approach:{pause:{kind:'moving',at:p(-735.4,578.9)},frame:{yaw:0,pitch:22},state:'Driving out of the test centre.'},
        line:{pause:{kind:'stop',at:p(-756.5,581.6)},when:{actor:'hercules-car',at:p(-765.5,559.3)},frame:{yaw:-70,pitch:26},state:'At the edge of Hercules Way.'},
        clear:{pause:{kind:'stop',at:p(-756.5,581.6)},when:{actor:'hercules-car',at:p(-760.5,607)},frame:{yaw:-20,pitch:26},state:'Still at the edge of Hercules Way.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left as you come to the end, so the drivers on Hercules Way know where you are going.'}},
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
              message:'Look right first: the traffic in the near lane of Hercules Way, the lane you join, comes from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the white car',
              message:'The white car coming down Hercules Way from the right was close, in the lane you were joining. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the white car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the white car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the white car coming down Hercules Way from the right was close, in the lane you join.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the white car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: traffic coming up Hercules Way from Aerospace Boulevard, and anyone crossing the way out.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The white car had gone by and Hercules Way was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the white car had gone by and Hercules Way was clear.'
        }
      ]
    },
    {
      id:'aerospace-zebra',
      title:'Zebra crossing',
      where:'Aerospace Boulevard, the zebra crossing east of its roundabout',
      instruction:'Follow the road ahead, please.',
      instructAt:p(-474.1,611.7),
      // (Set going from close in, as the car comes to the zebra: on foot, someone set going early walks on past the moment
      // depicted if traffic holds the car up.)
      starts:[{actor:'zebra-pedestrian',at:p(-428.8,592.9),delay:0}],
      endAt:p(-363.5,564.8),
      // (Kept to until the car is on Government House Road: with traffic, patterns 4 and 14, the car stood 45 s at Shoe
      // Lane's end, held by cars coming out of it.)
      quietUntil:p(-268.1,543.6),
      // (The zebra and the approach the car comes along; and the end of Shoe Lane.)
      quiet:[{x:-387,z:576,radius:20},{x:-410,z:585,radius:16},{x:-290,z:548,radius:22}],
      place:{
        approach:{pause:{kind:'moving',at:p(-417.9,588.3)},frame:{yaw:0,pitch:22},state:'On Aerospace Boulevard, the zebra crossing ahead.'},
        zebra:{pause:{kind:'stop',at:p(-393.5,577.5)},when:{actor:'zebra-pedestrian',at:p(-387.6,575.1)},frame:{yaw:0,pitch:30},
          state:'Stopped at the zebra crossing.'},
        clear:{pause:{kind:'stop',at:p(-393.5,577.5)},when:{actor:'zebra-pedestrian',at:p(-385.5,580)},frame:{yaw:0,pitch:30},
          state:'Still at the zebra crossing.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','slow-down','speed-up','horn'],
          neutral:['mirror-left','mirror-right'],
          rules:[
            {kind:'before',id:'mirror-before-slowing',action:'slow-down',needs:['mirror-interior'],fault:RED_SLOW},
            {kind:'required',id:'no-slowing',anyOf:['slow-down','give-way'],fault:{level:'serious',heading:'Pedestrian crossings',title:'Did not slow for the crossing',
              message:'Someone was stepping on to the zebra crossing. Slow down in good time to stop for them.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'dangerous',heading:'Pedestrian crossings',title:'Sped up at a zebra crossing',
              message:'The pedestrian was stepping on to the zebra. Speeding up to get over first puts them at risk.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:PED_HORN}
          ],
          accepted:[['mirror-interior','slow-down'],['mirror-interior','mirror-left','slow-down']],
          next:{then:'zebra'},
          explain:'Interior mirror, then slow down: the pedestrian was stepping on to the zebra crossing.'
        },
        {
          id:'zebra',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go','horn'],
          neutral:['look-right','look-left'],
          rules:[
            {kind:'unsafe',id:'zebra',action:'go',fault:{level:'dangerous',heading:'Pedestrian crossings',title:'Drove on to the zebra with someone crossing',
              message:'The pedestrian was on the zebra crossing in front of you. Give way to anyone on a zebra. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:PED_HORN}
          ],
          accepted:[['give-way'],['look-left','give-way'],['look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the pedestrian was on the zebra crossing in front of you.'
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
      id:'queens-gate-lights',
      title:'Traffic lights, ahead',
      where:'Government House Road at the Queens Gate Road lights, ahead towards Queen\'s Roundabout',
      instruction:'At the traffic lights, follow the road ahead, please.',
      instructAt:p(-27.1,562.7),
      starts:[],
      lights:p(61.8,569.2),lightsAll:true,
      endAt:p(90.1,567.4),
      // The junction, Queens Gate Road to the left, and Government House Road ahead and behind.
      quiet:[{x:90,z:570,radius:22},{x:40,z:569,radius:16},{x:84,z:540,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(26.2,567.5)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the Queens Gate Road lights at 40 mph.'},
        line:{pause:{kind:'stop',at:p(56.8,568.6)},lights:'red',frame:{yaw:0,pitch:28},state:'Stopped at the stop line.'},
        clear:{pause:{kind:'stop',at:p(56.8,568.6)},lights:'red',frame:{yaw:0,pitch:28},state:'At the stop line. The lights have turned green.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','slow-down','speed-up','signal-left','signal-right'],
          neutral:['mirror-left','mirror-right'],
          rules:[
            {kind:'before',id:'mirror-before-slowing',action:'slow-down',needs:['mirror-interior'],fault:RED_SLOW},
            {kind:'required',id:'no-slowing',anyOf:['slow-down','give-way'],fault:{level:'serious',heading:'Response to signals - traffic lights',title:'Did not slow for the red light',
              message:'The lights were red. Slow down in good time to stop at the line.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Sped up at a red light',
              message:'The lights were red. Speeding up to get through puts the traffic coming out of Queens Gate Road at risk.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for a turn you are not making',
              message:'You are going ahead on Government House Road: a left signal says you are turning into Queens Gate Road.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for a turn you are not making',
              message:'You are going ahead on Government House Road: a right signal misleads the drivers round you.'}}
          ],
          accepted:[['mirror-interior','slow-down'],['mirror-interior','mirror-left','slow-down']],
          next:{then:'line'},
          explain:'Interior mirror, then slow down: the lights were red. No signal: you were going ahead.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['look-right','look-left','mirror-interior'],
          rules:[
            {kind:'unsafe',id:'red-light',action:'go',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Went through a red light',
              message:'The lights were red. The examiner had to stop the car.'}}
          ],
          accepted:[['give-way'],['mirror-interior','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait at the line: the lights were red.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'check-junction',anyOf:['look-right','look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check before going',
              message:'Green means go only if the way is clear. Look into Queens Gate Road on your left, and along Government House Road, for anyone late through the lights before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited at a green light',
              message:'The lights were green and the junction was clear: this was the time to go.'}}
          ],
          accepted:[['look-left','look-right','go'],['look-right','look-left','go']],
          next:{go:'done'},
          explain:'Look left into Queens Gate Road and along Government House Road, then go: the lights were green and the way was clear.'
        }
      ]
    },
    {
      id:'alexandra-emerge',
      turn:'right',
      title:'Emerging, right turn',
      where:'The end of Church Road West, right on to Alexandra Road',
      instruction:'Take the next road on the right, then at the end of the road, turn right, please.',
      // (Given past Aircraft Esplanade, the road on the right before Church Road West.)
      instructAt:p(529.1,-386.1),
      // (Set going as the car comes along Church Road West, so it comes up Alexandra Road as the car reaches the end.)
      starts:[{actor:'alexandra-car',at:p(569.2,-388.9),delay:0}],
      endAt:p(681.3,-362.2),
      // (Kept to until the car is past the signal crossing south of the Albert Road roundabout: with traffic, pattern 14,
      // a car coming up Alexandra Road squeezed past the car queued there.)
      quietUntil:p(707.7,-47.3),
      // The crossroads, Alexandra Road to the right, where the red car comes from, and to the left, where it goes; and
      // Church Road West opposite.
      // (And Church Road West's mouth on Farnborough Road: with traffic, pattern 4, a car waiting there came within 0.9 m
      // as the car turned in.)
      quiet:[{x:676,z:-396,radius:14},{x:683,z:-350,radius:24},{x:672,z:-430,radius:20},{x:700,z:-399,radius:14},{x:528,z:-386,radius:16},
        {x:700,z:-121,radius:16},{x:704,z:-80,radius:22}],
      place:{
        approach:{pause:{kind:'moving',at:p(635,-394)},frame:{yaw:0,pitch:22},state:'On Church Road West, Alexandra Road ahead.'},
        line:{pause:{kind:'stop',at:p(667.9,-396.1)},when:{actor:'alexandra-car',at:p(677,-374)},frame:{yaw:-70,pitch:26},state:'At the give way line, Alexandra Road ahead.'},
        clear:{pause:{kind:'stop',at:p(667.9,-396.1)},when:{actor:'alexandra-car',at:p(672.4,-424.8)},frame:{yaw:-20,pitch:26},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right as you come to the end, so the drivers on Alexandra Road know where you are going.'}},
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
              message:'Look right first: the traffic in the near lane of Alexandra Road, which you cross, comes from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the red car',
              message:'The red car coming up Alexandra Road from the right was close, in the lane you were crossing. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the red car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the red car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the red car coming up Alexandra Road from the right was close, in the lane you cross.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the red car went by. Look right again just before you go.'}},
            {kind:'required',id:'fresh-look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too: turning right, you join the far lane, and its traffic comes from the left. At a crossroads, check Church Road West opposite as well.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The red car had gone by and Alexandra Road was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the red car had gone by and Alexandra Road was clear both ways.'
        }
      ]
    },
    {
      id:'alexandra-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Alexandra Road, south of Cross Street',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(712.9,20.6),
      // (The cyclist is set going by the move-off, once the car is stopped.)
      starts:[],
      endAt:p(723,142.1),
      selfCancel:false,
      // The pull-up, and the stretch of Alexandra Road behind it.
      quiet:[{x:723,z:142,radius:34},{x:719,z:105,radius:30}],
      place:{
        approach:{pause:{kind:'moving',at:p(717.3,71)},frame:{yaw:-15,pitch:28},state:'On Alexandra Road, past Wetherby Gardens.'},
        stopped:{pause:{kind:'stop',at:p(723,142.1)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
              message:'Never stop within 10 metres of a junction, or opposite one: drivers coming out of Cross Street or Wetherby Gardens could not see past you.'}},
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
      id:'alexandra-move-off',
      turn:'right',
      title:'Moving off',
      where:'Alexandra Road, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(723,142.1),
      // (Set going as the car stops at the kerb, 80 m behind it.)
      starts:[{actor:'cyclist',at:p(723,142.1),delay:0}],
      endAt:p(725.4,171.5),
      quiet:[{x:723,z:142,radius:40},{x:719,z:105,radius:30}],
      place:{
        check:{pause:{kind:'stop',at:p(723,142.1)},when:{actor:'cyclist',at:p(718.7,126.1)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(723,142.1)},when:{actor:'cyclist',at:p(724.8,164.8)},frame:{yaw:-170,pitch:26},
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
              message:'The cyclist had gone by, on down Alexandra Road, and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the cyclist had gone by.'
        }
      ]
    },
    {
      id:'st-albans-roundabout',
      turn:'right',
      title:'Roundabout, right turn',
      where:'Alexandra Road at St Albans Roundabout, third exit, on to Lynchford Road',
      instruction:'At the roundabout, take the third exit, please.',
      instructAt:p(749.4,451.2),
      // (Set going as the car comes down Alexandra Road, 60 m before the instruction, so it comes round whatever held the
      // car up on the way.)
      starts:[{actor:'ring-car',at:p(744.2,389.2),delay:0}],
      endAt:p(736.3,548.8),
      // The way in, the roundabout's north side, where the green car comes round from Lynchford Road west, that way in,
      // and Lynchford Road east, where it goes.
      quiet:[{x:762,z:520,radius:12},{x:746,z:524,radius:12},{x:720,z:534,radius:18},{x:785,z:553,radius:18},{x:770,z:540,radius:12}],
      place:{
        approach:{pause:{kind:'moving',at:p(751.6,480.7)},frame:{yaw:0,pitch:22},state:'On Alexandra Road, the roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(761.4,518.1)},when:{actor:'ring-car',at:p(742.6,526)},frame:{yaw:-50,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(761.4,518.1)},when:{actor:'ring-car',at:p(781.8,550.3)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left','speed-up'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the third exit',
              message:'Signal right on the way in: your exit, on to Lynchford Road, is past 12 o\'clock.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A left signal says you are leaving at the first exit, on to Lynchford Road east: the drivers waiting there would pull out expecting it.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up into the roundabout',
              message:'Speeding up to make a gap means you cannot stop if a car comes round from the right.'}}
          ],
          accepted:[['mirror-interior','mirror-right','signal-right'],['mirror-right','mirror-interior','signal-right']],
          next:{then:'line'},
          explain:'Interior and right mirrors, then signal right: the third exit is past 12 o\'clock.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go','horn'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a roundabout you give way to traffic coming round from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the green car',
              message:'The green car coming round from Lynchford Road, on your right, was going on past your way in. Give way to it. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the green car coming round from Lynchford Road, on your right, was going on past your way in.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go','horn'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the green car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The green car had gone off along Lynchford Road east and nothing more was coming round: this was the time to go.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['look-right','look-left','go'],['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the green car had gone off along Lynchford Road east.'
        }
      ]
    },
    {
      id:'hercules-right',
      turn:'right',
      title:'Right turn across oncoming traffic',
      where:'Aerospace Boulevard, right into Hercules Way',
      instruction:'Take the next road on the right, please.',
      instructAt:p(-574.9,635.1),
      // (Set going close in: the silver car waits at the far end of Aerospace Boulevard, 80 m beyond Hercules Way.)
      starts:[{actor:'aerospace-car',at:p(-714.5,647.8),delay:0}],
      endAt:p(-759.7,633),
      // (Kept to until the car is in the test centre: Hercules Way is narrow and the way in is just along it.)
      quietUntil:p(-735.4,578.6),
      // The mouth of Hercules Way, Aerospace Boulevard ahead, where the silver car comes from, and behind the car, where it
      // goes; and Hercules Way to the way in.
      quiet:[{x:-758,z:645,radius:12},{x:-790,z:654,radius:26},{x:-725,z:648,radius:18},{x:-761,z:615,radius:20},{x:-763,z:585,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(-714.5,647.8)},frame:{yaw:0,pitch:20},state:'On Aerospace Boulevard, Hercules Way ahead on the right.'},
        centre:{pause:{kind:'stop',at:p(-747.2,650.7)},when:{actor:'aerospace-car',at:p(-777.3,651.3)},frame:{yaw:0,pitch:32},
          state:'Waiting to turn right into Hercules Way.'},
        clear:{pause:{kind:'stop',at:p(-747.2,650.7)},when:{actor:'aerospace-car',at:p(-729.6,646.1)},frame:{yaw:-40,pitch:32},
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
              message:'The silver car coming along Aerospace Boulevard towards you was a few seconds away, and turning right you give way to it. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights means only "I am here". Others may read it as an invitation, and nobody should act on it.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the silver car coming along Aerospace Boulevard towards you has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Hercules Way',
              message:'Before you turn, look into the road you are turning into (on your right): someone may be walking across its mouth.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The silver car had gone by and nothing more was coming: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go'],['look-right','look-left','go']],
          next:{go:'done'},
          explain:'Look into Hercules Way, then go: the silver car had gone by.'
        }
      ]
    }
  ]
},BEFORE));
