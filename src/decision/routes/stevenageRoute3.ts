import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {CHURCH_CAR,CYCLIST,HIGH_CAR,MINI_CAR,NORTH_CAR} from './stevenageRoute3Paths';

/**
 * Stevenage, Walkern Road and North Road: eight challenges from the test centre on Primett Road: Drapers Way, left on to
 * the High Street, right at the James Way mini-roundabout, Walkern Road over its mini-roundabout and zebra crossing,
 * Almonds Lane (pulling up and moving off), Rectory Lane, left out on to North Road, south over its zebra crossings, the
 * High Street, ahead at the James Way mini-roundabout, and Drapers Way and Primett Road back. Chosen from the map and the
 * published evidence (content/packs/stevenage/ROUTES.md). Scene stevenage-route-3 (OpenStreetMap). A practice route, not
 * a confirmed test route.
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
  // (At the line: the buildings on the corner hide the High Street to the right until there.)
  'drapers-emerge':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-349.5,448.8)},when:{actor:'high-car',at:p(-336.9,466.2)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the end of Drapers Way.'}},
  // (At the line: the mini-roundabout's traffic from the right is in view only there.)
  'walkern-mini':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-274,213.4)},when:{actor:'church-car',at:p(-269.5,235.9)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line of the Walkern Road mini-roundabout.'}},
  'walkern-zebra':{first:'approach',second:'zebra',place:{pause:{kind:'moving',at:p(236.2,9.2)},when:{actor:'zebra-pedestrian',at:p(264.7,6.5)},panel:'right',frame:{yaw:0,pitch:44,shift:4},
    state:'On Walkern Road, the zebra crossing just ahead.'}},
  // (At the line: the hedges on the corner hide North Road to the right until there.)
  'north-emerge':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-380.4,-695.8)},when:{actor:'north-car',at:p(-390.2,-721.4)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the end of Rectory Lane.'}},
  'north-road-zebra':{first:'approach',second:'zebra',place:{pause:{kind:'moving',at:p(-380.3,-451)},when:{actor:'north-pedestrian',at:p(-377.2,-401.8)},panel:'right',frame:{yaw:0,pitch:44,shift:4},
    state:'On North Road, the zebra crossing just ahead.'}},
  // (At the line: the mini-roundabout's traffic from the right is in view only there.)
  'james-way-mini':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-400.2,207.8)},when:{actor:'mini-car',at:p(-400.4,228.6)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line of the James Way mini-roundabout.'}}
};

export const STEVENAGE_ROUTE_3:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'stevenage-3',
  title:'Stevenage: Walkern Road and North Road',
  scene:'stevenage-route-3',
  briefing:'Stevenage, Walkern Road and North Road: decisions only\n\nThe car drives itself. At each challenge the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:-416.3,z:498.9,headingDeg:178},
  // Primett Road, Drapers Way, the High Street, Walkern Road, Almonds Lane, Rectory Lane, North Road, the High Street,
  // Drapers Way and Primett Road.
  through:pts([[-411,467],[-343,445],[-372,321],[-396,221],[-330,204],[-259,218],[-203,172],[-57,100],[105,31],[242,10],[413,-48],[515,-75],[492,-150],[467,-254],
    [443,-364],[418,-471],[396,-529],[279,-546],[105,-639],[-222,-639],[-380,-700],[-389,-601],[-388,-540],[-376,-368],[-371,-292],[-382,-182],[-401,-64],
    [-412,-13],[-422,116],[-415,178],[-372,321],[-343,445],[-411,467],[-400,520]]),
  shifts:[
    // Pulled in to the kerb on Almonds Lane (nothing parked along this stretch: room for the cyclist to pass).
    {from:p(498.6,-113.3),to:p(487.5,-162),left:0.4},
    // Along Drapers Way, kept off the car parked on the right.
    {from:p(-379.4,456.7),to:p(-355.4,449.9),left:0.4}],
  actors:[
    {id:'high-car',name:'white van',colour:'#e5e7eb',speed:8,path:pts(HIGH_CAR)},
    {id:'church-car',name:'blue car',colour:'#2563eb',speed:7,path:pts(CHURCH_CAR)},
    // On the zebra on Walkern Road, from the pavement on the car's side across to the far one.
    {id:'zebra-pedestrian',name:'pedestrian',colour:'#4b5563',speed:1.3,kind:'pedestrian',waits:true,path:pts([[264.1,2.5],[264.2,3.5],[264.4,4.5],[264.5,5.5],[264.7,6.5],[264.8,7.5],[264.9,8.5],[265.1,9.5],[265.2,10.5],[265.4,11.5],[265.5,12.4]])},
    // Behind the car along Almonds Lane, past it at the kerb, and on north.
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    {id:'north-car',name:'grey car',colour:'#6b7280',speed:8,path:pts(NORTH_CAR)},
    // On the zebra on North Road, from the pavement on the car's side across to the far one.
    {id:'north-pedestrian',name:'pedestrian',colour:'#7c2d12',speed:1.3,kind:'pedestrian',waits:true,path:pts([[-373.2,-402],[-374.2,-402],[-375.2,-401.9],[-376.2,-401.8],[-377.2,-401.8],[-378.2,-401.7],[-379.2,-401.6],[-380.2,-401.6],[-381.2,-401.5],[-382.2,-401.4],[-383.2,-401.4]])},
    {id:'mini-car',name:'red car',colour:'#dc2626',speed:7,path:pts(MINI_CAR)}
  ],
  challenges:[
    {
      id:'drapers-emerge',
      turn:'left',
      title:'Emerging, left turn',
      where:'The end of Drapers Way, left on to the High Street',
      instruction:'At the end of the road, turn left, please.',
      instructAt:p(-398.8,461.8),
      // (Set going as the direction is given: paced to come as the car reaches the line, whatever held the car up on the way.)
      starts:[{actor:'high-car',at:p(-398.8,461.8),delay:0}],
      endAt:p(-342.6,420),
      // Drapers Way behind the car only (nothing held in the High Street, where traffic would wait for the car and the car for it).
      quiet:[{x:-375,z:455,radius:10}],
      place:{
        approach:{pause:{kind:'moving',at:p(-369.8,453.9)},frame:{yaw:0,pitch:22},state:'Driving along Drapers Way to the High Street.'},
        line:{pause:{kind:'stop',at:p(-349.5,448.8)},when:{actor:'high-car',at:p(-336.9,466.2)},frame:{yaw:-60,pitch:30},state:'At the end of Drapers Way.'},
        clear:{pause:{kind:'stop',at:p(-349.5,448.8)},when:{actor:'high-car',at:p(-348.6,428)},frame:{yaw:-20,pitch:30},state:'Still at the end of Drapers Way.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left on the approach, so the traffic on the High Street knows where you are going.'}},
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
              message:'Look right first: the white van coming up the High Street from the right, in the lane you were joining was coming.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the white van',
              message:'The white van coming up the High Street from the right, in the lane you were joining was close, in the lane you were joining. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the white van\'s way',
              message:'Edging out put the car\'s nose into the white van\'s way. Wait behind the line until it has gone by.'}}
          ],
          accepted:[['look-right','look-left','give-way'],['look-left','look-right','give-way'],['look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the white van coming up the High Street from the right, in the lane you were joining was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go','horn'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the white van went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: traffic, or someone crossing, can come from that side as well.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The white van had gone by and the High Street was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look both ways again, then go: the white van had gone by and the High Street was clear.'
        }
      ]
    },
    {
      id:'walkern-mini',
      title:'Mini-roundabout, ahead',
      where:'Walkern Road, ahead at the mini-roundabout by Church Lane',
      instruction:'At the mini-roundabout, follow the road ahead, please.',
      instructAt:p(-359.4,207.5),
      // (Set going as the direction is given: paced to come as the car reaches the line, whatever held the car up on the way.)
      starts:[{actor:'church-car',at:p(-359.4,207.5),delay:0}],
      endAt:p(-237.6,184.2),
      // The entry from the west (not the mini-roundabout, where the blue car comes round).
      quiet:[{x:-290,z:210,radius:10}],
      place:{
        approach:{pause:{kind:'moving',at:p(-300.6,208.1)},frame:{yaw:0,pitch:22},state:'On Walkern Road, the mini-roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(-274,213.4)},when:{actor:'church-car',at:p(-269.5,235.9)},frame:{yaw:-60,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-274,213.4)},when:{actor:'church-car',at:p(-247.6,201.2)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-left','mirror-right'],
          rules:[
            {kind:'required',id:'mirror',anyOf:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'No mirror on the approach',
              message:'Check the interior mirror as you slow for the mini-roundabout: you need to know how close the traffic behind is.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for a turn you are not making',
              message:'A left signal says you are turning into Church Lane. Going ahead along Walkern Road, give no signal on the approach.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for a turn you are not making',
              message:'A right signal says you are going round past the exit ahead. Going ahead, give no signal on the approach.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up into the mini-roundabout',
              message:'Approach a mini-roundabout at a speed you can stop from at the line: traffic was coming from the right.'}}
          ],
          accepted:[['mirror-interior'],['mirror-interior','mirror-left']],
          next:{then:'line'},
          explain:'Interior mirror and no signal on the approach: you were going ahead.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a mini-roundabout you give way to traffic from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the blue car',
              message:'The blue car coming round from Church Lane on the right, on your right, was close and crossing your way in. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the blue car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the blue car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the blue car coming round from Church Lane on the right, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the blue car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The blue car had gone off along Walkern Road and nothing more was coming: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the blue car had gone off along Walkern Road.'
        }
      ]
    },
    {
      id:'walkern-zebra',
      title:'Zebra crossing',
      where:'Walkern Road, the zebra crossing',
      instruction:'Follow the road ahead, please.',
      instructAt:p(166.4,13.9),
      // (Set going from close in, as the car comes to the zebra: on foot, someone set going early walks on past the moment depicted if traffic holds the car up.)
      starts:[{actor:'zebra-pedestrian',at:p(220.2,10.2),delay:0}],
      endAt:p(294.2,-4.4),
      // The zebra and the approach the car comes along.
      quiet:[{x:262,z:8,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(236.2,9.2)},frame:{yaw:0,pitch:22},state:'On Walkern Road, the zebra crossing ahead.'},
        zebra:{pause:{kind:'stop',at:p(256.1,7.4)},when:{actor:'zebra-pedestrian',at:p(264.7,6.5)},frame:{yaw:0,pitch:30},
          state:'Stopped at the zebra crossing.'},
        clear:{pause:{kind:'stop',at:p(256.1,7.4)},when:{actor:'zebra-pedestrian',at:p(265.4,11.5)},frame:{yaw:0,pitch:30},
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
              message:'The pedestrian was across and no one else was waiting: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look both ways along the crossing, then go: the pedestrian was across.'
        }
      ]
    },
    {
      id:'almonds-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Almonds Lane, between Walkern Road and Weston Road',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(498.6,-113.3),
      // (Set going as the direction is given, behind the car.)
      starts:[{actor:'cyclist',at:p(498.6,-113.3),delay:0}],
      endAt:p(487.5,-162),
      selfCancel:false,
      // The pull-up, and the road behind it.
      quiet:[{x:487,z:-162,radius:30}],
      place:{
        approach:{pause:{kind:'moving',at:p(489.5,-152.2)},frame:{yaw:-15,pitch:28},state:'On Almonds Lane at 30 mph.'},
        stopped:{pause:{kind:'stop',at:p(487.5,-162)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','signal-left','signal-right','stop-at-junction','stop-past-junction'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal to pull in',
              message:'Signal left before you pull in, so the cyclist behind knows you are stopping.'}},
            {kind:'required',id:'place',anyOf:['stop-past-junction'],fault:{level:'serious',heading:'Normal stops',title:'No safe place chosen',
              message:'Choose where to stop before you pull in: on the straight, clear of Weston Road ahead.'}},
            {kind:'distractor',id:'at-junction',action:'stop-at-junction',fault:{level:'serious',heading:'Normal stops',title:'Stopped at a junction',
              message:'Never stop within 10 metres of a junction: drivers coming out of Weston Road ahead could not see past you.'}},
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
      id:'almonds-move-off',
      turn:'right',
      title:'Moving off',
      where:'Almonds Lane, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(487.5,-162),
      // (Also here, for practising this challenge on its own.)
      starts:[{actor:'cyclist',at:p(498.6,-113.3),delay:0}],
      endAt:p(477.9,-211.1),
      quiet:[{x:487,z:-162,radius:36},{x:478,z:-211,radius:16}],
      place:{
        check:{pause:{kind:'stop',at:p(487.5,-162)},when:{actor:'cyclist',at:p(491.3,-153.2)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(487.5,-162)},when:{actor:'cyclist',at:p(479.3,-204.7)},frame:{yaw:-170,pitch:26},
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
              message:'The cyclist had gone by, on along Almonds Lane, and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the cyclist had gone by.'
        }
      ]
    },
    {
      id:'north-emerge',
      turn:'left',
      title:'Emerging, left turn',
      where:'The end of Rectory Lane, left on to North Road',
      instruction:'At the end of the road, turn left, please.',
      instructAt:p(-309.4,-667.7),
      // (Set going as the direction is given: paced to come as the car reaches the line, whatever held the car up on the way.)
      starts:[{actor:'north-car',at:p(-309.4,-667.7),delay:0}],
      endAt:p(-388,-620.7),
      // Rectory Lane behind the car only (nothing held in North Road, where traffic would wait for the car and the car for it).
      quiet:[{x:-360,z:-692,radius:10}],
      place:{
        approach:{pause:{kind:'moving',at:p(-363.7,-692.6)},frame:{yaw:0,pitch:22},state:'Approaching the end of Rectory Lane.'},
        line:{pause:{kind:'stop',at:p(-380.4,-695.8)},when:{actor:'north-car',at:p(-390.2,-721.4)},frame:{yaw:-60,pitch:30},state:'At the end of Rectory Lane.'},
        clear:{pause:{kind:'stop',at:p(-380.4,-695.8)},when:{actor:'north-car',at:p(-387.8,-679.5)},frame:{yaw:-20,pitch:30},state:'Still at the end of Rectory Lane.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left on the approach, so the traffic on North Road knows where you are going.'}},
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
              message:'Look right first: the grey car coming down North Road from the right, in the lane you were joining was coming.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the grey car',
              message:'The grey car coming down North Road from the right, in the lane you were joining was close, in the lane you were joining. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the grey car\'s way',
              message:'Edging out put the car\'s nose into the grey car\'s way. Wait behind the line until it has gone by.'}}
          ],
          accepted:[['look-right','look-left','give-way'],['look-left','look-right','give-way'],['look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the grey car coming down North Road from the right, in the lane you were joining was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go','horn'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the grey car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: traffic, or someone crossing, can come from that side as well.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The grey car had gone by and North Road was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look both ways again, then go: the grey car had gone by and North Road was clear.'
        }
      ]
    },
    {
      id:'north-road-zebra',
      title:'Zebra crossing',
      where:'North Road, the zebra crossing by Burymead',
      instruction:'Follow the road ahead, please.',
      instructAt:p(-382.2,-475.9),
      // (Set going from close in, as the car comes to the zebra: on foot, someone set going early walks on past the moment depicted if traffic holds the car up.)
      starts:[{actor:'north-pedestrian',at:p(-380.3,-451),delay:0}],
      endAt:p(-374.2,-371.2),
      // The zebra and the approach the car comes along.
      quiet:[{x:-377,z:-406,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(-380.3,-451)},frame:{yaw:0,pitch:22},state:'On North Road, the zebra crossing ahead.'},
        zebra:{pause:{kind:'stop',at:p(-377.2,-410.1)},when:{actor:'north-pedestrian',at:p(-377.2,-401.8)},frame:{yaw:0,pitch:30},
          state:'Stopped at the zebra crossing.'},
        clear:{pause:{kind:'stop',at:p(-377.2,-410.1)},when:{actor:'north-pedestrian',at:p(-382.2,-401.4)},frame:{yaw:0,pitch:30},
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
              message:'The pedestrian was across and no one else was waiting: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look both ways along the crossing, then go: the pedestrian was across.'
        }
      ]
    },
    {
      id:'james-way-mini',
      title:'Mini-roundabout, ahead',
      where:'The High Street, ahead at the James Way mini-roundabout',
      instruction:'At the mini-roundabout, follow the road ahead, please.',
      instructAt:p(-420.7,93.4),
      // (Set going as the direction is given: paced to come as the car reaches the line, whatever held the car up on the way.)
      starts:[{actor:'mini-car',at:p(-420.7,93.4),delay:0}],
      endAt:p(-372,321),
      // (Kept clear until the car is back in the car park: with traffic, pattern 14, it was held short of the finish.)
      quietUntil:p(-400,520),
      // The entry from the north (not the mini-roundabout, where the red car comes round).
      quiet:[{x:-410,z:185,radius:8},{x:-411,z:467,radius:25},{x:-343,z:445,radius:20}],
      place:{
        approach:{pause:{kind:'moving',at:p(-413.7,172.9)},frame:{yaw:0,pitch:22},state:'On the High Street, the James Way mini-roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(-400.2,207.8)},when:{actor:'mini-car',at:p(-400.4,228.6)},frame:{yaw:-60,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-400.2,207.8)},when:{actor:'mini-car',at:p(-383.9,209.1)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-left','mirror-right'],
          rules:[
            {kind:'required',id:'mirror',anyOf:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'No mirror on the approach',
              message:'Check the interior mirror as you slow for the mini-roundabout: you need to know how close the traffic behind is.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for a turn you are not making',
              message:'A left signal says you are turning into Walkern Road. Going ahead along the High Street, give no signal on the approach.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for a turn you are not making',
              message:'A right signal says you are going round past the exit ahead. Going ahead, give no signal on the approach.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up into the mini-roundabout',
              message:'Approach a mini-roundabout at a speed you can stop from at the line: traffic was coming from the right.'}}
          ],
          accepted:[['mirror-interior'],['mirror-interior','mirror-left']],
          next:{then:'line'},
          explain:'Interior mirror and no signal on the approach: you were going ahead.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a mini-roundabout you give way to traffic from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the red car',
              message:'The red car coming up the High Street the other way, turning right round the mini-roundabout into Walkern Road, on your right, was close and crossing your way in. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the red car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the red car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the red car coming up the High Street the other way, turning right round the mini-roundabout into Walkern Road, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the red car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The red car had gone into Walkern Road and nothing more was coming: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the red car had gone into Walkern Road.'
        }
      ]
    }
  ]
},BEFORE));
