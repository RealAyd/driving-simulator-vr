import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {CYCLIST,ONCOMING_CAR,RESERVOIR_VAN,RING_CAR,SUTTON_RING_CAR} from './hullRoute1Paths';

/**
 * Hull, Ferry Lane and Sutton Road: eight challenges from the test centre off Reservoir Road: right out of the test
 * centre on to Reservoir Road, left at the Ferry Lane roundabout on to Stoneferry Road, pulling up and moving off on
 * Leads Road, left at the Sutton Road lights, the signal crossing on Sutton Road, left at the Sutton Road roundabout
 * on to Holwell Road, and, back along Ferry Lane and Clough Road, right into Reservoir Road across oncoming traffic.
 * Chosen from the map and the published evidence (content/packs/hull/ROUTES.md). Scene hull-route-1 (OpenStreetMap). A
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
  // (At the line: the units on the corner hide Reservoir Road to the right until there.)
  'leave-test-centre':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-530.2,457)},when:{actor:'reservoir-van',at:p(-528.4,481.1)},frame:{yaw:-70,pitch:40,shift:-4},
    state:'At the end of the way out of the test centre, at the edge of Reservoir Road.'}},
  // (At the line: the roundabout's planting hides the traffic coming round from Stoneferry Road until there.)
  'ferry-lane-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-136.5,546.4)},when:{actor:'ring-car',at:p(-128.1,560)},frame:{yaw:-50,pitch:40,shift:-4},
    state:'At the give way line of the Ferry Lane roundabout.'}},
  'sutton-lights':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(522.6,-316.1)},lights:'red',frame:{yaw:0,pitch:44,shift:-4},
    state:'Approaching the Sutton Road lights. They are red.'}},
  'sutton-crossing':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(218.8,-467.6)},lights:'red',when:{actor:'sutton-pedestrian',at:p(175.6,-480.3)},frame:{yaw:0,pitch:52,shift:-6},
    state:'Approaching the crossing on Sutton Road. The lights are red.'}},
  // (At the line: the roundabout is wide, and the traffic coming round from Holwell Road is in view only there.)
  'sutton-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-189.9,-592.4)},when:{actor:'sutton-ring-car',at:p(-192.5,-610.7)},frame:{yaw:-50,pitch:40,shift:-4},
    state:'At the give way line of the Sutton Road roundabout.'}},
  // (In the road: waiting to turn, with the oncoming car in view.)
  'reservoir-right':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(-520.6,596.2)},when:{actor:'oncoming-car',at:p(-560.4,589.3)},frame:{yaw:0,pitch:32,shift:-4},
    state:'Waiting on Clough Road to turn right into Reservoir Road.'}}
};

export const HULL_ROUTE_1:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'hull-1',
  title:'Hull: Ferry Lane and Sutton Road',
  scene:'hull-route-1',
  briefing:'Hull, Ferry Lane and Sutton Road: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  // In the test centre's car park, on its aisle, facing the access road. (Nearer that than the aisle's far end: everyday traffic keeps
  // off the road a drive starts by, and the way ends on this one. Three cars stood parked at its end, the learner's behind them.)
  start:{x:-551.1,z:438.6,headingDeg:210},
  // The access road, Reservoir Road south, Clough Road east, the Clough Road roundabout ahead into Ferry Lane, the Ferry
  // Lane roundabout's first exit, Stoneferry Road north, the Holwell Road roundabout into Leads Road, Leads Road north-east
  // through the Lindengate Way lights to the Sutton Road lights, Sutton Road west to its roundabout, Holwell Road south,
  // the Holwell Road roundabout ahead, Stoneferry Road south, the Ferry Lane roundabout into Ferry Lane, the Clough Road
  // roundabout ahead, Clough Road west, Reservoir Road north and back along the access road.
  through:pts([[-524,463],[-533,560],[-470,585],[-250,553],[-138,420],[0,110],[150,-30],[480,-392],[176,-482],[-268,-500],[-332,-181],
    [-115,420],[-250,572],[-470,597],[-532,560],[-524,463],[-566,438]]),
  // Pulled in to the kerb on Leads Road (no side roads along this stretch, and room for the cyclist to pass).
  // And round into Reservoir Road on its own half, clear of the end of the middle line.
  shifts:[{from:p(-7.6,116),to:p(11.7,100),left:.5},{from:p(-534.5,589.3),to:p(-534.7,585.3),left:.4,ease:5}],
  actors:[
    {id:'reservoir-van',name:'white van',colour:'#e5e7eb',speed:9,path:pts(RESERVOIR_VAN),signals:[{from:p(-529.7,507),to:p(-525.1,464.7),side:'off'}]},
    {id:'ring-car',name:'red car',colour:'#b91c1c',speed:8,path:pts(RING_CAR)},
    // Along Leads Road from behind the car at the kerb, past it, and on north-east.
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    // On the signal crossing on Sutton Road, from the pavement on the car's left across to the far one.
    {id:'sutton-pedestrian',name:'pedestrian',colour:'#4b5563',speed:1.3,kind:'pedestrian',waits:true,
      path:pts([[174.4,-476.4],[175,-478.4],[175.6,-480.3],[176.2,-482.2],[176.7,-484.1],[177.3,-486],[177.9,-487.9]])},
    {id:'sutton-ring-car',name:'black car',colour:'#1f2328',speed:9,path:pts(SUTTON_RING_CAR)},
    {id:'oncoming-car',name:'silver car',colour:'#9ca3af',speed:10,path:pts(ONCOMING_CAR)}
  ],
  challenges:[
    {
      id:'leave-test-centre',
      turn:'right',
      title:'Leaving the test centre: emerging, right turn',
      where:'The way out of the test centre, right on to Reservoir Road',
      instruction:'When you\'re ready, drive out of the test centre and turn right, please.',
      // (The start of the car's planned line.)
      instructAt:p(-548.6,437),
      // (Set going as the car moves off, so it comes up Reservoir Road as the car reaches the end.)
      starts:[{actor:'reservoir-van',at:p(-548.6,437),delay:0}],
      endAt:p(-527.3,481),
      // The end of the way out, Reservoir Road to the right, where the white van comes from, and round the bend to the
      // left, where it goes.
      quiet:[{x:-526,z:462,radius:14},{x:-529,z:495,radius:24},{x:-505,z:440,radius:22}],
      place:{
        approach:{pause:{kind:'moving',at:p(-537.1,453.1)},frame:{yaw:0,pitch:22},state:'Driving out of the test centre.'},
        line:{pause:{kind:'stop',at:p(-530.2,457)},when:{actor:'reservoir-van',at:p(-528.4,481.1)},frame:{yaw:-70,pitch:26},state:'At the edge of Reservoir Road.'},
        clear:{pause:{kind:'stop',at:p(-530.2,457)},when:{actor:'reservoir-van',at:p(-498,435.5)},frame:{yaw:-20,pitch:26},state:'Still at the edge of Reservoir Road.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right as you come to the end, so the drivers on Reservoir Road know where you are going.'}},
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
              message:'Look right first: the traffic in the near lane of Reservoir Road, which you cross, comes up from Clough Road on the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the white van',
              message:'The white van coming up Reservoir Road from the right was close, in the lane you were crossing. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the white van\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the van\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the white van coming up Reservoir Road from the right was close, in the lane you cross.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the white van went by. Look right again just before you go.'}},
            {kind:'required',id:'fresh-look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too: turning right, you join the far lane, and its traffic comes round the bend from the left.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The white van had gone round the bend and Reservoir Road was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the white van had gone round the bend and Reservoir Road was clear both ways.'
        }
      ]
    },
    {
      id:'ferry-lane-roundabout',
      turn:'left',
      title:'Roundabout, left turn',
      where:'The Ferry Lane roundabout, from Ferry Lane, first exit, on to Stoneferry Road north',
      instruction:'At the roundabout, take the first exit, please.',
      instructAt:p(-198.4,548.4),
      // (Set going as the car comes along Ferry Lane, so it comes round whatever held the car up on the way.)
      starts:[{actor:'ring-car',at:p(-198.4,548.4),delay:0}],
      endAt:p(-115.6,494.7),
      // The entry, the roundabout's south-west side, where the red car comes round from Stoneferry Road south, that way in,
      // the roundabout itself, and Stoneferry Road north, where the red car and the car go.
      quiet:[{x:-137,z:546,radius:14},{x:-127,z:562,radius:16},{x:-122,z:595,radius:22},{x:-112,z:555,radius:24},{x:-116,z:512,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(-153.4,548.1)},frame:{yaw:0,pitch:22},state:'On Ferry Lane, the roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(-136.5,546.4)},when:{actor:'ring-car',at:p(-128.1,560)},frame:{yaw:-50,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-136.5,546.4)},when:{actor:'ring-car',at:p(-114.1,517.7)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the first exit',
              message:'Signal left on the way in: you are taking the first exit, Stoneferry Road north.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up into the roundabout',
              message:'Approach a roundabout at a speed you can stop from at the line: traffic was coming round from the right.'}}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left'],['mirror-left','mirror-interior','signal-left']],
          next:{then:'line'},
          explain:'Interior and left mirrors, then signal left: the first exit is Stoneferry Road north.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a roundabout you give way to traffic coming round from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the red car',
              message:'The red car coming round the roundabout from Stoneferry Road south, on your right, was close, crossing your way in. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the red car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the red car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the red car coming round from Stoneferry Road south, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['look-left','mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the red car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The red car had gone off ahead of you up Stoneferry Road and nothing more was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the red car had gone off ahead of you, up Stoneferry Road.'
        }
      ]
    },
    {
      id:'leads-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Leads Road, north-east of the Holwell Road roundabout',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(-49.5,151.6),
      // (The cyclist is set going by the move-off, once the car is stopped.)
      starts:[],
      endAt:p(11.4,99.6),
      selfCancel:false,
      // The pull-up, and the stretch of Leads Road behind it.
      quiet:[{x:11,z:100,radius:34},{x:-15,z:122,radius:30}],
      place:{
        approach:{pause:{kind:'moving',at:p(-7.6,116)},frame:{yaw:-15,pitch:28},state:'On Leads Road.'},
        stopped:{pause:{kind:'stop',at:p(11.4,99.6)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
              message:'Never stop within 10 metres of a junction: drivers coming out of a side road could not see past you.'}},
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
      id:'leads-move-off',
      turn:'right',
      title:'Moving off',
      where:'Leads Road, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(11.4,99.6),
      // (Set going as the car stops at the kerb, 90 m behind it.)
      starts:[{actor:'cyclist',at:p(11.4,99.6),delay:0}],
      endAt:p(30.9,84),
      quiet:[{x:11,z:100,radius:40},{x:-15,z:122,radius:30}],
      place:{
        check:{pause:{kind:'stop',at:p(11.4,99.6)},when:{actor:'cyclist',at:p(-0.8,113.1)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(11.4,99.6)},when:{actor:'cyclist',at:p(25.7,88.6)},frame:{yaw:-170,pitch:26},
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
              message:'Check the blind spot over your right shoulder again just before you move off: your last look was before the cyclist went by.'}},
            {kind:'before',id:'mirror-first',action:'go',needs:['mirror-right'],fault:{level:'minor',heading:'Move off - safety',title:'No right mirror',
              message:'Check the right mirror before moving off, as well as the blind spot.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe chance to move off',
              message:'The cyclist had gone by and Leads Road was clear behind: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the cyclist had gone by.'
        }
      ]
    },
    {
      id:'sutton-lights',
      turn:'left',
      title:'Traffic lights, left turn',
      where:'Leads Road at the Sutton Road lights, left on to Sutton Road',
      instruction:'At the traffic lights, turn left, please.',
      instructAt:p(467.3,-267.0),
      starts:[],
      lights:p(565.5,-354.8),lightsAll:true,
      endAt:p(544.2,-369),
      // The junction, Sutton Road both ways from it, and Leads Road beyond it.
      quiet:[{x:566,z:-360,radius:22},{x:544,z:-369,radius:20},{x:590,z:-370,radius:20},{x:585,z:-378,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(522.6,-316.1)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the Sutton Road lights.'},
        line:{pause:{kind:'stop',at:p(561,-352.5)},lights:'red',frame:{yaw:0,pitch:28},state:'Stopped at the stop line.'},
        clear:{pause:{kind:'stop',at:p(561,-352.5)},lights:'red',frame:{yaw:-20,pitch:28},state:'At the stop line. The lights have turned green.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','slow-down','speed-up','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left on the approach, so the drivers behind know you are turning on to Sutton Road.'}},
            {kind:'before',id:'mirror-before-slowing',action:'slow-down',needs:['mirror-interior'],fault:RED_SLOW},
            {kind:'required',id:'no-slowing',anyOf:['slow-down','give-way'],fault:{level:'serious',heading:'Response to signals - traffic lights',title:'Did not slow for the red light',
              message:'The lights were red. Slow down in good time to stop at the line.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Sped up at a red light',
              message:'The lights were red. Speeding up to get through puts the traffic on Sutton Road, a 40 mph road, at risk.'}},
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
              message:'Green means go only if the way is clear. Look along Sutton Road both ways for anyone late through the lights, and for anyone crossing its mouth, before you turn.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited at a green light',
              message:'The lights were green and Sutton Road was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look along Sutton Road both ways, then go: the lights were green and the way was clear.'
        }
      ]
    },
    {
      id:'sutton-crossing',
      title:'Pedestrian crossing at the traffic lights',
      where:'Sutton Road, the signal crossing west of the Leads Road lights',
      instruction:'Follow the road ahead, please.',
      instructAt:p(257,-455.9),
      // (Set going as the car comes along Sutton Road, so they are on it as the car arrives, whatever held it up.)
      starts:[{actor:'sutton-pedestrian',at:p(257,-455.9),delay:0}],
      lights:p(185.7,-479.3),
      endAt:p(151.8,-487.8),
      // The crossing, the approach to it, and Sutton Road past it.
      quiet:[{x:177,z:-482,radius:18},{x:200,z:-474,radius:18},{x:158,z:-488,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(218.8,-467.6)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the crossing.'},
        line:{pause:{kind:'stop',at:p(190,-476.3)},lights:'red',when:{actor:'sutton-pedestrian',at:p(176.2,-482.2)},frame:{yaw:0,pitch:30},
          state:'Stopped at the crossing.'},
        clear:{pause:{kind:'stop',at:p(190,-476.3)},lights:'red',when:{actor:'sutton-pedestrian',at:p(177.9,-487.9)},frame:{yaw:0,pitch:30},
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
      id:'sutton-roundabout',
      turn:'left',
      title:'Roundabout, left turn',
      where:'The Sutton Road roundabout, from Sutton Road east, first exit, on to Holwell Road south',
      instruction:'At the roundabout, take the first exit, please.',
      instructAt:p(-134.6,-577),
      // (Set going as the car comes along Sutton Road, so it comes round whatever held the car up on the way.)
      starts:[{actor:'sutton-ring-car',at:p(-134.6,-577),delay:0}],
      // (Done as the car leaves the roundabout; traffic kept out on to Holwell Road as before.)
      endAt:p(-245.8,-559.6),
      quietUntil:p(-253.7,-545.1),
      // The entry, the roundabout's east side, where the black car comes round from Holwell Road north, that way in, and
      // the roundabout's south side and Holwell Road south, where the black car and the car go.
      quiet:[{x:-193,z:-592,radius:14},{x:-195,z:-612,radius:18},{x:-205,z:-650,radius:22},{x:-225,z:-577,radius:20},{x:-252,z:-550,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(-172.8,-589.1)},frame:{yaw:0,pitch:22},state:'On Sutton Road, the roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(-189.9,-592.4)},when:{actor:'sutton-ring-car',at:p(-192.5,-610.7)},frame:{yaw:-50,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-189.9,-592.4)},when:{actor:'sutton-ring-car',at:p(-224.9,-577.2)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the first exit',
              message:'Signal left on the way in: you are taking the first exit, Holwell Road south.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up into the roundabout',
              message:'Approach a roundabout at a speed you can stop from at the line: traffic was coming round from the right.'}}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left'],['mirror-left','mirror-interior','signal-left']],
          next:{then:'line'},
          explain:'Interior and left mirrors, then signal left: the first exit is Holwell Road south.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a roundabout you give way to traffic coming round from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the black car',
              message:'The black car coming round the roundabout from Holwell Road north, on your right, was close, crossing your way in. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the black car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the black car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the black car coming round from Holwell Road north, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['look-left','mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the black car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The black car had gone round ahead of you and nothing more was coming: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the black car had gone round ahead of you, off down Holwell Road.'
        }
      ]
    },
    {
      id:'reservoir-right',
      turn:'right',
      title:'Right turn across oncoming traffic',
      where:'Clough Road, right into Reservoir Road',
      instruction:'Take the next road on the right, please.',
      instructAt:p(-429,604.9),
      // (Set going as the car comes along Clough Road, so it is there whatever held the car up on the way.)
      starts:[{actor:'oncoming-car',at:p(-429,604.9),delay:0}],
      endAt:p(-533.7,563),
      // The junction, Clough Road to the west, where the silver car comes from, Reservoir Road, and the stretch of Clough
      // Road east where the silver car goes.
      quiet:[{x:-529,z:592,radius:14},{x:-562,z:589,radius:24},{x:-534,z:570,radius:16},{x:-503,z:593,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(-488.9,600.4)},frame:{yaw:0,pitch:20},state:'On Clough Road, Reservoir Road ahead on the right.'},
        centre:{pause:{kind:'stop',at:p(-520.6,596.2)},when:{actor:'oncoming-car',at:p(-560.4,589.3)},frame:{yaw:0,pitch:32},
          state:'Waiting to turn right into Reservoir Road.'},
        clear:{pause:{kind:'stop',at:p(-520.6,596.2)},when:{actor:'oncoming-car',at:p(-500.7,592.3)},frame:{yaw:-40,pitch:32},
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
              message:'The silver car coming along Clough Road towards you was a few seconds away, and turning right you give way to it. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights means only "I am here". Others may read it as an invitation, and nobody should act on it.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the silver car coming along Clough Road towards you has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Reservoir Road',
              message:'Before you turn, look into Reservoir Road (on your right): someone may be walking across its mouth, or a van coming out.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The silver car had gone by and nothing more was coming: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go'],['look-right','look-left','go']],
          next:{go:'done'},
          explain:'Look into Reservoir Road, then go: the silver car had gone by.'
        }
      ]
    }
  ]
},BEFORE));
