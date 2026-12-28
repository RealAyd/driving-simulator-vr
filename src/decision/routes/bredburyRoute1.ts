import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {CYCLIST,LINGARD_CAR,RING_CAR,SRW_CAR} from './bredburyRoute1Paths';

/**
 * Bredbury (Manchester), Ashton Road and Stockport Road West: eight challenges from the test centre on Lingard Lane:
 * left out of the test centre on to Lingard Lane, right at the Ashton Road lights, the first exit at the Bredbury
 * Interchange's north roundabout, ahead at the Lower Bents Lane lights, pulling up and moving off on Stockport Road East,
 * round by George Lane, Berrycroft Lane, Higher Bents Lane and Lower Bents Lane, right at the Ashton Road and Stockport
 * Road West lights, and right back into the test centre. Chosen from the map and the
 * published evidence (content/packs/bredbury-manchester/ROUTES.md). Scene bredbury-manchester-route-1 (OpenStreetMap). A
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

/** One decision before and one after at each challenge (the owner's rule, beforeAfter.ts), the first on the move unless
 * the hazard is in view only at the line, or the moment is set by where the car waits. */
const BEFORE:Record<string,BeforeMerge>={
  // (At the line: the hedge and the units on the corner hide Lingard Lane to the right until there.)
  'leave-test-centre':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-350.7,-437.3)},when:{actor:'lingard-car',at:p(-360.5,-425.4)},frame:{yaw:-70,pitch:40,shift:-4},
    state:'At the end of the way out of the test centre, at the edge of Lingard Lane.'}},
  'lingard-lights':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(-151.7,-455.5)},lights:'red',frame:{yaw:0,pitch:44,shift:-4},
    state:'Approaching the Ashton Road lights. They are red.'}},
  // (At the line: the island hides the traffic coming round off the M60 link road until there.)
  'interchange-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-161.2,-157.8)},when:{actor:'ring-car',at:p(-174.6,-164.9)},frame:{yaw:-50,pitch:40,shift:-4},
    state:'At the give way line of the Bredbury Interchange\'s north roundabout.'}},
  'lower-bents-ahead':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(257.7,282.9)},lights:'red',frame:{yaw:0,pitch:44,shift:-4},
    state:'Approaching the Lower Bents Lane lights. They are red.'}},
  // (In the junction: waiting to turn, with the oncoming car in view.)
  'ashton-lights':{first:'approach',second:'centre',place:{pause:{kind:'moving',at:p(-137,404.1)},when:{actor:'srw-car',at:p(-197.5,435.9)},frame:{yaw:0,pitch:44,shift:-4},
    state:'Approaching the Ashton Road lights on green.'}},
  // (In the road: waiting to turn, with the oncoming car in view.)
  'test-centre-right':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(-335.6,-425.6)},when:{actor:'oncoming-car',at:p(-360.5,-425.4)},frame:{yaw:0,pitch:32,shift:-4},
    state:'Waiting on Lingard Lane to turn right into the test centre.'}}
};

export const BREDBURY_ROUTE_1:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'bredbury-manchester-1',
  title:'Bredbury (Manchester): Ashton Road and Stockport Road West',
  scene:'bredbury-manchester-route-1',
  briefing:'Bredbury (Manchester), Ashton Road and Stockport Road West: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:-405.3,z:-598.9,headingDeg:170},
  // The car park and the test centre's service road, Lingard Lane east, Ashton Road south through the Bredbury
  // Interchange's north roundabout, Stockport Road West and Stockport Road East east, right at the Hyde Road lights on to
  // George Lane, George Lane south, Berrycroft Lane west, Higher Bents Lane and Lower Bents Lane north-west, Stockport Road
  // West west, Ashton Road north through the roundabout, Lingard Lane west and back up the service road.
  through:pts([[-232.2,-445.3],[-185.7,-55.7],[-165.8,334.0],[-33.2,356.2],[199.0,311.7],[611.4,141.4],[881.4,74.5],[1107.7,259.2],[1212.2,648.4],[1035.4,1009.5],[878.0,927.5],[822.1,749.2],[520,491],[-99.5,378.5],[-186,40],[-119.4,-334.0],[-265.3,-434.1],[-396.0,-562.2]]),
  // Pulled in 0.5 m on Stockport Road East (no side roads along this stretch, and room for the cyclist to pass), and eased
  // 0.6 m right at the left turn off Lingard Lane into the service road: the line cut the corner's kerb.
  // (Well to its own side where Stockport Road West's two halves join: whoever waits there coming the other way was touched.)
  shifts:[{from:p(116.5,322.4),to:p(125.2,319.7),left:.7,ease:7},{from:p(696.3,117.1),to:p(725.3,109.4),left:.5},{from:p(-119.8,-450),to:p(-126.6,-456),left:-.6},
    // (Wide into the sharp right turn at the Ashton Road lights: from the middle of its lane the car ran on over the far kerb.)
    {from:p(-157.7,415.3),to:p(-160.6,415.9),left:.7}],
  actors:[
    {id:'lingard-car',name:'white car',colour:'#e5e7eb',speed:9,path:pts(LINGARD_CAR)},
    {id:'ring-car',name:'black car',colour:'#1f2328',speed:8,path:pts(RING_CAR)},
    // Along Stockport Road East from behind the car at the kerb, out round it, and on east.
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    {id:'srw-car',name:'red car',colour:'#dc2626',speed:8,path:pts(SRW_CAR)},
    {id:'oncoming-car',name:'silver car',colour:'#9ca3af',speed:9,path:pts(LINGARD_CAR)}
  ],
  challenges:[
    {
      id:'leave-test-centre',
      turn:'left',
      title:'Leaving the test centre: emerging, left turn',
      where:'The way out of the test centre, left on to Lingard Lane',
      instruction:'When you\'re ready, drive out of the test centre and turn left, please.',
      // (The start of the car's planned line.)
      instructAt:p(-404.6,-599),
      // (Set going as the car moves off, so it comes along Lingard Lane as the car reaches the end.)
      starts:[{actor:'lingard-car',at:p(-404.6,-599),delay:0}],
      endAt:p(-310,-432.6),
      // The end of the way out, Lingard Lane to the right, where the white car comes from, and ahead, where it goes.
      quiet:[{x:-348,z:-432,radius:14},{x:-372,z:-422,radius:28},{x:-312,z:-432,radius:24}],
      place:{
        approach:{pause:{kind:'moving',at:p(-352.9,-444)},frame:{yaw:0,pitch:22},state:'Driving out of the test centre.'},
        line:{pause:{kind:'stop',at:p(-350.7,-437.3)},when:{actor:'lingard-car',at:p(-360.5,-425.4)},frame:{yaw:-70,pitch:26},state:'At the edge of Lingard Lane.'},
        clear:{pause:{kind:'stop',at:p(-350.7,-437.3)},when:{actor:'lingard-car',at:p(-301.3,-434.5)},frame:{yaw:-20,pitch:26},state:'Still at the edge of Lingard Lane.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left as you come to the end, so the drivers on Lingard Lane know where you are going.'}},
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
              message:'Look right first: the traffic in the near lane of Lingard Lane, the lane you join, comes from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the white car',
              message:'The white car coming along Lingard Lane from the right was close, in the lane you were joining. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the white car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the white car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the white car coming along Lingard Lane from the right was close, in the lane you join.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the white car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: traffic coming along Lingard Lane the other way, and anyone crossing the way out.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The white car had gone by and Lingard Lane was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the white car had gone by and Lingard Lane was clear.'
        }
      ]
    },
    {
      id:'lingard-lights',
      turn:'right',
      title:'Traffic lights, emerging right',
      where:'Lingard Lane, right at the Ashton Road lights',
      instruction:'At the traffic lights, turn right, please.',
      instructAt:p(-226,-445.4),
      starts:[],
      lights:p(-127.9,-457.4),lightsAll:true,
      endAt:p(-116.4,-423),
      // The junction, and Ashton Road both ways, whose traffic crosses in front.
      quiet:[{x:-120,z:-458,radius:24},{x:-118,z:-500,radius:22},{x:-118,z:-425,radius:20}],
      place:{
        approach:{pause:{kind:'moving',at:p(-151.7,-455.5)},lights:'red',frame:{yaw:0,pitch:22},state:'Approaching the lights at the end of Lingard Lane.'},
        line:{pause:{kind:'stop',at:p(-133.4,-458.3)},lights:'red',frame:{yaw:0,pitch:28},state:'Stopped at the stop line.'},
        clear:{pause:{kind:'stop',at:p(-133.4,-458.3)},lights:'red',frame:{yaw:-20,pitch:30},state:'At the stop line. The lights have turned green.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left','speed-up'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right on the approach to the lights, so the traffic behind knows where you are going.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Sped up at a red light',
              message:'The lights were red. Slow down to stop at the line.'}}
          ],
          accepted:[['mirror-interior','mirror-right','signal-right'],['mirror-right','mirror-interior','signal-right']],
          next:{then:'line'},
          explain:'Interior and right mirrors, then signal right, ready to stop at the red light.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['look-left','look-right','mirror-right'],
          rules:[
            {kind:'unsafe',id:'red-light',action:'go',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Went through a red light',
              message:'The lights were red, with Ashton Road traffic crossing in front. The examiner had to stop the car.'}}
          ],
          accepted:[['give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait at the line: the lights were red.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['mirror-right'],
          rules:[
            {kind:'required',id:'check-junction',anyOf:['look-left','look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check before turning',
              message:'Green means go only if the way is clear. Look both ways along Ashton Road for anyone late through the lights before you turn.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited at a green light',
              message:'The lights were green and the junction was clear: this was the time to go.'}}
          ],
          accepted:[['look-left','look-right','go'],['look-right','look-left','go'],['look-left','look-right','mirror-right','go']],
          next:{go:'done'},
          explain:'Look both ways along Ashton Road, then turn right: the lights were green and the way was clear.'
        }
      ]
    },
    {
      id:'interchange-roundabout',
      turn:'left',
      title:'Roundabout, left turn',
      where:'Ashton Road at the Bredbury Interchange\'s north roundabout, first exit, on down Ashton Road',
      instruction:'At the roundabout, take the first exit, please.',
      instructAt:p(-133.9,-262.1),
      // (Set going as the car comes down Ashton Road, so it comes round whatever held the car up.)
      starts:[{actor:'ring-car',at:p(-133.9,-262.1),delay:0}],
      endAt:p(-165.7,-90.2),
      // The entry, the roundabout's north side, where the black car comes round off the M60 link road, and Ashton Road
      // south, where it and the car go.
      quiet:[{x:-160,z:-165,radius:12},{x:-178,z:-166,radius:16},{x:-200,z:-150,radius:18},{x:-164,z:-110,radius:20}],
      place:{
        approach:{pause:{kind:'moving',at:p(-149.9,-186.1)},frame:{yaw:0,pitch:22},state:'On Ashton Road, the roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(-161.2,-157.8)},when:{actor:'ring-car',at:p(-174.6,-164.9)},frame:{yaw:-50,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-161.2,-157.8)},when:{actor:'ring-car',at:p(-164.4,-104.6)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the first exit',
              message:'Signal left on the way in: you are taking the first exit, on down Ashton Road.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up into the roundabout',
              message:'Approach a roundabout at a speed you can stop from at the line: traffic was coming round from the right.'}}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left'],['mirror-left','mirror-interior','signal-left']],
          next:{then:'line'},
          explain:'Interior and left mirrors, then signal left: the first exit is Ashton Road south.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a roundabout you give way to traffic coming round from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the black car',
              message:'The black car coming round the roundabout off the M60 link road, on your right, was close, crossing your way in. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the black car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the black car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the black car coming round off the M60 link road, on your right, was close.'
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
          explain:'Look right again, then go: the black car had gone round ahead of you, off down Ashton Road.'
        }
      ]
    },
    {
      id:'lower-bents-ahead',
      title:'Traffic lights, ahead',
      where:'Stockport Road West at the Lower Bents Lane lights, ahead on to Stockport Road East',
      instruction:'At the traffic lights, follow the road ahead, please.',
      instructAt:p(161.3,309.7),
      starts:[],
      lights:p(305.6,271.3),
      endAt:p(343.1,254.9),
      // The junction, Stockport Road East ahead, and Lower Bents Lane, whose traffic crosses in front.
      quiet:[{x:315,z:270,radius:22},{x:350,z:255,radius:24},{x:330,z:290,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(257.7,282.9)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the lights.'},
        line:{pause:{kind:'stop',at:p(301,270.8)},lights:'red',frame:{yaw:0,pitch:28},state:'Stopped at the stop line.'},
        clear:{pause:{kind:'stop',at:p(301,270.8)},lights:'red',frame:{yaw:0,pitch:28},state:'At the stop line. The lights have turned green.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','slow-down','speed-up','signal-right','horn'],
          neutral:['mirror-left','mirror-right'],
          rules:[
            {kind:'before',id:'mirror-before-slowing',action:'slow-down',needs:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'Slowed before the mirror',
              message:'Check the interior mirror before you slow down: you need to know how close the traffic behind is.'}},
            {kind:'required',id:'no-slowing',anyOf:['slow-down','give-way'],fault:{level:'serious',heading:'Response to signals - traffic lights',title:'Did not slow for the red light',
              message:'The lights were red. Slow down in good time to stop at the line.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Sped up at a red light',
              message:'The lights were red. Speeding up to get through puts the traffic coming out of Lower Bents Lane, and anyone crossing, at risk.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for a turn you are not making',
              message:'You are going ahead: a right signal says you are turning into Lower Bents Lane.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['mirror-interior','slow-down'],['mirror-interior','mirror-left','slow-down']],
          next:{then:'line'},
          explain:'Interior mirror, then slow down: the lights were red.'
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
              message:'Green means go only if the way is clear. Look across the junction for anyone late through the lights, or still crossing, before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited at a green light',
              message:'The lights were green and the junction was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look across the junction both ways, then go: the lights were green and the way was clear.'
        }
      ]
    },
    {
      id:'sre-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Stockport Road East',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(609.3,140.2),
      // (The cyclist is set going by the move-off, once the car is stopped.)
      starts:[],
      endAt:p(725.3,109.4),
      selfCancel:false,
      // The pull-up, and the stretch of Stockport Road East behind it.
      quiet:[{x:725,z:109,radius:34},{x:690,z:119,radius:30}],
      place:{
        approach:{pause:{kind:'moving',at:p(677,122.3)},frame:{yaw:-15,pitch:28},state:'On Stockport Road East.'},
        stopped:{pause:{kind:'stop',at:p(725.3,109.4)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
      id:'sre-move-off',
      turn:'right',
      title:'Moving off',
      where:'Stockport Road East, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(725.3,109.4),
      // (Set going as the car stops at the kerb, about 110 m behind it.)
      starts:[{actor:'cyclist',at:p(725.3,109.4),delay:0}],
      endAt:p(739.9,105.8),
      quiet:[{x:725,z:109,radius:40},{x:690,z:119,radius:30}],
      place:{
        check:{pause:{kind:'stop',at:p(725.3,109.4)},when:{actor:'cyclist',at:p(702.9,115.8)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(725.3,109.4)},when:{actor:'cyclist',at:p(740.9,107.0)},frame:{yaw:-170,pitch:26},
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
              message:'The cyclist had gone by, on along Stockport Road East, and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the cyclist had gone by.'
        }
      ]
    },
    {
      id:'ashton-lights',
      turn:'right',
      title:'Traffic lights, right turn',
      where:'Stockport Road West at the Ashton Road lights, right on to Ashton Road',
      instruction:'At the traffic lights, turn right, please.',
      instructAt:p(-8,356),
      // (Set going as the car comes up to the lights. Asked about 42 m short of where the two would meet, it is still 6 m short of there as the car
      // stops in the junction to wait.)
      starts:[{actor:'srw-car',at:p(-33,364.3),delay:0}],
      lights:p(-145.8,409.2),lightsAll:true,
      endAt:p(-174.1,359.7),
      // (And Ashton Road north to the Bredbury Interchange, kept clear until the car is round its north roundabout: in
      // traffic, the car and cars coming south stood face to face on the short stretch where Ashton Road is one
      // carriageway, until the drive ran out.)
      quietUntil:p(-183.1,-173.2),
      // The junction, Stockport Road West ahead, where the red car comes from, Stockport Road West behind the car, where it
      // goes (past the reservation tip, where its way and the way west meet on one point), and Ashton Road; then Ashton
      // Road's single-carriageway stretch below the Interchange.
      quiet:[{x:-8,z:356,radius:26},{x:-160,z:410,radius:22},{x:-195,z:430,radius:30},{x:-130,z:395,radius:26},{x:-97,z:382,radius:14},{x:-172,z:375,radius:20},
        {x:-180,z:5,radius:25},{x:-179,z:-35,radius:25},{x:-186,z:-80,radius:22}],
      place:{
        approach:{pause:{kind:'moving',at:p(-103.6,385)},frame:{yaw:0,pitch:20},state:'Approaching the Ashton Road lights on green.'},
        centre:{pause:{kind:'stop',at:p(-154.2,413.2)},when:{actor:'srw-car',at:p(-181.6,423.2)},frame:{yaw:0,pitch:32},
          state:'Waiting in the junction to turn right.'},
        clear:{pause:{kind:'stop',at:p(-154.2,413.2)},when:{actor:'srw-car',at:p(-132,391.9)},frame:{yaw:30,pitch:32},
          state:'Still waiting in the junction. The lights are green.'}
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
              message:'The red car coming along Stockport Road West opposite, going straight over on its green, was a few seconds away, and it has priority over you turning right. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights means only "I am here". Others may read it as an invitation, and nobody should act on it.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the red car coming along Stockport Road West opposite was going straight over, and it has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Ashton Road',
              message:'Before you turn, look into the road you are turning into (on your right): someone may be on its crossing.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'Nothing more was coming along Stockport Road West and the lights were still green: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Check Ashton Road is clear to turn into, then go: nothing more was coming the other way.'
        }
      ]
    },
    {
      id:'test-centre-right',
      turn:'right',
      title:'Right turn across oncoming traffic',
      where:'Lingard Lane, right into the test centre',
      instruction:'Turn right into the test centre, please.',
      instructAt:p(-190.2,-447.2),
      // (Set going as the car turns into Lingard Lane, so it is there whatever held the car up on the way.)
      starts:[{actor:'oncoming-car',at:p(-190.2,-447.2),delay:0}],
      endAt:p(-359.4,-458.3),
      // The way in, Lingard Lane ahead, where the silver car comes from, and behind the car, where it goes.
      quiet:[{x:-342,z:-428,radius:16},{x:-372,z:-423,radius:26},{x:-300,z:-434,radius:24}],
      place:{
        approach:{pause:{kind:'moving',at:p(-224.9,-442.3)},frame:{yaw:0,pitch:20},state:'On Lingard Lane.'},
        centre:{pause:{kind:'stop',at:p(-335.6,-425.6)},when:{actor:'oncoming-car',at:p(-360.5,-425.4)},frame:{yaw:0,pitch:32},
          state:'Waiting to turn right into the test centre.'},
        clear:{pause:{kind:'stop',at:p(-335.6,-425.6)},when:{actor:'oncoming-car',at:p(-301.3,-434.5)},frame:{yaw:-40,pitch:32},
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
              message:'The silver car coming along Lingard Lane towards you was a few seconds away, and turning right you give way to it. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights means only "I am here". Others may read it as an invitation, and nobody should act on it.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the silver car coming along Lingard Lane towards you has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into the way in',
              message:'Before you turn, look into the way in (on your right): someone may be walking across it.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The silver car had gone by and nothing more was coming along Lingard Lane: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go'],['look-right','look-left','go']],
          next:{go:'done'},
          explain:'Look into the way in, then go: the silver car had gone by.'
        }
      ]
    }
  ]
},BEFORE));
