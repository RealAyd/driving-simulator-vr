import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {BRICKHILL_CAR,CYCLIST,MINI_CAR,TURNER_CAR} from './bedfordRoute1Paths';

/**
 * Bedford, Brickhill Drive and Turner Way: eight challenges from the test centre at Bedford Heights, Manton Lane: right
 * out of the test centre at the Manton Lane lights, pulling up and moving off on Brickhill Drive, left at the Kestrel
 * Road mini-roundabout, right out of Curlew Crescent on to Brickhill Drive, left into Gainsborough Rise with someone
 * crossing its end, right out on to Turner Way, and ahead at the Brickhill Drive lights back to the test centre. Chosen
 * from the map and the published evidence (content/packs/bedford/ROUTES.md). Scene bedford-route-1 (OpenStreetMap). A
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
  'leave-test-centre':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(-311.2,285.6)},lights:'red',frame:{yaw:0,pitch:40,shift:-3},
    state:'Driving out of the test centre, the Manton Lane lights ahead on red.'}},
  // (At the line: the houses on the corner hide the mini-roundabout's far side until there.)
  'kestrel-mini':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(383.8,-218.5)},when:{actor:'mini-car',at:p(410.5,-214.6)},frame:{yaw:-30,pitch:40,shift:-4},
    state:'At the give way line of the mini-roundabout.'}},
  // (At the line: the houses on the corner hide Brickhill Drive to the right until there.)
  'curlew-emerge':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(168.3,-156.4)},when:{actor:'brickhill-car',at:p(142.2,-125.4)},frame:{yaw:-70,pitch:40,shift:-4},
    state:'At the end of Curlew Crescent, at the edge of Brickhill Drive.'}},
  // (Waiting to turn: the pedestrian is already crossing the end of Gainsborough Rise.)
  'gainsborough-left':{first:'approach',second:'mouth',place:{pause:{kind:'stop',at:p(-56.7,147.6)},when:{actor:'mouth-pedestrian',at:p(-61.1,166.6)},panel:'right',frame:{yaw:10,pitch:40,shift:-2},
    state:'Waiting on Brickhill Drive to turn left into Gainsborough Rise.'}},
  // (At the line: the houses on the corner hide Turner Way to the right until there.)
  'turner-emerge':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-129.7,502)},when:{actor:'turner-car',at:p(-161.6,509.4)},frame:{yaw:-70,pitch:40,shift:-4},
    state:'At the end of Gainsborough Rise, at the edge of Turner Way.'}},
  'brickhill-lights':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(-287.2,346.5)},lights:'red',frame:{yaw:0,pitch:44,shift:-4},
    state:'Approaching the Brickhill Drive lights. They are red.'}}
};

export const BEDFORD_ROUTE_1:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'bedford-1',
  title:'Bedford: Brickhill Drive and Turner Way',
  scene:'bedford-route-1',
  briefing:'Bedford, Brickhill Drive and Turner Way: decisions only\n\nThe car drives itself. At each challenge the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  // In the car park at the centre's map pin, on its one-way aisle, facing the way out.
  start:{x:-372.4,z:332.3,headingDeg:243},
  // Along the car park's aisle, out to Manton Lane's western arm, the Manton Lane lights, the Brickhill Drive lights,
  // Brickhill Drive north-east to the Kestrel Road mini-roundabout, Kestrel Road north, Curlew Crescent west and south,
  // Brickhill Drive south-west, Gainsborough Rise, Turner Way west, Manton Lane north-east through the Brickhill Drive
  // lights, the Manton Lane lights, and back into the car park.
  through:pts([[-409,345],[-341,302],[-275,292],[-15,110],[394,-210],[387,-390],[284,-521],[137,-437],[125,-312],[149,-191],[61,-6],
    [-30,330],[-98,445],[-292,440],[-290,350],[-272,308],[-341,302],[-409,345],[-402,361],[-386,359]]),
  // Pulled in to the kerb on Brickhill Drive (no side roads on the left along this stretch, and room for the cyclist to pass).
  shifts:[{from:p(-120.4,201),to:p(-108.4,190.4),left:0.5}],
  actors:[
    // Along Brickhill Drive from behind the car at the kerb, past it, and on north-east.
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    {id:'mini-car',name:'yellow car',colour:'#eab308',speed:7,path:pts(MINI_CAR)},
    {id:'brickhill-car',name:'blue car',colour:'#1e3a8a',speed:10,path:pts(BRICKHILL_CAR)},
    // Along the pavement of Brickhill Drive, across the end of Gainsborough Rise.
    {id:'mouth-pedestrian',name:'pedestrian',colour:'#7c3aed',speed:1.3,kind:'pedestrian',
      path:pts([[-51.3,158],[-53.6,160],[-57.4,163.3],[-61.1,166.6],[-64.9,169.9],[-68.6,173.2],[-70.9,175.2]])},
    {id:'turner-car',name:'red car',colour:'#b91c1c',speed:9,path:pts(TURNER_CAR)}
  ],
  challenges:[
    {
      id:'leave-test-centre',
      turn:'right',
      title:'Leaving the test centre, right at the traffic lights',
      where:'The way out of the test centre at the Manton Lane lights, right on to Manton Lane',
      instruction:'When you\'re ready, drive out of the test centre and turn right, please.',
      instructAt:p(-372.4,332.3),
      starts:[],
      lights:p(-284,282.1),
      endAt:p(-271.7,302.7),
      // The junction, Manton Lane north, and Manton Lane south to the Brickhill Drive lights.
      quiet:[{x:-278,z:284,radius:16},{x:-283,z:255,radius:20},{x:-272,z:305,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(-311.2,285.6)},lights:'red',frame:{yaw:0,pitch:22},state:'Driving out of the test centre, the Manton Lane lights ahead on red.'},
        line:{pause:{kind:'stop',at:p(-292.6,283)},lights:'red',frame:{yaw:0,pitch:28},state:'Stopped at the stop line.'},
        clear:{pause:{kind:'stop',at:p(-292.6,283)},lights:'red',frame:{yaw:-20,pitch:28},state:'At the stop line. The lights have turned green.'}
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
      id:'brickhill-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Brickhill Drive, south-west of Gainsborough Rise',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(-160.3,235.9),
      // (The cyclist is set going by the move-off, once the car is stopped.)
      starts:[],
      endAt:p(-108.7,190),
      selfCancel:false,
      // The pull-up, and the stretch of Brickhill Drive behind it.
      quiet:[{x:-108.7,z:190,radius:34},{x:-140,z:218.1,radius:30}],
      place:{
        approach:{pause:{kind:'moving',at:p(-126.4,206.2)},frame:{yaw:-15,pitch:28},state:'On Brickhill Drive.'},
        stopped:{pause:{kind:'stop',at:p(-108.7,190)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
      id:'brickhill-move-off',
      turn:'right',
      title:'Moving off',
      where:'Brickhill Drive, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(-108.7,190),
      // (Set going as the car stops at the kerb, 80 m behind it.)
      starts:[{actor:'cyclist',at:p(-108.7,190),delay:0}],
      endAt:p(-88.4,172.3),
      quiet:[{x:-108.7,z:190,radius:40},{x:-140,z:218.1,radius:30}],
      place:{
        check:{pause:{kind:'stop',at:p(-108.7,190)},when:{actor:'cyclist',at:p(-120.4,203.1)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(-108.7,190)},when:{actor:'cyclist',at:p(-94.6,178.7)},frame:{yaw:-170,pitch:26},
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
              message:'The cyclist had gone by and Brickhill Drive was clear behind: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the cyclist had gone by.'
        }
      ]
    },
    {
      id:'kestrel-mini',
      turn:'left',
      title:'Mini-roundabout, left turn',
      where:'Brickhill Drive at the Kestrel Road mini-roundabout, left into Kestrel Road',
      instruction:'At the mini-roundabout, turn left, please.',
      // (Given 170 m out, so Kestrel Road is kept clear of other traffic in good time.)
      instructAt:p(236.9,-185.9),
      // (Set going as the car comes along Whitegate Lane, so it is there whatever traffic held the car up on the way.)
      starts:[{actor:'mini-car',at:p(287.2,-203.5),delay:0}],
      endAt:p(393.1,-273.8),
      // (Kept along Kestrel Road and Curlew Crescent until the next challenge takes over: both narrow, with cars parked
      // along them, and traffic meeting the car face to face there locked, the car standing in it for good.)
      quietUntil:p(130,-378),
      // The mini-roundabout, Brickhill Drive east, where the yellow car comes from, and Kestrel Road, where it and the car
      // go; and Kestrel Road and Curlew Crescent on round.
      quiet:[{x:394,z:-218,radius:14},{x:420,z:-214,radius:22},{x:394,z:-250,radius:20},{x:388,z:-300,radius:30},
        {x:385,z:-355,radius:30},{x:384,z:-405,radius:24},{x:384,z:-440,radius:18},{x:384,z:-470,radius:18},
        {x:350,z:-489,radius:22},{x:312,z:-508,radius:22},{x:277,z:-524,radius:22},{x:240,z:-524,radius:22},
        {x:203,z:-503,radius:22},{x:169,z:-485,radius:22},{x:142,z:-458,radius:22},{x:134,z:-417,radius:22}],
      place:{
        approach:{pause:{kind:'moving',at:p(365.8,-217.1)},frame:{yaw:0,pitch:20},state:'Approaching the mini-roundabout at 30 mph.'},
        line:{pause:{kind:'stop',at:p(383.8,-218.5)},when:{actor:'mini-car',at:p(410.5,-214.6)},frame:{yaw:-40,pitch:34},
          state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(383.8,-218.5)},when:{actor:'mini-car',at:p(393.8,-261.5)},frame:{yaw:10,pitch:36},
          state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left on the approach to turn left at a mini-roundabout.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left'],['mirror-left','mirror-interior','signal-left']],
          next:{then:'line'},
          explain:'Interior and left mirrors, then signal left for Kestrel Road.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go','horn'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a mini-roundabout you give way to traffic from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the yellow car',
              message:'The yellow car coming along Brickhill Drive from the far side of the mini-roundabout was already going round it into Kestrel Road, across your way. Give way to it. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['look-right','look-left','give-way'],['look-right','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the yellow car from Brickhill Drive east was already coming round the mini-roundabout into Kestrel Road.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go','horn'],
          rules:[
            {kind:'required',id:'fresh-look',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the yellow car went round. Look right again, round the mini-roundabout, just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The yellow car had gone up Kestrel Road and nothing more was coming round: this was the time to go.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['look-right','look-left','go'],['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the yellow car had gone up Kestrel Road ahead of you.'
        }
      ]
    },
    {
      id:'curlew-emerge',
      turn:'right',
      title:'Emerging, right turn',
      where:'The end of Curlew Crescent, right on to Brickhill Drive',
      instruction:'At the end of the road, turn right, please.',
      // (Given 120 m out, so the junction is kept clear of other traffic in good time.)
      instructAt:p(128.4,-269.6),
      // (Set going as the car comes to the junction, so it comes along Brickhill Drive as the car reaches the end.)
      starts:[{actor:'brickhill-car',at:p(132.7,-246.7),delay:0}],
      endAt:p(140.8,-120.4),
      // The mouth of Curlew Crescent, Brickhill Drive to the right, where the blue car comes from, and to the left, where it
      // goes. (Not the middle of the junction: a car waiting there to turn into Curlew Crescent waits for the blue car.)
      quiet:[{x:170,z:-152,radius:5},{x:142,z:-124,radius:24},{x:200,z:-168,radius:22}],
      place:{
        approach:{pause:{kind:'moving',at:p(158.4,-171.4)},frame:{yaw:0,pitch:22},state:'On Curlew Crescent, Brickhill Drive ahead.'},
        line:{pause:{kind:'stop',at:p(168.3,-156.4)},when:{actor:'brickhill-car',at:p(142.2,-125.4)},frame:{yaw:-70,pitch:26},state:'At the give way line, Brickhill Drive ahead.'},
        clear:{pause:{kind:'stop',at:p(168.3,-156.4)},when:{actor:'brickhill-car',at:p(205.8,-170.4)},frame:{yaw:-20,pitch:26},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right as you come to the end, so the drivers on Brickhill Drive know where you are going.'}},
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
              message:'Look right first: the traffic in the near lane of Brickhill Drive, which you cross, comes from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the blue car',
              message:'The blue car coming along Brickhill Drive from the right was close, in the lane you were crossing. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the blue car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the blue car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the blue car coming along Brickhill Drive from the right was close, in the lane you cross.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the blue car went by. Look right again just before you go.'}},
            {kind:'required',id:'fresh-look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too: turning right, you join the far lane, and its traffic comes from the left.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The blue car had gone by and Brickhill Drive was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the blue car had gone by and Brickhill Drive was clear both ways.'
        }
      ]
    },
    {
      id:'gainsborough-left',
      turn:'left',
      title:'Left turn, someone crossing the side road',
      where:'Brickhill Drive, left into Gainsborough Rise',
      instruction:'Take the next road on the left, please.',
      instructAt:p(14.9,80.8),
      starts:[{actor:'mouth-pedestrian',at:p(14.9,80.8),delay:0}],
      endAt:p(-44.1,197.9),
      // The end of Gainsborough Rise, and Brickhill Drive up to it.
      quiet:[{x:-64,z:164,radius:16},{x:-45,z:140,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(-28.3,122.5)},frame:{yaw:0,pitch:22},state:'On Brickhill Drive at 30 mph, Gainsborough Rise ahead on the left.'},
        mouth:{pause:{kind:'stop',at:p(-56.7,147.6)},when:{actor:'mouth-pedestrian',at:p(-61.1,166.6)},frame:{yaw:10,pitch:30},
          state:'Waiting to turn left into Gainsborough Rise.'},
        clear:{pause:{kind:'stop',at:p(-56.7,147.6)},when:{actor:'mouth-pedestrian',at:p(-70.9,175.2)},frame:{yaw:10,pitch:30},
          state:'Still waiting to turn left.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left in good time for Gainsborough Rise.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left'],['mirror-left','mirror-interior','signal-left']],
          next:{then:'mouth'},
          explain:'Interior and left mirrors (a cyclist could be on your left), then signal left for Gainsborough Rise.'
        },
        {
          id:'mouth',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go','horn'],
          neutral:['look-right','look-left'],
          rules:[
            {kind:'unsafe',id:'pedestrian',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Turned in at someone crossing',
              message:'The pedestrian was crossing the end of Gainsborough Rise. Someone already crossing a road you turn into has priority: wait for them. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:PED_HORN}
          ],
          accepted:[['give-way'],['look-left','give-way'],['look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the pedestrian was crossing the end of Gainsborough Rise, and they have priority.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior','look-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Gainsborough Rise',
              message:'Before you turn, look into Gainsborough Rise again: someone else may be about to cross, or a car coming out.'}},
            {kind:'required',id:'mirror-left',anyOf:['mirror-left'],when:'go',fault:{level:'minor',heading:'Use of mirrors - change direction',title:'No left mirror before turning',
              message:'Check the left mirror just before you turn: a cyclist may have come up beside you while you waited.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited with the way clear',
              message:'The pedestrian was across and Gainsborough Rise was clear: this was the time to turn.'}}
          ],
          accepted:[['look-left','mirror-left','go'],['mirror-left','look-left','go'],['look-right','look-left','mirror-left','go']],
          next:{go:'done'},
          explain:'Look into Gainsborough Rise again and check the left mirror, then go: the pedestrian was across.'
        }
      ]
    },
    {
      id:'turner-emerge',
      turn:'right',
      title:'Emerging, right turn',
      where:'The end of Gainsborough Rise, right on to Turner Way',
      instruction:'At the end of the road, turn right, please.',
      instructAt:p(-78.6,429.8),
      // (Set going as the car comes to the junction, so it comes along Turner Way as the car reaches the end.)
      starts:[{actor:'turner-car',at:p(-78.6,429.8),delay:0}],
      endAt:p(-171.6,513.4),
      // (Kept along Turner Way to Manton Lane: met face to face on its bend, the car and a cyclist stood for good.)
      quietUntil:p(-295,440.9),
      // The junction, Turner Way to the right, where the red car comes from, and to the left, where it goes; and Turner
      // Way on to Manton Lane.
      quiet:[{x:-132,z:510,radius:14},{x:-175,z:515,radius:24},{x:-110,z:516,radius:20},{x:-230,z:526,radius:24},
        {x:-270,z:512,radius:20},{x:-293,z:485,radius:22},{x:-297,z:455,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(-125.5,480.6)},frame:{yaw:0,pitch:22},state:'On Gainsborough Rise, Turner Way ahead.'},
        line:{pause:{kind:'stop',at:p(-129.7,502)},when:{actor:'turner-car',at:p(-161.6,509.4)},frame:{yaw:-70,pitch:26},state:'At the give way line, Turner Way ahead.'},
        clear:{pause:{kind:'stop',at:p(-129.7,502)},when:{actor:'turner-car',at:p(-109.5,516.4)},frame:{yaw:-20,pitch:26},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right as you come to the end, so the drivers on Turner Way know where you are going.'}},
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
              message:'Look right first: the traffic in the near lane of Turner Way, which you cross, comes from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the red car',
              message:'The red car coming along Turner Way from the right was close, in the lane you were crossing. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the red car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the red car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the red car coming along Turner Way from the right was close, in the lane you cross.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the red car went by. Look right again just before you go.'}},
            {kind:'required',id:'fresh-look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too: turning right, you join the far lane, and its traffic comes from the left.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The red car had gone by and Turner Way was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the red car had gone by and Turner Way was clear both ways.'
        }
      ]
    },
    {
      id:'brickhill-lights',
      turn:'left',
      title:'Traffic lights, left turn',
      where:'Manton Lane at the Brickhill Drive lights, left towards the test centre',
      instruction:'At the end of the road, turn right, then at the traffic lights, turn left, please.',
      instructAt:p(-293.9,443.7),
      starts:[],
      lights:p(-270.9,331.8),lightsAll:true,
      endAt:p(-268.4,315.8),
      // The junction, Brickhill Drive ahead, and Manton Lane to the left, where the car goes, and behind.
      quiet:[{x:-268,z:320,radius:22},{x:-245,z:310,radius:20},{x:-290,z:340,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(-287.2,346.5)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the Brickhill Drive lights at 30 mph.'},
        line:{pause:{kind:'stop',at:p(-274.9,334.8)},lights:'red',frame:{yaw:0,pitch:28},state:'Stopped at the stop line.'},
        clear:{pause:{kind:'stop',at:p(-274.9,334.8)},lights:'red',frame:{yaw:0,pitch:28},state:'At the stop line. The lights have turned green.'}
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
              message:'The lights were red. Speeding up to get through puts the traffic coming out of Brickhill Drive at risk.'}},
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
              message:'The lights were green and the junction was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look along Brickhill Drive and Manton Lane, then go: the lights were green and the way was clear.'
        }
      ]
    }
  ]
},BEFORE));
