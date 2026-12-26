import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {CYCLIST,LINDEN_CAR,SHAKESPEARE_CAR} from './bedfordRoute2Paths';

/**
 * Bedford, Manton Lane and Clapham Road: eight challenges from the test centre at Bedford Heights, Manton Lane: right
 * at the lights at the end of Manton Lane's western arm, pulling up and moving off on Manton Lane, the first exit at the
 * Manton Lane roundabout on to Clapham Road, right into Linden Road across oncoming traffic, right out of Warwick Avenue
 * on to Shakespeare Road and round the roundabout, the signal crossing on Manton Lane, and left at the Brickhill Drive
 * lights back to the test centre. Chosen from the map and the published evidence (content/packs/bedford/ROUTES.md).
 * Scene bedford-route-2 (OpenStreetMap). A practice route, not a confirmed test route.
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
  'leave-test-centre':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(328.2,-204.2)},lights:'red',frame:{yaw:0,pitch:40,shift:-3},
    state:'Driving out of the test centre, the Manton Lane lights ahead on red.'}},
  'a600-roundabout':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(9.2,164.8)},lights:'red',frame:{yaw:0,pitch:44,shift:-4},
    state:'Approaching the Manton Lane roundabout. The lights are red.'}},
  'manton-crossing':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(74.2,115)},lights:'red',when:{actor:'manton-pedestrian',at:p(98.8,87.1)},frame:{yaw:0,pitch:52,shift:-6},
    state:'Approaching the crossing on Manton Lane. The lights are red.'}},
  'test-centre-lights':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(338,-128.5)},lights:'red',frame:{yaw:0,pitch:44,shift:-4},
    state:'On Manton Lane, the Brickhill Drive lights ahead. They are red.'}},
  'linden-right':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(143.7,380.7)},when:{actor:'linden-car',at:p(170.5,407)},frame:{yaw:0,pitch:32,shift:-4},
    state:'Waiting on Clapham Road to turn right into Linden Road.'}},
  // (At the line, where Shakespeare Road is in view.)
  'shakespeare-emerge':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-38.4,418)},when:{actor:'shakespeare-car',at:p(-52.6,378.2)},frame:{yaw:-70,pitch:40,shift:-4},
    state:'At the end of Warwick Avenue.'}}
};

export const BEDFORD_ROUTE_2:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'bedford-2',
  title:'Bedford: Manton Lane and Clapham Road',
  scene:'bedford-route-2',
  briefing:'Bedford, Manton Lane and Clapham Road: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  // In the car park at the centre's map pin, on its one-way aisle, facing the way out.
  start:{x:278,z:-163,headingDeg:243},
  // Along the car park's aisle, out to Manton Lane's western arm, right at its lights and at the Brickhill Drive lights,
  // Manton Lane south-west over its signal crossing to its roundabout, Clapham Road towards the town, Linden Road, Warwick
  // Avenue, Shakespeare Road north, round the roundabout, Manton Lane north-east through the Brickhill Drive lights, the
  // western arm's lights, and back into the car park.
  through:pts([[231,-146],[300,-188],[368,-190],[250,-50],[30,148],[64,313],[140,395],[110,445],[30,415],[-30,421],[-45,380],
    [-80,225],[0,168],[60,128],[250,-46],[367,-185],[300,-187],[231,-146],[238,-129]]),
  // Pulled in to the kerb on Manton Lane (no side roads on the left along this stretch, and room for the cyclist to pass).
  // And into the Manton Lane roundabout from Shakespeare Road: the scene stands the chevron board facing that way in on
  // the car's line, at the island's edge; the line moved 2 m out past it.
  // (In its lane up to where the road parts into two halves ahead: it went over to the middle line before it.)
  shifts:[{from:p(65.8,121.4),to:p(80,110.4),left:1.3,ease:8},{from:p(312.6,-99.4),to:p(295.6,-83.9),left:.5},{from:p(-61.2,211.8),to:p(-60,200.3),left:2}],
  actors:[
    // Along Manton Lane from behind the car at the kerb, past it, and on south-west.
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    // Along Clapham Road towards the roundabout, past the end of Linden Road.
    {id:'linden-car',name:'grey car',colour:'#9ca3af',speed:10,path:pts(LINDEN_CAR)},
    // Down Shakespeare Road and right into Cowper Road.
    {id:'shakespeare-car',name:'blue car',colour:'#1e3a8a',speed:9,path:pts(SHAKESPEARE_CAR)},
    // On the signal crossing on Manton Lane, from the pavement on the car's left across to the island.
    {id:'manton-pedestrian',name:'pedestrian',colour:'#4b5563',speed:1.3,kind:'pedestrian',waits:true,
      path:pts([[96.6,84.7],[97.7,85.9],[98.8,87.1],[99.9,88.4],[101,89.7],[102.1,90.9],[103.2,92.1]])}
  ],
  challenges:[
    {
      id:'leave-test-centre',
      turn:'right',
      title:'Leaving the test centre, right at the traffic lights',
      where:'The way out of the test centre at the Manton Lane lights, right on to Manton Lane',
      instruction:'When you\'re ready, drive out of the test centre and turn right, then turn right at the traffic lights, and right again at the next lights, please.',
      instructAt:p(278.1,-162.9),
      starts:[],
      // (Done before the Brickhill Drive lights, 45 m on and one set with these on the map: from there they work as lights
      // do, and change for the car after a short wait. Held green for the whole set instead, traffic crossing the junction
      // met the car in it.)
      lights:p(352.3,-206.1),
      endAt:p(367.9,-187.5),
      // The junction, Manton Lane north, and Manton Lane south to the Brickhill Drive lights.
      quiet:[{x:362,z:-206,radius:16},{x:358,z:-235,radius:20},{x:368,z:-185,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(328.2,-204.2)},lights:'red',frame:{yaw:0,pitch:22},state:'Driving out of the test centre, the Manton Lane lights ahead on red.'},
        line:{pause:{kind:'stop',at:p(348,-207)},lights:'red',frame:{yaw:0,pitch:28},state:'Stopped at the stop line.'},
        clear:{pause:{kind:'stop',at:p(348,-207)},lights:'red',frame:{yaw:-20,pitch:28},state:'At the stop line. The lights have turned green.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left','speed-up'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right on the approach to the lights, so the drivers behind know where you are going.'}},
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
              message:'The lights were red. The examiner had to stop the car.'}}
          ],
          accepted:[['give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait at the line: the lights were red.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','mirror-interior','give-way','go'],
          neutral:['look-right','look-left','mirror-interior'],
          rules:[
            {kind:'required',id:'mirror-right',anyOf:['mirror-right'],when:'go',fault:{level:'minor',heading:'Use of mirrors - change direction',title:'No right mirror before turning',
              message:'Check the right mirror just before you turn: a motorcyclist may have come up beside you while you waited.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited at a green light',
              message:'The lights were green and Manton Lane was clear: this was the time to go.'}}
          ],
          accepted:[['mirror-right','go'],['look-right','mirror-right','go']],
          next:{go:'done'},
          explain:'Right mirror, then go: the lights were green and the way was clear.'
        }
      ]
    },
    {
      id:'manton-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Manton Lane, south-west of Turner Way',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(329.4,-115.1),
      // (The cyclist is set going by the move-off, once the car is stopped.)
      starts:[],
      endAt:p(295.9,-83.5),
      selfCancel:false,
      // The pull-up, and the stretch of Manton Lane behind it.
      quiet:[{x:296,z:-84,radius:34},{x:315,z:-102,radius:30}],
      place:{
        approach:{pause:{kind:'moving',at:p(312.6,-99.4)},frame:{yaw:-15,pitch:28},state:'On Manton Lane.'},
        stopped:{pause:{kind:'stop',at:p(295.9,-83.5)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
      id:'manton-move-off',
      turn:'right',
      title:'Moving off',
      where:'Manton Lane, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(295.9,-83.5),
      // (Set going as the car stops at the kerb, 80 m behind it.)
      starts:[{actor:'cyclist',at:p(295.9,-83.5),delay:0}],
      endAt:p(275.4,-66.1),
      quiet:[{x:296,z:-84,radius:40},{x:315,z:-102,radius:30}],
      place:{
        check:{pause:{kind:'stop',at:p(295.9,-83.5)},when:{actor:'cyclist',at:p(297.9,-90.3)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(295.9,-83.5)},when:{actor:'cyclist',at:p(273.2,-64.1)},frame:{yaw:-170,pitch:26},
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
              message:'The cyclist had gone by and Manton Lane was clear behind: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the cyclist had gone by.'
        }
      ]
    },
    {
      id:'a600-roundabout',
      turn:'left',
      title:'Roundabout with traffic lights, left turn (first exit)',
      where:'Manton Lane at its roundabout with Clapham Road, first exit on to Clapham Road towards the town',
      instruction:'At the roundabout, take the first exit, please.',
      instructAt:p(74,118.2),
      starts:[],
      lights:p(-13.3,181.6),lightsAll:true,
      endAt:p(-1.4,239.8),
      // The entry (past the stop line: a car waiting at the red beside the car, in the right-hand lane, is no hazard), the
      // circulating carriageway to the right, and Clapham Road towards the town, where the car goes.
      quiet:[{x:-20,z:188,radius:10},{x:-44,z:198,radius:22},{x:-8,z:230,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(9.2,164.8)},lights:'red',frame:{yaw:0,pitch:22},state:'On Manton Lane, the roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(-7.4,180.7)},lights:'red',frame:{yaw:0,pitch:28},state:'Stopped at the stop line.'},
        clear:{pause:{kind:'stop',at:p(-7.4,180.7)},lights:'red',frame:{yaw:-40,pitch:30},state:'At the stop line. The lights have turned green.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','slow-down','signal-left','signal-right','speed-up'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the first exit',
              message:'Signal left on the approach for the first exit, so the drivers behind and at the other entries know where you are going.'}},
            {kind:'before',id:'mirror-before-slowing',action:'slow-down',needs:['mirror-interior'],fault:RED_SLOW},
            {kind:'required',id:'no-slowing',anyOf:['slow-down','give-way'],fault:{level:'serious',heading:'Response to signals - traffic lights',title:'Did not slow for the red light',
              message:'The lights were red. Slow down in good time to stop at the line.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Sped up at a red light',
              message:'The lights were red. Speeding up to get through puts the traffic coming round the roundabout at risk.'}}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left','slow-down'],['mirror-left','mirror-interior','signal-left','slow-down']],
          next:{then:'line'},
          explain:'Interior and left mirrors, signal left, then slow down for the red light.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-interior','give-way','go'],
          neutral:['look-left','look-right','mirror-interior'],
          rules:[
            {kind:'unsafe',id:'red-light',action:'go',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Went through a red light',
              message:'The lights were red, with traffic going round the roundabout in front of you. The examiner had to stop the car.'}}
          ],
          accepted:[['give-way'],['mirror-interior','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait at the line: the lights were red.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-interior','give-way','go'],
          neutral:['look-left','mirror-interior'],
          rules:[
            {kind:'required',id:'look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look right before going',
              message:'Green means go only if the way is clear. Look right round the roundabout for anyone late through their red light from Shakespeare Road or Clapham Road before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited at a green light',
              message:'The lights were green and the roundabout was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right round the roundabout, then go: the lights were green and the way was clear.'
        }
      ]
    },
    {
      id:'linden-right',
      turn:'right',
      title:'Right turn across oncoming traffic',
      where:'Clapham Road, right into Linden Road',
      instruction:'Take the next road on the right, please.',
      instructAt:p(88,333.5),
      // (Set going as the car comes along Clapham Road, so it is there whatever held the car up on the way.)
      starts:[{actor:'linden-car',at:p(110.9,353),delay:0}],
      endAt:p(136.7,414),
      // The junction, Clapham Road beyond it, where the grey car comes from, Linden Road, and Clapham Road behind the car,
      // where the grey car goes.
      quiet:[{x:150,z:388,radius:12},{x:178,z:412,radius:22},{x:142,z:405,radius:12},{x:128,z:372,radius:12}],
      place:{
        approach:{pause:{kind:'moving',at:p(122.4,362.6)},frame:{yaw:0,pitch:20},state:'On Clapham Road, Linden Road ahead on the right.'},
        centre:{pause:{kind:'stop',at:p(143.7,380.7)},when:{actor:'linden-car',at:p(170.5,407)},frame:{yaw:0,pitch:32},
          state:'Waiting to turn right into Linden Road.'},
        clear:{pause:{kind:'stop',at:p(143.7,380.7)},when:{actor:'linden-car',at:p(131.7,375.1)},frame:{yaw:-40,pitch:32},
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
              message:'The grey car coming along Clapham Road towards you was a few seconds away, and turning right you give way to it. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights means only "I am here". Others may read it as an invitation, and nobody should act on it.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the grey car coming along Clapham Road towards you has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Linden Road',
              message:'Before you turn, look into Linden Road (on your right): someone may be walking across its mouth, or a car coming out.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The grey car had gone by and nothing more was coming: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go'],['look-right','look-left','go']],
          next:{go:'done'},
          explain:'Look into Linden Road, then go: the grey car had gone by.'
        }
      ]
    },
    {
      id:'shakespeare-emerge',
      turn:'right',
      title:'Emerging, right turn',
      where:'The end of Warwick Avenue, right on to Shakespeare Road',
      instruction:'At the end of the road, turn right, then at the roundabout take the second exit, please.',
      instructAt:p(-8.7,409.6),
      // (Set going as the car comes along Warwick Avenue, so it comes down Shakespeare Road as the car reaches the end.)
      starts:[{actor:'shakespeare-car',at:p(58.8,442.4),delay:0}],
      endAt:p(-52.7,392.3),
      // The end of Warwick Avenue, Shakespeare Road to the right, where the blue car comes from, and Cowper Road to the left,
      // where it goes.
      quiet:[{x:-45,z:418,radius:10},{x:-55,z:375,radius:24},{x:-85,z:428,radius:20}],
      place:{
        approach:{pause:{kind:'moving',at:p(-23,413.9)},frame:{yaw:0,pitch:22},state:'On Warwick Avenue, Shakespeare Road ahead.'},
        line:{pause:{kind:'stop',at:p(-38.4,418)},when:{actor:'shakespeare-car',at:p(-52.6,378.2)},frame:{yaw:-70,pitch:26},state:'At the end of Warwick Avenue, Shakespeare Road ahead.'},
        clear:{pause:{kind:'stop',at:p(-38.4,418)},when:{actor:'shakespeare-car',at:p(-89.9,430.6)},frame:{yaw:-20,pitch:26},state:'Still at the end of Warwick Avenue.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right as you come to the end, so the drivers on Shakespeare Road know where you are going.'}},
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
              message:'Look right first: the traffic in the near lane of Shakespeare Road, which you cross, comes from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the blue car',
              message:'The blue car coming along Shakespeare Road from the right was close, in the lane you were crossing. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the blue car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the blue car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the blue car coming along Shakespeare Road from the right was close, in the lane you cross.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the blue car went by. Look right again just before you go.'}},
            {kind:'required',id:'fresh-look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too: turning right, you cross Cowper Road\'s way in, and its traffic comes from the left.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The blue car had gone by and Shakespeare Road was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the blue car had gone by and Shakespeare Road was clear both ways.'
        }
      ]
    },
    {
      id:'manton-crossing',
      title:'Pedestrian crossing at the traffic lights',
      where:'Manton Lane, the signal crossing by the roundabout',
      instruction:'Follow the road ahead, please.',
      instructAt:p(-0.8,164),
      // (Set going as the car comes along Manton Lane, so they are on it as the car arrives, whatever held it up.)
      starts:[{actor:'manton-pedestrian',at:p(-0.8,164),delay:0}],
      lights:p(96,92),
      endAt:p(116.9,74.1),
      // The crossing, the approach to it, and Manton Lane past it.
      quiet:[{x:100,z:88,radius:16},{x:80,z:108,radius:18},{x:118,z:74,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(74.2,115)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the crossing.'},
        line:{pause:{kind:'stop',at:p(92.8,97.3)},lights:'red',when:{actor:'manton-pedestrian',at:p(98.8,87.1)},frame:{yaw:0,pitch:30},
          state:'Stopped at the crossing.'},
        clear:{pause:{kind:'stop',at:p(92.8,97.3)},lights:'red',when:{actor:'manton-pedestrian',at:p(103.2,92.1)},frame:{yaw:0,pitch:30},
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
      id:'test-centre-lights',
      turn:'left',
      title:'Traffic lights, left turn',
      where:'Manton Lane at the Brickhill Drive lights, left towards the test centre',
      instruction:'At the traffic lights, turn left, please.',
      instructAt:p(309.3,-100.6),
      starts:[],
      lights:p(368.7,-158.2),lightsAll:true,
      endAt:p(366.5,-180.7),
      // The junction, Brickhill Drive, and Manton Lane north of it, where the car goes.
      quiet:[{x:373,z:-164,radius:16},{x:392,z:-178,radius:18},{x:369,z:-182,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(338,-128.5)},lights:'red',frame:{yaw:0,pitch:24},state:'On Manton Lane, the Brickhill Drive lights ahead.'},
        line:{pause:{kind:'stop',at:p(363.5,-153.9)},lights:'red',frame:{yaw:0,pitch:28},state:'Stopped at the stop line.'},
        clear:{pause:{kind:'stop',at:p(363.5,-153.9)},lights:'red',frame:{yaw:-20,pitch:28},state:'At the stop line. The lights have turned green.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','slow-down','speed-up','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left on the approach, so the drivers behind know you are turning off towards the test centre.'}},
            {kind:'before',id:'mirror-before-slowing',action:'slow-down',needs:['mirror-interior'],fault:RED_SLOW},
            {kind:'required',id:'no-slowing',anyOf:['slow-down','give-way'],fault:{level:'serious',heading:'Response to signals - traffic lights',title:'Did not slow for the red light',
              message:'The lights were red. Slow down in good time to stop at the line.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Sped up at a red light',
              message:'The lights were red. Speeding up to get through puts the traffic on Brickhill Drive at risk.'}},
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
              message:'Green means go only if the way is clear. Look along Brickhill Drive and Manton Lane for anyone late through the lights, and into the road you turn into for anyone crossing it, before you turn.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited at a green light',
              message:'The lights were green and the way was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look along Brickhill Drive and Manton Lane, then go: the lights were green and the way was clear.'
        }
      ]
    }
  ]
},BEFORE));
