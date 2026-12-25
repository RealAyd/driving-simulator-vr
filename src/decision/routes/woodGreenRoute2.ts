import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {CYCLIST,LEAVE_CAR,MINI_CAR,PARK_MINI_CAR} from './woodGreenRoute2Paths';

/**
 * Wood Green, Station Road and Park Avenue: eight challenges from the test centre beside Wood Green Crown Court,
 * Lordship Lane: right out of the test centre on to Lordship Lane, ahead at the High Road lights into Station Road,
 * ahead at the Mayes Road mini-roundabout, right at the Park Avenue mini-roundabout, pulling up and moving off on Park
 * Avenue, right at the High Road lights from Bounds Green Road, and the zebra crossing on Lordship Lane on the way
 * back. Chosen from the map and the published evidence (content/packs/wood-green-london/ROUTES.md). Scene
 * wood-green-london-route-2 (OpenStreetMap). A practice route, not a confirmed test route.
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

/** One decision before and one after at each challenge (the owner's rule, beforeAfter.ts), the first on the move unless
 * the hazard is in view only at the line, or the moment is set by where the car waits. */
const BEFORE:Record<string,BeforeMerge>={
  // (At the line: the buildings on the corner hide Lordship Lane to the right until there.)
  'leave-test-centre':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(506.3,-4)},when:{actor:'leave-car',at:p(486,12.5)},frame:{yaw:-70,pitch:40,shift:-4},
    state:'At the end of the test centre\'s way out, at the edge of Lordship Lane.'}},
  'lordship-lights':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(162.7,150.5)},lights:'red',when:{actor:'lights-pedestrian',at:p(125.9,155.5)},frame:{yaw:0,pitch:52,shift:-6},
    state:'Approaching the High Road lights on Lordship Lane. They are red.'}},
  // (At the line: the shops on the corner hide Station Road to the west until there.)
  'mayes-mini':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-194.5,245.7)},when:{actor:'mini-car',at:p(-213,242.2)},frame:{yaw:-40,pitch:40,shift:-4},
    state:'At the give way line of the Mayes Road mini-roundabout.'}},
  // (At the line: the houses on the corner hide Park Avenue until there.)
  'park-mini':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-510.5,132)},when:{actor:'park-car',at:p(-503,111.5)},frame:{yaw:-50,pitch:40,shift:-4},
    state:'At the give way line of the Park Avenue mini-roundabout.'}},
  // (At the line: the pedestrian, not the map, sets when the car gets there.)
  'bounds-green-lights':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(4.9,-57.2)},when:{actor:'high-road-pedestrian',at:p(30.2,-36.5)},frame:{yaw:30,pitch:40,shift:4},
    state:'At the High Road lights on Bounds Green Road. They are green.'}},
  'lordship-zebra':{first:'approach',second:'zebra',place:{pause:{kind:'moving',at:p(319.1,89.6)},when:{actor:'zebra-pedestrian',at:p(339.2,77.3)},panel:'right',frame:{yaw:0,pitch:44,shift:4},
    state:'On Lordship Lane, the zebra crossing just ahead.'}}
};

export const WOOD_GREEN_ROUTE_2:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'wood-green-london-2',
  title:'Wood Green: Station Road and Park Avenue',
  scene:'wood-green-london-route-2',
  briefing:'Wood Green, Station Road and Park Avenue: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:488,z:-5.5,headingDeg:65},
  // The test centre's car park and way out, Lordship Lane west, the High Road lights, Station Road, the Mayes Road and
  // Park Avenue mini-roundabouts, Park Avenue, Bounds Green Road, High Road, Lordship Lane east and back into the test
  // centre. (The last two points are off the way in and the car park aisle, as route 1's.)
  through:pts([[300,90],[20,180],[-127,218],[-350,190],[-440,85],[-335,-100],[-150,-140],[60,60],[250,110],[496.6,-16],[476.6,0]]),
  // Pulled in to the kerb on Park Avenue past Ranelagh Road (no cars parked along it: room for the cyclist to pass);
  // kept to the middle of Park Avenue's one-lane end at the Bounds Green Road lights; and, as route 1, kept wide of the
  // kerbed corner where the way in turns into the car park aisle.
  // (Those the car's lane made needless are out: tools/centres/needless_shifts.mjs.)
  shifts:[{from:p(-333.7,-77.3),to:p(-330.3,-95),left:.5},
    {from:p(503.5,-3.4),to:p(495.7,-5.9),left:-1.6}],
  actors:[
    {id:'leave-car',name:'orange car',colour:'#cc5a14',speed:8,path:pts(LEAVE_CAR)},
    // On the signal crossing just past the stop line, from the right across Lordship Lane.
    {id:'lights-pedestrian',name:'pedestrian',colour:'#7c2d12',speed:1.3,kind:'pedestrian',waits:true,path:pts([[125.2,150.4],[126.5,160.2],[126.8,162.5]])},
    {id:'mini-car',name:'red car',colour:'#b91c1c',speed:7,path:pts(MINI_CAR)},
    {id:'park-car',name:'black car',colour:'#1f2328',speed:7,path:pts(PARK_MINI_CAR)},
    // Up Park Avenue from behind the car at the kerb, past it, and on towards Bounds Green Road.
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    // On the signal crossing at the start of High Road, crossing as the car comes to turn into it.
    {id:'high-road-pedestrian',name:'pedestrian',colour:'#4b5563',speed:1.3,kind:'pedestrian',waits:true,path:pts([[28.8,-36.3],[34.7,-37.5],[35.8,-35]])},
    // Waiting at the Lordship Lane zebra on the left, then across in front of the car.
    {id:'zebra-pedestrian',name:'pedestrian',colour:'#4b5563',speed:1.3,kind:'pedestrian',waits:true,path:pts([[338.6,76],[343.4,86.1]])}
  ],
  challenges:[
    {
      id:'leave-test-centre',
      turn:'right',
      title:'Leaving the test centre: emerging, right turn',
      where:'The test centre\'s way out, right on to Lordship Lane',
      instruction:'When you\'re ready, drive out of the test centre and turn right, please.',
      instructAt:p(488,-5.5),
      // (Set going as the car turns into the way out.)
      starts:[{actor:'leave-car',at:p(492.9,-7.8),delay:0}],
      endAt:p(488,15.4),
      // The way out, Lordship Lane to the right, where the orange car comes from, and to the left, where it goes.
      quiet:[{x:506,z:-2,radius:14},{x:470,z:22,radius:26},{x:440,z:36,radius:22},{x:530,z:-8,radius:22}],
      place:{
        approach:{pause:{kind:'moving',at:p(498.4,-8.7)},frame:{yaw:0,pitch:22},state:'Driving out of the test centre.'},
        line:{pause:{kind:'stop',at:p(506.3,-4)},when:{actor:'leave-car',at:p(486,12.5)},frame:{yaw:-70,pitch:26},state:'At the edge of Lordship Lane.'},
        clear:{pause:{kind:'stop',at:p(506.3,-4)},when:{actor:'leave-car',at:p(526.7,-6.8)},frame:{yaw:-20,pitch:26},state:'Still at the edge of Lordship Lane.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right as you come out, so the drivers on Lordship Lane know where you are going.'}},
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
              message:'Look right first: the traffic in the near lane of Lordship Lane, which you cross, comes from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the orange car',
              message:'The orange car coming along Lordship Lane from the right was close, in the lane you were crossing. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the orange car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the orange car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the orange car coming along Lordship Lane from the right was close, in the lane you cross.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the orange car went by. Look right again just before you go.'}},
            {kind:'required',id:'fresh-look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too: turning right, you join the far lane, and its traffic comes from the left.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The orange car had gone by and Lordship Lane was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the orange car had gone by and Lordship Lane was clear both ways.'
        }
      ]
    },
    {
      id:'lordship-lights',
      title:'Traffic lights, ahead',
      where:'Lordship Lane at the High Road lights, ahead into Station Road',
      instruction:'At the traffic lights, follow the road ahead, please.',
      instructAt:p(205.6,140.1),
      // (Set going as the car comes along Lordship Lane, so they are on the crossing as the car arrives.)
      starts:[{actor:'lights-pedestrian',at:p(205.6,140.1),delay:0}],
      lights:p(135.8,155.9),
      endAt:p(60,165),
      // The stop line and the crossing just past it, and the approach.
      quiet:[{x:132,z:157,radius:20},{x:160,z:151,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(162.7,150.5)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the lights.'},
        line:{pause:{kind:'stop',at:p(140.1,154.1)},lights:'red',when:{actor:'lights-pedestrian',at:p(125.9,155.5)},frame:{yaw:0,pitch:30},
          state:'Stopped at the stop line.'},
        clear:{pause:{kind:'stop',at:p(140.1,154.1)},lights:'red',when:{actor:'lights-pedestrian',at:p(126.8,162.5)},frame:{yaw:0,pitch:30},
          state:'Still at the stop line.'}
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
              message:'The lights were red. Slow down in good time to stop at the line.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Sped up at a red light',
              message:'The lights were red with someone crossing just past the line. Speeding up to get through would put them at risk.'}},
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
            {kind:'required',id:'check-junction',anyOf:['look-right','look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check before going',
              message:'Green means go only if the way is clear. Check the crossing and the junction for anyone late across before you move off.'}},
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
      id:'mayes-mini',
      title:'Mini-roundabout, ahead',
      where:'Station Road at the Mayes Road mini-roundabout, ahead on Station Road',
      instruction:'At the mini-roundabout, go straight on, please.',
      instructAt:p(-164.4,234.6),
      // (Set going as the car comes along Station Road, so it comes round whatever held the car up on the way.)
      starts:[{actor:'mini-car',at:p(-164.4,234.6),delay:0}],
      endAt:p(-227.4,241.7),
      // The mini-roundabout, Station Road to the west, where the red car comes from, and Mayes Road, where it goes.
      quiet:[{x:-205,z:246,radius:14},{x:-240,z:236,radius:22},{x:-275,z:225,radius:20},{x:-203,z:275,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(-178.1,240.8)},frame:{yaw:0,pitch:22},state:'Approaching the Mayes Road mini-roundabout.'},
        line:{pause:{kind:'stop',at:p(-194.5,245.7)},when:{actor:'mini-car',at:p(-213,242.2)},frame:{yaw:-40,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-194.5,245.7)},when:{actor:'mini-car',at:p(-202.9,257.3)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-left','mirror-right'],
          rules:[
            {kind:'required',id:'mirror',anyOf:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'No mirror on the approach',
              message:'Check the interior mirror as you slow for the mini-roundabout: you need to know how close the traffic behind is.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'minor',heading:'Signals - correctly',title:'Signal for a turn you are not making',
              message:'You are going straight on along Station Road: a left signal says you are turning into Mayes Road.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for a turn you are not making',
              message:'You are going straight on: a right signal says you are going round past your exit.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up to the mini-roundabout',
              message:'Slow down for a mini-roundabout: the red car was already coming round it.'}}
          ],
          accepted:[['mirror-interior'],['mirror-interior','mirror-left']],
          next:{then:'line'},
          explain:'Interior mirror and no signal: you were going straight on.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a mini-roundabout you give way to traffic coming round from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the red car',
              message:'The red car from Station Road ahead was on the mini-roundabout, coming round from your right to turn into Mayes Road. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the red car\'s way',
              message:'The red car was already on the mini-roundabout: creeping forward only puts the front of the car into its way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the red car was on the mini-roundabout, coming round from your right to turn into Mayes Road.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['look-left','mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the red car went round. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The red car had gone into Mayes Road and nothing more was coming: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the red car had gone into Mayes Road.'
        }
      ]
    },
    {
      id:'park-mini',
      turn:'right',
      title:'Mini-roundabout, right turn',
      where:'Station Road at the Park Avenue mini-roundabout, right into Park Avenue',
      instruction:'At the mini-roundabout, turn right, please.',
      instructAt:p(-449.2,172.4),
      // (Set going as the car comes along Station Road, so it comes round whatever held the car up on the way.)
      starts:[{actor:'park-car',at:p(-495.8,145.3),delay:0}],
      endAt:p(-491.3,105.6),
      // The mini-roundabout, Park Avenue, where the black car comes from and the car goes, Station Road to the west,
      // where the black car goes, and the car's approach.
      quiet:[{x:-517,z:121,radius:14},{x:-490,z:106,radius:22},{x:-460,z:99,radius:20},{x:-540,z:95,radius:20},{x:-505,z:138,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(-502.6,139.6)},frame:{yaw:0,pitch:22},state:'Approaching the Park Avenue mini-roundabout.'},
        line:{pause:{kind:'stop',at:p(-510.5,132)},when:{actor:'park-car',at:p(-503,111.5)},frame:{yaw:-50,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-510.5,132)},when:{actor:'park-car',at:p(-527.2,112.7)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left','speed-up'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right on the approach, so everyone at the mini-roundabout knows you are going round to Park Avenue.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up to the mini-roundabout',
              message:'Slow down for a mini-roundabout: the black car was coming down Park Avenue, on your right.'}}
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
              message:'Look right first: at a mini-roundabout you give way to traffic coming from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the black car',
              message:'The black car coming down Park Avenue, on your right, was at the mini-roundabout, going round across your way. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the black car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the black car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the black car coming down Park Avenue, on your right, was there first, going round in front of you.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the black car went round. Look right again, up Park Avenue, just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The black car had gone on along Station Road and nothing more was coming: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the black car had gone on along Station Road.'
        }
      ]
    },
    {
      id:'park-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Park Avenue, past Ranelagh Road',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(-356.2,21.8),
      // (The cyclist is set going by the move-off, once the car is stopped.)
      starts:[],
      endAt:p(-330.3,-95),
      selfCancel:false,
      // The pull-up, and the mouth of Ranelagh Road behind it.
      quiet:[{x:-331,z:-92,radius:34},{x:-338,z:-55,radius:24}],
      place:{
        approach:{pause:{kind:'moving',at:p(-339.5,-47.9)},frame:{yaw:-15,pitch:28},state:'On Park Avenue, Ranelagh Road just ahead on the right.'},
        stopped:{pause:{kind:'stop',at:p(-330.3,-95)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
              message:'Choose where to stop before you pull in: on the straight past Ranelagh Road, clear of its mouth.'}},
            {kind:'distractor',id:'at-junction',action:'stop-at-junction',fault:{level:'serious',heading:'Normal stops',title:'Stopped at a junction',
              message:'Never stop opposite or within 10 metres of a junction: drivers turning in or out of Ranelagh Road would have to swing round you.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A right signal says you are turning right, into Ranelagh Road: to pull in on the left, signal left.'}}
          ],
          accepted:[['mirror-interior','mirror-left','stop-past-junction','signal-left'],['stop-past-junction','mirror-interior','mirror-left','signal-left']],
          next:{then:'stopped'},
          explain:'Choose a place on the straight, past Ranelagh Road; mirrors, then signal left.'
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
      id:'park-move-off',
      turn:'right',
      title:'Moving off',
      where:'Park Avenue, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(-330.3,-95),
      // (Set going as the car stops at the kerb, 80 m behind it.)
      starts:[{actor:'cyclist',at:p(-330.3,-95),delay:0}],
      endAt:p(-324.3,-124.3),
      quiet:[{x:-331,z:-92,radius:40},{x:-340,z:-30,radius:30}],
      place:{
        check:{pause:{kind:'stop',at:p(-330.3,-95)},when:{actor:'cyclist',at:p(-331.3,-81)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(-330.3,-95)},when:{actor:'cyclist',at:p(-326.3,-112)},frame:{yaw:-170,pitch:26},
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
              message:'The cyclist had gone by, on up Park Avenue, and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the cyclist had gone by.'
        }
      ]
    },
    {
      id:'bounds-green-lights',
      turn:'right',
      title:'Traffic lights, right turn',
      where:'Bounds Green Road at the High Road lights, right on to High Road',
      instruction:'At the traffic lights, turn right, please.',
      instructAt:p(-44.8,-84.2),
      // (Set going as the car comes up to the lights, so they are crossing the start of High Road as it gets there.)
      starts:[{actor:'high-road-pedestrian',at:p(-44.8,-84.2),delay:0}],
      lights:p(9.4,-56.7),lightsAll:true,
      endAt:p(34.1,-13.2),
      // The junction, and the start of High Road, where the car goes.
      quiet:[{x:18,z:-52,radius:24},{x:31,z:-32,radius:18},{x:-15,z:-68,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(-16.9,-66.9)},frame:{yaw:0,pitch:22},state:'Approaching the High Road lights on green.'},
        line:{pause:{kind:'stop',at:p(4.9,-57.2)},when:{actor:'high-road-pedestrian',at:p(30.2,-36.5)},frame:{yaw:30,pitch:36,shift:4},
          state:'At the stop line. The lights are green.'},
        clear:{pause:{kind:'stop',at:p(4.9,-57.2)},when:{actor:'high-road-pedestrian',at:p(35.8,-35)},frame:{yaw:30,pitch:36,shift:4},
          state:'Still at the stop line. The lights are green.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left','speed-up'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right on the approach to the lights, so the drivers behind know you are turning on to High Road.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up into the turn',
              message:'Approach the turn at a speed you can stop from: someone was crossing the start of High Road.'}}
          ],
          accepted:[['mirror-interior','mirror-right','signal-right'],['mirror-right','mirror-interior','signal-right']],
          next:{then:'line'},
          explain:'Interior and right mirrors, then signal right.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-interior','give-way','go','horn'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-left','look-right'],any:true,fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking',
              message:'Look into High Road first, so you know who you are waiting for.'}},
            {kind:'unsafe',id:'pedestrian',action:'go',fault:{level:'dangerous',heading:'Pedestrian crossings',title:'Turned with someone crossing',
              message:'Green means go only if the way is clear. The pedestrian was crossing the start of High Road, the road you were turning into, and they have priority. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:PED_HORN}
          ],
          accepted:[['look-right','give-way'],['look-left','give-way'],['look-right','look-left','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait, even on green: the pedestrian was crossing the start of High Road, the road you were turning into.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','mirror-interior','give-way','go'],
          neutral:['look-left','mirror-right','mirror-interior'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into High Road',
              message:'Before you turn, look into High Road (on your right) for anyone else about to cross.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited at a green light',
              message:'The pedestrian was across and the lights were green: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Check High Road is clear, then turn: the lights were green and the pedestrian was across.'
        }
      ]
    },
    {
      id:'lordship-zebra',
      title:'Zebra crossing',
      where:'Lordship Lane, the zebra crossing by Redvers Road',
      instruction:'Follow the road ahead, please.',
      instructAt:p(301.9,98.1),
      // (Set going from close in, as the car comes to the zebra: on foot, someone set going early walks on past the
      // moment depicted if traffic holds the car up.)
      starts:[{actor:'zebra-pedestrian',at:p(305,96.8),delay:0}],
      endAt:p(358.4,71),
      // (The zebra and the approach the car comes along.)
      quiet:[{x:338,z:80,radius:20}],
      place:{
        approach:{pause:{kind:'moving',at:p(319.1,89.6)},frame:{yaw:0,pitch:22},state:'On Lordship Lane, the zebra crossing ahead.'},
        zebra:{pause:{kind:'stop',at:p(334.2,81.1)},when:{actor:'zebra-pedestrian',at:p(339.8,78.6)},frame:{yaw:0,pitch:30},
          state:'Stopped at the zebra crossing.'},
        clear:{pause:{kind:'stop',at:p(334.2,81.1)},when:{actor:'zebra-pedestrian',at:p(341.4,81.9)},frame:{yaw:0,pitch:30},
          state:'Still at the zebra crossing.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','slow-down','speed-up','horn'],
          neutral:['mirror-left','mirror-right'],
          rules:[
            {kind:'before',id:'mirror-before-slowing',action:'slow-down',needs:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'Slowed before the mirror',
              message:'Check the interior mirror before you slow down: you need to know how close the traffic behind is.'}},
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
    }
  ]
},BEFORE));
