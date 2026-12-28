import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {CLOUGH_CAR,CYCLIST,MINI_CAR,ONCOMING_CAR} from './hullRoute2Paths';

/**
 * Hull, Bank Side and Beverley Road: eight challenges from the test centre off Reservoir Road: out of the test centre
 * and left on to Clough Road at the end of Reservoir Road, right at the Air Street mini-roundabout, pulling up and moving
 * off on Sculcoates Lane, right at the Beverley Road lights, the signal crossing on Beverley Road, right at the Clough
 * Road lights across oncoming traffic, and back along Clough Road, left into Reservoir Road with someone crossing its
 * end. Chosen from the map and the published evidence (content/packs/hull/ROUTES.md). Scene hull-route-2
 * (OpenStreetMap). A practice route, not a confirmed test route.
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
  // (At the line: the houses on the corner hide Clough Road to the right until there.)
  'leave-test-centre':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(590.9,-293.3)},when:{actor:'clough-car',at:p(559.6,-286.1)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the end of Reservoir Road, at the edge of Clough Road.'}},
  // (At the line: the houses on the corner hide Air Street to the right until there.)
  'air-street-mini':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(435.1,438.2)},when:{actor:'mini-car',at:p(419.7,449.8)},frame:{yaw:-45,pitch:40,shift:-4},
    state:'At the give way line of the mini-roundabout.'}},
  'sculcoates-lights':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(-446,337.7)},lights:'red',frame:{yaw:0,pitch:44,shift:-4},
    state:'Approaching the Beverley Road lights. They are red.'}},
  'beverley-crossing':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(-607.5,24)},lights:'red',when:{actor:'beverley-pedestrian',at:p(-620.5,-5.1)},frame:{yaw:0,pitch:52,shift:-6},
    state:'Approaching the crossing on Beverley Road. The lights are red.'}},
  // (In the junction: waiting to turn, with the oncoming car in view.)
  'clough-lights':{first:'approach',second:'centre',place:{pause:{kind:'moving',at:p(-723.5,-385.6)},when:{actor:'oncoming-car',at:p(-718.5,-442.9)},frame:{yaw:0,pitch:44,shift:-4},
    state:'Approaching the Clough Road lights on green.'}},
  // (Waiting to turn: the pedestrian is already crossing the end of Reservoir Road.)
  'reservoir-left':{first:'approach',second:'mouth',place:{pause:{kind:'stop',at:p(573.5,-284.9)},when:{actor:'mouth-pedestrian',at:p(590,-292.1)},panel:'right',frame:{yaw:10,pitch:40,shift:-2},
    state:'Waiting on Clough Road to turn left into Reservoir Road.'}}
};

export const HULL_ROUTE_2:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'hull-2',
  title:'Hull: Bank Side and Beverley Road',
  scene:'hull-route-2',
  briefing:'Hull, Bank Side and Beverley Road: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  // In the test centre's car park, on its aisle, facing the access road.
  start:{x:575.2,z:-438.7,headingDeg:210},
  // The access road, Reservoir Road south, Clough Road east, the Clough Road roundabout's third exit, Bank Side south
  // over the Innovation Drive mini-roundabout to the Air Street mini-roundabout, Air Street and Sculcoates Lane west to
  // the Beverley Road lights, Beverley Road north to the Clough Road lights, Clough Road east, Reservoir Road north and
  // back along the access road.
  through:pts([[601,-412],[592,-330],[660,-290],[725,-150],[660,34],[553,158],[460,372],[380,445],[0,325],[-560,150],[-650,-100],[-700,-300],
    [-400,-380],[300,-300],[560,-288],[592,-350],[601,-412],[559,-437]]),
  // Pulled in to the kerb on Sculcoates Lane (no side roads along this stretch, and room for the cyclist to pass).
  shifts:[{from:p(133.3,339.9),to:p(108.7,335.8),left:.5}],
  actors:[
    {id:'clough-car',name:'blue car',colour:'#1e3a8a',speed:10,path:pts(CLOUGH_CAR)},
    {id:'mini-car',name:'yellow car',colour:'#eab308',speed:7,path:pts(MINI_CAR)},
    // Along Sculcoates Lane from behind the car at the kerb, past it, and on west.
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    // On the signal crossing on Beverley Road, from the pavement on the car's left across to the far one.
    {id:'beverley-pedestrian',name:'pedestrian',colour:'#4b5563',speed:1.3,kind:'pedestrian',waits:true,
      path:pts([[-624.2,-3.7],[-622.3,-4.4],[-620.5,-5.1],[-618.6,-5.8],[-616.7,-6.5],[-614.9,-7.2],[-613,-7.9]])},
    {id:'oncoming-car',name:'grey car',colour:'#6b7280',speed:8,path:pts(ONCOMING_CAR)},
    // Along the pavement of Clough Road, across the end of Reservoir Road.
    {id:'mouth-pedestrian',name:'pedestrian',colour:'#7c3aed',speed:1.3,kind:'pedestrian',
      path:pts([[578,-291.8],[582,-291.9],[586,-292],[590,-292.1],[594,-292.2],[598,-292.3],[602,-292.4]])}
  ],
  challenges:[
    {
      id:'leave-test-centre',
      turn:'left',
      title:'Leaving the test centre: emerging, left turn',
      where:'The end of Reservoir Road, left on to Clough Road',
      instruction:'When you\'re ready, drive out of the test centre and turn right, then at the end of the road, turn left, please.',
      // (The start of the car's planned line.)
      instructAt:p(575.4,-438.6),
      // (Set going as the car comes down Reservoir Road, so it comes along Clough Road as the car reaches the end.)
      starts:[{actor:'clough-car',at:p(594.4,-355.2),delay:0}],
      endAt:p(617.9,-282.5),
      // The end of Reservoir Road, Clough Road to the right, where the blue car comes from, and the carriageway to the
      // roundabout, where it and the car go.
      quiet:[{x:590,z:-286,radius:14},{x:560,z:-287,radius:24},{x:622,z:-283,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(590.5,-305.4)},frame:{yaw:0,pitch:22},state:'On Reservoir Road, Clough Road ahead.'},
        line:{pause:{kind:'stop',at:p(590.9,-293.3)},when:{actor:'clough-car',at:p(559.6,-286.1)},frame:{yaw:-60,pitch:26},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(590.9,-293.3)},when:{actor:'clough-car',at:p(619.3,-282.5)},frame:{yaw:-20,pitch:26},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left as you come to the end, so the drivers on Clough Road know where you are going.'}},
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
              message:'Look right first: turning left, you join the near lane of Clough Road, and its traffic comes from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the blue car',
              message:'The blue car coming along Clough Road from the right was close, in the lane you were joining. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the blue car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the blue car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the blue car coming along Clough Road from the right was close, in the lane you join.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the blue car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too: a vehicle coming the other way may be overtaking, or turning in across you.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The blue car had gone by and Clough Road was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the blue car had gone by.'
        }
      ]
    },
    {
      id:'air-street-mini',
      turn:'right',
      title:'Mini-roundabout, right turn',
      where:'Bank Side at the Air Street and Wincolmlee mini-roundabout, right into Air Street',
      instruction:'At the mini-roundabout, turn right, please.',
      instructAt:p(447.3,406.5),
      // (Set going as the car comes down Bank Side, so it is there whatever traffic held the car up on the way.)
      starts:[{actor:'mini-car',at:p(472.5,341.2),delay:0}],
      endAt:p(399.3,450.7),
      // The mini-roundabout, Air Street, where the yellow car comes from, and Wincolmlee, where it goes.
      quiet:[{x:430,z:452,radius:12},{x:405,z:449,radius:20},{x:421,z:475,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(442.4,420.6)},frame:{yaw:0,pitch:20},state:'Approaching the mini-roundabout.'},
        line:{pause:{kind:'stop',at:p(435.1,438.2)},when:{actor:'mini-car',at:p(419.7,449.8)},frame:{yaw:-45,pitch:34},
          state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(435.1,438.2)},when:{actor:'mini-car',at:p(419.6,477.9)},frame:{yaw:-10,pitch:36},
          state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right on the approach to turn right at a mini-roundabout.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT}
          ],
          accepted:[['mirror-interior','mirror-right','signal-right'],['mirror-right','mirror-interior','signal-right']],
          next:{then:'line'},
          explain:'Interior and right mirrors, then signal right for Air Street.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go','horn'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a mini-roundabout you give way to traffic from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the yellow car',
              message:'The yellow car coming along Air Street, on your right, was going round the mini-roundabout into Wincolmlee, across your way. Give way to it. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['look-right','look-left','give-way'],['look-right','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the yellow car from Air Street, on your right, was coming round the mini-roundabout.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go','horn'],
          rules:[
            {kind:'required',id:'fresh-look',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the yellow car went round. Look right again, along Air Street, just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The yellow car had gone down Wincolmlee and nothing more was coming from Air Street: this was the time to go.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['look-right','look-left','go'],['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the yellow car had gone down Wincolmlee.'
        }
      ]
    },
    {
      id:'sculcoates-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Sculcoates Lane, west of Air Street',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(187.6,348.2),
      // (The cyclist is set going by the move-off, once the car is stopped.)
      starts:[],
      endAt:p(108.6,336.3),
      selfCancel:false,
      // The pull-up, and the stretch of Sculcoates Lane behind it.
      quiet:[{x:109,z:336,radius:34},{x:135,z:340,radius:30}],
      place:{
        approach:{pause:{kind:'moving',at:p(128.4,339.1)},frame:{yaw:-15,pitch:28},state:'On Sculcoates Lane.'},
        stopped:{pause:{kind:'stop',at:p(108.6,336.3)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
      id:'sculcoates-move-off',
      turn:'right',
      title:'Moving off',
      where:'Sculcoates Lane, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(108.6,336.3),
      // (Set going as the car stops at the kerb, 60 m behind it.)
      starts:[{actor:'cyclist',at:p(108.6,336.3),delay:0}],
      endAt:p(84.1,330.9),
      quiet:[{x:109,z:336,radius:40},{x:135,z:340,radius:30}],
      place:{
        check:{pause:{kind:'stop',at:p(108.6,336.3)},when:{actor:'cyclist',at:p(125.8,336.3)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(108.6,336.3)},when:{actor:'cyclist',at:p(90,332.1)},frame:{yaw:-170,pitch:26},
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
              message:'The cyclist had gone by and Sculcoates Lane was clear behind: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the cyclist had gone by.'
        }
      ]
    },
    {
      id:'sculcoates-lights',
      turn:'right',
      title:'Traffic lights, right turn',
      where:'Sculcoates Lane at the Beverley Road lights, right on to Beverley Road',
      instruction:'At the traffic lights, turn right, please.',
      instructAt:p(-409.1,322.5),
      starts:[],
      lights:p(-473.7,347.5),lightsAll:true,
      endAt:p(-493.2,322.7),
      // The junction, Beverley Road both ways from it, and Queens Road opposite.
      quiet:[{x:-483,z:350,radius:22},{x:-495,z:322,radius:20},{x:-470,z:378,radius:20},{x:-505,z:356,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(-446,337.7)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the Beverley Road lights.'},
        line:{pause:{kind:'stop',at:p(-468.2,346.9)},lights:'red',frame:{yaw:0,pitch:28},state:'Stopped at the stop line.'},
        clear:{pause:{kind:'stop',at:p(-468.2,346.9)},lights:'red',frame:{yaw:20,pitch:28},state:'At the stop line. The lights have turned green.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','slow-down','speed-up','signal-left','signal-right'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right on the approach, so the drivers behind and opposite know you are turning on to Beverley Road.'}},
            {kind:'before',id:'mirror-before-slowing',action:'slow-down',needs:['mirror-interior'],fault:RED_SLOW},
            {kind:'required',id:'no-slowing',anyOf:['slow-down','give-way'],fault:{level:'serious',heading:'Response to signals - traffic lights',title:'Did not slow for the red light',
              message:'The lights were red. Slow down in good time to stop at the line.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Sped up at a red light',
              message:'The lights were red. Speeding up to get through puts the traffic on Beverley Road at risk.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT}
          ],
          accepted:[['mirror-interior','mirror-right','signal-right','slow-down'],['mirror-right','mirror-interior','signal-right','slow-down']],
          next:{then:'line'},
          explain:'Interior and right mirrors, signal right, then slow down: the lights were red.'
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
              message:'Green means go only if the way is clear. Look along Beverley Road both ways, and over to Queens Road opposite, before you turn.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited at a green light',
              message:'The lights were green, nothing was coming out of Queens Road opposite and Beverley Road was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look along Beverley Road both ways and over to Queens Road, then go: the lights were green and the way was clear.'
        }
      ]
    },
    {
      id:'beverley-crossing',
      title:'Pedestrian crossing at the traffic lights',
      where:'Beverley Road, the signal crossing by Grafton Street',
      instruction:'Follow the road ahead, please.',
      instructAt:p(-593.4,61.4),
      // (Set going as the car comes up Beverley Road, so they are on it as the car arrives, whatever held it up.)
      starts:[{actor:'beverley-pedestrian',at:p(-593.4,61.4),delay:0}],
      lights:p(-617,-6.4),
      endAt:p(-632.4,-41.4),
      // The crossing, the approach to it, and Beverley Road past it.
      quiet:[{x:-619,z:-8,radius:18},{x:-608,z:22,radius:18},{x:-630,z:-38,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(-607.5,24)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the crossing.'},
        line:{pause:{kind:'stop',at:p(-616.9,-1.3)},lights:'red',when:{actor:'beverley-pedestrian',at:p(-618.6,-5.8)},frame:{yaw:0,pitch:30},
          state:'Stopped at the crossing.'},
        clear:{pause:{kind:'stop',at:p(-616.9,-1.3)},lights:'red',when:{actor:'beverley-pedestrian',at:p(-613,-7.9)},frame:{yaw:0,pitch:30},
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
      id:'clough-lights',
      turn:'right',
      title:'Traffic lights, right turn',
      where:'Beverley Road at the Clough Road lights, right on to Clough Road',
      instruction:'At the traffic lights, turn right, please.',
      instructAt:p(-721.4,-327.4),
      // (Set going as the car comes up to the lights. Asked about 36 m short of where the two would meet, it is still 8 m short of there as the car
      // stops in the junction to wait.)
      starts:[{actor:'oncoming-car',at:p(-721.4,-327.4),delay:0}],
      lights:p(-721.4,-395.6),lightsAll:true,
      endAt:p(-690.1,-405.3),
      // The junction, Beverley Road north, where the grey car comes from, Beverley Road behind the car, where it goes,
      // Clough Road and Cottingham Road.
      quiet:[{x:-721,z:-405,radius:24},{x:-719,z:-440,radius:28},{x:-722,z:-368,radius:24},{x:-695,z:-405,radius:18},{x:-747,z:-408,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(-724.3,-362.3)},frame:{yaw:0,pitch:20},state:'Approaching the Clough Road lights on green.'},
        centre:{pause:{kind:'stop',at:p(-723.1,-399.2)},when:{actor:'oncoming-car',at:p(-718.5,-431.9)},frame:{yaw:0,pitch:32},
          state:'Waiting in the junction to turn right.'},
        clear:{pause:{kind:'stop',at:p(-723.1,-399.2)},when:{actor:'oncoming-car',at:p(-720.5,-372)},frame:{yaw:30,pitch:32},
          state:'Still waiting in the junction. The lights are green.'}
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
            {kind:'unsafe',id:'turned-across',action:'go',fault:{level:'dangerous',heading:'Judgement - crossing',title:'Turned across the oncoming car',
              message:'The grey car coming down Beverley Road opposite, going straight over on its green, was a few seconds away, and it has priority over you turning right. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights means only "I am here". Others may read it as an invitation, and nobody should act on it.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the grey car coming down Beverley Road opposite was going straight over, and it has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Clough Road',
              message:'Before you turn, look into Clough Road (on your right): someone may be crossing its mouth.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'Nothing more was coming down Beverley Road and the lights were still green: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Check Clough Road is clear to turn into, then go: nothing more was coming the other way.'
        }
      ]
    },
    {
      id:'reservoir-left',
      turn:'left',
      title:'Left turn, someone crossing the side road',
      where:'Clough Road, left into Reservoir Road',
      instruction:'Take the next road on the left, please.',
      instructAt:p(493.9,-292.4),
      starts:[{actor:'mouth-pedestrian',at:p(493.9,-292.4),delay:0}],
      endAt:p(590.7,-320),
      // (And the way in to the test centre, a dead end: everyday cars that had gone in before the learner's stood in its way there.)
      quietUntil:p(558.0,-434.7),
      // The end of Reservoir Road, and Clough Road up to it.
      quiet:[{x:590,z:-290,radius:16},{x:562,z:-287,radius:16},{x:573,z:-426,radius:30}],
      place:{
        approach:{pause:{kind:'moving',at:p(543.6,-287.7)},frame:{yaw:0,pitch:22},state:'On Clough Road, Reservoir Road ahead on the left.'},
        mouth:{pause:{kind:'stop',at:p(573.5,-284.9)},when:{actor:'mouth-pedestrian',at:p(590,-292.1)},frame:{yaw:10,pitch:30},
          state:'Waiting to turn left into Reservoir Road.'},
        clear:{pause:{kind:'stop',at:p(573.5,-284.9)},when:{actor:'mouth-pedestrian',at:p(602,-292.4)},frame:{yaw:10,pitch:30},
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
              message:'Signal left in good time for Reservoir Road.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left'],['mirror-left','mirror-interior','signal-left']],
          next:{then:'mouth'},
          explain:'Interior and left mirrors (a cyclist could be in the cycle lane on your left), then signal left for Reservoir Road.'
        },
        {
          id:'mouth',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go','horn'],
          neutral:['look-right','look-left'],
          rules:[
            {kind:'unsafe',id:'pedestrian',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Turned in at someone crossing',
              message:'The pedestrian was crossing the end of Reservoir Road. Someone already crossing a road you turn into has priority: wait for them. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:PED_HORN}
          ],
          accepted:[['give-way'],['look-left','give-way'],['look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the pedestrian was crossing the end of Reservoir Road, and they have priority.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior','look-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Reservoir Road',
              message:'Before you turn, look into Reservoir Road again: someone else may be about to cross, or a van coming out.'}},
            {kind:'required',id:'mirror-left',anyOf:['mirror-left'],when:'go',fault:{level:'minor',heading:'Use of mirrors - change direction',title:'No left mirror before turning',
              message:'Check the left mirror just before you turn: a cyclist may have come up beside you while you waited.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited with the way clear',
              message:'The pedestrian was across and Reservoir Road was clear: this was the time to turn.'}}
          ],
          accepted:[['look-left','mirror-left','go'],['mirror-left','look-left','go'],['look-right','look-left','mirror-left','go']],
          next:{go:'done'},
          explain:'Look into Reservoir Road again and check the left mirror, then go: the pedestrian was across.'
        }
      ]
    }
  ]
},BEFORE));
