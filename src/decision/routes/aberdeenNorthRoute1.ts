import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {BROADFOLD_CAR,CYCLIST,RING_CAR} from './aberdeenNorthRoute1Paths';

/**
 * Aberdeen North, Ellon Road, The Parkway and Scotstown Road: eight challenges from the test centre on Cloverhill Road,
 * Bridge of Don: right out of Cloverhill Road on to Broadfold Road, the signal crossing on Ellon Road, first exit at the
 * Scotstown roundabout, pulling up and moving off on Scotstown Road past Gordon Place, the signal crossing on Scotstown
 * Road at North Donside Road, left at the Ellon Road lights, and left from Broadfold Road back into Cloverhill Road.
 * Chosen from the map and the published evidence (content/packs/aberdeen-north/ROUTES.md). Scene aberdeen-north-route-1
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

/** One decision before and one after at each challenge (the owner's rule, beforeAfter.ts), the first on the move unless
 * the hazard is in view only at the line, or the moment is set by where the car waits. */
const BEFORE:Record<string,BeforeMerge>={
  // (At the line: the units on the corner hide Broadfold Road to the right until there.)
  'leave-test-centre':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(74.5,13.5)},when:{actor:'broadfold-car',at:p(112.3,18.8)},frame:{yaw:-70,pitch:40,shift:-4},
    state:'At the end of Cloverhill Road, at the edge of Broadfold Road.'}},
  'ellon-crossing':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(373.1,-9.7)},lights:'red',when:{actor:'ellon-pedestrian',at:p(384,-40.8)},frame:{yaw:0,pitch:52,shift:-6},
    state:'Approaching the crossing on Ellon Road. The lights are red.'}},
  // (At the line: the roundabout's north side, where the blue car comes round, is in view only close in.)
  'scotstown-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-522.8,-390.2)},when:{actor:'ring-car',at:p(-549.2,-402.4)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line of the Scotstown roundabout.'}},
  'scotstown-crossing':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(-234.2,400.7)},lights:'red',when:{actor:'scotstown-pedestrian',at:p(-205.2,436)},frame:{yaw:0,pitch:52,shift:-6},
    state:'Approaching the crossing on Scotstown Road. The lights are red.'}},
  'ellon-lights':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(233.1,386.4)},lights:'red',frame:{yaw:0,pitch:44,shift:-4},
    state:'Approaching the Ellon Road lights on North Donside Road. They are red.'}},
  'cloverhill-left':{first:'approach',second:'mouth',place:{pause:{kind:'stop',at:p(95.5,10.5)},when:{actor:'mouth-pedestrian',at:p(80.9,9.4)},panel:'right',frame:{yaw:10,pitch:40,shift:-2},
    state:'Waiting to turn left into Cloverhill Road.'}}
};

export const ABERDEEN_NORTH_ROUTE_1:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'aberdeen-north-1',
  title:'Aberdeen North: Ellon Road, The Parkway and Scotstown Road',
  scene:'aberdeen-north-route-1',
  briefing:'Aberdeen North, Ellon Road, The Parkway and Scotstown Road: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:48.2,z:68.4,headingDeg:15},
  // Cloverhill Road, Broadfold Road east, Ellon Road north, the Parkway roundabout, The Parkway west, the Scotstown
  // roundabout, Scotstown Road south, North Donside Road east, the Ellon Road lights, Ellon Road north, Broadfold Road west
  // and Cloverhill Road back to the test centre.
  through:pts([[250,55],[380,-60],[-30,-422],[-403,100],[-60,465],[312,250],[250,55],[60,40]]),
  // Pulled in to the kerb on Scotstown Road, past Gordon Place (room for the cyclist to pass).
  shifts:[{from:p(-400.5,29.2),to:p(-395.4,61.4),left:.6}],
  actors:[
    {id:'broadfold-car',name:'black car',colour:'#1f2328',speed:9,path:pts(BROADFOLD_CAR)},
    // On the crossing on Ellon Road, from the left kerb across the car's lane, on the red.
    {id:'ellon-pedestrian',name:'pedestrian',colour:'#7c2d12',speed:1.3,kind:'pedestrian',waits:true,path:pts([[377.5,-41.6],[381,-41.1],[384,-40.8],[388,-40.2],[391.5,-39.7]])},
    {id:'ring-car',name:'blue car',colour:'#1e3a8a',speed:9,path:pts(RING_CAR)},
    // South down Scotstown Road behind the car, past it at the kerb, and on.
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    // On the crossing on Scotstown Road, from the left kerb across the car's lane, on the red.
    {id:'scotstown-pedestrian',name:'pedestrian',colour:'#4b5563',speed:1.3,kind:'pedestrian',waits:true,path:pts([[-203.3,434.6],[-205.2,436],[-206.8,437.2],[-210.3,439.8],[-212.5,441.4]])},
    // Along Broadfold Road's pavement across the end of Cloverhill Road.
    {id:'mouth-pedestrian',name:'pedestrian',colour:'#7c3aed',speed:1.3,kind:'pedestrian',path:pts([[89.2,13],[85.5,11.4],[80.9,9.4],[76.3,7.4],[72.6,5.8]])}
  ],
  challenges:[
    {
      id:'leave-test-centre',
      turn:'right',
      title:'Leaving the test centre, emerging right',
      where:'Cloverhill Road, right at its end on to Broadfold Road',
      instruction:'When you\'re ready, drive on, and at the end of the road turn right, please.',
      instructAt:p(48.2,68.4),
      // (Set going as the car moves off, so it comes along Broadfold Road as the car reaches the line.)
      starts:[{actor:'broadfold-car',at:p(48.2,68.4),delay:0}],
      endAt:p(124.1,20.5),
      // The junction, Broadfold Road to the right, where the black car comes from, and to the left, where it goes.
      quiet:[{x:84,z:3,radius:20},{x:112,z:19,radius:24},{x:58,z:-16,radius:22}],
      place:{
        approach:{pause:{kind:'moving',at:p(64.6,31.5)},frame:{yaw:0,pitch:22},state:'Approaching the end of Cloverhill Road.'},
        line:{pause:{kind:'stop',at:p(74.5,13.5)},when:{actor:'broadfold-car',at:p(112.3,18.8)},frame:{yaw:-70,pitch:26},state:'At the end of Cloverhill Road.'},
        clear:{pause:{kind:'stop',at:p(74.5,13.5)},when:{actor:'broadfold-car',at:p(58.2,-16.4)},frame:{yaw:-20,pitch:26},state:'Still at the end of Cloverhill Road.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right on the approach, so the traffic on Broadfold Road knows where you are going.'}},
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
              message:'Look right first: turning right, you cross the near lane of Broadfold Road, and its traffic comes from Ellon Road on the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the black car',
              message:'The black car coming along Broadfold Road from the right was close, in the lane you were crossing. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the black car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the black car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the black car coming along Broadfold Road from the right was close, in the lane you cross.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the black car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: turning right, you join the far lane, and its traffic comes along Broadfold Road from the left.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The black car had gone by and Broadfold Road was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the black car had gone by and Broadfold Road was clear both ways.'
        }
      ]
    },
    {
      id:'ellon-crossing',
      title:'Pedestrian crossing at the traffic lights',
      where:'Ellon Road, the signal crossing north of Broadfold Road',
      instruction:'Follow the road ahead, please.',
      instructAt:p(348.1,76.1),
      // (Set going from close in, so they are on the crossing as the car arrives, whatever held it up.)
      starts:[{actor:'ellon-pedestrian',at:p(368.2,7.4),delay:0}],
      lights:p(391,-43),
      endAt:p(399.2,-98.5),
      // The crossing and the approach to it.
      quiet:[{x:384,z:-41,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(368.2,7.4)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the crossing on Ellon Road at 40 mph.'},
        line:{pause:{kind:'stop',at:p(379.8,-32.7)},lights:'red',when:{actor:'ellon-pedestrian',at:p(384,-40.8)},frame:{yaw:0,pitch:30},
          state:'Stopped at the crossing.'},
        clear:{pause:{kind:'stop',at:p(379.8,-32.7)},lights:'red',when:{actor:'ellon-pedestrian',at:p(391.5,-39.7)},frame:{yaw:0,pitch:30},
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
      id:'scotstown-roundabout',
      turn:'left',
      title:'Roundabout, turn left (first exit)',
      where:'The Parkway, first exit at the Scotstown roundabout on to Scotstown Road',
      instruction:'At the roundabout, take the first exit, please.',
      instructAt:p(-455.9,-424.2),
      // (Set going as the car comes along The Parkway, 80 m back: paced to come round as the car stops at the line,
      // whatever held the car up on the way.)
      starts:[{actor:'ring-car',at:p(-455.9,-424.2),delay:0}],
      endAt:p(-525.9,-334.5),
      // The entry, the roundabout's north side, where the blue car comes round from The Parkway west, and Scotstown Road,
      // where it goes and the car leaves.
      quiet:[{x:-523,z:-390,radius:14},{x:-550,z:-402,radius:18},{x:-534,z:-365,radius:18},{x:-575,z:-380,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(-500.6,-407.2)},frame:{yaw:0,pitch:22},state:'Approaching the Scotstown roundabout on The Parkway.'},
        line:{pause:{kind:'stop',at:p(-522.8,-390.2)},when:{actor:'ring-car',at:p(-549.2,-402.4)},frame:{yaw:-70,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-522.8,-390.2)},when:{actor:'ring-car',at:p(-534.2,-363.3)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left on the approach: the first exit, Scotstown Road, is to the left, and the traffic round the roundabout needs to know you are leaving.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up into the roundabout',
              message:'Approach a roundabout at a speed you can stop from at the line: traffic was coming round from the right.'}}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left'],['mirror-left','mirror-interior','signal-left']],
          next:{then:'line'},
          explain:'Interior and left mirrors, then signal left: the first exit, Scotstown Road, is to the left.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a roundabout you give way to traffic coming round from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the blue car',
              message:'The blue car coming round from The Parkway west, on your right, was close and crossing your way in. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the blue car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the blue car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the blue car coming round from The Parkway west, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-left','give-way','go'],
          neutral:['look-left','mirror-left'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the blue car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The blue car had gone off down Scotstown Road and nothing more was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go'],['look-right','mirror-left','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the blue car had gone off down Scotstown Road.'
        }
      ]
    },
    {
      id:'scotstown-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Scotstown Road, past Gordon Place',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(-408,-16.7),
      // (The cyclist is set going by the move-off, once the car is stopped.)
      starts:[],
      endAt:p(-394.8,61.3),
      selfCancel:false,
      // The pull-up, Gordon Place behind and Cardens Knowe ahead.
      quiet:[{x:-395,z:61,radius:34},{x:-414,z:-46,radius:22},{x:-390,z:105,radius:20}],
      place:{
        approach:{pause:{kind:'moving',at:p(-400.5,29.2)},frame:{yaw:-15,pitch:28},state:'On Scotstown Road at 30 mph.'},
        stopped:{pause:{kind:'stop',at:p(-394.8,61.3)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
              message:'Choose where to stop before you pull in: on the straight, well past Gordon Place, short of Cardens Knowe.'}},
            {kind:'distractor',id:'at-junction',action:'stop-at-junction',fault:{level:'serious',heading:'Normal stops',title:'Stopped at a junction',
              message:'Never stop within 10 metres of a junction: drivers coming out of Gordon Place could not see past you.'}},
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
      id:'scotstown-move-off',
      turn:'right',
      title:'Moving off',
      where:'Scotstown Road, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(-394.8,61.3),
      // (Set going as the car stops at the kerb, 130 m behind it.)
      starts:[{actor:'cyclist',at:p(-394.8,61.3),delay:0}],
      endAt:p(-387.4,111.2),
      // (And Scotstown Road behind, where the cyclist comes from.)
      quiet:[{x:-395,z:61,radius:40},{x:-414,z:-46,radius:22},{x:-403,z:10,radius:30},{x:-390,z:105,radius:20}],
      place:{
        check:{pause:{kind:'stop',at:p(-394.8,61.3)},when:{actor:'cyclist',at:p(-399.5,41)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(-394.8,61.3)},when:{actor:'cyclist',at:p(-392.5,84.9)},frame:{yaw:-170,pitch:26},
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
              message:'The cyclist had gone by, on down Scotstown Road, and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the cyclist had gone by.'
        }
      ]
    },
    {
      id:'scotstown-crossing',
      title:'Pedestrian crossing at the traffic lights',
      where:'Scotstown Road, the signal crossing at North Donside Road',
      instruction:'Follow the road ahead, please.',
      instructAt:p(-265.7,347.9),
      // (Set going from close in, so they are on the crossing as the car arrives, whatever held it up.)
      starts:[{actor:'scotstown-pedestrian',at:p(-234.2,400.7),delay:0}],
      lights:p(-206,437),
      endAt:p(-139.3,464.9),
      // The crossing and the approach to it.
      quiet:[{x:-207,z:437,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(-234.2,400.7)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the crossing on Scotstown Road at 30 mph.'},
        line:{pause:{kind:'stop',at:p(-213.4,429.1)},lights:'red',when:{actor:'scotstown-pedestrian',at:p(-205.2,436)},frame:{yaw:0,pitch:30},
          state:'Stopped at the crossing.'},
        clear:{pause:{kind:'stop',at:p(-213.4,429.1)},lights:'red',when:{actor:'scotstown-pedestrian',at:p(-212.5,441.4)},frame:{yaw:0,pitch:30},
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
      id:'ellon-lights',
      turn:'left',
      title:'Traffic lights, left turn',
      where:'North Donside Road, left at the Ellon Road lights',
      instruction:'At the traffic lights, turn left, please.',
      instructAt:p(187.5,406.9),
      starts:[],
      lights:p(290,366),lightsAll:true,
      endAt:p(291.8,326.4),
      // The junction, its crossing, and Ellon Road north, where the car goes.
      quiet:[{x:285,z:370,radius:24},{x:292,z:340,radius:20}],
      place:{
        approach:{pause:{kind:'moving',at:p(233.1,386.4)},lights:'red',frame:{yaw:0,pitch:22},state:'Approaching the Ellon Road lights on North Donside Road.'},
        line:{pause:{kind:'stop',at:p(263.2,375.7)},lights:'red',frame:{yaw:0,pitch:28},state:'Stopped at the stop line.'},
        clear:{pause:{kind:'stop',at:p(263.2,375.7)},lights:'red',frame:{yaw:-20,pitch:30},state:'At the stop line. The lights have turned green.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left on the approach to the lights, so the traffic behind knows where you are going.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Sped up at a red light',
              message:'The lights were red. Slow down to stop at the line.'}}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left'],['mirror-left','mirror-interior','signal-left']],
          next:{then:'line'},
          explain:'Interior and left mirrors, then signal left, ready to stop at the red light.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-left','give-way','go'],
          neutral:['look-left','look-right','mirror-left'],
          rules:[
            {kind:'unsafe',id:'red-light',action:'go',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Went through a red light',
              message:'The lights were red, with Ellon Road traffic crossing in front. The examiner had to stop the car.'}}
          ],
          accepted:[['give-way'],['mirror-left','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait at the line: the lights were red.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-left','give-way','go'],
          neutral:['mirror-left'],
          rules:[
            {kind:'required',id:'check-junction',anyOf:['look-left','look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check before turning',
              message:'Green means go only if the way is clear. Look both ways for anyone late through the lights, and at the crossing on Ellon Road, before you turn.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited at a green light',
              message:'The lights were green and the junction was clear: this was the time to go.'}}
          ],
          accepted:[['look-left','look-right','go'],['look-right','look-left','go'],['look-left','look-right','mirror-left','go']],
          next:{go:'done'},
          explain:'Look both ways and at the crossing, then turn left: the lights were green and the way was clear.'
        }
      ]
    },
    {
      id:'cloverhill-left',
      turn:'left',
      title:'Left turn, someone crossing the side road',
      where:'Broadfold Road, left into Cloverhill Road, back to the test centre',
      instruction:'Take the next road on the left, please.',
      instructAt:p(166,36.5),
      starts:[{actor:'mouth-pedestrian',at:p(166,36.5),delay:0}],
      endAt:p(64.2,32),
      // The end of Cloverhill Road, and Broadfold Road up to it.
      quiet:[{x:82,z:9,radius:16},{x:104,z:15,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(117.7,20.8)},frame:{yaw:0,pitch:22},state:'On Broadfold Road at 30 mph, Cloverhill Road ahead on the left.'},
        mouth:{pause:{kind:'stop',at:p(95.5,10.5)},when:{actor:'mouth-pedestrian',at:p(80.9,9.4)},frame:{yaw:10,pitch:30},
          state:'Waiting to turn left into Cloverhill Road.'},
        clear:{pause:{kind:'stop',at:p(95.5,10.5)},when:{actor:'mouth-pedestrian',at:p(72.6,5.8)},frame:{yaw:10,pitch:30},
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
              message:'Signal left in good time for Cloverhill Road.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left'],['mirror-left','mirror-interior','signal-left']],
          next:{then:'mouth'},
          explain:'Interior and left mirrors (a cyclist could be on your left), then signal left for Cloverhill Road.'
        },
        {
          id:'mouth',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go','horn'],
          neutral:['look-right','look-left'],
          rules:[
            {kind:'unsafe',id:'pedestrian',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Turned in at someone crossing',
              message:'The pedestrian was crossing the end of Cloverhill Road. Someone already crossing a road you turn into has priority: wait for them. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:PED_HORN}
          ],
          accepted:[['give-way'],['look-left','give-way'],['look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the pedestrian was crossing the end of Cloverhill Road, and they have priority.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior','look-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Cloverhill Road',
              message:'Before you turn, look into Cloverhill Road again: someone else may be about to cross, or a car coming out.'}},
            {kind:'required',id:'mirror-left',anyOf:['mirror-left'],when:'go',fault:{level:'minor',heading:'Use of mirrors - change direction',title:'No left mirror before turning',
              message:'Check the left mirror just before you turn: a cyclist may have come up beside you while you waited.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited with the way clear',
              message:'The pedestrian was across and Cloverhill Road was clear: this was the time to turn.'}}
          ],
          accepted:[['look-left','mirror-left','go'],['mirror-left','look-left','go'],['look-right','look-left','mirror-left','go']],
          next:{go:'done'},
          explain:'Look into Cloverhill Road again and check the left mirror, then go: the pedestrian was across.'
        }
      ]
    }
  ]
},BEFORE));
