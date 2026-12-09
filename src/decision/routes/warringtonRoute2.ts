import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {FISHER_CAR,LEAVE_CAR,PASS_CAR,RING_CAR,SCHOOL_CAR} from './warringtonRoute2Paths';

/**
 * Warrington route 2, Long Lane and Poplars Avenue: eight challenges from the test centre off Capesthorne Road, right
 * out of the test centre on to Capesthorne Road, right out of School Road on to Long Lane, right off Long Lane into
 * Fisher Avenue across the oncoming traffic, right (third exit) at the Northway roundabout on to Howson Road, pulling up
 * and moving off on Howson Road, the zebra crossing on Poplars Avenue, the signal crossing by Poplars Island, and home by
 * the Poplars Island roundabout to Capesthorne Road. Chosen from the map and the published evidence
 * (content/packs/warrington/ROUTES.md). Scene warrington-route-2 (OpenStreetMap). A practice route, not a confirmed test
 * route.
 */
const pts=(a:readonly (readonly number[])[]):Vec2[]=>a.map(([x,z])=>({x:x!,z:z!}));
const p=(x:number,z:number):Vec2=>({x,z});

const MIRRORS_FIRST:Fault={level:'minor',heading:'Use of mirrors - signalling',title:'Signalled before the mirrors',
  message:'Mirrors first, then signal: you need to know who your signal is for.'};
const HORN:Fault={level:'feedback',heading:'Use of horn',title:'Horn not needed',
  message:'Use the horn only to warn others of your presence when they may not have seen you.'};
const WRONG_RIGHT:Fault={level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
  message:'You are turning right: a left signal tells everyone you are going the other way.'};
const PED_HORN:Fault={level:'serious',heading:'Use of horn',title:'Horn at a pedestrian',
  message:'Never sound the horn at someone crossing: it can startle them in the road.'};

/** One decision before and one after at each challenge (the owner's rule, beforeAfter.ts), the first on the move unless
 * the hazard is in view only at the line, or the moment is set by where the car waits. */
const BEFORE:Record<string,BeforeMerge>={
  // (At the line: the houses on the corner hide Long Lane to the right until there.)
  'school-emerge':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(197.93,313.36)},when:{actor:'school-car',at:p(168.2,303.3)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the end of School Road.'}},
  // (In the junction: traffic coming along Long Lane, not the map, sets when the car gets there.)
  'fisher-right':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(-275.71,251.55)},when:{actor:'fisher-car',at:p(-310.8,243)},frame:{yaw:0,pitch:40,shift:-4},
    state:'Waiting on Long Lane to turn right into Fisher Avenue.'}},
  // (At the line: the black car is in view coming round only from there.)
  'northway-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-238.23,-280.14)},when:{actor:'ring-car',at:p(-241,-310.9)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line of the Northway roundabout.'}},
  'poplars-zebra':{first:'approach',second:'zebra',place:{pause:{kind:'moving',at:p(178.22,-578.82)},when:{actor:'zebra-pedestrian',at:p(197.1,-564.2)},panel:'right',frame:{yaw:0,pitch:44,shift:4},
    state:'On Poplars Avenue, the zebra crossing just ahead.'}},
  'poplars-crossing':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(595.79,-96.1)},lights:'red',when:{actor:'crossing-pedestrian',at:p(616.3,-73.5)},panel:'right',frame:{yaw:0,pitch:50,shift:4},
    state:'Approaching the crossing. The lights are red.'}}
};

export const WARRINGTON_ROUTE_2:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'warrington-2',
  title:'Warrington: Long Lane and Poplars Avenue',
  scene:'warrington-route-2',
  briefing:'Warrington, Long Lane and Poplars Avenue: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:457.42,z:44.24,headingDeg:149.25},
  // The test centre's car park and way out, Capesthorne Road, Povey Road, School Road, Long Lane through the Beatty
  // Avenue lights and the signal crossing, Fisher Avenue, Sandy Lane, the Northway roundabout, Howson Road, Poplars
  // Avenue, the Poplars Island roundabout and Capesthorne Road towards the test centre. (It finishes there, as route 1
  // does: the planner runs a route on 80 m past its last junction, and a turn into the car park would pass the start.)
  through:pts([[213.7,259.8],[-131,267.7],[-265,71],[-20,-530],[140,-610],[530.1,-175.6],[579.4,8.9]]),
  // Pulled in to the kerb on Howson Road, between the cars parked along it.
  shifts:[{from:p(-103.39,-456.36),to:p(-93.46,-467.6),left:.5}],
  actors:[
    {id:'leave-car',name:'blue car',colour:'#2563eb',speed:8,path:pts(LEAVE_CAR)},
    {id:'school-car',name:'orange car',colour:'#cc5a14',speed:10,path:pts(SCHOOL_CAR)},
    {id:'fisher-car',name:'white van',colour:'#e5e7eb',speed:10,path:pts(FISHER_CAR)},
    {id:'ring-car',name:'black car',colour:'#1f2328',speed:8,path:pts(RING_CAR)},
    // Behind the car along Howson Road, to its pull-up, out round it and on.
    {id:'pass-car',name:'grey car',colour:'#555b63',speed:8,yields:true,path:pts(PASS_CAR)},
    // Waiting at the Poplars Avenue zebra on the left, then across in front of the car.
    {id:'zebra-pedestrian',name:'pedestrian',colour:'#7c2d12',speed:1.3,kind:'pedestrian',waits:true,path:pts([[197.8,-564.9],[189.2,-556.5]])},
    // Across the signal crossing by Poplars Island, from the left, on the red.
    {id:'crossing-pedestrian',name:'pedestrian',colour:'#1d4ed8',speed:1.3,kind:'pedestrian',waits:true,path:pts([[617.2,-74],[607,-67.8]])}
  ],
  challenges:[
    {
      id:'leave-test-centre',
      turn:'right',
      title:'Leaving the test centre',
      where:'The test centre\'s way out, right on to Capesthorne Road',
      instruction:'When you\'re ready, drive out of the test centre and turn right, please.',
      instructAt:p(457.42,44.24),
      starts:[{actor:'leave-car',at:p(457.42,44.24),delay:0}],
      endAt:p(442.9,87.68),
      // The way out, Capesthorne Road to the left, where the blue car comes from, and to the right, where it goes.
      quiet:[{x:470,z:68,radius:16},{x:505,z:48,radius:28},{x:440,z:90,radius:24}],
      place:{
        line:{pause:{kind:'stop',at:p(467.98,64.29)},when:{actor:'leave-car',at:p(507.3,49.7)},frame:{yaw:70,pitch:32},
          state:'At the end of the test centre\'s way out, at the edge of Capesthorne Road.'},
        clear:{pause:{kind:'stop',at:p(467.98,64.29)},when:{actor:'leave-car',at:p(440.1,89.3)},frame:{yaw:-30,pitch:32},
          state:'Still at the edge of Capesthorne Road.'}
      },
      stages:[
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','mirror-right','signal-right','signal-left','give-way','go'],
          neutral:['look-right','mirror-interior','mirror-right'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-left'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking left',
              message:'Look left as well as right: turning right, you join the far lane of Capesthorne Road, and its traffic comes from the left.'}},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right so the drivers on Capesthorne Road know what you are doing.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the blue car',
              message:'The blue car coming down Capesthorne Road from the left, from Poplars Island, was a few seconds away, in the lane you were joining. Wait for it to pass. The examiner had to stop the car.'}}
          ],
          accepted:[['look-right','look-left','signal-right','give-way'],['signal-right','look-right','look-left','give-way'],['look-left','look-right','signal-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Signal right, look both ways and wait: the blue car coming down Capesthorne Road from the left was close, in the lane you were joining.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look right',
              message:'Look right before you go: turning right, you cross the near lane of Capesthorne Road, and its traffic comes from the right.'}},
            {kind:'required',id:'fresh-look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look left',
              message:'Your last look left was before the blue car came by. Look left again just before you go: another may be behind it.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The blue car had passed and Capesthorne Road was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the blue car had passed and Capesthorne Road was clear.'
        }
      ]
    },
    {
      id:'school-emerge',
      turn:'right',
      title:'Emerging, right turn',
      where:'School Road, right on to Long Lane',
      instruction:'At the end of the road, turn right, please.',
      instructAt:p(214.28,263.77),
      // (Set going as the car comes down School Road, so it is there whatever traffic held the car up on the way.)
      starts:[{actor:'school-car',at:p(214.28,263.77),delay:0}],
      endAt:p(158.57,305.65),
      // The junction, Long Lane to the right, where the orange car comes from, and School Road south, where it goes.
      quiet:[{x:190,z:316,radius:18},{x:160,z:304,radius:30},{x:198,z:345,radius:24}],
      place:{
        approach:{pause:{kind:'moving',at:p(209.62,292.96)},frame:{yaw:0,pitch:22},state:'Approaching the end of School Road at 20 mph.'},
        line:{pause:{kind:'stop',at:p(197.93,313.36)},when:{actor:'school-car',at:p(168.2,303.3)},frame:{yaw:-60,pitch:26},state:'At the end of School Road.'},
        clear:{pause:{kind:'stop',at:p(197.93,313.36)},when:{actor:'school-car',at:p(200.1,347.4)},frame:{yaw:-20,pitch:26},state:'Still at the end of School Road.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right on the approach, so the traffic on Long Lane knows where you are going.'}},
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
              message:'Look right first: the traffic in the near lane of Long Lane, which you cross, comes from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the orange car',
              message:'The orange car coming along Long Lane from the right, round the bend towards you, was close, in the lane you were crossing. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the orange car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the orange car\'s way.'}}
          ],
          accepted:[['look-right','look-left','give-way'],['look-left','look-right','give-way'],['look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the orange car coming along Long Lane from the right was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the orange car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: turning right, you join the far lane, and its traffic comes up School Road from the left.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The orange car had gone by and Long Lane was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the orange car had gone by and Long Lane was clear.'
        }
      ]
    },
    {
      id:'fisher-right',
      turn:'right',
      title:'Turning right, oncoming traffic',
      where:'Long Lane, right into Fisher Avenue',
      instruction:'Take the next road on the right, please.',
      instructAt:p(-180.52,263.34),
      // (Set going as the car comes along Long Lane, so it is there whatever traffic held the car up on the way.)
      starts:[{actor:'fisher-car',at:p(-180.52,263.34),delay:0}],
      // (The signal crossing just before Fisher Avenue held green while the turn is in hand.)
      lights:p(-249.3,253.1),
      endAt:p(-282.35,219.19),
      // The junction, Long Lane ahead, where the white van comes from, and the mouth of Fisher Avenue.
      quiet:[{x:-282,z:250,radius:18},{x:-320,z:242,radius:32},{x:-284,z:230,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(-225.13,257.77)},frame:{yaw:0,pitch:20},state:'On Long Lane at 30 mph, Fisher Avenue ahead on the right.'},
        centre:{pause:{kind:'stop',at:p(-275.71,251.55)},when:{actor:'fisher-car',at:p(-310.8,243)},frame:{yaw:0,pitch:32},
          state:'Waiting to turn right into Fisher Avenue.'},
        clear:{pause:{kind:'stop',at:p(-275.71,251.55)},when:{actor:'fisher-car',at:p(-240.1,252.4)},frame:{yaw:30,pitch:32},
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
              message:'Move to just left of the middle of the road to turn right: traffic behind can pass on your left.'}},
            {kind:'before',id:'signal-before-position',action:'position-right',needs:['signal-right'],fault:{level:'minor',heading:'Signals - timed',title:'Moved over before signalling',
              message:'Mirrors, signal, then position: signal before you move over.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT}
          ],
          accepted:[['mirror-interior','mirror-right','signal-right','position-right'],['mirror-right','mirror-interior','signal-right','position-right']],
          next:{then:'centre'},
          explain:'Interior and right mirrors, then signal right.'
        },
        {
          id:'centre',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-right','give-way','go','flash-lights'],
          neutral:['look-right','look-left','mirror-right'],
          rules:[
            {kind:'unsafe',id:'turned-across',action:'go',fault:{level:'dangerous',heading:'Judgement - crossing',title:'Turned across the white van',
              message:'Turning right, you give way to traffic coming the other way. The white van coming along Long Lane, going ahead past Fisher Avenue, was a few seconds away. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights means only "I am here". Others may read it as an invitation, and nobody should act on it.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the white van coming along Long Lane the other way was going ahead, and it has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Fisher Avenue',
              message:'Before you turn, look into the road you are turning into (on your right): someone may be crossing it.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'Nothing more was coming the other way: this was the time to turn.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','go']],
          next:{go:'done'},
          explain:'Look along Long Lane and into Fisher Avenue, then go: nothing more was coming the other way.'
        }
      ]
    },
    {
      id:'northway-roundabout',
      turn:'right',
      title:'Roundabout, turn right',
      where:'Sandy Lane at the Northway roundabout, right (third exit) on to Howson Road',
      instruction:'At the roundabout, turn right, the third exit, please.',
      instructAt:p(-214.67,-259.39),
      // (Set going as the direction is given, from Howson Road: paced to come round as the car stops at the line,
      // whatever traffic held the car up on the way.)
      starts:[{actor:'ring-car',at:p(-214.67,-259.39),delay:0}],
      endAt:p(-223.76,-335.28),
      // The entry, the roundabout's east side, where the black car comes round from Howson Road, and Howson Road, where
      // the car leaves.
      quiet:[{x:-240,z:-282,radius:12},{x:-261,z:-299,radius:28},{x:-225,z:-335,radius:24}],
      place:{
        approach:{pause:{kind:'moving',at:p(-227.12,-271.82)},frame:{yaw:0,pitch:22},state:'Approaching the Northway roundabout at 20 mph.'},
        line:{pause:{kind:'stop',at:p(-238.23,-280.14)},when:{actor:'ring-car',at:p(-241,-310.9)},frame:{yaw:-70,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-238.23,-280.14)},when:{actor:'ring-car',at:p(-262.3,-263.1)},frame:{yaw:-40,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left','speed-up'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Turning right at a roundabout, signal right on the approach, so the traffic round it knows you are not leaving at Northway or Sandy Lane.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up into the roundabout',
              message:'Approach a roundabout at a speed you can stop from at the line: traffic was coming round from the right.'}}
          ],
          accepted:[['mirror-interior','mirror-right','signal-right'],['mirror-right','mirror-interior','signal-right']],
          next:{then:'line'},
          explain:'Interior and right mirrors, then signal right for the third exit.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a roundabout you give way to traffic coming round from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the black car',
              message:'The black car coming round the roundabout from Howson Road, on your right, was close and crossing your way in. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the black car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the black car\'s way.'}}
          ],
          accepted:[['look-right','look-left','give-way'],['look-left','look-right','give-way'],['look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the black car coming round from Howson Road, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-right','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the black car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The black car had gone on round to Northway and nothing more was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','mirror-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the black car had gone on round.'
        }
      ]
    },
    {
      id:'howson-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Howson Road, between the parked cars',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(-121.02,-435.96),
      starts:[{actor:'pass-car',at:p(-121.02,-435.96),delay:0}],
      endAt:p(-93.8,-467.9),
      selfCancel:false,
      quiet:[{x:-94,z:-468,radius:34}],
      place:{
        approach:{pause:{kind:'moving',at:p(-109.27,-449.56)},frame:{yaw:15,pitch:28},state:'On Howson Road at 20 mph, cars parked along the kerb, a car behind.'},
        stopped:{pause:{kind:'stop',at:p(-93.8,-467.9)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','signal-left','signal-right','stop-at-junction','stop-past-junction'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:{level:'serious',heading:'Use of mirrors - signalling',title:'Signalled before checking behind',
              message:'The grey car was behind. Check the mirrors before you signal and slow down, so you know how much warning it needs.'}},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal to pull in',
              message:'Signal left before you pull in, so the grey car behind knows you are stopping.'}},
            {kind:'required',id:'place',anyOf:['stop-past-junction'],fault:{level:'serious',heading:'Normal stops',title:'No safe place chosen',
              message:'Choose where to stop before you pull in: a gap at the kerb clear of the parked cars and of the side roads.'}},
            {kind:'distractor',id:'at-junction',action:'stop-at-junction',fault:{level:'serious',heading:'Normal stops',title:'Stopped at a junction',
              message:'Never stop within 10 metres of a junction: drivers turning in could not see past you.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A right signal says you are turning right: to pull in on the left, signal left.'}}
          ],
          accepted:[['mirror-interior','mirror-left','stop-past-junction','signal-left'],['stop-past-junction','mirror-interior','mirror-left','signal-left']],
          next:{then:'stopped'},
          explain:'Choose a gap at the kerb clear of the parked cars and the side roads; mirrors (the grey car was behind), then signal left.'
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
              message:'Cancel the signal once you have stopped: left on, the grey car behind may wait, thinking you are about to turn.'}},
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
      id:'howson-move-off',
      turn:'right',
      title:'Moving off',
      where:'Howson Road, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(-93.8,-467.9),
      // (Also here, for practising this challenge on its own.)
      starts:[{actor:'pass-car',at:p(-121.02,-435.96),delay:0}],
      endAt:p(-37.43,-530.16),
      // (And Howson Road, narrow with cars parked along it, kept quiet all the way to Poplars Avenue: with traffic, one
      // coming the other way met the car face to face between the parked cars.)
      quietUntil:p(82,-669),
      quiet:[{x:-94,z:-468,radius:50},{x:-45,z:-525,radius:40},{x:5,z:-583,radius:40},{x:50,z:-635,radius:40},{x:85,z:-668,radius:30}],
      place:{
        check:{pause:{kind:'stop',at:p(-93.8,-467.9)},when:{actor:'pass-car',at:p(-105.9,-450.6)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(-93.8,-467.9)},when:{actor:'pass-car',at:p(-70.6,-491.5)},frame:{yaw:-170,pitch:26},
          state:'Still at the kerb.'}
      },
      stages:[
        {
          id:'check',safe:'wait',go:'go',wait:'give-way',
          buttons:['mirror-interior','mirror-right','blind-spot-right','signal-right','signal-left','give-way','go'],
          neutral:['signal-right'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['mirror-interior','mirror-right','blind-spot-right'],any:true,fault:{level:'minor',heading:'Move off - safety',title:'Waited without looking',
              message:'Waiting was right, but check the mirrors first so you know what you are waiting for.'}},
            {kind:'unsafe',id:'pulled-into-car',action:'go',fault:{level:'dangerous',heading:'Move off - safety',title:'Moved off in front of the grey car',
              message:'The grey car was just behind you, coming past. Let it go by before you move off. The examiner had to stop the car.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'You are moving off to the right, away from the kerb: a left signal misleads the grey car behind.'}}
          ],
          accepted:[['mirror-interior','mirror-right','give-way'],['mirror-interior','mirror-right','blind-spot-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Mirrors, then wait: the grey car was coming past.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['mirror-interior','mirror-right','blind-spot-right','signal-right','give-way','go'],
          neutral:['mirror-interior','signal-right'],
          rules:[
            {kind:'required',id:'fresh-blind-spot',anyOf:['blind-spot-right'],when:'go',fault:{level:'serious',heading:'Move off - safety',title:'No blind spot check before moving off',
              message:'Look over your right shoulder just before you move off: a cyclist or motorcyclist can be there, out of the mirror\'s view.'}},
            {kind:'before',id:'mirror-first',action:'go',needs:['mirror-right'],fault:{level:'minor',heading:'Move off - safety',title:'No right mirror',
              message:'Check the right mirror as well as your blind spot before moving off.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe chance to move off',
              message:'The grey car had gone by along Howson Road and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the grey car had gone by.'
        }
      ]
    },
    {
      id:'poplars-zebra',
      title:'Zebra crossing',
      where:'Poplars Avenue, the zebra crossing',
      instruction:'Follow the road ahead, please.',
      instructAt:p(109.27,-645.68),
      starts:[{actor:'zebra-pedestrian',at:p(109.27,-645.68),delay:0}],
      endAt:p(215.27,-539.44),
      quiet:[{x:193,z:-561,radius:26}],
      place:{
        approach:{pause:{kind:'moving',at:p(178.22,-578.82)},frame:{yaw:0,pitch:22},state:'On Poplars Avenue at 30 mph, the zebra crossing ahead.'},
        zebra:{pause:{kind:'stop',at:p(190.7,-565.81)},when:{actor:'zebra-pedestrian',at:p(193.5,-560.7)},frame:{yaw:0,pitch:30},
          state:'Stopped at the zebra crossing.'},
        clear:{pause:{kind:'stop',at:p(190.7,-565.81)},when:{actor:'zebra-pedestrian',at:p(189.2,-556.5)},frame:{yaw:0,pitch:30},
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
              message:'The pedestrian was across the road and on to the far kerb: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look both ways along the crossing, then go: the pedestrian was across.'
        }
      ]
    },
    {
      id:'poplars-crossing',
      title:'Pedestrian crossing',
      where:'Poplars Avenue, the signal crossing by Poplars Island',
      instruction:'Follow the road ahead, please.',
      instructAt:p(581.73,-115.15),
      starts:[{actor:'crossing-pedestrian',at:p(581.73,-115.15),delay:0}],
      lights:p(609.6,-74.4),
      endAt:p(632.53,-49.98),
      quiet:[{x:612,z:-71,radius:26},{x:595,z:-96,radius:20}],
      place:{
        approach:{pause:{kind:'moving',at:p(595.79,-96.1)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the crossing at 30 mph.'},
        line:{pause:{kind:'stop',at:p(607.97,-79.39)},lights:'red',when:{actor:'crossing-pedestrian',at:p(612.1,-70.9)},frame:{yaw:0,pitch:30},
          state:'Stopped at the crossing.'},
        clear:{pause:{kind:'stop',at:p(607.97,-79.39)},when:{actor:'crossing-pedestrian',at:p(607,-67.8)},frame:{yaw:0,pitch:30},
          state:'Still at the crossing. The lights have turned green.'}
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
              message:'The lights were red with someone stepping out to cross. Speeding up to get through would put them at risk.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['mirror-interior','slow-down'],['mirror-interior','mirror-left','slow-down']],
          next:{then:'line'},
          explain:'Interior mirror, then slow down: the crossing was at red, with someone stepping out to cross.'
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
    }
  ]
},BEFORE));
