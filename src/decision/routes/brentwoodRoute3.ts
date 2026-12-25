import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {CRESCENT_CAR,CYCLIST,MINI_CAR,RING_CAR,WARLEY_CAR} from './brentwoodRoute3Paths';

/**
 * Brentwood, Weald Road and Western Road: eight challenges from the kerb on Junction Road, where the recorded tests set off
 * and finish: right at the end of Junction Road on to Crescent Road, right at the Western Road mini-roundabout off
 * Weald Road, pulling up and moving off on North Road, the zebra crossing on William Hunter Way, the signal crossing at
 * the High Street lights on Weald Road, the second exit at the Queen's Road roundabout from the north, and right off
 * Warley Hill back into Junction Road. Chosen from the map and the recorded test routes (content/packs/brentwood/
 * ROUTES.md). Scene brentwood-route-3 (OpenStreetMap). A practice route, not a confirmed test route.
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
  // (At the line: the houses on the corner hide Crescent Road to the right until there.)
  'crescent-emerge':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-252.3,478.2)},when:{actor:'crescent-car',at:p(-231.6,463.8)},frame:{yaw:-70,pitch:40,shift:-4},
    state:'At the give way line at the end of Junction Road.'}},
  'western-mini':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-146.5,-398.9)},when:{actor:'mini-car',at:p(-145.4,-406.8)},frame:{yaw:-30,pitch:40,shift:-4},
    state:'At the give way line of the mini-roundabout.'}},
  'hunter-zebra':{first:'approach',second:'zebra',place:{pause:{kind:'moving',at:p(183.1,-545)},when:{actor:'zebra-pedestrian',at:p(161.7,-538.2)},panel:'right',frame:{yaw:0,pitch:44,shift:4},
    state:'On William Hunter Way, the zebra crossing just ahead.'}},
  'weald-crossing':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(-136.9,-389.5)},lights:'red',when:{actor:'weald-pedestrian',at:p(-122.4,-363.8)},frame:{yaw:0,pitch:52,shift:-6},
    state:'On Weald Road, the crossing at the High Street lights just ahead, at red.'}},
  'queens-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(12.9,6.4)},when:{actor:'ring-car',at:p(8.8,20.9)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line of the Queen\'s Road roundabout.'}},
  // (In the road: waiting to turn, with the oncoming car in view.)
  'junction-road-right':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(-69,707)},when:{actor:'warley-car',at:p(-79.2,746.2)},frame:{yaw:0,pitch:32,shift:-4},
    state:'Waiting on Warley Hill to turn right into Junction Road.'}}
};

export const BRENTWOOD_ROUTE_3:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'brentwood-3',
  title:'Brentwood: Weald Road and Western Road',
  scene:'brentwood-route-3',
  briefing:'Brentwood, Weald Road and Western Road: decisions only\n\nThe car drives itself. At each challenge the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:-202.63,z:642.44,headingDeg:341.99},
  // Junction Road north, Crescent Road east, Warley Hill and Kings Road north through the High Street lights, Weald Road to
  // the Western Road mini-roundabout, Western Road north, North Road east, Ongar Road south, William Hunter Way west, Western
  // Road and Weald Road back to the lights, Kings Road and Warley Hill south, and Junction Road to the finish.
  through:pts([[-165,420],[-15,90],[-137,-380],[-23,-610],[150,-768],[312,-734],[200,-555],[-110,-456],[-100,-310],[-40,-120],[-50,360],[-150,696],[-186,670]]),
  // 1 m right through the left turn out of Crescent Road on to Warley Hill (as planned, the line cut the corner over the pavement); 0.8 m right coming out of the Western Road mini-roundabout on to North Road (the line touched the speed-limit post at its start); and pulled in to the kerb on North Road (room for the cyclist to pass).
  shifts:[{from:p(-56.9,350.5),to:p(-39.6,331.7),left:-1},{from:p(36.1,-738.2),to:p(49.7,-748.3),left:-0.8},{from:p(88.8,-749.6),to:p(112.8,-750.3),left:.5}],
  actors:[
    {id:'crescent-car',name:'white car',colour:'#e5e7eb',speed:9,path:pts(CRESCENT_CAR)},
    {id:'mini-car',name:'yellow car',colour:'#eab308',speed:7,path:pts(MINI_CAR)},
    // Along North Road from behind the car at the kerb, past it, and on east.
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    // On the zebra on William Hunter Way, from the pavement on the car's left across to the far one.
    {id:'zebra-pedestrian',name:'pedestrian',colour:'#4b5563',speed:1.3,kind:'pedestrian',waits:true,path:pts([[162.4,-535.5],[161.7,-538.2],[160.9,-540.9],[160.1,-543.6],[159.4,-546.3]])},
    // On the crossing on Weald Road at the High Street lights, from the pavement on the car's left across to the far one.
    {id:'weald-pedestrian',name:'pedestrian',colour:'#7c2d12',speed:1.3,kind:'pedestrian',waits:true,path:pts([[-120,-365],[-122.4,-363.8],[-124.8,-362.6],[-127.2,-361.4],[-129.6,-360.2]])},
    {id:'ring-car',name:'black car',colour:'#1f2328',speed:8,path:pts(RING_CAR)},
    {id:'warley-car',name:'silver car',colour:'#9ca3af',speed:10,path:pts(WARLEY_CAR)}
  ],
  challenges:[
    {
      id:'crescent-emerge',
      turn:'right',
      title:'Emerging, right turn',
      where:'The end of Junction Road, right on to Crescent Road',
      instruction:'At the end of the road, turn right, please.',
      instructAt:p(-218.7,584.6),
      // (Set going as the car comes up Junction Road, so it comes along Crescent Road as the car reaches the end.)
      starts:[{actor:'crescent-car',at:p(-218.7,584.6),delay:0}],
      endAt:p(-223,459.4),
      // The end of Junction Road, Crescent Road to the right, where the white car comes from, and to the left, where it goes.
      quiet:[{x:-253,z:469,radius:14},{x:-215,z:456,radius:26},{x:-292,z:478,radius:22}],
      place:{
        approach:{pause:{kind:'moving',at:p(-245.6,499.1)},frame:{yaw:0,pitch:22},state:'On Junction Road, the end of the road ahead.'},
        line:{pause:{kind:'stop',at:p(-252.3,478.2)},when:{actor:'crescent-car',at:p(-231.6,463.8)},frame:{yaw:-70,pitch:26},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-252.3,478.2)},when:{actor:'crescent-car',at:p(-282.6,479.8)},frame:{yaw:-20,pitch:26},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right as you come to the end, so the drivers on Crescent Road know where you are going.'}},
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
              message:'Look right first: the traffic in the near lane of Crescent Road, which you cross, comes from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the white car',
              message:'The white car coming along Crescent Road from the right was close, in the lane you were crossing. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the white car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the white car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the white car coming along Crescent Road from the right was close, in the lane you cross.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the white car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too: turning right, you join the far lane, and its traffic comes from the left.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The white car had gone by and Crescent Road was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the white car had gone by and Crescent Road was clear.'
        }
      ]
    },
    {
      id:'western-mini',
      turn:'right',
      title:'Mini-roundabout, right turn',
      where:'Weald Road at the Western Road mini-roundabout, right into Western Road',
      instruction:'At the mini-roundabout, turn right, please.',
      instructAt:p(-102.5,-301.8),
      // (Set going as the car comes up Kings Road to the lights, so it is there whatever held the car up on the way.)
      starts:[{actor:'mini-car',at:p(-102.5,-301.8),delay:0}],
      endAt:p(-143.2,-419),
      // The mini-roundabout, Western Road, where the yellow car comes from, and Weald Road north-west, where it goes.
      quiet:[{x:-150,z:-407,radius:16},{x:-118,z:-448,radius:22},{x:-180,z:-432,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(-133.8,-377.4)},frame:{yaw:0,pitch:20},state:'On Weald Road, the mini-roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(-146.5,-398.9)},when:{actor:'mini-car',at:p(-145.4,-406.8)},frame:{yaw:-30,pitch:34},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-146.5,-398.9)},when:{actor:'mini-car',at:p(-169.3,-415.6)},frame:{yaw:20,pitch:36},state:'Still at the give way line.'}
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
          explain:'Interior and right mirrors, then signal right for Western Road.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go','horn'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a mini-roundabout you give way to traffic from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the yellow car',
              message:'The yellow car coming down Western Road, on your right, was going round the mini-roundabout across your way. Give way to it. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['look-right','look-left','give-way'],['look-right','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the yellow car coming down Western Road, on your right, was coming round the mini-roundabout.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go','horn'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the yellow car went round. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The yellow car had gone round on to Weald Road and nothing more was coming: this was the time to go.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['look-right','look-left','go'],['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the yellow car had gone round on to Weald Road.'
        }
      ]
    },
    {
      id:'north-road-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'North Road, between Western Road and Wellesley Road',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(59.7,-748.4),
      // (The cyclist is set going by the move-off, once the car is stopped.)
      starts:[],
      endAt:p(112.8,-750.3),
      selfCancel:false,
      // The pull-up, and the stretch of North Road behind it.
      quiet:[{x:112.8,z:-750.3,radius:34},{x:59.7,z:-748.4,radius:30}],
      place:{
        approach:{pause:{kind:'moving',at:p(95.8,-749.9)},frame:{yaw:-10,pitch:42},state:'On North Road.',
          // A: where the car stops, on the straight, 20 m past North Road Avenue; B: opposite the first of the cars parked on
          // the right, 18 m on (left kerb, both).
          spots:[p(112.7,-753),p(130.6,-753.3)]},
        stopped:{pause:{kind:'stop',at:p(112.8,-750.3)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','signal-left','signal-right','spot-a','spot-b'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal to pull in',
              message:'Signal left before you pull in, so anyone behind knows you are stopping.'}},
            {kind:'required',id:'place',anyOf:['spot-a'],fault:{level:'serious',heading:'Normal stops',title:'No safe place chosen',
              message:'Choose where to stop before you pull in: A, on the straight, clear of North Road Avenue behind and short of the cars parked opposite B.'}},
            {kind:'distractor',id:'opposite-parked',action:'spot-b',fault:{level:'serious',heading:'Normal stops',title:'Stopped opposite parked cars',
              message:'Never stop opposite parked cars: the gap left between you is too narrow for others to pass safely.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A right signal says you are turning right: to pull in on the left, signal left.'}}
          ],
          accepted:[['mirror-interior','mirror-left','spot-a','signal-left'],['spot-a','mirror-interior','mirror-left','signal-left']],
          next:{then:'stopped'},
          explain:'Stop at A, on the straight and not opposite the parked cars; mirrors, then signal left.'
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
      id:'north-road-move-off',
      turn:'right',
      title:'Moving off',
      where:'North Road, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(112.8,-750.3),
      // (Set going as the car stops at the kerb, 70 m behind it.)
      starts:[{actor:'cyclist',at:p(112.8,-750.3),delay:0}],
      endAt:p(136.8,-751.2),
      quiet:[{x:112.8,z:-750.3,radius:40},{x:59.7,z:-748.4,radius:30}],
      place:{
        check:{pause:{kind:'stop',at:p(112.8,-750.3)},when:{actor:'cyclist',at:p(95.9,-747.9)},frame:{yaw:-155,pitch:26},state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(112.8,-750.3)},when:{actor:'cyclist',at:p(131.8,-751.1)},frame:{yaw:-170,pitch:26},state:'Still at the kerb.'}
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
              message:'The cyclist had gone by, on along North Road, and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the cyclist had gone by.'
        }
      ]
    },
    {
      id:'hunter-zebra',
      title:'Zebra crossing',
      where:'William Hunter Way, the zebra crossing west of the Ongar Road roundabout',
      instruction:'Follow the road ahead, please.',
      instructAt:p(277.7,-584.1),
      // (Set going from close in, as the car comes to the zebra: on foot, someone set going early walks on past the moment depicted if traffic holds the car up.)
      starts:[{actor:'zebra-pedestrian',at:p(210.1,-552.2),delay:0}],
      endAt:p(145.4,-535),
      // The approach to the zebra the car comes along (not William Hunter Way beyond it, where traffic coming the other way queues for the pedestrian).
      quiet:[{x:174.3,z:-542.7,radius:12}],
      place:{
        approach:{pause:{kind:'moving',at:p(183.1,-545)},frame:{yaw:0,pitch:22},state:'On William Hunter Way, the zebra crossing ahead.'},
        zebra:{pause:{kind:'stop',at:p(166.6,-540.7)},when:{actor:'zebra-pedestrian',at:p(161.7,-538.2)},frame:{yaw:0,pitch:30},state:'Stopped at the zebra crossing.'},
        clear:{pause:{kind:'stop',at:p(166.6,-540.7)},when:{actor:'zebra-pedestrian',at:p(159.4,-546.3)},frame:{yaw:0,pitch:30},state:'Still at the zebra crossing.'}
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
              message:'The pedestrian was across and no one else was waiting: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look both ways along the crossing, then go: the pedestrian was across.'
        }
      ]
    },
    {
      id:'weald-crossing',
      title:'Pedestrian crossing at the traffic lights',
      where:'Weald Road, the signal crossing at the High Street lights, ahead into Kings Road',
      instruction:'Follow the road ahead, please.',
      instructAt:p(-141.9,-397.3),
      // (Set going as the car comes out of the Western Road mini-roundabout on to Weald Road, so they are on it as the car arrives.)
      starts:[{actor:'weald-pedestrian',at:p(-141.9,-397.3),delay:0}],
      lights:p(-126.8,-366.6),lightsAll:true,
      endAt:p(-114.5,-344.8),
      // The crossing, the approach to it, and the lights' junction past it.
      quiet:[{x:-124.8,z:-362.6,radius:16},{x:-135.8,z:-387.9,radius:16},{x:-115,z:-344,radius:20}],
      place:{
        approach:{pause:{kind:'moving',at:p(-136.9,-389.5)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the crossing at 30 mph.'},
        line:{pause:{kind:'stop',at:p(-127.6,-371.9)},lights:'red',when:{actor:'weald-pedestrian',at:p(-122.4,-363.8)},frame:{yaw:0,pitch:30},state:'Stopped at the crossing.'},
        clear:{pause:{kind:'stop',at:p(-127.6,-371.9)},lights:'red',when:{actor:'weald-pedestrian',at:p(-129.6,-360.2)},frame:{yaw:0,pitch:30},state:'Still at the crossing.'}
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
      id:'queens-roundabout',
      title:'Roundabout, ahead',
      where:'Kings Road at the Queen\'s Road roundabout, from the north, second exit, on down Kings Road',
      instruction:'At the roundabout, take the second exit, please.',
      instructAt:p(-10.4,-76.3),
      // (Set going as the car comes down Kings Road, so it comes round whatever held the car up on the way.)
      starts:[{actor:'ring-car',at:p(-10.4,-76.3),delay:0}],
      endAt:p(7.6,52.9),
      // The entry, the roundabout, Kings Road south, where the black car comes from, and Queen's Road, where it goes; and
      // Westbury Road's mouth on Kings Road on the way down (in traffic a car pulling out stopped across the car's lane).
      quiet:[{x:15,z:17,radius:14},{x:7,z:52,radius:16},{x:38,z:-2,radius:16},{x:4,z:-15,radius:14},{x:-46,z:-149,radius:12}],
      place:{
        approach:{pause:{kind:'moving',at:p(2.5,-12.8)},frame:{yaw:0,pitch:22},state:'On Kings Road, the roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(12.9,6.4)},when:{actor:'ring-car',at:p(8.8,20.9)},frame:{yaw:-60,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(12.9,6.4)},when:{actor:'ring-car',at:p(33.8,-5.3)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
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
              message:'For the second exit, going ahead, give no signal on the approach: signal left only once you pass the exit before yours, Queen\'s Road.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A right signal says you are going on round past your exit: everyone waiting at the next entries would be misled.'}},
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
              message:'The black car coming round the roundabout from Kings Road south, on your right, was close, crossing your way in. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the black car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the black car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the black car coming round from Kings Road south, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['look-left','mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the black car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The black car had gone off into Queen\'s Road and nothing more was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the black car had gone off into Queen\'s Road. Signal left once you pass Queen\'s Road.'
        }
      ]
    },
    {
      id:'junction-road-right',
      turn:'right',
      title:'Right turn across oncoming traffic',
      where:'Warley Hill, right into Junction Road',
      instruction:'Take the next road on the right, please.',
      instructAt:p(-56.9,587.9),
      // (Set going as the car comes down Warley Hill, so it is there whatever held the car up on the way.)
      starts:[{actor:'warley-car',at:p(-56.9,587.9),delay:0}],
      endAt:p(-100.6,708),
      // The end of Junction Road, Warley Hill ahead, where the silver car comes from, and behind the car, where it goes.
      quiet:[{x:-71,z:712,radius:18},{x:-79,z:752,radius:24},{x:-62,z:675,radius:20}],
      place:{
        approach:{pause:{kind:'moving',at:p(-63.4,677.5)},frame:{yaw:0,pitch:20},state:'On Warley Hill, Junction Road ahead on the right.'},
        centre:{pause:{kind:'stop',at:p(-69,707)},when:{actor:'warley-car',at:p(-79.2,746.2)},frame:{yaw:0,pitch:32},state:'Waiting to turn right into Junction Road.'},
        clear:{pause:{kind:'stop',at:p(-69,707)},when:{actor:'warley-car',at:p(-64.5,661.1)},frame:{yaw:-40,pitch:32},state:'Still waiting to turn right.'}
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
            {kind:'unsafe',id:'turned-across',action:'go',fault:{level:'dangerous',heading:'Judgement - crossing',title:'Turned across the oncoming silver car',
              message:'The silver car coming up Warley Hill towards you was a few seconds away, and turning right you give way to it. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights means only "I am here". Others may read it as an invitation, and nobody should act on it.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the silver car coming up Warley Hill towards you has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Junction Road',
              message:'Before you turn, look into Junction Road (on your right): someone may be walking across its mouth.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The silver car had gone by and nothing more was coming: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go'],['look-right','look-left','go']],
          next:{go:'done'},
          explain:'Look into Junction Road, then go: the silver car had gone by.'
        }
      ]
    }
  ]
},BEFORE));
