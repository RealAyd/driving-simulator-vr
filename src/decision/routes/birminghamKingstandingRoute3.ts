import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {CYCLIST,HILL_CAR,KING_CAR,LEFT_CAR,WAITING_CAR} from './birminghamKingstandingRoute3Paths';

/**
 * Birmingham (Kingstanding) route 3, Old Oscott Hill and Shady Lane: eight challenges from the test centre on Birdbrook
 * Road: right out of Rodlington Avenue on to Birdbrook Road, right at the crossroads on to Old Oscott Hill, left at its
 * end on to Kingstanding Road, the signal crossing before Kingstanding Circle, first exit at the Circle on to Kings Road,
 * left at the Shady Lane lights, pulling up and moving off on Shady Lane, left at the Oscott School Lane mini-roundabout,
 * and down Oscott School Lane over the crossroads on to Birdbrook Road. Chosen from the map and the published evidence
 * (content/packs/birmingham-kingstanding/ROUTES.md). Scene birmingham-kingstanding-route-3 (OpenStreetMap). A practice
 * route, not a confirmed test route.
 */
const pts=(a:readonly (readonly number[])[]):Vec2[]=>a.map(([x,z])=>({x:x!,z:z!}));
const p=(x:number,z:number):Vec2=>({x,z});

const MIRRORS_FIRST:Fault={level:'minor',heading:'Use of mirrors - signalling',title:'Signalled before the mirrors',
  message:'Mirrors first, then signal: you need to know who your signal is for.'};
const HORN:Fault={level:'feedback',heading:'Use of horn',title:'Horn not needed',
  message:'Use the horn only to warn others of your presence when they may not have seen you.'};
const PED_HORN:Fault={level:'serious',heading:'Use of horn',title:'Horn at a pedestrian',
  message:'Never sound the horn at someone crossing: it can startle them, and they have every right to be there.'};
const WRONG_LEFT:Fault={level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
  message:'You are turning left: a right signal tells everyone you are going the other way.'};
const WRONG_RIGHT:Fault={level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
  message:'You are turning right: a left signal tells everyone you are going the other way.'};
const RED_SLOW:Fault={level:'minor',heading:'Use of mirrors - change speed',title:'Slowed before the mirror',
  message:'Check the interior mirror before you slow down: you need to know how close the traffic behind is.'};

/** One decision before and one after at each challenge (the owner's rule, beforeAfter.ts), the first on the move unless
 * the hazard is in view only at the line. */
const BEFORE:Record<string,BeforeMerge>={
  // (At the line: the houses on the corner hide Birdbrook Road to the left until there.)
  'leave-test-centre':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-322.9,-20)},when:{actor:'left-car',at:p(-330.2,-0.1)},frame:{yaw:60,pitch:40,shift:4},
    state:'At the end of Rodlington Avenue, at the edge of Birdbrook Road.'}},
  // (At the line: the hedges on the corner hide Old Oscott Hill until there.)
  'old-oscott-emerge':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-493.6,-296.2)},when:{actor:'hill-car',at:p(-480.8,-316.3)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the end of Birdbrook Road, at the crossroads.'}},
  // (At the line: the trees on the central reservation hide the northbound carriageway until there.)
  'kingstanding-emerge':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(115.3,-589.6)},when:{actor:'king-car',at:p(122.6,-570.5)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the end of Old Oscott Hill.'}},
  'kingstanding-crossing':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(81.1,-885.9)},lights:'red',when:{actor:'king-pedestrian',at:p(89.6,-916.4)},frame:{yaw:0,pitch:52,shift:-6},
    state:'Approaching the crossing on Kingstanding Road. The lights are red.'}},
  'shady-lights':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(-298.97,-1110.75)},lights:'red',frame:{yaw:0,pitch:44,shift:-4},
    state:'Approaching the Shady Lane lights on Kings Road. They are red.'}}
};

export const BIRMINGHAM_KINGSTANDING_ROUTE_3:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'birmingham-kingstanding-3',
  title:'Birmingham (Kingstanding): Old Oscott Hill and Shady Lane',
  scene:'birmingham-kingstanding-route-3',
  briefing:'Birmingham (Kingstanding), Old Oscott Hill and Shady Lane: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:-293.5,z:4.5,headingDeg:354},
  // Rodlington Avenue, Birdbrook Road north, Old Oscott Hill, Kingstanding Road north, Kingstanding Circle, Kings Road
  // west, Shady Lane, Oscott School Lane and over the crossroads on to Birdbrook Road.
  through:pts([[-334,-59],[-443,-229],[-414,-372],[-81,-510],[85,-750],[76,-858],[-103,-1045],[-346,-1128],[-454,-1036],[-703,-796],
    [-815,-719],[-588,-377],[-443,-229],[-334,-59]]),
  // Pulled in to the kerb on Shady Lane.
  shifts:[{from:p(-502.6,-971),to:p(-515.8,-954.7),left:.35}],
  // Shady Lane, where a side road meets it: queues met nose to nose there and held the learner more than three minutes (pattern 14).
  clear:[{x:-601,z:-845,radius:22,from:p(-470,-1014),to:p(-622,-831)}],
  actors:[
    {id:'left-car',name:'white car',colour:'#e5e7eb',speed:9,path:pts(LEFT_CAR)},
    {id:'hill-car',name:'red car',colour:'#b91c1c',speed:10,path:pts(HILL_CAR)},
    {id:'king-car',name:'blue car',colour:'#1e3a8a',speed:12,path:pts(KING_CAR)},
    // Across Kingstanding Road's northbound carriageway on the crossing, from the central reservation into the car's lane.
    {id:'king-pedestrian',name:'pedestrian',colour:'#7c2d12',speed:1.3,kind:'pedestrian',waits:true,path:pts([[92.7,-915.8],[87.6,-916.8],[83.6,-917.6]])},
    // Behind the car along Shady Lane, past it at the kerb, and on.
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    {id:'waiting-car',name:'black car',colour:'#1f2328',speed:7,waits:true,path:pts(WAITING_CAR)}
  ],
  challenges:[
    {
      id:'leave-test-centre',
      turn:'right',
      title:'Leaving the test centre: emerging, right turn',
      where:'The end of Rodlington Avenue, right on to Birdbrook Road',
      instruction:'When you\'re ready, drive out of the test centre, and at the end of the road turn right, please.',
      instructAt:p(-294.7,4.6),
      // (Set going as the car moves off, so it comes up Birdbrook Road as the car reaches the line.)
      // (Not sooner: it came to its place long before the car, and stood there in the road.)
      starts:[{actor:'left-car',at:p(-298.4,-19.7),delay:1}],
      endAt:p(-332.8,-43.8),
      // The end of Rodlington Avenue, Birdbrook Road to the left, where the white car comes from, and to the right, where
      // it goes.
      quiet:[{x:-327.6,z:-20.5,radius:14},{x:-333.6,z:14.5,radius:20},{x:-332.6,z:-50.5,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(-302.6,-20.9)},frame:{yaw:0,pitch:22},state:'Coming to the end of Rodlington Avenue.'},
        line:{pause:{kind:'stop',at:p(-322.9,-20)},when:{actor:'left-car',at:p(-330.2,-0.1)},frame:{yaw:60,pitch:28},state:'At the end of Rodlington Avenue.'},
        clear:{pause:{kind:'stop',at:p(-322.9,-20)},when:{actor:'left-car',at:p(-333.2,-47.6)},frame:{yaw:20,pitch:28},state:'Still at the end of Rodlington Avenue.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right on the approach, so the traffic on Birdbrook Road knows where you are going.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT}
          ],
          accepted:[['mirror-interior','mirror-right','signal-right'],['mirror-right','mirror-interior','signal-right']],
          next:{then:'line'},
          explain:'Interior and right mirrors, then signal right.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-right'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-left'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking left',
              message:'Look left too: turning right, you join the far lane of Birdbrook Road, and its traffic comes from the left.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the white car',
              message:'The white car coming up Birdbrook Road from the left was close, in the lane you were joining. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the white car\'s way',
              message:'The view was already clear: creeping forward only puts the front of the car into the white car\'s way.'}}
          ],
          accepted:[['look-left','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the white car coming up Birdbrook Road from the left was close, in the lane you join.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look right',
              message:'Look right before you go: you cross the near lane of Birdbrook Road, and its traffic comes from the right.'}},
            {kind:'required',id:'fresh-look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look left',
              message:'Your last look left was before the white car went by. Look left again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The white car had gone by and Birdbrook Road was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look both ways again, then go: the white car had gone by and Birdbrook Road was clear.'
        }
      ]
    },
    {
      id:'old-oscott-emerge',
      turn:'right',
      title:'Emerging, right turn',
      where:'Birdbrook Road at the crossroads, right on to Old Oscott Hill',
      instruction:'At the crossroads, turn right, please.',
      instructAt:p(-446,-232.1),
      // (Set going as the car comes up Birdbrook Road, so it comes down Old Oscott Hill as the car gets to the line.)
      starts:[{actor:'hill-car',at:p(-446,-232.1),delay:0}],
      endAt:p(-473.6,-324.7),
      // The crossroads, Old Oscott Hill to the right, where the red car comes from, and Old Oscott Lane, where it goes.
      quiet:[{x:-496,z:-303,radius:20},{x:-440,z:-222,radius:20},{x:-470,z:-325,radius:22},{x:-525,z:-278,radius:22},{x:-518,z:-300,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(-468.7,-263.7)},frame:{yaw:0,pitch:22},state:'Approaching the end of Birdbrook Road.'},
        line:{pause:{kind:'stop',at:p(-493.6,-296.2)},when:{actor:'hill-car',at:p(-480.8,-316.3)},frame:{yaw:-70,pitch:26},state:'At the end of Birdbrook Road, at the crossroads.'},
        clear:{pause:{kind:'stop',at:p(-493.6,-296.2)},when:{actor:'hill-car',at:p(-520.8,-281)},frame:{yaw:-20,pitch:26},state:'Still at the end of Birdbrook Road.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right on the approach, so the traffic at the crossroads knows where you are going.'}},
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
              message:'Look right first: turning right, you cross the near lane, and its traffic comes down Old Oscott Hill from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the red car',
              message:'The red car coming down Old Oscott Hill from the right was close, in the lane you were crossing. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the red car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the red car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the red car coming down Old Oscott Hill from the right was close, in the lane you cross.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the red car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: turning right, you join the far lane, and its traffic comes up Old Oscott Lane on the left.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The red car had gone by into Old Oscott Lane and the crossroads was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the red car had gone by and the crossroads was clear both ways.'
        }
      ]
    },
    {
      id:'kingstanding-emerge',
      turn:'left',
      title:'Emerging, left turn',
      where:'Old Oscott Hill, left at its end on to Kingstanding Road',
      instruction:'At the end of the road, turn left, please.',
      instructAt:p(41.5,-560.2),
      // (Set going as the car comes along Old Oscott Hill, so it comes up Kingstanding Road as the car gets to the line.)
      starts:[{actor:'king-car',at:p(41.5,-560.2),delay:0}],
      endAt:p(114.6,-616.9),
      // The junction, Kingstanding Road to the right, where the blue car comes from, and to the left, where it goes.
      quiet:[{x:121,z:-592,radius:20},{x:123,z:-560,radius:24},{x:112,z:-625,radius:22}],
      place:{
        approach:{pause:{kind:'moving',at:p(77.4,-574.9)},frame:{yaw:0,pitch:22},state:'Approaching the end of Old Oscott Hill.'},
        line:{pause:{kind:'stop',at:p(115.3,-589.6)},when:{actor:'king-car',at:p(122.6,-570.5)},frame:{yaw:-70,pitch:26},state:'At the end of Old Oscott Hill.'},
        clear:{pause:{kind:'stop',at:p(115.3,-589.6)},when:{actor:'king-car',at:p(112.7,-622.6)},frame:{yaw:-30,pitch:26},state:'Still at the end of Old Oscott Hill.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left on the approach, so the traffic on Kingstanding Road knows where you are going.'}},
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
              message:'Look right first: the traffic on the carriageway you join comes up Kingstanding Road from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the blue car',
              message:'The blue car coming up Kingstanding Road from the right was close, on the carriageway you were joining. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the blue car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the blue car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the blue car coming up Kingstanding Road from the right was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the blue car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: someone may be crossing Kingstanding Road in front of you.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The blue car had gone by and Kingstanding Road was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the blue car had gone by and Kingstanding Road was clear.'
        }
      ]
    },
    {
      id:'kingstanding-crossing',
      title:'Pedestrian crossing at the traffic lights',
      where:'Kingstanding Road, the signal crossing before Kingstanding Circle',
      instruction:'Follow the road ahead, please.',
      instructAt:p(73,-848),
      // (Set going as the car comes up Kingstanding Road, so they are on it as the car arrives, whatever held it up.)
      starts:[{actor:'king-pedestrian',at:p(73,-848),delay:0}],
      lights:p(97.8,-916.1),
      endAt:p(89.6,-926.9),
      // The crossing, and the approach to it.
      quiet:[{x:88,z:-915,radius:20},{x:80,z:-880,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(77,-868.6)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the crossing.'},
        line:{pause:{kind:'stop',at:p(85.8,-909.4)},lights:'red',when:{actor:'king-pedestrian',at:p(89.6,-916.4)},frame:{yaw:0,pitch:30},
          state:'Stopped at the crossing.'},
        clear:{pause:{kind:'stop',at:p(85.8,-909.4)},lights:'red',when:{actor:'king-pedestrian',at:p(83.6,-917.6)},frame:{yaw:0,pitch:30},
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
              message:'The lights were red with someone stepping on to the crossing. Speeding up to get through would put them at risk.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['mirror-interior','slow-down'],['mirror-interior','mirror-left','slow-down']],
          next:{then:'line'},
          explain:'Interior mirror, then slow down: the crossing was at red, with someone crossing.'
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
      id:'shady-lights',
      turn:'left',
      title:'Traffic lights, left turn',
      where:'Kings Road at the Shady Lane lights, left into Shady Lane',
      instruction:'At the traffic lights, turn left, please.',
      instructAt:p(-228.0,-1086.6),
      starts:[],
      lights:p(-391.7,-1153.5),lightsAll:true,
      endAt:p(-415.8,-1099.7),
      // The junction, and Shady Lane south of it.
      quiet:[{x:-392,z:-1150,radius:26},{x:-412,z:-1105,radius:20}],
      place:{
        approach:{pause:{kind:'moving',at:p(-347.3,-1127)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the Shady Lane lights.'},
        line:{pause:{kind:'stop',at:p(-375.5,-1137.3)},lights:'red',frame:{yaw:0,pitch:28},state:'Stopped at the stop line.'},
        clear:{pause:{kind:'stop',at:p(-375.5,-1137.3)},lights:'red',frame:{yaw:-20,pitch:28},state:'At the stop line. The lights have turned green.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','slow-down','speed-up','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left on the approach, so the drivers behind know you are turning into Shady Lane.'}},
            {kind:'before',id:'mirror-before-slowing',action:'slow-down',needs:['mirror-interior'],fault:RED_SLOW},
            {kind:'required',id:'no-slowing',anyOf:['slow-down','give-way'],fault:{level:'serious',heading:'Response to signals - traffic lights',title:'Did not slow for the red light',
              message:'The lights were red. Slow down in good time to stop at the line.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Sped up at a red light',
              message:'The lights were red. Speeding up to get through puts the traffic coming out of Shady Lane and Wandsworth Road at risk.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left','slow-down'],['mirror-left','mirror-interior','signal-left','slow-down']],
          next:{then:'line'},
          explain:'Interior and left mirrors, signal left, then slow down: the lights were red.'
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
              message:'Green means go only if the way is clear. Look into Shady Lane and at the crossings for anyone late through the lights before you turn.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited at a green light',
              message:'The lights were green and the way into Shady Lane was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look into Shady Lane, then go: the lights were green and the way was clear.'
        }
      ]
    },
    {
      id:'shady-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Shady Lane, south-west of Dunedin Road',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(-485.6,-991.8),
      starts:[{actor:'cyclist',at:p(-485.6,-991.8),delay:0}],
      endAt:p(-515.8,-954.7),
      selfCancel:false,
      // The pull-up, and the lane on the right on the way to it.
      quiet:[{x:-516,z:-955,radius:34},{x:-503,z:-971,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(-502.6,-971)},frame:{yaw:-15,pitch:28},state:'On Shady Lane.'},
        stopped:{pause:{kind:'stop',at:p(-515.8,-954.7)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
              message:'Never stop within 10 metres of a junction: drivers turning in from Dunedin Road could not see past you.'}},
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
      id:'shady-move-off',
      turn:'right',
      title:'Moving off',
      where:'Shady Lane, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(-515.8,-954.7),
      // (Also here, for practising this challenge on its own.)
      starts:[{actor:'cyclist',at:p(-485.6,-991.8),delay:0}],
      endAt:p(-552.5,-907.4),
      quiet:[{x:-516,z:-955,radius:50},{x:-552,z:-907,radius:20}],
      place:{
        check:{pause:{kind:'stop',at:p(-515.8,-954.7)},when:{actor:'cyclist',at:p(-508.1,-967.8)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(-515.8,-954.7)},when:{actor:'cyclist',at:p(-531.4,-935.3)},frame:{yaw:-170,pitch:26},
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
              message:'The cyclist had gone by, on along Shady Lane, and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the cyclist had gone by.'
        }
      ]
    },
    {
      id:'shady-mini',
      turn:'left',
      title:'Mini-roundabout, left turn',
      where:'Shady Lane at the Oscott School Lane mini-roundabout, left into Oscott School Lane',
      instruction:'At the mini-roundabout, turn left, please.',
      instructAt:p(-728.3,-786.1),
      // (Seen waiting at Oscott School Lane's line from the approach; set going once the car is round.)
      starts:[{actor:'waiting-car',at:p(-808.7,-706.3),delay:1}],
      endAt:p(-808.7,-706.3),
      // The mini-roundabout, Oscott School Lane, where the black car waits, and Shady Lane west.
      quiet:[{x:-828,z:-756,radius:16},{x:-822,z:-735,radius:14},{x:-850,z:-750,radius:14},{x:-835,z:-775,radius:12}],
      place:{
        approach:{pause:{kind:'moving',at:p(-800.1,-765.1)},frame:{yaw:-10,pitch:30,shift:-2},
          state:'On Shady Lane at the mini-roundabout. Nothing is coming from the right; a car waits at Oscott School Lane, on your left.'}
      },
      stages:[
        {
          id:'approach',safe:'go',go:'go',wait:'give-way',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','look-right','look-left','give-way','go'],
          neutral:['mirror-right','look-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left on the approach, so the black car waiting at Oscott School Lane knows you are turning in past it.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT},
            {kind:'required',id:'look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look right',
              message:'Look right before you go on to the mini-roundabout: traffic coming from the right has priority.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Gave way when there was no need',
              message:'Nothing was coming from the right. The black car waiting at Oscott School Lane, on your left, gives way to you: there was no one to give way to.'}}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left','look-right','go'],['mirror-interior','mirror-left','signal-left','look-right','look-left','go']],
          next:{go:'done'},
          explain:'Interior and left mirrors, signal left, look right, then carry on without stopping: nothing was coming from the right, and the black car waiting on your left gives way to you.'
        }
      ]
    }
  ]
},BEFORE));
