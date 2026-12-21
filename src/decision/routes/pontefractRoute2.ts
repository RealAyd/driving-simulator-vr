import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {PASS_CAR,RING_CAR,TOP_CAR,TURNING_CAR,WAITING_CAR} from './pontefractRoute2Paths';

/**
 * Pontefract, Tomahawk Trail and Thunderhead Ridge: eight challenges from the test centre on Whistler Drive: left out of
 * the way out with a car signalling to turn in, ahead (second exit) at the Colorado Way roundabout, pulling up and
 * moving off on Colorado Way, the first exit at the roundabout at its top, the fourth exit at the Thunderhead Ridge
 * roundabout past a car waiting to come on, the signal crossing on Colorado Way with someone waiting on a green, and
 * right into the test centre with someone crossing its way in. Chosen from the map and the published evidence
 * (content/packs/pontefract/ROUTES.md). Scene pontefract-route-2 (OpenStreetMap). A practice route, not a confirmed test
 * route.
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
  // (At the line: the roundabout's island hides the traffic coming round until there.)
  'colorado-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(596.1,-63.9)},when:{actor:'ring-car',at:p(617.4,-70.9)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line of the Colorado Way roundabout.'}},
  // (At the line: the planting on the island hides the traffic coming round from Leeds Road until there.)
  'top-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-209.0,-672.9)},when:{actor:'top-car',at:p(-230.9,-699.6)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line of the roundabout at the top of Colorado Way.'}},
  // (Waiting on Whistler Drive to turn, with the person crossing the way in in view.)
  'centre-right':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(361.0,152.7)},when:{actor:'centre-pedestrian',at:p(349.0,143.5)},frame:{yaw:0,pitch:36,shift:-2},
    state:'On Whistler Drive, turning right into the test centre. Someone is crossing its way in.'}}
};

export const PONTEFRACT_ROUTE_2:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'pontefract-2',
  title:'Pontefract: Tomahawk Trail and Thunderhead Ridge',
  scene:'pontefract-route-2',
  briefing:'Pontefract, Tomahawk Trail and Thunderhead Ridge: decisions only\n\nThe car drives itself. At each challenge the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:352.9,z:115.3,headingDeg:180},
  // The test centre's way out, Whistler Drive east to the Colorado Way roundabout, Tomahawk Trail west to the Thunderhead
  // Ridge roundabout, Colorado Way north to the roundabout at its top, Thunderhead Ridge back south, the Thunderhead Ridge
  // roundabout, Colorado Way south-east over the crossing, the Colorado Way roundabout, Whistler Drive, and back in.
  through:pts([[480,85],[530,-205],[350,-285],[150,-300],[-80,-518],[-180,-655],[-245,-560],[-126,-423],[-34,-253],[141,-165],[342,-60],[560,-70],[505,40],[440,138],[351.8,120.2]]),
  shifts:[
    // Through the small roundabout on Tomahawk Trail, a tight left between the pavement's corner and the bollard on
    // Tomahawk Trail's splitter: kept right going round, then left on the way off.
    {from:p(481.2,-231.5),to:p(474.0,-238.0),left:-1.9},{from:p(464.0,-251.0),to:p(452.0,-253.0),left:1.1}
  ],
  // (No pull-in to the kerb for the stop on Colorado Way: the car stops in its lane, and the blue car goes out round it.)
  actors:[
    {id:'turning-car',name:'white car',colour:'#e5e7eb',speed:8,path:pts(TURNING_CAR),
      signals:[{from:p(298.0,135.0),to:p(348.7,145.3),side:'left'}]},
    {id:'ring-car',name:'silver car',colour:'#9ca3af',speed:9,path:pts(RING_CAR)},
    {id:'pass-car',name:'blue car',colour:'#2563eb',speed:9,path:pts(PASS_CAR)},
    {id:'top-car',name:'red car',colour:'#dc2626',speed:9,path:pts(TOP_CAR)},
    {id:'waiting-car',name:'black car',colour:'#1f2328',speed:7,waits:true,path:pts(WAITING_CAR)},
    // Waiting at the signal crossing on Colorado Way, on the car's side; crossing once the car has gone by.
    {id:'crossing-pedestrian',name:'pedestrian',colour:'#4b5563',speed:1.3,kind:'pedestrian',waits:true,path:pts([[322.6,-71.0],[322.4,-69.0],[322.2,-67.0],[322.0,-65.0],[321.6,-63.0],[321.2,-61.0]])},
    // Along Whistler Drive's pavement, across the test centre's way in from east to west.
    {id:'centre-pedestrian',name:'pedestrian',colour:'#7c3aed',speed:1.3,kind:'pedestrian',waits:true,path:pts([[355.5,143.8],[353.5,143.7],[351.5,143.6],[350.0,143.6],[349.0,143.5],[347.5,143.4],[345.5,143.3],[343.5,143.2]])}
  ],
  challenges:[
    {
      id:'leave-test-centre',
      turn:'left',
      title:'Leaving the test centre',
      where:'The test centre\'s way out, left on to Whistler Drive',
      instruction:'When you\'re ready, drive out of the test centre and turn left, please.',
      instructAt:p(352.9,115.3),
      starts:[{actor:'turning-car',at:p(352.9,115.3),delay:0}],
      endAt:p(381.4,151.0),
      quiet:[{x:351,z:146,radius:16},{x:290,z:140,radius:24},{x:326,z:147,radius:22},{x:370,z:150,radius:22},{x:350,z:118,radius:14}],
      place:{
        line:{pause:{kind:'stop',at:p(351.6,141.8)},when:{actor:'turning-car',at:p(331.2,142.9)},frame:{yaw:-70,pitch:32},
          state:'At the end of the test centre\'s way out, at the edge of Whistler Drive.'},
        clear:{pause:{kind:'stop',at:p(351.6,141.8)},when:{actor:'turning-car',at:p(350.5,113.6)},frame:{yaw:-30,pitch:32},
          state:'Still at the edge of Whistler Drive.'}
      },
      stages:[
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-left','signal-left','signal-right','give-way','go'],
          neutral:['look-left','mirror-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: turning left, you join the near lane of Whistler Drive, and its traffic comes from the right.'}},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left so the drivers on Whistler Drive know what you are doing.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out on a signal',
              message:'The white car coming along Whistler Drive from the right was signalling left, but it had not turned yet: a signal is no promise. It was close, in the lane you were joining. The examiner had to stop the car.'}}
          ],
          accepted:[['look-right','signal-left','give-way'],['signal-left','look-right','give-way'],['look-right','look-left','signal-left','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Signal left and wait: the white car from the right was signalling left, but until it turns it may be going straight on, in the lane you join.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go','horn'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the white car turned in. Look right again just before you go.'}},
            {kind:'required',id:'fresh-look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: someone may be overtaking towards you, or crossing the way out on foot.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The white car had turned in past you and Whistler Drive was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the white car had turned in, and Whistler Drive was clear.'
        }
      ]
    },
    {
      id:'colorado-roundabout',
      title:'Roundabout, ahead',
      where:'Whistler Drive at the Colorado Way roundabout (A639), second exit on to Tomahawk Trail',
      instruction:'At the roundabout, take the second exit, please.',
      instructAt:p(550.7,-4.6),
      starts:[{actor:'ring-car',at:p(576.0,-22.5),delay:0}],
      endAt:p(576.0,-138.6),
      quiet:[{x:606,z:-97,radius:40},{x:596,z:-50,radius:14},{x:660,z:-117,radius:18},{x:577,z:-135,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(591.4,-36.6)},frame:{yaw:0,pitch:22},state:'Approaching the Colorado Way roundabout at 30 mph.'},
        line:{pause:{kind:'stop',at:p(596.1,-63.9)},when:{actor:'ring-car',at:p(617.4,-70.9)},frame:{yaw:-60,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(596.1,-63.9)},when:{actor:'ring-car',at:p(579.0,-80.8)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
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
              message:'For the second exit, going ahead, give no signal on the approach: signal left only once you pass the exit before yours, Colorado Way.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A right signal says you are going on round past Tomahawk Trail: the drivers waiting to come on would be misled.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up into the roundabout',
              message:'Approach a roundabout at a speed you can stop from at the line: traffic was coming round from the right.'}}
          ],
          accepted:[['mirror-interior'],['mirror-interior','mirror-right']],
          next:{then:'line'},
          explain:'Interior mirror, and no signal on the way in for the second exit.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a roundabout you give way to traffic coming round from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the silver car',
              message:'The silver car coming round the roundabout from the Park Road side, on your right, was close, crossing your way in. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the silver car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the silver car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the silver car coming round from the Park Road side, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['look-left','mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the silver car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The silver car had gone by and nothing more was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go'],['look-right','look-left','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the silver car had gone by. Signal left once you pass Colorado Way, the exit before yours.'
        }
      ]
    },
    {
      id:'colorado-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Colorado Way, north of the Thunderhead Ridge roundabout',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(21.2,-292.2),
      starts:[],
      selfCancel:false,
      endAt:p(-14.1,-371.2),
      quiet:[{x:-14,z:-371,radius:40},{x:2,z:-336,radius:30}],
      place:{
        approach:{pause:{kind:'moving',at:p(1.6,-335.7)},frame:{yaw:-15,pitch:28},state:'On Colorado Way at 30 mph.'},
        stopped:{pause:{kind:'stop',at:p(-14.1,-371.2)},frame:{yaw:20,pitch:30},state:'Stopped at the side of the road.'}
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
              message:'Choose where to stop before you pull in: on the straight, well clear of the roundabout.'}},
            {kind:'distractor',id:'at-junction',action:'stop-at-junction',fault:{level:'serious',heading:'Normal stops',title:'Stopped at a junction',
              message:'Never stop close to a junction: drivers coming off the roundabout could not see past you.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A right signal says you are turning right: to pull in on the left, signal left.'}}
          ],
          accepted:[['mirror-interior','mirror-left','stop-past-junction','signal-left'],['stop-past-junction','mirror-interior','mirror-left','signal-left']],
          next:{then:'stopped'},
          explain:'Choose a place on the straight, clear of the roundabout; mirrors, then signal left.'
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
              message:'Hazard lights are for warning of a hazard or an obstruction, not for a normal stop at the side of the road.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['handbrake','neutral','signal-off'],['handbrake','signal-off','neutral'],['signal-off','handbrake','neutral']],
          next:{then:'done'},
          explain:'Handbrake on, neutral, and cancel the signal.'
        }
      ]
    },
    {
      id:'colorado-move-off',
      turn:'right',
      title:'Moving off',
      where:'Colorado Way, from the side of the road',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(-14.1,-371.2),
      starts:[{actor:'pass-car',at:p(-14.1,-371.2),delay:0}],
      endAt:p(-23.7,-393.0),
      quiet:[{x:-14,z:-371,radius:40},{x:2,z:-336,radius:30},{x:-30,z:-405,radius:24}],
      place:{
        check:{pause:{kind:'stop',at:p(-14.1,-371.2)},when:{actor:'pass-car',at:p(-5.5,-358.6)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the side of the road.'},
        clear:{pause:{kind:'stop',at:p(-14.1,-371.2)},when:{actor:'pass-car',at:p(-23.7,-393.0)},frame:{yaw:-170,pitch:26},
          state:'Still stopped at the side of the road.'}
      },
      stages:[
        {
          id:'check',safe:'wait',go:'go',wait:'give-way',
          buttons:['mirror-interior','mirror-right','blind-spot-right','signal-right','signal-left','give-way','go'],
          neutral:['signal-right'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['mirror-right','blind-spot-right'],any:true,fault:{level:'minor',heading:'Move off - safety',title:'Waited without looking',
              message:'Waiting was right, but check the mirror and blind spot first so you know what you are waiting for.'}},
            {kind:'unsafe',id:'pulled-into-car',action:'go',fault:{level:'dangerous',heading:'Move off - safety',title:'Moved off into the blue car',
              message:'The blue car was just behind you, pulling out to come past. Let it go by before you move off. The examiner had to stop the car.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'You are moving off to the right, away from the side of the road: a left signal misleads the driver behind.'}}
          ],
          accepted:[['mirror-interior','mirror-right','signal-right','blind-spot-right','give-way'],['mirror-interior','mirror-right','give-way'],['mirror-right','blind-spot-right','give-way'],['mirror-interior','mirror-right','blind-spot-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Mirrors, signal and blind spot, then wait: the blue car was coming past.'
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
              message:'The blue car had gone by, on along Colorado Way, and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the blue car had gone by.'
        }
      ]
    },
    {
      id:'top-roundabout',
      turn:'left',
      title:'Roundabout, left turn',
      where:'Colorado Way at the roundabout at its top, first exit on to Thunderhead Ridge',
      instruction:'At the roundabout, take the first exit, please.',
      instructAt:p(-158.8,-635.9),
      starts:[{actor:'top-car',at:p(-158.8,-635.9),delay:0}],
      endAt:p(-244.2,-637.6),
      quiet:[{x:-254,z:-688,radius:34},{x:-229,z:-715,radius:20},{x:-245,z:-630,radius:16},{x:-200,z:-665,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(-182.0,-654.5)},frame:{yaw:0,pitch:22},state:'On Colorado Way, the roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(-209.0,-672.9)},when:{actor:'top-car',at:p(-230.9,-699.6)},frame:{yaw:-60,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-209.0,-672.9)},when:{actor:'top-car',at:p(-242.1,-599.1)},frame:{yaw:-40,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the first exit',
              message:'Signal left on the way in: you are taking the first exit, Thunderhead Ridge.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A right signal says you are going on round past Thunderhead Ridge: the drivers waiting to come on would be misled.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up into the roundabout',
              message:'Approach a roundabout at a speed you can stop from at the line: traffic was coming round from the right.'}}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left'],['mirror-left','mirror-interior','signal-left']],
          next:{then:'line'},
          explain:'Interior and left mirrors, then signal left: you are taking the first exit.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a roundabout you give way to traffic coming round from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the red car',
              message:'The red car coming round from Leeds Road, on your right, was close, heading for the same exit as you. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the red car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the red car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the red car coming round from Leeds Road, on your right, was close, heading for Thunderhead Ridge too.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['look-left','mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the red car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The red car had gone off down Thunderhead Ridge and nothing more was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go'],['look-right','look-left','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the red car had gone off down Thunderhead Ridge, ahead of you.'
        }
      ]
    },
    {
      id:'thunderhead-roundabout',
      turn:'right',
      title:'Roundabout, right turn',
      where:'Thunderhead Ridge at the Thunderhead Ridge roundabout, fourth exit on to Colorado Way',
      instruction:'At the roundabout, take the fourth exit, that\'s to the right.',
      instructAt:p(-45.4,-259.8),
      starts:[{actor:'waiting-car',at:p(66.3,-281.1),delay:1}],
      endAt:p(150.0,-160.0),
      quiet:[{x:49,z:-258,radius:36},{x:21,z:-300,radius:16},{x:5,z:-257,radius:16},{x:90,z:-222,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(-1.8,-256.9)},frame:{yaw:-15,pitch:30,shift:-2},
          state:'On Thunderhead Ridge at the roundabout. Nothing is coming round; a car waits to come on from Colorado Way, ahead on your left.'}
      },
      stages:[
        {
          id:'approach',safe:'go',go:'go',wait:'give-way',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left','look-right','look-left','give-way','go'],
          neutral:['mirror-left','look-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the fourth exit',
              message:'Signal right on the way in: your exit, Colorado Way, is the fourth, past 12 o\'clock.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT},
            {kind:'required',id:'look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look right',
              message:'Look right before you go on to the roundabout: traffic coming round from the right has priority.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Gave way when there was no need',
              message:'Nothing was coming round from the right. The black car waiting at Colorado Way\'s entry, ahead on your left, gives way to you: there was no one to give way to.'}}
          ],
          accepted:[['mirror-interior','mirror-right','signal-right','look-right','go'],['mirror-interior','mirror-right','signal-right','look-right','look-left','go']],
          next:{go:'done'},
          explain:'Interior and right mirrors, signal right, look right, then carry on without stopping: nothing was coming round, and the black car waiting on your left gives way to you. Keep the right signal on until you pass Tomahawk Trail, the exit before yours, then signal left.'
        }
      ]
    },
    {
      id:'colorado-crossing',
      title:'Pedestrian crossing at the lights',
      where:'Colorado Way, the signal crossing by Xscape, eastbound',
      instruction:'Follow the road ahead, please.',
      instructAt:p(181.0,-137.1),
      starts:[{actor:'crossing-pedestrian',at:p(353.5,-59.6),delay:2}],
      lights:p(315.9,-68.7),
      endAt:p(353.5,-59.6),
      quiet:[{x:322,z:-66,radius:20},{x:290,z:-79,radius:20},{x:355,z:-58,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(287.9,-78.9)},frame:{yaw:0,pitch:26,shift:-2},
          state:'On Colorado Way, the crossing ahead. The lights are green; someone is waiting at the kerb.'}
      },
      stages:[
        {
          id:'approach',safe:'go',go:'go',wait:'give-way',
          buttons:['mirror-interior','mirror-left','mirror-right','look-right','look-left','slow-down','flash-lights','horn','give-way','go'],
          neutral:['mirror-left','mirror-right','look-right','look-left','slow-down'],
          rules:[
            {kind:'required',id:'mirror',anyOf:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'No mirror at the crossing',
              message:'Check the interior mirror as you come to a crossing: if you have to stop, you need to know what is behind.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Stopped at a green light',
              message:'Your light was green and the person at the kerb was waiting for theirs. Stopping on a green confuses them and the drivers behind.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'serious',heading:'Pedestrian crossings',title:'Waved someone across',
              message:'Never invite anyone to cross: at a signal crossing the lights tell them when, and traffic in the other lane may not stop.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:PED_HORN}
          ],
          accepted:[['mirror-interior','go'],['mirror-interior','look-right','look-left','go']],
          next:{go:'done'},
          explain:'Interior mirror, then carry on: the lights were green, and the person waiting at the kerb waits for the green man.'
        }
      ]
    },
    {
      id:'centre-right',
      turn:'right',
      title:'Right turn, someone crossing the way in',
      where:'Whistler Drive, right into the test centre',
      instruction:'Turn right into the test centre, please.',
      instructAt:p(530.3,15.0),
      starts:[{actor:'centre-pedestrian',at:p(444.0,135.6),delay:0}],
      endAt:p(350.1,119.5),
      quiet:[{x:352,z:148,radius:16},{x:400,z:152,radius:24},{x:320,z:150,radius:24},{x:350,z:125,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(444.0,135.6)},frame:{yaw:0,pitch:22},state:'On Whistler Drive, the test centre ahead on the right.'},
        centre:{pause:{kind:'stop',at:p(361.0,152.7)},when:{actor:'centre-pedestrian',at:p(349.0,143.5)},frame:{yaw:-10,pitch:32},state:'Stopped on Whistler Drive, short of the turn.'},
        clear:{pause:{kind:'stop',at:p(361.0,152.7)},when:{actor:'centre-pedestrian',at:p(343.5,143.2)},frame:{yaw:-30,pitch:32},state:'Still stopped, short of the turn.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left','speed-up','horn'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right in good time, so the drivers behind and the person crossing know where you are going.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up into the turn',
              message:'Take a turn at a speed you can stop from: someone was crossing the test centre\'s way in.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['mirror-interior','mirror-right','signal-right'],['mirror-right','mirror-interior','signal-right']],
          next:{then:'centre'},
          explain:'Interior and right mirrors, then signal right.'
        },
        {
          id:'centre',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-right','give-way','go','horn'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking',
              message:'Look into the way in, the way you are turning, first, so you know who you are waiting for.'}},
            {kind:'unsafe',id:'pedestrian',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Turned in at someone crossing',
              message:'Someone was crossing the test centre\'s way in, in the lane you were turning into. People already crossing a road you turn into have priority. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:PED_HORN}
          ],
          accepted:[['look-right','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: someone was crossing the test centre\'s way in, in the lane you were turning into.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['mirror-right','look-left'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into the way in',
              message:'Before you turn, look into the way in again: is anyone else stepping out?'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited with the way clear',
              message:'The pedestrian was across and nothing was coming the other way: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go'],['look-right','look-left','go']],
          next:{go:'done'},
          explain:'Look into the way in again, then turn: the pedestrian was across.'
        }
      ]
    }
  ]
},BEFORE));
