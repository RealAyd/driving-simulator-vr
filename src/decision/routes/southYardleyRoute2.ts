import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {BARN_W_CAR,CASTLE_CAR,CLAY_S_CAR,LYNDON_CAR,RING_CAR,ULLERIES_CAR} from './southYardleyRoute2Paths';

/**
 * Birmingham (South Yardley) route 2, Lyndon Road and Castle Lane: eight challenges from the test centre on Clay Lane,
 * right out of the test centre on to Clay Lane, down Clay Lane and along Barn Lane to Lyndon Road, left at the
 * Ulleries Road mini-roundabout, right off Ulleries Road into Moordown Avenue across the oncoming traffic, ahead (second
 * exit) at the Castle Lane roundabout, Highwood Avenue and Summerfield Road to Castle Lane, pulling up and moving off on
 * Castle Lane, Ulverley Green Road, the Station Drive
 * zebra crossing, home up Richmond Road and left out of it on to Barn Lane, and by The Vineries, Woodcock Lane North and
 * Clay Lane back to the test centre.
 * Chosen from the map and the published evidence (content/packs/birmingham-south-yardley/ROUTES.md).
 * Scene birmingham-south-yardley-route-2 (OpenStreetMap). A practice route, not a confirmed test route.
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
 * the hazard is in view only at the line. */
const BEFORE:Record<string,BeforeMerge>={
  // (At the line: the houses on the corner hide Lyndon Road to the right until there.)
  'ulleries-mini':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(218.6,201.5)},when:{actor:'lyndon-car',at:p(201.8,226.6)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line of the mini-roundabout.'}},
  // (In the junction: traffic coming along Ulleries Road, not the map, sets when the car gets there.)
  'moordown-right':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(688.86,212.31)},when:{actor:'ulleries-car',at:p(718.4,209.8)},frame:{yaw:0,pitch:40,shift:-4},
    state:'Waiting on Ulleries Road to turn right into Moordown Avenue.'}},
  // (At the line: the black car is in view coming round only from there.)
  'castle-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(707.22,588.22)},when:{actor:'ring-car',at:p(692.5,603.9)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line of the Castle Lane roundabout.'}},
  'station-zebra':{first:'approach',second:'zebra',place:{pause:{kind:'moving',at:p(-287.09,914.88)},when:{actor:'zebra-pedestrian',at:p(-302.1,884.3)},panel:'right',frame:{yaw:0,pitch:44,shift:4},
    state:'On Station Drive, the zebra crossing just ahead.'}},
  // (At the line: the houses on the corner hide Barn Lane to the right until there.)
  'barn-emerge':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(127.88,-284.9)},when:{actor:'barn-car',at:p(152.8,-290.4)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the end of Richmond Road.'}}
};

export const SOUTH_YARDLEY_ROUTE_2:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'birmingham-south-yardley-2',
  title:'South Yardley: Lyndon Road and Castle Lane',
  scene:'birmingham-south-yardley-route-2',
  briefing:'South Yardley, Lyndon Road and Castle Lane: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:-643.83,z:-983.38,headingDeg:97.94},
  // The test centre's way out, Clay Lane south over the Woodcock Lane North mini-roundabout and the Bosworth Road
  // crossroads, Barn Lane, Lyndon Road, Ulleries Road, Moordown Avenue, the Castle Lane roundabout, Highwood
  // Avenue and Summerfield Road (not the roundabout's Castle Lane exit: a sharp left between the kerb's corner and the
  // splitter's bollard, too tight for the car's line), Castle Lane, the
  // Ulverley Green Road mini-roundabout, Ulverley Green Road over the Burlish Avenue roundabout, Station Drive, Richmond
  // Road, Barn Lane, Clay Lane, The Vineries, Woodcock Lane North (not Clay Lane: northbound, its one-way piece by The
  // Vineries is a hairpin the car cannot take on the road) and back into the test centre. (The last point is on the
  // way in's bend, more than 20 m from Clay Lane, so the plan takes the way in.)
  through:pts([[-533.6,-524],[-149.8,-365.4],[199.5,-294],[239.9,9.9],[450.1,224.4],[714,430.5],[722,700],[287.2,792.2],[-201.1,975.2],
    [-315.5,842.1],[-238,575.6],[119.4,-173.7],[-149.8,-365.4],[-610,-409.4],[-670,-624.4],[-648.8,-997.4]]),
  // Pulled in to the kerb on Castle Lane, between Arundel Crescent and Knightsbridge Road (no side roads, and no cars
  // parked along it in the scene).
  shifts:[{from:p(281.46,823.25),to:p(275.7,852.67),left:.5},
    // Into the Castle Lane roundabout: kept 0.3 m in from the splitter island's bollard on the right (the car, put
    // back at the line by Skip ahead, clipped it).
    {from:p(706.49,567.45),to:p(707.57,592.21),left:.3},
    // Out on to Highwood Avenue: kept wide of the kerb's corner on the left (the line skimmed it).
    {from:p(733.71,633.81),to:p(728.82,641.7),left:-.8},
    // Out on to Castle Lane: kept in from the splitter's bollard on the right, from the mouth on (any sooner, the car cuts
    // the kerb's corner on the left, 6 m before it).
    {from:p(672.97,617.47),to:p(667.16,616.61),left:.8},
    // Coming back up Woodcock Lane North, ahead over the Clay Lane mini-roundabout: kept in towards the middle on the way
    // out on to Clay Lane, clear of the 20 mph sign's post at the kerb (as route 1).
    {from:p(-636.6,-805.7),to:p(-633.1,-814.1),left:-1}],
  actors:[
    {id:'clay-car',name:'blue car',colour:'#2563eb',speed:9,path:pts(CLAY_S_CAR)},
    {id:'lyndon-car',name:'green car',colour:'#15803d',speed:9,path:pts(LYNDON_CAR)},
    {id:'ulleries-car',name:'white van',colour:'#e5e7eb',speed:9,path:pts(ULLERIES_CAR)},
    {id:'ring-car',name:'black car',colour:'#1f2328',speed:8,path:pts(RING_CAR)},
    // Behind the car down Castle Lane, to its pull-up, out round it and on.
    {id:'castle-car',name:'silver car',colour:'#9ca3af',speed:9,yields:true,path:pts(CASTLE_CAR)},
    // Waiting at the Station Drive zebra on the left, then across in front of the car.
    {id:'zebra-pedestrian',name:'pedestrian',colour:'#7c2d12',speed:1.3,kind:'pedestrian',waits:true,path:pts([[-303,884.6],[-293.6,881]])},
    {id:'barn-car',name:'orange car',colour:'#cc5a14',speed:9,path:pts(BARN_W_CAR)}
  ],
  challenges:[
    {
      id:'leave-test-centre',
      turn:'right',
      title:'Leaving the test centre',
      where:'The test centre\'s way out, right on to Clay Lane',
      instruction:'When you\'re ready, drive out of the test centre and turn right, please.',
      instructAt:p(-643.83,-983.38),
      starts:[{actor:'clay-car',at:p(-643.83,-983.38),delay:0}],
      endAt:p(-624.63,-953.23),
      // The way out, Clay Lane to the left, where the blue car comes from (with the Gilbertstone Avenue
      // mini-roundabout), and to the right, where it goes.
      quiet:[{x:-628,z:-983,radius:18},{x:-621,z:-1035,radius:30},{x:-626,z:-940,radius:24}],
      place:{
        line:{pause:{kind:'stop',at:p(-633.28,-982.15)},when:{actor:'clay-car',at:p(-621.6,-1024.2)},frame:{yaw:70,pitch:32},
          state:'At the end of the test centre\'s way out, at the edge of Clay Lane.'},
        clear:{pause:{kind:'stop',at:p(-633.28,-982.15)},when:{actor:'clay-car',at:p(-624.4,-959.2)},frame:{yaw:-30,pitch:32},
          state:'Still at the edge of Clay Lane.'}
      },
      stages:[
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','mirror-right','signal-right','signal-left','give-way','go'],
          neutral:['look-right','mirror-interior','mirror-right'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-left'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking left',
              message:'Look left as well as right: turning right, you join the far lane of Clay Lane, and its traffic comes from the left.'}},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right so the drivers on Clay Lane know what you are doing.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the blue car',
              message:'The blue car coming down Clay Lane from the left, out of the Gilbertstone Avenue mini-roundabout, was a few seconds away, in the lane you were joining. Wait for it to pass. The examiner had to stop the car.'}}
          ],
          accepted:[['look-right','look-left','signal-right','give-way'],['signal-right','look-right','look-left','give-way'],['look-left','look-right','signal-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Signal right, look both ways and wait: the blue car coming down Clay Lane from the left was close, in the lane you were joining.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look right',
              message:'Look right before you go: turning right, you cross the near lane of Clay Lane, and its traffic comes from the right.'}},
            {kind:'required',id:'fresh-look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look left',
              message:'Your last look left was before the blue car came by. Look left again just before you go: another may be behind it.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The blue car had passed and Clay Lane was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the blue car had passed and Clay Lane was clear.'
        }
      ]
    },
    {
      id:'ulleries-mini',
      turn:'left',
      title:'Mini-roundabout, left turn',
      where:'Lyndon Road at the Ulleries Road mini-roundabout, left into Ulleries Road',
      instruction:'At the mini-roundabout, turn left, please.',
      instructAt:p(233.7,113.07),
      // (Set going before the direction is given: paced to come up to the mini-roundabout as the car stops at the line,
      // whatever traffic held the car up on the way.)
      starts:[{actor:'lyndon-car',at:p(233.7,113.07),delay:0}],
      endAt:p(261.06,214.1),
      // The mini-roundabout, Lyndon Road to the right, where the green car comes from, and Ulleries Road, where it goes.
      quiet:[{x:217,z:213,radius:16},{x:190,z:248,radius:28},{x:255,z:214,radius:22}],
      place:{
        approach:{pause:{kind:'moving',at:p(223.84,168.23)},frame:{yaw:0,pitch:22},state:'Approaching the mini-roundabout at 20 mph.'},
        line:{pause:{kind:'stop',at:p(218.6,201.5)},when:{actor:'lyndon-car',at:p(201.8,226.6)},frame:{yaw:-60,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(218.6,201.5)},when:{actor:'lyndon-car',at:p(240.6,212.7)},frame:{yaw:-30,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left on the approach, so everyone at the mini-roundabout knows you are turning into Ulleries Road.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up to the mini-roundabout',
              message:'Slow down for a mini-roundabout: the green car was coming up Lyndon Road, on your right.'}}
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
              message:'The green car coming up Lyndon Road, on your right, was at the mini-roundabout, going on into Ulleries Road across your way. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the green car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the green car\'s way.'}}
          ],
          accepted:[['look-right','look-left','give-way'],['look-left','look-right','give-way'],['look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the green car coming up Lyndon Road, on your right, was there first, going on across in front of you.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the green car went across. Look right again, down Lyndon Road, just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The green car had gone on into Ulleries Road and nothing more was coming: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','go']],
          next:{go:'done'},
          explain:'Look both ways again, then go: the green car had gone on into Ulleries Road.'
        }
      ]
    },
    {
      id:'moordown-right',
      turn:'right',
      title:'Turning right, oncoming traffic',
      where:'Ulleries Road, right into Moordown Avenue',
      instruction:'Take the next road on the right, please.',
      instructAt:p(598.26,228.06),
      // (Set going as the car comes along Ulleries Road, so it is there whatever traffic held the car up on the way.)
      starts:[{actor:'ulleries-car',at:p(598.26,228.06),delay:0}],
      endAt:p(707.83,240.24),
      // The junction, Ulleries Road ahead, where the white van comes from, and the mouth of Moordown Avenue.
      quiet:[{x:698,z:213,radius:20},{x:750,z:204,radius:32},{x:704,z:232,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(653.89,219.44)},frame:{yaw:0,pitch:20},state:'On Ulleries Road at 30 mph, Moordown Avenue ahead on the right.'},
        centre:{pause:{kind:'stop',at:p(688.86,212.31)},when:{actor:'ulleries-car',at:p(718.4,209.8)},frame:{yaw:0,pitch:32},
          state:'Waiting to turn right into Moordown Avenue.'},
        clear:{pause:{kind:'stop',at:p(688.86,212.31)},when:{actor:'ulleries-car',at:p(660.5,221.4)},frame:{yaw:30,pitch:32},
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
              message:'Turning right, you give way to traffic coming the other way. The white van coming along Ulleries Road, going ahead past Moordown Avenue, was a few seconds away. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights means only "I am here". Others may read it as an invitation, and nobody should act on it.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the white van coming along Ulleries Road the other way was going ahead, and it has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Moordown Avenue',
              message:'Before you turn, look into the road you are turning into (on your right): someone may be crossing it.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'Nothing more was coming the other way: this was the time to turn.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','go']],
          next:{go:'done'},
          explain:'Look along Ulleries Road and into Moordown Avenue, then go: nothing more was coming the other way.'
        }
      ]
    },
    {
      id:'castle-roundabout',
      title:'Roundabout, ahead',
      where:'Moordown Avenue at the Castle Lane roundabout, second exit on to Highwood Avenue',
      instruction:'At the roundabout, take the second exit, please.',
      instructAt:p(708.93,528.69),
      // (Set going before the direction is given, from Castle Lane west: paced to come round as the car stops at the
      // line, whatever traffic held the car up on the way.)
      starts:[{actor:'ring-car',at:p(708.93,528.69),delay:0}],
      endAt:p(727.01,670.87),
      // The entry, the roundabout's north and west sides, where the black car comes round from Castle Lane west, and
      // Highwood Avenue, where the car leaves.
      quiet:[{x:707,z:590,radius:14},{x:711,z:620,radius:34},{x:725,z:660,radius:20}],
      place:{
        approach:{pause:{kind:'moving',at:p(706.49,567.45)},frame:{yaw:0,pitch:22},state:'Approaching the Castle Lane roundabout at 30 mph.'},
        line:{pause:{kind:'stop',at:p(707.22,588.22)},when:{actor:'ring-car',at:p(692.5,603.9)},frame:{yaw:-70,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(707.22,588.22)},when:{actor:'ring-car',at:p(734.5,606)},frame:{yaw:-40,pitch:28},state:'Still at the give way line.'}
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
              message:'For the second exit, going ahead, give no signal on the approach: signal left only once you pass the exit before yours.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A right signal says you are going round past Highwood Avenue: everyone waiting at the next entries would be misled.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up into the roundabout',
              message:'Approach a roundabout at a speed you can stop from at the line: traffic was coming round from the right.'}}
          ],
          accepted:[['mirror-interior'],['mirror-interior','mirror-right']],
          next:{then:'line'},
          explain:'Interior mirror, and no signal for the second exit.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','creep','give-way','go'],
          neutral:['look-left','mirror-interior'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a roundabout you give way to traffic coming round from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the black car',
              message:'The black car coming round the roundabout from Castle Lane, on your right, was close and crossing your way in. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the black car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the black car\'s way.'}}
          ],
          accepted:[['look-right','look-left','give-way'],['look-left','look-right','give-way'],['look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the black car coming round from Castle Lane, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['look-left','mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the black car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The black car had gone on round towards Castle Lane east and nothing more was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the black car had gone on round.'
        }
      ]
    },
    {
      id:'castle-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Castle Lane, past Arundel Crescent',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(299.47,766.72),
      starts:[{actor:'castle-car',at:p(299.47,766.72),delay:0}],
      endAt:p(276.19,852.78),
      selfCancel:false,
      quiet:[{x:276,z:853,radius:34}],
      place:{
        approach:{pause:{kind:'moving',at:p(285.44,805.77)},frame:{yaw:15,pitch:28},state:'On Castle Lane at 30 mph, Arundel Crescent behind on the left, a car behind.'},
        stopped:{pause:{kind:'stop',at:p(276.19,852.78)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','signal-left','signal-right','stop-at-junction','stop-past-junction'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:{level:'serious',heading:'Use of mirrors - signalling',title:'Signalled before checking behind',
              message:'The silver car was behind. Check the mirrors before you signal and slow down, so you know how much warning it needs.'}},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal to pull in',
              message:'Signal left before you pull in, so the silver car behind knows you are stopping.'}},
            {kind:'required',id:'place',anyOf:['stop-past-junction'],fault:{level:'serious',heading:'Normal stops',title:'No safe place chosen',
              message:'Choose where to stop before you pull in: on the straight, well past Arundel Crescent.'}},
            {kind:'distractor',id:'at-junction',action:'stop-at-junction',fault:{level:'serious',heading:'Normal stops',title:'Stopped at a junction',
              message:'Never stop within 10 metres of a junction: drivers coming out of Arundel Crescent could not see past you.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A right signal says you are turning right: to pull in on the left, signal left.'}}
          ],
          accepted:[['mirror-interior','mirror-left','stop-past-junction','signal-left'],['stop-past-junction','mirror-interior','mirror-left','signal-left']],
          next:{then:'stopped'},
          explain:'Choose a place on the straight, past Arundel Crescent; mirrors (the silver car was behind), then signal left.'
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
              message:'Cancel the signal once you have stopped: left on, the silver car behind may wait, thinking you are about to turn.'}},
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
      id:'castle-move-off',
      turn:'right',
      title:'Moving off',
      where:'Castle Lane, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(276.19,852.78),
      // (Also here, for practising this challenge on its own.)
      starts:[{actor:'castle-car',at:p(299.47,766.72),delay:0}],
      endAt:p(262.22,932.15),
      quiet:[{x:276,z:853,radius:50}],
      place:{
        check:{pause:{kind:'stop',at:p(276.19,852.78)},when:{actor:'castle-car',at:p(277.1,834.7)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(276.19,852.78)},when:{actor:'castle-car',at:p(269.7,878.9)},frame:{yaw:-170,pitch:26},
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
            {kind:'unsafe',id:'pulled-into-car',action:'go',fault:{level:'dangerous',heading:'Move off - safety',title:'Moved off in front of the silver car',
              message:'The silver car was just behind you, coming past. Let it go by before you move off. The examiner had to stop the car.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'You are moving off to the right, away from the kerb: a left signal misleads the silver car behind.'}}
          ],
          accepted:[['mirror-interior','mirror-right','give-way'],['mirror-interior','mirror-right','blind-spot-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Mirrors, then wait: the silver car was coming past.'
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
              message:'The silver car had gone by down Castle Lane and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the silver car had gone by.'
        }
      ]
    },
    {
      id:'station-zebra',
      title:'Zebra crossing',
      where:'Station Drive, the zebra crossing',
      instruction:'Follow the road ahead, please.',
      instructAt:p(-276.91,947.8),
      starts:[{actor:'zebra-pedestrian',at:p(-276.91,947.8),delay:0}],
      endAt:p(-309.99,860.25),
      quiet:[{x:-298,z:883,radius:26}],
      place:{
        approach:{pause:{kind:'moving',at:p(-287.09,914.88)},frame:{yaw:0,pitch:22},state:'On Station Drive at 30 mph, the zebra crossing ahead.'},
        zebra:{pause:{kind:'stop',at:p(-297.12,890.11)},when:{actor:'zebra-pedestrian',at:p(-299.8,883.4)},frame:{yaw:0,pitch:30},
          state:'Stopped at the zebra crossing.'},
        clear:{pause:{kind:'stop',at:p(-297.12,890.11)},when:{actor:'zebra-pedestrian',at:p(-293.6,881)},frame:{yaw:0,pitch:30},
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
      id:'barn-emerge',
      turn:'left',
      title:'Emerging, left turn',
      where:'Richmond Road, left on to Barn Lane',
      instruction:'At the end of the road, turn left, please.',
      instructAt:p(130.37,-219.57),
      // (Set going as the car comes up Richmond Road, so it is there whatever traffic held the car up on the way.)
      starts:[{actor:'barn-car',at:p(130.37,-219.57),delay:0}],
      endAt:p(86.16,-287.01),
      // The junction, Barn Lane to the right, where the orange car comes from (with the end of Wagon Lane), and to the
      // left, where it goes.
      quiet:[{x:125,z:-290,radius:18},{x:175,z:-292,radius:30},{x:85,z:-287,radius:24}],
      place:{
        approach:{pause:{kind:'moving',at:p(130.43,-249.23)},frame:{yaw:0,pitch:22},state:'Approaching the end of Richmond Road at 30 mph.'},
        line:{pause:{kind:'stop',at:p(127.88,-284.9)},when:{actor:'barn-car',at:p(152.8,-290.4)},frame:{yaw:-70,pitch:26},state:'At the end of Richmond Road.'},
        clear:{pause:{kind:'stop',at:p(127.88,-284.9)},when:{actor:'barn-car',at:p(101,-287.8)},frame:{yaw:30,pitch:26},state:'Still at the end of Richmond Road.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left on the approach, so the traffic on Barn Lane knows where you are going.'}},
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
              message:'Look right first: turning left, you join the near lane of Barn Lane, and its traffic comes from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the orange car',
              message:'The orange car coming along Barn Lane from the right was close, in the lane you were joining. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the orange car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the orange car\'s way.'}}
          ],
          accepted:[['look-right','look-left','give-way'],['look-left','look-right','give-way'],['look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the orange car coming along Barn Lane from the right was close, in the lane you were joining.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the orange car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: a driver coming the other way along Barn Lane may be overtaking on your side.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The orange car had gone by and Barn Lane was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the orange car had gone by and Barn Lane was clear.'
        }
      ]
    }
  ]
},BEFORE));
