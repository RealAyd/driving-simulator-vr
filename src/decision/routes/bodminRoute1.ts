import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {CYCLIST,LEAVE_CAR,MAIN_CAR,OMAHA_CAR,ONCOMING_CAR,RING_CAR} from './bodminRoute1Paths';

/**
 * Bodmin: Castle Canyke, Priory Road and Carminow Cross: eight challenges from the test centre at Walker Lines,
 * Beatrice Road: right out of the test centre's way out on to Beatrice Road, left at the end of Omaha Road on to Castle
 * Canyke Road, right at the end of Castle Canyke Road on to St Nicholas Street, pulling up and moving off on St
 * Nicholas Street, the signal crossing on Priory Road past the Turf Street mini-roundabout, right at Carminow Cross on
 * to Carminow Road, and right into Normandy Way; back by Normandy Way towards Beatrice Road. Chosen from the map and the
 * published evidence (content/packs/bodmin/ROUTES.md). Scene bodmin-route-1 (OpenStreetMap). A practice route, not a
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
  // (At the line: the houses on the corner hide Castle Canyke Road to the right until there.)
  'omaha-emerge':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-242.8,102.7)},when:{actor:'omaha-car',at:p(-223.3,114.2)},frame:{yaw:-70,pitch:40,shift:-4},
    state:'At the end of Omaha Road, at the edge of Castle Canyke Road.'}},
  // (At the line: the houses on the corner hide St Nicholas Street to the right until there.)
  'castle-canyke-emerge':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-675.1,-192.9)},when:{actor:'main-car',at:p(-702.9,-218.9)},frame:{yaw:-70,pitch:40,shift:-4},
    state:'At the end of Castle Canyke Road, at the edge of St Nicholas Street.'}},
  'priory-crossing':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(-731.6,-796.7)},lights:'red',when:{actor:'priory-pedestrian',at:p(-695.3,-790.2)},frame:{yaw:0,pitch:52,shift:-6},
    state:'Approaching the crossing on Priory Road. The lights are red.'}},
  // (At the line: the roundabout's north side, where the blue car comes round, is in view only close in.)
  'carminow-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(820.6,417.8)},when:{actor:'ring-car',at:p(799,424.6)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line of Carminow Cross.'}},
  // (In the road: the oncoming car, not the map, sets when the car gets there.)
  'normandy-turn':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(139.3,808.4)},when:{actor:'oncoming-car',at:p(101.9,808.5)},frame:{yaw:0,pitch:40,shift:-4},
    state:'Waiting on Carminow Road to turn right into Normandy Way.'}}
};

export const BODMIN_ROUTE_1:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'bodmin-1',
  title:'Bodmin: Castle Canyke, Priory Road and Carminow Cross',
  scene:'bodmin-route-1',
  briefing:'Bodmin: Castle Canyke, Priory Road and Carminow Cross: decisions only\n\nThe car drives itself. At each challenge the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:10.89,z:447.15,headingDeg:138.56},
  // The test centre's way out, Beatrice Road south-west, Normandy Way north-west, Omaha Road north, Castle Canyke Road
  // north-west to its end, St Nicholas Street north, Turf Street's mini-roundabout, Priory Road east over the signal
  // crossing and through its two roundabouts, the A38 south to Carminow Cross, Carminow Road west, and Normandy Way
  // north towards Beatrice Road.
  through:pts([[-150,345],[-266,145],[-500,-90],[-845,-460],[-600,-770],[-300,-530],[300,-290],[680,12],[400,712],[100,738],[25,620]]),
  // Out from the kerb round the tight left corner from Omaha Road on to Castle Canyke Road (the inside wheels crossed
  // the pavement there), pulled in to the kerb on St Nicholas Street, past St. Petroc's Close, and kept left of the
  // bollards on the splitter islands into the Launceston Road and Gilbert Road roundabouts on Priory Road.
  shifts:[{from:p(-857.9,-515.3),to:p(-865.4,-554.6),left:.6},
    {from:p(-409.2,-580.4),to:p(-393.4,-574.2),left:.6},
    // (Off the Turf Street mini-roundabout on to Priory Road, in its lane clear of the island at its mouth.)
    {from:p(-368.9,-556.9),to:p(-356.8,-545.7),left:.6}],
  actors:[
    {id:'leave-car',name:'orange car',colour:'#cc5a14',speed:9,path:pts(LEAVE_CAR)},
    {id:'omaha-car',name:'red car',colour:'#b91c1c',speed:9,path:pts(OMAHA_CAR)},
    {id:'main-car',name:'black car',colour:'#1f2328',speed:9,path:pts(MAIN_CAR)},
    // North up St Nicholas Street from behind the car at the kerb, out round it, and on.
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    // On the crossing on Priory Road, from the far kerb across the car's lane, on the red.
    {id:'priory-pedestrian',name:'pedestrian',colour:'#7c2d12',speed:1.3,kind:'pedestrian',waits:true,path:pts([[-695.5,-786.6],[-695.2,-793.3],[-695,-797.6]])},
    {id:'ring-car',name:'blue car',colour:'#1e3a8a',speed:10,path:pts(RING_CAR)},
    {id:'oncoming-car',name:'white car',colour:'#e5e7eb',speed:9,path:pts(ONCOMING_CAR)}
  ],
  challenges:[
    {
      id:'leave-test-centre',
      turn:'right',
      title:'Leaving the test centre',
      where:'The test centre\'s way out, right on to Beatrice Road',
      instruction:'When you\'re ready, drive out of the test centre and turn right, please.',
      instructAt:p(10.9,447.1),
      // (Set going as the car moves off, so it comes down Beatrice Road as the car reaches the line.)
      starts:[{actor:'leave-car',at:p(10.9,447.1),delay:0}],
      endAt:p(-6.2,485.5),
      // The way out, Beatrice Road to the left, where the orange car comes from, and to the right, where it goes.
      // (And Normandy Way on to its bend, kept quiet until the car is past: narrow, with cars parked, a stream coming the
      // other way through the one gap kept the car standing at it.)
      quiet:[{x:22,z:462,radius:14},{x:48,z:443,radius:22},{x:5,z:479,radius:20},{x:-14,z:492,radius:18},{x:-52,z:448,radius:34}],
      quietUntil:p(-64,438),
      place:{
        line:{pause:{kind:'stop',at:p(21.5,459.1)},when:{actor:'leave-car',at:p(43.8,450.8)},panel:'right',frame:{yaw:60,pitch:32},
          state:'At the end of the test centre\'s way out, at the edge of Beatrice Road.'},
        clear:{pause:{kind:'stop',at:p(21.5,459.1)},when:{actor:'leave-car',at:p(3.3,479.8)},frame:{yaw:-20,pitch:32},
          state:'Still at the edge of Beatrice Road.'}
      },
      stages:[
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-right','signal-right','signal-left','give-way','go'],
          neutral:['look-right','mirror-right'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-left'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking left',
              message:'Look left as well as right: turning right, you join the far lane of Beatrice Road, and its traffic comes down the hill from the left.'}},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right so the drivers on Beatrice Road know what you are doing.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the orange car',
              message:'The orange car coming down Beatrice Road from the left was close, in the lane you were joining. Wait for it to pass. The examiner had to stop the car.'}}
          ],
          accepted:[['look-right','look-left','signal-right','give-way'],['look-left','signal-right','give-way'],['signal-right','look-right','look-left','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Signal right and wait: the orange car coming from the left was close, in the lane you join.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go','horn'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look right',
              message:'Look right just before you go: you cross the near lane, and its traffic comes up Beatrice Road from the right.'}},
            {kind:'required',id:'fresh-look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look left',
              message:'Your last look left was before the orange car went by. Look left again just before you go.'}},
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
      id:'omaha-emerge',
      turn:'left',
      title:'Emerging, left turn',
      where:'Omaha Road, left at its end on to Castle Canyke Road',
      instruction:'At the end of the road, turn left, please.',
      instructAt:p(-264.9,147.4),
      // (Set going as the car comes up Normandy Way, 200 m back along Castle Canyke Road, so it is there whatever held
      // the car up on the way.)
      starts:[{actor:'omaha-car',at:p(-243.1,248.5),delay:0}],
      endAt:p(-264,56.6),
      // The junction, Castle Canyke Road to the right, where the red car comes from, and to the left, where it goes.
      quiet:[{x:-240,z:97,radius:18},{x:-215,z:121,radius:24},{x:-262,z:62,radius:22}],
      place:{
        approach:{pause:{kind:'moving',at:p(-252.5,125.8)},frame:{yaw:0,pitch:22},state:'Approaching the end of Omaha Road.'},
        line:{pause:{kind:'stop',at:p(-242.8,102.7)},when:{actor:'omaha-car',at:p(-223.3,114.2)},frame:{yaw:-70,pitch:26},state:'At the end of Omaha Road.'},
        clear:{pause:{kind:'stop',at:p(-242.8,102.7)},when:{actor:'omaha-car',at:p(-245.5,71.1)},frame:{yaw:30,pitch:26},state:'Still at the end of Omaha Road.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left on the approach, so the traffic on Castle Canyke Road knows where you are going.'}},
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
              message:'Look right first: turning left, you join the near lane of Castle Canyke Road, and its traffic comes from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the red car',
              message:'The red car coming along Castle Canyke Road from the right was close, in the lane you were joining. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the red car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the red car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the red car coming along Castle Canyke Road from the right was close, in the lane you join.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the red car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: someone may be overtaking towards you, or crossing the end of Omaha Road on foot.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The red car had gone by and Castle Canyke Road was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the red car had gone by and Castle Canyke Road was clear.'
        }
      ]
    },
    {
      id:'castle-canyke-emerge',
      turn:'right',
      title:'Emerging, right turn',
      where:'Castle Canyke Road, right at its end on to St Nicholas Street',
      instruction:'At the end of the road, turn right, please.',
      instructAt:p(-603.2,-154.4),
      // (Set going as the car comes along Castle Canyke Road, so it is there whatever held the car up on the way.)
      starts:[{actor:'main-car',at:p(-603.2,-154.4),delay:0}],
      endAt:p(-723.8,-238.4),
      // The junction, St Nicholas Street to the right, where the black car comes from, and Lostwithiel Road, where it goes.
      quiet:[{x:-685,z:-197,radius:20},{x:-708,z:-226,radius:26},{x:-667,z:-174,radius:22}],
      place:{
        approach:{pause:{kind:'moving',at:p(-645.4,-181.2)},frame:{yaw:0,pitch:22},state:'Approaching the end of Castle Canyke Road.'},
        line:{pause:{kind:'stop',at:p(-675.1,-192.9)},when:{actor:'main-car',at:p(-702.9,-218.9)},frame:{yaw:-70,pitch:26},state:'At the end of Castle Canyke Road.'},
        clear:{pause:{kind:'stop',at:p(-675.1,-192.9)},when:{actor:'main-car',at:p(-672.6,-179.3)},frame:{yaw:-20,pitch:26},state:'Still at the end of Castle Canyke Road.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right on the approach, so the traffic on St Nicholas Street knows where you are going.'}},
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
              message:'Look right first: turning right, you cross the near lane of St Nicholas Street, and its traffic comes from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the black car',
              message:'The black car coming down St Nicholas Street from the right was close, in the lane you were crossing. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the black car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the black car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the black car coming down St Nicholas Street from the right was close, in the lane you cross.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the black car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: turning right, you join the far lane, and its traffic comes up from Lostwithiel Road on the left.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The black car had gone by into Lostwithiel Road and St Nicholas Street was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the black car had gone by and St Nicholas Street was clear both ways.'
        }
      ]
    },
    {
      id:'st-nicholas-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'St Nicholas Street, past St. Petroc\'s Close',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(-832.9,-403.1),
      // (The cyclist is set going by the move-off, once the car is stopped: set going here, it would catch the car up
      // and pass it before it stopped, whenever traffic held the car up on St Nicholas Street.)
      starts:[],
      endAt:p(-866,-554.5),
      selfCancel:false,
      // The pull-up, and the mouth of St. Petroc's Close behind.
      quiet:[{x:-866,z:-554,radius:34},{x:-846,z:-466,radius:24}],
      place:{
        approach:{pause:{kind:'moving',at:p(-856.9,-510.4)},frame:{yaw:-15,pitch:28},state:'On St Nicholas Street.'},
        stopped:{pause:{kind:'stop',at:p(-866,-554.5)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
              message:'Choose where to stop before you pull in: on the straight, well past St. Petroc\'s Close.'}},
            {kind:'distractor',id:'at-junction',action:'stop-at-junction',fault:{level:'serious',heading:'Normal stops',title:'Stopped at a junction',
              message:'Never stop within 10 metres of a junction: drivers coming out of St. Petroc\'s Close could not see past you.'}},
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
      id:'st-nicholas-move-off',
      turn:'right',
      title:'Moving off',
      where:'St Nicholas Street, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(-866,-554.5),
      // (Set going as the car stops at the kerb, 70 m behind it.)
      starts:[{actor:'cyclist',at:p(-866,-554.5),delay:0}],
      endAt:p(-873.8,-598.8),
      quiet:[{x:-866,z:-554,radius:40},{x:-846,z:-466,radius:24}],
      place:{
        check:{pause:{kind:'stop',at:p(-866,-554.5)},when:{actor:'cyclist',at:p(-859.8,-540.4)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(-866,-554.5)},when:{actor:'cyclist',at:p(-868.3,-574.4)},frame:{yaw:-170,pitch:26},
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
              message:'The cyclist had gone by, on up St Nicholas Street, and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the cyclist had gone by.'
        }
      ]
    },
    {
      id:'priory-crossing',
      title:'Pedestrian crossing at the traffic lights',
      where:'Priory Road, the signal crossing past the Turf Street mini-roundabout',
      instruction:'Follow the road ahead, please.',
      instructAt:p(-784.7,-810.4),
      // (Set going as the car leaves the mini-roundabout, so they are on it as the car arrives, whatever held it up.)
      starts:[{actor:'priory-pedestrian',at:p(-784.7,-810.4),delay:0}],
      lights:p(-695,-791.6),
      endAt:p(-676.8,-794),
      // The crossing, the approach to it, and the mouth of Church Lane past it.
      quiet:[{x:-695,z:-792,radius:22},{x:-726,z:-796,radius:18},{x:-662,z:-793,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(-731.6,-796.7)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the crossing.'},
        line:{pause:{kind:'stop',at:p(-702.8,-793.8)},lights:'red',when:{actor:'priory-pedestrian',at:p(-695.3,-790.2)},frame:{yaw:0,pitch:30},
          state:'Stopped at the crossing.'},
        clear:{pause:{kind:'stop',at:p(-702.8,-793.8)},lights:'red',when:{actor:'priory-pedestrian',at:p(-695,-797.6)},frame:{yaw:0,pitch:30},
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
      id:'carminow-roundabout',
      turn:'right',
      title:'Roundabout, turn right',
      where:'The A38 at Carminow Cross, second exit on to Carminow Road',
      instruction:'At the roundabout, take the second exit, please.',
      instructAt:p(809.7,314.8),
      // (Set going as the car comes down the A38, from 110 m back along Carminow Road: paced to come round as the car
      // stops at the line, whatever held the car up on the way.)
      starts:[{actor:'ring-car',at:p(809.7,314.8),delay:0}],
      endAt:p(768,509.2),
      // The entry, the roundabout's north side, where the blue car comes round from Carminow Road, the A38 east, where it
      // goes, and Carminow Road, where the car leaves.
      quiet:[{x:822,z:424,radius:14},{x:798,z:427,radius:18},{x:772,z:455,radius:18},{x:850,z:449,radius:18},{x:790,z:500,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(810.5,384.3)},frame:{yaw:0,pitch:22},state:'Approaching Carminow Cross on the A38.'},
        line:{pause:{kind:'stop',at:p(820.6,417.8)},when:{actor:'ring-car',at:p(799,424.6)},frame:{yaw:-70,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(820.6,417.8)},when:{actor:'ring-car',at:p(848,445.9)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left','speed-up'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'The second exit, Carminow Road, is to the right of straight ahead: signal right on the approach, so the traffic round it knows you are not leaving for the A38 east, then left once you pass that exit.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up into the roundabout',
              message:'Approach a roundabout at a speed you can stop from at the line: traffic was coming round from the right.'}}
          ],
          accepted:[['mirror-interior','mirror-right','signal-right'],['mirror-right','mirror-interior','signal-right']],
          next:{then:'line'},
          explain:'Interior and right mirrors, then signal right: the second exit is to the right of straight ahead.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a roundabout you give way to traffic coming round from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the blue car',
              message:'The blue car coming round Carminow Cross from Carminow Road, on your right, was close and crossing your way in. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the blue car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the blue car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the blue car coming round from Carminow Road, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-right','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the blue car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The blue car had gone off on to the A38 east and nothing more was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go'],['look-right','mirror-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the blue car had gone off on to the A38 east.'
        }
      ]
    },
    {
      id:'normandy-turn',
      turn:'right',
      title:'Right turn across oncoming traffic',
      where:'Carminow Road, right into Normandy Way',
      instruction:'Take the next road on the right, please.',
      instructAt:p(225.3,782.9),
      // (Set going as the car comes along Carminow Road, so it is there whatever held the car up on the way.)
      starts:[{actor:'oncoming-car',at:p(225.3,782.9),delay:0}],
      endAt:p(119.3,771.8),
      // The junction, Carminow Road to the west, where the white car comes from, Normandy Way, and the end of Respryn Road,
      // just behind where the white car starts (in traffic, a car turning there met it when it came out of Respryn Road).
      quiet:[{x:132,z:808,radius:20},{x:95,z:810,radius:26},{x:124,z:780,radius:20},{x:56,z:818,radius:24}],
      place:{
        approach:{pause:{kind:'moving',at:p(168.6,802.3)},frame:{yaw:0,pitch:20},state:'On Carminow Road.'},
        centre:{pause:{kind:'stop',at:p(139.3,808.4)},when:{actor:'oncoming-car',at:p(101.9,808.5)},frame:{yaw:0,pitch:32},
          state:'Waiting to turn right into Normandy Way.'},
        clear:{pause:{kind:'stop',at:p(139.3,808.4)},when:{actor:'oncoming-car',at:p(166.2,800.2)},frame:{yaw:-40,pitch:32},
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
          explain:'Interior and right mirrors, then signal right.'
        },
        {
          id:'centre',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-right','give-way','go','flash-lights'],
          neutral:['look-right','look-left','mirror-right'],
          rules:[
            {kind:'unsafe',id:'turned-across',action:'go',fault:{level:'dangerous',heading:'Judgement - crossing',title:'Turned across the oncoming car',
              message:'The white car coming along Carminow Road towards you was a few seconds away, and turning right you give way to it. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights means only "I am here". Others may read it as an invitation, and nobody should act on it.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the white car coming along Carminow Road towards you has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Normandy Way',
              message:'Before you turn, look into the road you are turning into (on your right): someone may be crossing its mouth.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The white car had gone by and nothing more was coming: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Check Normandy Way is clear to turn into, then go: the white car had gone by.'
        }
      ]
    }
  ]
},BEFORE));
