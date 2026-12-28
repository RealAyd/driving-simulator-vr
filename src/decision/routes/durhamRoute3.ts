import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {COCK_CAR,EMERGE_CAR,LEAVE_VAN,MOVE_OFF_CAR,ONCOMING_CAR,RING_CAR} from './durhamRoute3Paths';

/**
 * Durham route 3, Neville's Cross and South Road: eight challenges from the test centre at Whitfield Court, Meadowfield:
 * right out of Whitfield Court on to St. John's Road, the A690 north-east, the second exit at the Stone Bridge roundabout,
 * Neville's Cross Bank and the crossing at the Neville's Cross lights, Crossgate Peth, Margery Lane and Quarry Heads Lane
 * (pulling up and moving off), Quarryheads Lane, right on to South Road (the A177), the first exit at the Cock o' the North
 * roundabout, the A167 south, Browney Lane, and right into St. John's Road towards the test centre. Chosen from the map
 * and the published evidence (content/packs/durham/ROUTES.md). Scene durham-route-3 (OpenStreetMap). A practice route,
 * not a confirmed test route.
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
  'stone-bridge-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-436,-1276.5)},when:{actor:'ring-car',at:p(-415.5,-1304.6)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line of the Stone Bridge roundabout.'}},
  'nevilles-cross-crossing':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(-102.2,-1802.1)},lights:'red',when:{actor:'nevilles-cross-pedestrian',at:p(-79.1,-1827.8)},frame:{yaw:0,pitch:52,shift:-6},
    state:'On Neville\'s Cross Bank, the crossing at the lights just ahead, at red.'}},
  'quarryheads-emerge':{first:'approach',second:'centre',place:{pause:{kind:'moving',at:p(1212.8,-1463.4)},when:{actor:'emerge-car',at:p(1290.2,-1483.4)},frame:{yaw:0,pitch:44,shift:-4},
    state:'Approaching the South Road lights on green.'}},
  // (At the line: the traffic coming down the A167 is in view only from the entry.)
  'cock-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(205.8,282.2)},when:{actor:'cock-car',at:p(181,264.2)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line of the Cock o\' the North roundabout.'}},
  // (In the road: the oncoming car, not the map, sets when the car gets there.)
  'st-johns-turn':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(-1361.7,1318.7)},when:{actor:'oncoming-car',at:p(-1369.9,1281.9)},frame:{yaw:0,pitch:40,shift:-4},
    state:'Waiting on Browney Lane to turn right into St. John\'s Road.'}}
};

export const DURHAM_ROUTE_3:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'durham-3',
  title:'Durham route 3: Neville\'s Cross and South Road',
  scene:'durham-route-3',
  briefing:'Durham route 3: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:-1060,z:974.5,headingDeg:266.97},
  // Whitfield Court, St. John's Road north, the A690 north-east through Meadowfield, the Stone Bridge roundabout,
  // Neville's Cross Bank, the Neville's Cross lights, Crossgate Peth, Margery Lane, Quarry Heads Lane, the Quarryheads
  // Lane roundabout, Quarryheads Lane, South Road (the A177), the Cock o' the North roundabout, the A167 south, the
  // Browney Lane roundabout, Browney Lane and St. John's Road towards the test centre.
  through:pts([[-1148.5,663.7],[-1304.8,461.9],[-1347.8,91.9],[-870.8,-604.1],[-269,-1519],[48,-1883],[452,-2072],[592,-2048],[746,-1735],
    [1012,-1408],[1108,-1145],[628,-461],[307,95],[340.1,1525.9],[369.1,2075.9],[-47,2243],[-1314,1409],[-1112.8,1087.9]]),
  // The lights at the end of Crossgate Peth: everyday traffic from three sides stood locked in the middle of them, the car behind it.
  clear:[{x:602,z:-2171,radius:15,from:p(48,-1883),to:p(604,-2158)},
    // The way on to the Browney Lane roundabout: a bus beside the car and the car each stood for the other.
    {x:354,z:2170,radius:14,from:p(355,1800),to:p(361,2192)}],
  // Pulled in to the kerb on Quarry Heads Lane, between Pimlico and the Quarryheads Lane roundabout (no cars parked).
  // (Those the car's lane made needless are out: tools/centres/needless_shifts.mjs.)
  shifts:[{from:p(804.6,-1624.7),to:p(812.3,-1606.3),left:.6},
    // (Waiting at the end of Quarryheads Lane: room for the car that turns in beside it.)
    {from:p(1228.6,-1467.9),to:p(1236.6,-1470.3),left:.3}],
  actors:[
    {id:'leave-van',name:'white van',colour:'#e5e7eb',speed:9,path:pts(LEAVE_VAN)},
    {id:'ring-car',name:'black car',colour:'#1f2328',speed:8,path:pts(RING_CAR)},
    // On the crossing at the Neville's Cross lights, from the left kerb across the car's lane, on the red.
    {id:'nevilles-cross-pedestrian',name:'pedestrian',colour:'#4b5563',speed:1.3,kind:'pedestrian',waits:true,
      path:pts([[-80.8,-1829.5],[-79.1,-1827.8],[-77.3,-1826],[-75.5,-1824.2],[-73.8,-1822.5]])},
    // Behind the car along Quarry Heads Lane, past it at the kerb, and on.
    {id:'move-off-car',name:'silver car',colour:'#9ca3af',speed:9,path:pts(MOVE_OFF_CAR)},
    {id:'emerge-car',name:'blue car',colour:'#1e3a8a',speed:8,path:pts(EMERGE_CAR)},
    {id:'cock-car',name:'red car',colour:'#b91c1c',speed:11,path:pts(COCK_CAR)},
    {id:'oncoming-car',name:'grey car',colour:'#555b63',speed:11,path:pts(ONCOMING_CAR)}
  ],
  challenges:[
    {
      id:'leave-test-centre',
      turn:'right',
      title:'Leaving the test centre: emerging, right turn',
      where:'Whitfield Court, right on to St. John\'s Road',
      instruction:'When you\'re ready, drive out of the test centre and turn right, please.',
      instructAt:p(-1060,974.5),
      // (Set going as the car moves off, so it comes down St. John's Road as the car reaches the line.)
      starts:[{actor:'leave-van',at:p(-1060,974.5),delay:0}],
      endAt:p(-1125.1,949),
      // The end of Whitfield Court, St. John's Road to the right, where the van comes from, and to the left.
      quiet:[{x:-1118.5,z:976.7,radius:16},{x:-1124,z:930,radius:24},{x:-1125.5,z:948.7,radius:20},{x:-1119.5,z:1005.7,radius:24}],
      place:{
        line:{pause:{kind:'stop',at:p(-1115.8,976.6)},when:{actor:'leave-van',at:p(-1123.7,932.6)},frame:{yaw:-60,pitch:32},
          state:'At the end of Whitfield Court, at the edge of St. John\'s Road.'},
        clear:{pause:{kind:'stop',at:p(-1115.8,976.6)},when:{actor:'leave-van',at:p(-1119.3,1022.4)},frame:{yaw:-20,pitch:32},
          state:'Still at the edge of St. John\'s Road.'}
      },
      stages:[
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-right','signal-right','signal-left','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: the traffic coming down St. John\'s Road from the right is in the near lane, which you cross.'}},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right so the drivers on St. John\'s Road know what you are doing.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the van',
              message:'The white van coming down St. John\'s Road from the right was close, in the lane you were crossing. Wait for it to pass. The examiner had to stop the car.'}}
          ],
          accepted:[['look-right','signal-right','give-way'],['signal-right','look-right','give-way'],['look-right','look-left','signal-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Signal right and wait: the white van coming from the right was close, in the lane you cross.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go','horn'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the van went by. Look right again just before you go.'}},
            {kind:'required',id:'fresh-look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too: turning right, you join the far lane, and its traffic comes from the left.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The van had gone by and St. John\'s Road was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the van had gone by and St. John\'s Road was clear.'
        }
      ]
    },
    {
      id:'stone-bridge-roundabout',
      title:'Roundabout, ahead',
      where:'The A690 at the Stone Bridge roundabout, second exit on to Neville\'s Cross Bank',
      instruction:'At the roundabout, take the second exit, please.',
      instructAt:p(-481.6,-1197.8),
      // (Set going as the car comes up the A690, so it comes round whatever held the car up on the way.)
      starts:[{actor:'ring-car',at:p(-481.6,-1197.8),delay:0}],
      endAt:p(-409.4,-1313.2),
      // The roundabout, the car's entry, Neville's Cross Bank, where the black car comes from and the car goes, and Broom
      // Lane, where the black car goes.
      quiet:[{x:-428.4,z:-1293.5,radius:16},{x:-436,z:-1272,radius:10},{x:-405,z:-1318,radius:16},{x:-455,z:-1310,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(-447.3,-1246.9)},frame:{yaw:0,pitch:22},state:'Approaching the Stone Bridge roundabout.'},
        line:{pause:{kind:'stop',at:p(-436,-1276.5)},when:{actor:'ring-car',at:p(-415.5,-1304.6)},frame:{yaw:-60,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-436,-1276.5)},when:{actor:'ring-car',at:p(-448.4,-1305.4)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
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
              message:'For the second exit, going ahead, give no signal on the approach: signal left only once you pass the exit before yours, Broom Lane.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A right signal says you are going round past Neville\'s Cross Bank: everyone waiting at the other entries would be misled.'}},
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
              message:'The black car coming round from Neville\'s Cross Bank, on your right, was close, crossing your way in. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the black car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the black car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the black car coming round from Neville\'s Cross Bank, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-left','mirror-interior','give-way','go'],
          neutral:['look-left','mirror-left','mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the black car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The black car had gone off along Broom Lane and nothing more was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the black car had gone off along Broom Lane.'
        }
      ]
    },
    {
      id:'nevilles-cross-crossing',
      title:'Pedestrian crossing at the traffic lights: Neville\'s Cross, ahead',
      where:'Neville\'s Cross Bank at the Neville\'s Cross lights, the signal crossing at the stop line, ahead into Crossgate Peth',
      instruction:'Follow the road ahead, please.',
      instructAt:p(-133.8,-1763.5),
      // (Set going as the car comes up Neville's Cross Bank, so they are on it as the car arrives, whatever held it up.)
      starts:[{actor:'nevilles-cross-pedestrian',at:p(-133.8,-1763.5),delay:0}],
      // (The whole set held green but for the crossing's red: the crossing is mapped as part of the junction's set.)
      lights:p(-80.4,-1822.7),lightsAll:true,
      endAt:p(-13.3,-1864.9),
      // The crossing, the approach to it, and the way on through the junction into Crossgate Peth.
      quiet:[{x:-79,z:-1826,radius:14},{x:-100,z:-1805,radius:14},{x:-30,z:-1856,radius:16},{x:-62,z:-1836,radius:12}],
      place:{
        approach:{pause:{kind:'moving',at:p(-102.2,-1802.1)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the Neville\'s Cross lights.'},
        line:{pause:{kind:'stop',at:p(-85,-1820.3)},lights:'red',when:{actor:'nevilles-cross-pedestrian',at:p(-77.3,-1826)},frame:{yaw:0,pitch:30},
          state:'Stopped at the crossing.'},
        clear:{pause:{kind:'stop',at:p(-85,-1820.3)},lights:'red',when:{actor:'nevilles-cross-pedestrian',at:p(-73.8,-1822.5)},frame:{yaw:0,pitch:30},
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
              message:'The lights at Neville\'s Cross were red. Slow down in good time to stop at the line.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Sped up at a red light',
              message:'The lights were red with someone stepping on to the crossing. Speeding up to get through would put them at risk.'}},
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
      id:'quarry-heads-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Quarry Heads Lane, past Pimlico',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(796.5,-1643),
      // (The silver car is set going by the move-off, once the car is stopped.)
      starts:[],
      endAt:p(812.3,-1606.3),
      selfCancel:false,
      // The pull-up, and the mouth of Pimlico behind.
      quiet:[{x:812,z:-1606,radius:30},{x:764,z:-1704,radius:10}],
      place:{
        approach:{pause:{kind:'moving',at:p(804.6,-1624.7)},frame:{yaw:-15,pitch:28},state:'On Quarry Heads Lane, just past Pimlico.'},
        stopped:{pause:{kind:'stop',at:p(812.3,-1606.3)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
              message:'Choose where to stop before you pull in: on the straight, clear of Pimlico behind and the roundabout ahead.'}},
            {kind:'distractor',id:'at-junction',action:'stop-at-junction',fault:{level:'serious',heading:'Normal stops',title:'Stopped at a junction',
              message:'Never stop within 10 metres of a junction: drivers coming out of Pimlico could not see past you.'}},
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
      id:'quarry-heads-move-off',
      turn:'right',
      title:'Moving off',
      where:'Quarry Heads Lane, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(812.3,-1606.3),
      // (Set going as the car stops at the kerb, 50 m behind it.)
      starts:[{actor:'move-off-car',at:p(812.3,-1606.3),delay:0}],
      endAt:p(822.1,-1583.3),
      quiet:[{x:812,z:-1606,radius:36},{x:764,z:-1704,radius:12}],
      place:{
        check:{pause:{kind:'stop',at:p(812.3,-1606.3)},when:{actor:'move-off-car',at:p(798.3,-1637.2)},frame:{yaw:-160,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(812.3,-1606.3)},when:{actor:'move-off-car',at:p(828.7,-1572.6)},frame:{yaw:-170,pitch:26},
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
              message:'The silver car coming along Quarry Heads Lane from behind was close, about to pass you. Let it go by before you move off. The examiner had to stop the car.'}},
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
              message:'The silver car had gone by, on along Quarry Heads Lane, and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the silver car had gone by.'
        }
      ]
    },
    {
      id:'quarryheads-emerge',
      turn:'right',
      title:'Traffic lights, right turn across oncoming traffic',
      where:'The lights at the end of Quarryheads Lane, right on to South Road',
      instruction:'At the traffic lights, turn right, please.',
      instructAt:p(1147.4,-1443.8),
      // (Set going as the car comes up to the lights. Asked about 48 m short of where the two would meet, it is still 9 m short of there as the car
      // stops in the junction to wait.)
      starts:[{actor:'emerge-car',at:p(1159.6,-1447.8),delay:0}],
      lights:p(1221.9,-1468.2),
      endAt:p(1228.6,-1435),
      quiet:[{x:1275,z:-1480,radius:14},{x:1240,z:-1470,radius:16},{x:1222,z:-1428,radius:24},{x:1253,z:-1496,radius:18},{x:1294,z:-1484,radius:14},{x:1259,z:-1477,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(1204.4,-1462.4)},frame:{yaw:0,pitch:22},state:'Approaching the South Road lights on green.'},
        centre:{pause:{kind:'stop',at:p(1235.7,-1472.6)},when:{actor:'emerge-car',at:p(1274.8,-1480.0)},frame:{yaw:-10,pitch:30},state:'Waiting in the junction to turn right on to South Road.'},
        clear:{pause:{kind:'stop',at:p(1235.7,-1472.6)},when:{actor:'emerge-car',at:p(1216.9,-1463.2)},frame:{yaw:-10,pitch:30},state:'Still waiting in the junction to turn right on to South Road. The lights are green.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right in good time, so everyone round you knows you are turning.'}},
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
              message:'The blue car was coming towards you, close. Turning across it would have made it brake hard or hit you. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights only tells others you are there: never use it to ask for, or give, priority.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the blue car coming towards you has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['mirror-right'],
          rules:[
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: someone may be coming along South Road from there.'}},
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look right',
              message:'Look right, into South Road, before you turn: someone may be coming along it, or walking across it.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The blue car had gone by and nothing else was coming: this was the time to turn.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left, then turn: the blue car had gone by.'
        }
      ]
    },
    {
      id:'cock-roundabout',
      turn:'left',
      title:'Roundabout, first exit',
      where:'South Road at the Cock o\' the North roundabout, first exit on to the A167 south',
      instruction:'At the roundabout, take the first exit, please.',
      instructAt:p(254.4,224.3),
      // (Set going as the car comes down South Road, so it comes round whatever held the car up on the way.)
      starts:[{actor:'cock-car',at:p(254.4,224.3),delay:0}],
      endAt:p(187.8,321.3),
      // The roundabout, the car's entry, the A167 from the north, where the red car comes from, and the A167 south, where
      // both go.
      quiet:[{x:181.3,z:287.2,radius:22},{x:205,z:283,radius:10},{x:170,z:248,radius:18},{x:189,z:318,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(215.6,269.5)},frame:{yaw:0,pitch:22},state:'On South Road, the Cock o\' the North roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(205.8,282.2)},when:{actor:'cock-car',at:p(181,264.2)},frame:{yaw:-60,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(205.8,282.2)},when:{actor:'cock-car',at:p(187.9,320)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the first exit',
              message:'For the first exit, signal left on the approach and keep it on as you go round.'}},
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
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the red car',
              message:'The red car coming down the A167 and round, on your right, was close, crossing your way in. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the red car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the red car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the red car coming round from the A167 north, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-left','mirror-interior','give-way','go'],
          neutral:['look-left','mirror-left','mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the red car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The red car had gone off south and nothing more was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the red car had gone off south.'
        }
      ]
    },
    {
      id:'st-johns-turn',
      turn:'right',
      title:'Right turn across oncoming traffic',
      where:'Browney Lane, right into St. John\'s Road',
      instruction:'Take the next road on the right, please.',
      instructAt:p(-1290.6,1433.9),
      // (Set going as the car comes along Browney Lane, so it is there whatever held the car up on the way.)
      starts:[{actor:'oncoming-car',at:p(-1290.6,1433.9),delay:0}],
      endAt:p(-1332.1,1302.7),
      // The junction, Browney Lane ahead, where the grey car comes from, and the mouth of St. John's Road.
      quiet:[{x:-1362,z:1310,radius:16},{x:-1380,z:1270,radius:26},{x:-1340,z:1303,radius:12}],
      place:{
        approach:{pause:{kind:'moving',at:p(-1335.4,1380.7)},frame:{yaw:0,pitch:20},state:'On Browney Lane.'},
        centre:{pause:{kind:'stop',at:p(-1361.7,1318.7)},when:{actor:'oncoming-car',at:p(-1369.9,1281.9)},frame:{yaw:0,pitch:32},
          state:'Waiting to turn right into St. John\'s Road.'},
        clear:{pause:{kind:'stop',at:p(-1361.7,1318.7)},when:{actor:'oncoming-car',at:p(-1338,1368.9)},frame:{yaw:40,pitch:32},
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
              message:'The grey car coming along Browney Lane towards you was a few seconds away, and turning right you give way to it. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights means only "I am here". Others may read it as an invitation, and nobody should act on it.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the grey car coming along Browney Lane towards you has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into St. John\'s Road',
              message:'Before you turn, look into the road you are turning into (on your right): someone may be crossing its mouth.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The grey car had gone by and nothing more was coming: this was the time to turn.'}}
          ],
          accepted:[['look-left','look-right','go'],['look-right','look-left','go']],
          next:{go:'done'},
          explain:'Look along Browney Lane and into St. John\'s Road, then go: the grey car had gone by.'
        }
      ]
    }
  ]
},BEFORE));
