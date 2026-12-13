import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {CYCLIST,BROOM_LANE_EAST,MOVE_OFF_CAR,RING_CAR} from './durhamRoute4Paths';

/**
 * Durham route 4, Broom Lane and Ushaw Moor: eight challenges from the test centre at Whitfield Court, Meadowfield:
 * right out of Whitfield Court on to St. John's Road, the A690 north-east through Langley Moor, the first exit at the
 * Stone Bridge roundabout on to Broom Lane (pulling up and moving off), right into Valley View in Ushaw Moor, round
 * the estate and left out of Valley View back on to Broom Lane, Broom Lane east, the Stone Bridge roundabout again on to
 * the A690, the signal crossing by Black Road, and left into St. John's Road towards the test centre. Chosen from the map and the published evidence
 * (content/packs/durham/ROUTES.md). Scene durham-route-4 (OpenStreetMap). A practice route, not a confirmed test route.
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
  // (At the line: the island's planting hides the traffic coming round from Neville's Cross Bank until there.)
  'stone-bridge-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(1588.5,-517.9)},when:{actor:'ring-car',at:p(1607.8,-547.6)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line of the Stone Bridge roundabout.'}},
  // (In the road: the oncoming car, not the map, sets when the car gets there.)
  'valley-view-turn':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(-554,-1331.5)},when:{actor:'oncoming-car',at:p(-616,-1368.4)},frame:{yaw:0,pitch:40,shift:-4},
    state:'Waiting to turn right into Valley View.'}},
  // (At the line: the houses on the corner hide Broom Lane to the right until there.)
  'valley-view-emerge':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-565.6,-1352)},when:{actor:'valley-emerge-car',at:p(-608,-1364.3)},frame:{yaw:-70,pitch:40,shift:-4},
    state:'At the end of Valley View.'}},
  'black-road-crossing':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(1025.6,369.6)},lights:'red',when:{actor:'black-road-pedestrian',at:p(994.5,419.6)},frame:{yaw:0,pitch:52,shift:-6},
    state:'On High Street, the crossing by Black Road just ahead, at red.'}},
  'st-johns-left':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(582.1,979.9)},when:{actor:'st-johns-pedestrian',at:p(564,1012)},frame:{yaw:30,pitch:44,shift:4},
    state:'On the A690, St. John\'s Road ahead on the left. Someone is crossing its mouth.'}}
};

export const DURHAM_ROUTE_4:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'durham-4',
  title:'Durham route 4: Broom Lane and Ushaw Moor',
  scene:'durham-route-4',
  briefing:'Durham route 4: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:963.4,z:1731.5,headingDeg:266.97},
  // Whitfield Court, St. John's Road north, the A690 north-east through Meadowfield and Langley Moor (High Street), the
  // Stone Bridge roundabout, Broom Lane west through Bearpark to Ushaw Moor, right into Valley View, round Broom Crescent,
  // Oakridge Road and Breckon Hill, back out of Valley View, Broom Lane east, the Stone Bridge roundabout again, High
  // Street (the A690) south-west, and St. John's Road towards the test centre.
  through:pts([[874.9,1420.7],[718.6,1218.9],[675.6,848.9],[1152.5,152.9],[1387,-669],[662,-809],[-217,-1152],[-548,-1385],[-735,-1566],
    [-850,-1640],[-760,-1508],[-648,-1458],[-540,-1415],[-217,-1152],[662,-809],[1387,-669],[1152.5,152.9],[675.6,848.9],[718.6,1218.9],
    [874.9,1420.7]]),
  // Pulled in to the kerb on Broom Lane, at the start of the 30 mph stretch (no side roads, no cars parked).
  shifts:[{from:p(421.3,-845.7),to:p(402.1,-851.4),left:.6},{from:p(1581.1,-498.5),to:p(1561.2,-557.9),left:.9},
    // Coming back through the Stone Bridge roundabout: on to it from Broom Lane and off it on to High Street, each clear
    // of the bollard on the arm's splitter island.
    {from:p(1580.3,-547.4),to:p(1580.3,-547.4),left:1.2},{from:p(1591.4,-520.6),to:p(1591.4,-520.6),left:.8}],
  actors:[
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6,kind:'cyclist',path:pts(CYCLIST)},
    {id:'ring-car',name:'green car',colour:'#166534',speed:8,path:pts(RING_CAR)},
    // Behind the car along Broom Lane, past it at the kerb, and on.
    {id:'move-off-car',name:'silver car',colour:'#9ca3af',speed:9,path:pts(MOVE_OFF_CAR)},
    // East along Broom Lane past the mouth of Valley View: towards the car waiting to turn right, then (the red car) from
    // the right of the car at the end of Valley View.
    {id:'oncoming-car',name:'grey car',colour:'#555b63',speed:11,path:pts(BROOM_LANE_EAST)},
    {id:'valley-emerge-car',name:'red car',colour:'#b91c1c',speed:10,path:pts(BROOM_LANE_EAST)},
    // On the crossing by Black Road, from the left kerb across the car's lane, on the red.
    {id:'black-road-pedestrian',name:'pedestrian',colour:'#4b5563',speed:1.3,kind:'pedestrian',waits:true,
      path:pts([[996.2,420.7],[994.5,419.6],[992,418],[989.5,416.4],[987.8,415.3]])},
    // Along the A690's footway, across the mouth of St. John's Road in front of the car.
    {id:'st-johns-pedestrian',name:'pedestrian',colour:'#7c2d12',speed:1.3,kind:'pedestrian',waits:true,
      path:pts([[566.7,1008.4],[564,1012],[561.3,1015.6]])}
  ],
  challenges:[
    {
      id:'leave-test-centre',
      turn:'right',
      title:'Leaving the test centre: emerging, right turn',
      where:'Whitfield Court, right on to St. John\'s Road',
      instruction:'When you\'re ready, drive out of the test centre and turn right, please.',
      instructAt:p(963.4,1731.5),
      // (Set going as the car moves off, so they come up St. John's Road as the car reaches the line.)
      starts:[{actor:'cyclist',at:p(963.4,1731.5),delay:0}],
      endAt:p(898.2,1706),
      // The end of Whitfield Court, St. John's Road to the left, where the cyclist comes from, and to the right.
      quiet:[{x:904.8,z:1733.7,radius:16},{x:903.8,z:1762.7,radius:24},{x:897.8,z:1705.7,radius:22},{x:907.8,z:1807.7,radius:26}],
      place:{
        line:{pause:{kind:'stop',at:p(907.5,1733.6)},when:{actor:'cyclist',at:p(900.7,1761.7)},panel:'right',frame:{yaw:60,pitch:32},
          state:'At the end of Whitfield Court, at the edge of St. John\'s Road.'},
        clear:{pause:{kind:'stop',at:p(907.5,1733.6)},when:{actor:'cyclist',at:p(897.5,1712.4)},frame:{yaw:-20,pitch:32},
          state:'Still at the edge of St. John\'s Road.'}
      },
      stages:[
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-right','signal-right','signal-left','give-way','go'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-left'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking left',
              message:'Look left as well as right: turning right, you join the far lane of St. John\'s Road, and its traffic comes from the left.'}},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right so the cyclist and the drivers on St. John\'s Road know what you are doing.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the cyclist',
              message:'The cyclist coming up St. John\'s Road from the left was close, in the lane you were joining. Wait for them to pass. The examiner had to stop the car.'}}
          ],
          accepted:[['look-right','look-left','signal-right','give-way'],['signal-right','look-right','look-left','give-way'],['look-left','look-right','signal-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Look both ways, signal right and wait: the cyclist coming up from the left was close, in the lane you were joining.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Look right again before you go: the near lane, which you cross, carries the traffic coming down St. John\'s Road.'}},
            {kind:'required',id:'fresh-look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look left',
              message:'Your last look left was before the cyclist went by. Look left again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The cyclist had gone by and St. John\'s Road was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the cyclist had gone by and St. John\'s Road was clear.'
        }
      ]
    },
    {
      id:'stone-bridge-roundabout',
      turn:'left',
      title:'Roundabout, first exit',
      where:'The A690 at the Stone Bridge roundabout, first exit on to Broom Lane',
      instruction:'At the roundabout, take the first exit, please.',
      instructAt:p(1540.9,-439.8),
      // (Set going as the car comes up the A690, so it comes round whatever held the car up on the way.)
      starts:[{actor:'ring-car',at:p(1540.9,-439.8),delay:0}],
      endAt:p(1558.3,-559.9),
      // The roundabout, the car's entry, Neville's Cross Bank, where the green car comes from, and Broom Lane, where both go.
      quiet:[{x:1594.8,z:-536.5,radius:16},{x:1588,z:-516,radius:10},{x:1612,z:-552,radius:16},{x:1568,z:-555,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(1575.2,-488.9)},frame:{yaw:0,pitch:22},state:'Approaching the Stone Bridge roundabout.'},
        line:{pause:{kind:'stop',at:p(1588.5,-517.9)},when:{actor:'ring-car',at:p(1607.8,-547.6)},frame:{yaw:-60,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(1588.5,-517.9)},when:{actor:'ring-car',at:p(1574.9,-548.4)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the first exit',
              message:'Broom Lane is the first exit: signal left on the approach and keep it on as you go round.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up into the roundabout',
              message:'Approach a roundabout at a speed you can stop from at the line: traffic was coming round from the right.'}}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left'],['mirror-left','mirror-interior','signal-left']],
          next:{then:'line'},
          explain:'Interior and left mirrors, then signal left: the first exit.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a roundabout you give way to traffic coming round from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the green car',
              message:'The green car coming round from Neville\'s Cross Bank, on your right, was close, crossing your way in to Broom Lane. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the green car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the green car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the green car coming round from Neville\'s Cross Bank, on your right, was close, going your way.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-left','mirror-interior','give-way','go'],
          neutral:['look-left','mirror-left','mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the green car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The green car had gone off along Broom Lane and nothing more was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the green car had gone off along Broom Lane.'
        }
      ]
    },
    {
      id:'broom-lane-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Broom Lane, at the start of the 30 mph stretch',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(440.5,-839.9),
      // (The silver car is set going by the move-off, once the car is stopped.)
      starts:[],
      endAt:p(402.1,-851.4),
      selfCancel:false,
      quiet:[{x:402,z:-851,radius:30}],
      place:{
        approach:{pause:{kind:'moving',at:p(421.3,-845.7)},frame:{yaw:-15,pitch:28},state:'On Broom Lane, into the 30 mph limit.'},
        stopped:{pause:{kind:'stop',at:p(402.1,-851.4)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
              message:'Choose where to stop before you pull in: on the straight, clear of the junctions in the village ahead.'}},
            {kind:'distractor',id:'at-junction',action:'stop-at-junction',fault:{level:'serious',heading:'Normal stops',title:'Stopped at a junction',
              message:'Never stop within 10 metres of a junction: drivers coming out could not see past you.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A right signal says you are turning right: to pull in on the left, signal left.'}}
          ],
          accepted:[['mirror-interior','mirror-left','stop-past-junction','signal-left'],['stop-past-junction','mirror-interior','mirror-left','signal-left']],
          next:{then:'stopped'},
          explain:'Choose a place on the straight, clear of the junctions; mirrors, then signal left.'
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
      id:'broom-lane-move-off',
      turn:'right',
      title:'Moving off',
      where:'Broom Lane, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(402.1,-851.4),
      // (Set going as the car stops at the kerb, 90 m behind it.)
      starts:[{actor:'move-off-car',at:p(402.1,-851.4),delay:0}],
      endAt:p(383,-857),
      quiet:[{x:402,z:-851,radius:36},{x:470,z:-832,radius:20}],
      place:{
        check:{pause:{kind:'stop',at:p(402.1,-851.4)},when:{actor:'move-off-car',at:p(438.6,-840.5)},frame:{yaw:-160,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(402.1,-851.4)},when:{actor:'move-off-car',at:p(353.9,-864.6)},frame:{yaw:-170,pitch:26},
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
            {kind:'unsafe',id:'pulled-into-car',action:'go',fault:{level:'dangerous',heading:'Move off - safety',title:'Moved off into the silver car',
              message:'The silver car coming along Broom Lane from behind was close, about to pass you. Let it go by before you move off. The examiner had to stop the car.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'You are moving off to the right, away from the kerb: a left signal misleads the driver behind.'}}
          ],
          accepted:[['mirror-interior','mirror-right','give-way'],['mirror-right','blind-spot-right','give-way'],['mirror-interior','mirror-right','blind-spot-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Mirror and blind spot, then wait: the silver car was coming past.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['mirror-interior','mirror-right','blind-spot-right','signal-right','give-way','go'],
          neutral:['mirror-interior','signal-right'],
          rules:[
            {kind:'required',id:'fresh-blind-spot',anyOf:['blind-spot-right'],when:'go',fault:{level:'serious',heading:'Move off - safety',title:'No blind spot check before moving off',
              message:'Look over your right shoulder just before you move off: a cyclist or a motorcyclist can be there, out of the mirror\'s view.'}},
            {kind:'before',id:'mirror-first',action:'go',needs:['mirror-right'],fault:{level:'minor',heading:'Move off - safety',title:'No right mirror',
              message:'Check the right mirror as well as your blind spot before moving off.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe chance to move off',
              message:'The silver car had gone by, on along Broom Lane, and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the silver car had gone by.'
        }
      ]
    },
    {
      id:'valley-view-turn',
      turn:'right',
      title:'Right turn across oncoming traffic',
      where:'Broom Lane in Ushaw Moor, right into Valley View',
      instruction:'Take the next road on the right, please.',
      instructAt:p(-438.5,-1269),
      // (Set going as the car comes along Broom Lane, so it is there whatever held the car up on the way.)
      starts:[{actor:'oncoming-car',at:p(-438.5,-1269),delay:0}],
      endAt:p(-551.2,-1382.4),
      // The junction, Broom Lane ahead, where the grey car comes from, and the mouth of Valley View.
      quiet:[{x:-570,z:-1343,radius:14},{x:-612,z:-1366,radius:26},{x:-560,z:-1366,radius:12}],
      place:{
        approach:{pause:{kind:'moving',at:p(-493.7,-1298.9)},frame:{yaw:0,pitch:20},state:'On Broom Lane, Ushaw Moor.'},
        centre:{pause:{kind:'stop',at:p(-554,-1331.5)},when:{actor:'oncoming-car',at:p(-616,-1368.4)},frame:{yaw:0,pitch:32},
          state:'Waiting to turn right into Valley View.'},
        clear:{pause:{kind:'stop',at:p(-554,-1331.5)},when:{actor:'oncoming-car',at:p(-519,-1316.3)},frame:{yaw:40,pitch:32},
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
              message:'The grey car coming along Broom Lane towards you was a few seconds away, and turning right you give way to it. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights means only "I am here". Others may read it as an invitation, and nobody should act on it.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the grey car coming along Broom Lane towards you has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Valley View',
              message:'Before you turn, look into the road you are turning into (on your right): someone may be crossing its mouth.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The grey car had gone by and nothing more was coming: this was the time to turn.'}}
          ],
          accepted:[['look-left','look-right','go'],['look-right','look-left','go']],
          next:{go:'done'},
          explain:'Look along Broom Lane and into Valley View, then go: the grey car had gone by.'
        }
      ]
    },
    {
      id:'valley-view-emerge',
      turn:'left',
      title:'Emerging, left turn',
      where:'The end of Valley View, left on to Broom Lane',
      instruction:'At the end of the road, turn left, please.',
      instructAt:p(-524.9,-1428.9),
      // (Set going as the car comes back down Valley View, so it is there whatever held the car up in the estate.)
      starts:[{actor:'valley-emerge-car',at:p(-524.9,-1428.9),delay:0}],
      endAt:p(-529,-1321.7),
      // The junction, Broom Lane to the right, where the red car comes from, and to the left, where it goes; and the corner
      // from Broom Crescent into Valley View on the way to it, where the car turns sharp left across both lanes' mouths (a
      // car met there face to face and the car each waited for the other).
      quiet:[{x:-570,z:-1343,radius:14},{x:-608,z:-1364,radius:24},{x:-527,z:-1320,radius:20},{x:-519,z:-1447,radius:12}],
      place:{
        approach:{pause:{kind:'moving',at:p(-545.9,-1389.7)},frame:{yaw:0,pitch:22},state:'Approaching the end of Valley View.'},
        line:{pause:{kind:'stop',at:p(-565.6,-1352)},when:{actor:'valley-emerge-car',at:p(-608,-1364.3)},frame:{yaw:-70,pitch:26},state:'At the end of Valley View.'},
        clear:{pause:{kind:'stop',at:p(-565.6,-1352)},when:{actor:'valley-emerge-car',at:p(-526.8,-1320.5)},frame:{yaw:-30,pitch:26},state:'Still at the end of Valley View.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left on the approach, so the traffic at the junction knows where you are going.'}},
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
              message:'Look right first: turning left, you join the near lane of Broom Lane, and its traffic comes from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the red car',
              message:'The red car coming along Broom Lane from the right was close, in the lane you were joining. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the red car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the red car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the red car coming along Broom Lane from the right was close, in the lane you join.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the red car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: someone may be overtaking towards you along Broom Lane, or crossing the end of Valley View.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The red car had gone by and the road was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the red car had gone by.'
        }
      ]
    },
    {
      id:'black-road-crossing',
      title:'Pedestrian crossing at the traffic lights',
      where:'High Street, Langley Moor, the signal crossing by Black Road',
      instruction:'Follow the road ahead, please.',
      instructAt:p(1007.7,396.1),
      // (Set going as the car comes down High Street, so they are on it as the car arrives.)
      starts:[{actor:'black-road-pedestrian',at:p(1007.7,396.1),delay:0}],
      lights:p(994,414),
      endAt:p(964.5,461),
      // The crossing, the approach to it, and the way on past Black Road.
      quiet:[{x:992,z:418,radius:14},{x:1012,z:388,radius:14},{x:975,z:445,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(1025.6,369.6)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the crossing at 30 mph.'},
        line:{pause:{kind:'stop',at:p(999,409.6)},lights:'red',when:{actor:'black-road-pedestrian',at:p(992,418)},frame:{yaw:0,pitch:30},
          state:'Stopped at the crossing.'},
        clear:{pause:{kind:'stop',at:p(999,409.6)},lights:'red',when:{actor:'black-road-pedestrian',at:p(987.8,415.3)},frame:{yaw:0,pitch:30},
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
      id:'st-johns-left',
      turn:'left',
      title:'Left turn, someone crossing the road turned into',
      where:'The A690, left into St. John\'s Road',
      instruction:'Take the next road on the left, please.',
      instructAt:p(596.8,959.7),
      // (Set going as the car comes down the A690, so they are crossing as it turns.)
      starts:[{actor:'st-johns-pedestrian',at:p(596.8,959.7),delay:0}],
      endAt:p(584.8,1028.8),
      // The mouth of St. John's Road, and the A690 just before it.
      quiet:[{x:565,z:1012,radius:12},{x:575,z:990,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(582.1,979.9)},frame:{yaw:0,pitch:22},state:'On the A690, St. John\'s Road ahead on the left.'},
        line:{pause:{kind:'stop',at:p(567.9,1000.5)},when:{actor:'st-johns-pedestrian',at:p(564,1012)},panel:'right',frame:{yaw:30,pitch:30},
          state:'At the mouth of St. John\'s Road, someone crossing it.'},
        clear:{pause:{kind:'stop',at:p(567.9,1000.5)},when:{actor:'st-johns-pedestrian',at:p(561.3,1015.6)},frame:{yaw:30,pitch:30},
          state:'Still waiting to turn into St. John\'s Road.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left in good time, so the drivers behind and the pedestrian know you are turning.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up for the turn',
              message:'Slow down for a turn, the more so with someone crossing the road you are turning into.'}}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left'],['mirror-left','mirror-interior','signal-left']],
          next:{then:'line'},
          explain:'Interior and left mirrors, then signal left for St. John\'s Road.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go','horn'],
          neutral:['look-right','look-left','mirror-interior'],
          rules:[
            {kind:'unsafe',id:'pedestrian',action:'go',fault:{level:'dangerous',heading:'Junctions - turning left',title:'Turned into the pedestrian',
              message:'Someone was crossing the mouth of St. John\'s Road, the road you were turning into: they have priority. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:PED_HORN}
          ],
          accepted:[['give-way'],['look-left','give-way'],['look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: someone was crossing the mouth of St. John\'s Road, the road you were turning into, and they have priority.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-left','give-way','go'],
          neutral:['look-right','mirror-left'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into St. John\'s Road',
              message:'Before you turn, look into St. John\'s Road for anyone else crossing or a car coming out.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe chance to turn',
              message:'The pedestrian was across and St. John\'s Road was clear: this was the time to turn.'}}
          ],
          accepted:[['look-left','go'],['look-right','look-left','go'],['look-left','mirror-left','go']],
          next:{go:'done'},
          explain:'Look into St. John\'s Road, then go: the pedestrian was across.'
        }
      ]
    }
  ]
},BEFORE));
