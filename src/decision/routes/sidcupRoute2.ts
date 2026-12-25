import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {CYCLIST,LEAVE_CAR,ONCOMING_CAR,RING_CAR,RUXLEY_CAR} from './sidcupRoute2Paths';

/**
 * Sidcup, Crittall's Corner and Midfield Way: eight challenges from the test centre on the Five Arches Business Estate,
 * Maidstone Road, Sidcup: right out of the test centre's way out on to Maidstone Road, left at the Foots Cray lights
 * into Cray Road, the second exit at Crittall's Corner on to Sevenoaks Way, the signal crossing on Sevenoaks Way,
 * pulling up and moving off on Midfield Way, then Valley Road and Sevenoaks Way back to Crittall's Corner, Edgington
 * Way, the first exit at Ruxley Corner and right into the test centre. Chosen from the map and the published evidence
 * (content/packs/sidcup-london/ROUTES.md). Scene sidcup-london-route-2 (OpenStreetMap). A practice route, not a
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
const WRONG_RIGHT:Fault={level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
  message:'You are turning right: a left signal tells everyone you are going the other way.'};
const PED_HORN:Fault={level:'serious',heading:'Use of horn',title:'Horn at a pedestrian',
  message:'Never sound the horn at someone crossing: it can startle them in the road.'};

/** One decision before and one after at each challenge (the owner's rule, beforeAfter.ts), the first on the move unless
 * the hazard is in view only at the line, or the moment is set by where the car waits. */
const BEFORE:Record<string,BeforeMerge>={
  // (At the line: the buildings on the corner hide Maidstone Road to the right until there.)
  'leave-test-centre':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(294.5,-450.2)},when:{actor:'leave-car',at:p(307.6,-426.2)},frame:{yaw:55,pitch:40,shift:-4},
    state:'At the end of the test centre\'s way out, at the edge of Maidstone Road.'}},
  'foots-cray-lights':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(58.2,-578.7)},lights:'red',frame:{yaw:0,pitch:44,shift:-4},
    state:'Approaching the Foots Cray lights. They are red.'}},
  // (At the line: the roundabout's island and the slip road's bank hide the traffic coming round until there.)
  'crittalls-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-322.3,-55.5)},when:{actor:'ring-car',at:p(-333.9,-45.1)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line of Crittall\'s Corner.'}},
  'sevenoaks-crossing':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(-364.4,123.2)},lights:'red',when:{actor:'crossing-pedestrian',at:p(-369.6,148.3)},frame:{yaw:0,pitch:52,shift:-6},
    state:'Approaching the crossing on Sevenoaks Way. The lights are red.'}},
  // (At the line: the roundabout's island hides the traffic coming round from Sandy Lane until there.)
  'ruxley-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(570.8,-218.8)},when:{actor:'ruxley-car',at:p(588.8,-198.9)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line of the Ruxley Corner roundabout.'}},
  // (In the road: the oncoming car, not the map, sets when the car gets there.)
  'centre-right':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(289.6,-444.2)},when:{actor:'oncoming-car',at:p(250.2,-469.3)},frame:{yaw:0,pitch:40,shift:-4},
    state:'Waiting on Maidstone Road to turn right into the test centre.'}}
};

export const SIDCUP_ROUTE_2:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'sidcup-london-2',
  title:'Sidcup: Crittall\'s Corner and Midfield Way',
  scene:'sidcup-london-route-2',
  briefing:'Sidcup, Crittall\'s Corner and Midfield Way: decisions only\n\nThe car drives itself. At each challenge the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:333.5,z:-618,headingDeg:119.5},
  // The estate road and the test centre's way out, Maidstone Road and Foots Cray High Street, the Foots Cray lights,
  // Cray Road, Crittall's Corner, Sevenoaks Way, Midfield Way, Bostall Road, Valley Road, Midfield Way and Sevenoaks
  // Way, Crittall's Corner again, Edgington Way, Ruxley Corner, Maidstone Road and the way in.
  through:pts([[175,-520],[-75,-500],[-285,-175],[-320,-75],[-367,220],[-475,450],[-637,400],[-525,345],[-397,400],[-366,300],
    [25,-40],[475,-300],[325,-530]]),
  // Kept on Cray Road's one-lane way down to Crittall's Corner (the lane path takes the far lane of the three at the
  // roundabout too early, over the kerb); pulled in to the kerb on Midfield Way, past the bus stop (no cars parked along
  // it: room for the cyclist to pass); kept wide of the kerb turning left out of Midfield Way and right into the way in.
  shifts:[{from:p(-323.3,-58.2),to:p(-321.5,-50.5),left:3.5},{from:p(-320.3,-88.6),to:p(-324.9,-66.3),left:2.2},{from:p(-456.5,450.8),to:p(-474.3,452.2),left:.5},
    {from:p(-368,442.5),to:p(-358.6,439.1),left:-.5},{from:p(284.9,-454.6),to:p(293,-461),left:-.35}],
  actors:[
    {id:'leave-car',name:'orange car',colour:'#cc5a14',speed:8,path:pts(LEAVE_CAR)},
    {id:'ring-car',name:'black car',colour:'#1f2328',speed:7,path:pts(RING_CAR)},
    // On the signal crossing on Sevenoaks Way, from the island on the right across to the pavement on the left.
    {id:'crossing-pedestrian',name:'pedestrian',colour:'#7c2d12',speed:1.3,kind:'pedestrian',waits:true,path:pts([[-370.6,148.4],[-362.6,147.7],[-362,150.5]])},
    // Along Midfield Way from behind the car at the kerb, past it, and on towards Bostall Road.
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    {id:'ruxley-car',name:'green car',colour:'#166534',speed:7,path:pts(RUXLEY_CAR)},
    {id:'oncoming-car',name:'grey car',colour:'#555b63',speed:10,path:pts(ONCOMING_CAR)}
  ],
  challenges:[
    {
      id:'leave-test-centre',
      turn:'right',
      title:'Leaving the test centre: emerging, right turn',
      where:'The test centre\'s way out, right on to Maidstone Road',
      instruction:'When you\'re ready, drive out of the test centre and turn right, please.',
      instructAt:p(333.5,-618),
      // (Set going as the car comes down the way out, so it is there whatever the start.)
      starts:[{actor:'leave-car',at:p(325.2,-496.5),delay:0}],
      endAt:p(251,-461.6),
      // The way out, Maidstone Road to the left, where the orange car comes from, and to the right, where it goes.
      quiet:[{x:295,z:-447,radius:16},{x:318,z:-420,radius:24},{x:342,z:-394,radius:24},{x:262,z:-462,radius:24}],
      place:{
        approach:{pause:{kind:'moving',at:p(311.8,-479.5)},frame:{yaw:0,pitch:22},state:'Driving out of the test centre.'},
        line:{pause:{kind:'stop',at:p(294.5,-450.2)},when:{actor:'leave-car',at:p(307.6,-426.2)},frame:{yaw:55,pitch:26},state:'At the edge of Maidstone Road.'},
        clear:{pause:{kind:'stop',at:p(294.5,-450.2)},when:{actor:'leave-car',at:p(259.2,-461)},frame:{yaw:-20,pitch:26},state:'Still at the edge of Maidstone Road.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right as you come out, so the drivers on Maidstone Road know where you are going.'}},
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
              message:'Look left too: turning right, you join the far lane of Maidstone Road, and its traffic comes from the left.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the orange car',
              message:'The orange car coming along Maidstone Road from the left was close, in the lane you were turning into. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the orange car\'s way',
              message:'The view left was already clear enough to see it coming: creeping forward only puts the front of the car out as the orange car comes.'}}
          ],
          accepted:[['look-left','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the orange car coming along Maidstone Road from the left was close, in the lane you turn into.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look left',
              message:'Your last look left was before the orange car went by. Look left again just before you go.'}},
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look right',
              message:'Look right too: turning right, you cross the near lane, and its traffic comes from the right.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The orange car had gone by and Maidstone Road was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-left','look-right','look-left','go']],
          next:{go:'done'},
          explain:'Look left and right again, then go: the orange car had gone by and Maidstone Road was clear both ways.'
        }
      ]
    },
    {
      id:'foots-cray-lights',
      turn:'left',
      title:'Traffic lights, left turn',
      where:'Foots Cray High Street at the Foots Cray lights, left into Cray Road',
      instruction:'At the traffic lights, turn left, please.',
      instructAt:p(94,-557),
      starts:[],
      lights:p(22.2,-610),
      endAt:p(-19.7,-570.5),
      // The junction, and Cray Road, where the car goes.
      quiet:[{x:12,z:-610,radius:30},{x:-10,z:-585,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(58.2,-578.7)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the lights at 30 mph.'},
        line:{pause:{kind:'stop',at:p(25,-605.6)},lights:'red',frame:{yaw:0,pitch:28},state:'Stopped at the stop line.'},
        clear:{pause:{kind:'stop',at:p(25,-605.6)},lights:'red',frame:{yaw:-30,pitch:28},state:'At the stop line. The lights have turned green.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','slow-down','speed-up'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left on the approach to the lights, so the drivers behind know you are turning into Cray Road.'}},
            {kind:'required',id:'no-slowing',anyOf:['slow-down','give-way'],fault:{level:'serious',heading:'Response to signals - traffic lights',title:'Did not slow for the red light',
              message:'The lights were red. Slow down in good time to stop at the line.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Sped up at a red light',
              message:'The lights were red. Speeding up to get through puts the traffic coming down Sidcup Hill at risk.'}}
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
          buttons:['look-right','look-left','mirror-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior','look-left'],
          rules:[
            {kind:'required',id:'check-junction',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check before going',
              message:'Green means go only if the way is clear. Look right, up Sidcup Hill, for anyone late through the lights before you turn.'}},
            {kind:'required',id:'mirror-left',anyOf:['mirror-left'],when:'go',fault:{level:'minor',heading:'Use of mirrors - change direction',title:'No left mirror before turning',
              message:'Check the left mirror just before you turn: a cyclist may have come up beside you while you waited.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited at a green light',
              message:'The lights were green and the junction was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','mirror-left','go'],['mirror-left','look-right','go'],['look-right','look-left','mirror-left','go']],
          next:{go:'done'},
          explain:'Look right up Sidcup Hill and check the left mirror, then go: the lights were green and the way was clear.'
        }
      ]
    },
    {
      id:'crittalls-roundabout',
      title:'Roundabout, ahead',
      where:'Cray Road at Crittall\'s Corner, second exit, ahead on to Sevenoaks Way',
      instruction:'At the roundabout, take the second exit, please.',
      instructAt:p(-304.8,-137.1),
      // (Set going as the car comes down Cray Road, so it comes round whatever traffic held the car up on the way.)
      starts:[{actor:'ring-car',at:p(-316.7,-108.9),delay:0}],
      endAt:p(-339.3,71.3),
      // The entry, the roundabout's north side and the slip road, where the black car comes from, Edgington Way, where
      // it goes, and the car's way round the east and south sides to Sevenoaks Way.
      quiet:[{x:-322,z:-56,radius:14},{x:-345,z:-44,radius:16},{x:-372,z:-36,radius:16},{x:-292,z:-30,radius:16},{x:-277,z:10,radius:16},
        {x:-300,z:58,radius:16},{x:-335,z:68,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(-319.8,-90.4)},frame:{yaw:0,pitch:22},state:'Coming down Cray Road, Crittall\'s Corner ahead.'},
        line:{pause:{kind:'stop',at:p(-322.3,-55.5)},when:{actor:'ring-car',at:p(-333.9,-45.1)},frame:{yaw:-60,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-322.3,-55.5)},when:{actor:'ring-car',at:p(-296.6,-33)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-left','mirror-right'],
          rules:[
            {kind:'required',id:'mirror',anyOf:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'No mirror on the approach',
              message:'Check the interior mirror as you slow for the roundabout: you need to know how close the traffic behind is.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'minor',heading:'Signals - correctly',title:'Signalled left too early',
              message:'For the second exit, going ahead, give no signal on the approach: signal left only once you pass the exit before yours, Edgington Way.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A right signal says you are going on round past your exit: everyone waiting at the next entries would be misled.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up into the roundabout',
              message:'Approach a roundabout at a speed you can stop from at the line: traffic was coming round from the right.'}}
          ],
          accepted:[['mirror-interior'],['mirror-interior','mirror-left']],
          next:{then:'line'},
          explain:'Interior mirror and no signal on the approach: you were going ahead, the second exit.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a roundabout you give way to traffic coming round from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the black car',
              message:'The black car coming round the roundabout off the Sidcup By-pass, on your right, was close, crossing your way in. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the black car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the black car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the black car coming round off the Sidcup By-pass, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-left','mirror-interior','give-way','go'],
          neutral:['look-left','mirror-left','mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the black car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The black car had gone off on to Edgington Way and nothing more was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the black car had gone off on to Edgington Way.'
        }
      ]
    },
    {
      id:'sevenoaks-crossing',
      title:'Pedestrian crossing at the traffic lights',
      where:'Sevenoaks Way, the signal crossing by Kemnal Technology College',
      instruction:'Follow the road ahead, please.',
      instructAt:p(-362.7,105.4),
      // (Set going as the car comes up to the crossing, so they are on it as the car arrives, whatever held it up.)
      starts:[{actor:'crossing-pedestrian',at:p(-362.7,105.4),delay:0}],
      lights:p(-366.3,143.8),
      endAt:p(-368,170.7),
      // The crossing and the approach to it.
      quiet:[{x:-366,z:146,radius:20},{x:-364,z:120,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(-364.4,123.2)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the crossing at 30 mph.'},
        line:{pause:{kind:'stop',at:p(-365.9,139.5)},lights:'red',when:{actor:'crossing-pedestrian',at:p(-367.6,148.2)},frame:{yaw:0,pitch:30},
          state:'Stopped at the crossing.'},
        clear:{pause:{kind:'stop',at:p(-365.9,139.5)},lights:'red',when:{actor:'crossing-pedestrian',at:p(-362.6,147.7)},frame:{yaw:0,pitch:30},
          state:'Still at the crossing.'}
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
      id:'midfield-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Midfield Way, past the bus stop',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(-391.3,446.6),
      // (The cyclist is set going by the move-off, once the car is stopped.)
      starts:[],
      endAt:p(-474.3,452.2),
      selfCancel:false,
      // The pull-up, and the bus stop behind it.
      quiet:[{x:-470,z:452,radius:34},{x:-415,z:448,radius:24}],
      place:{
        approach:{pause:{kind:'moving',at:p(-415.1,447.8)},frame:{yaw:-15,pitch:28},state:'On Midfield Way, a bus stop just ahead on the left.'},
        stopped:{pause:{kind:'stop',at:p(-474.3,452.2)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','signal-left','signal-right','stop-at-bus-stop','stop-past-bus-stop'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal to pull in',
              message:'Signal left before you pull in, so anyone behind knows you are stopping.'}},
            {kind:'required',id:'place',anyOf:['stop-past-bus-stop'],fault:{level:'serious',heading:'Normal stops',title:'No safe place chosen',
              message:'Choose where to stop before you pull in: on the straight past the bus stop, clear of its markings.'}},
            {kind:'distractor',id:'at-bus-stop',action:'stop-at-bus-stop',fault:{level:'serious',heading:'Normal stops',title:'Stopped at a bus stop',
              message:'Never stop at a bus stop: a bus pulling in would have nowhere to go, and people waiting could not see it coming.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A right signal says you are turning right: to pull in on the left, signal left.'}}
          ],
          accepted:[['mirror-interior','mirror-left','stop-past-bus-stop','signal-left'],['stop-past-bus-stop','mirror-interior','mirror-left','signal-left']],
          next:{then:'stopped'},
          explain:'Choose a place on the straight, past the bus stop; mirrors, then signal left.'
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
      id:'midfield-move-off',
      turn:'right',
      title:'Moving off',
      where:'Midfield Way, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(-474.3,452.2),
      // (Set going as the car stops at the kerb, 100 m behind it.)
      starts:[{actor:'cyclist',at:p(-474.3,452.2),delay:0}],
      endAt:p(-499,453.8),
      // (And the way back to Crittall's Corner kept quiet until the car is there: round the Bostall Road
      // mini-roundabouts, Valley Road, the Midfield Way junction and Sevenoaks Way past Cornwall Drive. In traffic a car
      // coming out of Cornwall Drive met the car on Sevenoaks Way, and the car stood for good at the Midfield Way
      // junction, where the map's two halves of Sevenoaks Way meet at one point.)
      quietUntil:p(-364,54.7),
      quiet:[{x:-470,z:452,radius:40},{x:-410,z:447,radius:30},
        {x:-530,z:456,radius:40},{x:-595,z:460,radius:40},{x:-634,z:443,radius:40},{x:-639,z:378,radius:40},{x:-613,z:350,radius:40},
        {x:-550,z:344,radius:40},{x:-484,z:340,radius:40},{x:-418,z:336,radius:40},{x:-396,z:382,radius:40},{x:-387,z:443,radius:40},
        {x:-358,z:404,radius:40},{x:-363,z:339,radius:40},{x:-367,z:274,radius:40},{x:-373,z:210,radius:40},{x:-374,z:145,radius:40},
        {x:-368,z:82,radius:40}],
      place:{
        check:{pause:{kind:'stop',at:p(-474.3,452.2)},when:{actor:'cyclist',at:p(-459.4,449.4)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(-474.3,452.2)},when:{actor:'cyclist',at:p(-491.8,451.6)},frame:{yaw:-170,pitch:26},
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
              message:'The cyclist had gone by, on along Midfield Way, and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the cyclist had gone by.'
        }
      ]
    },
    {
      id:'ruxley-roundabout',
      turn:'left',
      title:'Roundabout, left turn',
      where:'Edgington Way at the Ruxley Corner roundabout, first exit on to Maidstone Road',
      instruction:'At the roundabout, take the first exit, please.',
      instructAt:p(531.2,-213.5),
      // (Set going as the car comes along Edgington Way, so it comes round whatever held the car up on the way.)
      starts:[{actor:'ruxley-car',at:p(503.3,-204.2),delay:0}],
      endAt:p(563.6,-248.7),
      // The entry, the roundabout's south side and Sandy Lane, where the green car comes from, the exit on to Maidstone
      // Road, and the north side, where the green car goes.
      quiet:[{x:572,z:-220,radius:14},{x:586,z:-200,radius:16},{x:594,z:-176,radius:16},{x:570,z:-240,radius:14},{x:600,z:-246,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(551.2,-216.4)},frame:{yaw:0,pitch:22},state:'Approaching the Ruxley Corner roundabout on Edgington Way.'},
        line:{pause:{kind:'stop',at:p(570.8,-218.8)},when:{actor:'ruxley-car',at:p(588.8,-198.9)},frame:{yaw:-60,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(570.8,-218.8)},when:{actor:'ruxley-car',at:p(593.2,-241.9)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the first exit',
              message:'For the first exit, signal left on the approach, so everyone at the roundabout knows you are leaving at Maidstone Road.'}},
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
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the green car',
              message:'The green car coming round the roundabout from Sandy Lane, on your right, was close, crossing your way out. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the green car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the green car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the green car coming round from Sandy Lane, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the green car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The green car had gone on round the roundabout and nothing more was coming: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the green car had gone on round the roundabout.'
        }
      ]
    },
    {
      id:'centre-right',
      turn:'right',
      title:'Right turn into the test centre',
      where:'Maidstone Road, right into the test centre',
      instruction:'Turn right into the test centre, please.',
      instructAt:p(363,-370.9),
      // (Set going as the car comes along Maidstone Road, so it comes the other way as the car waits to turn.)
      starts:[{actor:'oncoming-car',at:p(336.3,-398.9),delay:0}],
      endAt:p(289.6,-457.1),
      // The way in, Maidstone Road ahead, where the oncoming grey car comes from, and the junction.
      quiet:[{x:292,z:-445,radius:20},{x:258,z:-465,radius:26},{x:222,z:-483,radius:26}],
      place:{
        approach:{pause:{kind:'moving',at:p(314.6,-419.6)},frame:{yaw:0,pitch:20},state:'On Maidstone Road at 30 mph, the test centre\'s way in ahead on the right.'},
        centre:{pause:{kind:'stop',at:p(289.6,-444.2)},when:{actor:'oncoming-car',at:p(250.2,-469.3)},frame:{yaw:0,pitch:32},
          state:'Waiting to turn right into the test centre.'},
        clear:{pause:{kind:'stop',at:p(289.6,-444.2)},when:{actor:'oncoming-car',at:p(317.1,-422.1)},frame:{yaw:-30,pitch:32},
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
            {kind:'unsafe',id:'turned-across',action:'go',fault:{level:'dangerous',heading:'Judgement - crossing',title:'Turned across the oncoming grey car',
              message:'The grey car coming along Maidstone Road from Foots Cray was going ahead, and it has priority over you turning right. It was a few seconds away. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights means only "I am here". Others may read it as an invitation, and nobody should act on it.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the grey car coming the other way was going ahead, and it has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into the way in',
              message:'Before you turn, look into the way in (on your right) for anyone walking across it or a car coming out.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'Nothing more was coming along Maidstone Road: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Check the way in is clear, then turn: nothing more was coming the other way.'
        }
      ]
    }
  ]
},BEFORE));
