import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {CYCLIST,HIGH_ROAD_CAR,MINI_CAR,WHL_CAR} from './tottenhamRoute2Paths';

/**
 * Tottenham, The Roundway and the High Road: eight challenges from the test centre at the Selby Centre, Selby Road,
 * right at the Creighton Road mini-roundabout, west along White Hart Lane, left at the lights on to the A10 Great
 * Cambridge Road, ahead at the lights on to The Roundway (pulling up and moving off), the crossing by Flexmere Road,
 * All Hallows Road, Church Lane and Church Road, out of Brereton Road on to the High Road, back along White Hart Lane,
 * the Creighton Road zebra, and right at the mini-roundabout to Selby Road. Chosen from the map and the published
 * evidence (content/packs/tottenham/ROUTES.md).
 * Scene tottenham-route-2 (OpenStreetMap). A practice route, not a confirmed test route.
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
 * the hazard is in view only at the line. */
const BEFORE:Record<string,BeforeMerge>={
  // (At the line: the corner hides White Hart Lane to the west until there.)
  'leave-test-centre':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(151.8,-259)},when:{actor:'whl-car',at:p(127.4,-240.9)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line of the Creighton Road mini-roundabout.'}},
  'a10-lights':{first:'approach',second:'turn',place:{pause:{kind:'moving',at:p(-342.3,-263.5)},when:{actor:'a10-pedestrian',at:p(-372.9,-259.6)},frame:{yaw:25,pitch:44,shift:4},
    state:'Approaching the A10 lights on green.'}},
  'roundway-crossing':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(63.6,347.5)},lights:'red',when:{actor:'roundway-pedestrian',at:p(93.4,358.3)},frame:{yaw:0,pitch:52,shift:-6},
    state:'Approaching the crossing at 20 mph. The lights are red.'}},
  // (At the line: the houses on the corner hide the High Road until there.)
  'brereton-emerge':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(859.5,-47.8)},when:{actor:'high-road-car',at:p(868.7,-25.8)},frame:{yaw:-70,pitch:40,shift:-4},
    state:'At the end of Brereton Road.'}},
  'creighton-zebra':{first:'approach',second:'zebra',place:{pause:{kind:'moving',at:p(489.4,-238.2)},when:{actor:'zebra-pedestrian',at:p(466.3,-241.6)},panel:'right',frame:{yaw:0,pitch:44,shift:4},
    state:'On Creighton Road at 20 mph, the zebra crossing ahead.'}},
  // (At the line: the corner hides White Hart Lane to the north until there.)
  'return-mini':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(161.5,-248)},when:{actor:'mini-car',at:p(152.5,-271.3)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line of the Creighton Road mini-roundabout.'}}
};

export const TOTTENHAM_ROUTE_2:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'tottenham-2',
  title:'Tottenham: The Roundway and the High Road',
  scene:'tottenham-route-2',
  briefing:'Tottenham, The Roundway and the High Road: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:151.53,z:-481.78,headingDeg:179.37},
  // Selby Road, White Hart Lane west, the A10 south, The Roundway, All Hallows Road, Church Lane, Church Road,
  // Brereton Road, the High Road north, White Hart Lane, Creighton Road, and back up Selby Road.
  through:pts([[100,-245],[-300,-260],[-420,-150],[-150,205],[260,352],[350,180],[600,92],[738,20],[858,-150],[700,-269],[300,-250],[149.1,-492.7]]),
  // Pulled in to the kerb on The Roundway, short of Fryatt Road. Kept to the outside of the narrow way into All Hallows
  // Road and of the corner from the High Road into White Hart Lane: the car crossed both kerbs.
  shifts:[{from:p(-351.4,29.9),to:p(-330,39.6),left:.5},{from:p(221.1,363.3),to:p(236,361),left:.8},{from:p(847.4,-282.4),to:p(840,-286.7),left:-.8}],
  actors:[
    {id:'whl-car',name:'orange car',colour:'#cc5a14',speed:9,path:pts(WHL_CAR)},
    // On the crossing over the A10's southbound side, from the far kerb, late on the lights.
    {id:'a10-pedestrian',name:'pedestrian',colour:'#7c2d12',speed:1.3,kind:'pedestrian',waits:true,path:pts([[-375.2,-259.5],[-363.6,-259.9],[-362.8,-257.5]])},
    // Behind the car along The Roundway, out round it at the kerb (2.3 m to the right of the car's lane), and left
    // into Fryatt Road.
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    {id:'roundway-pedestrian',name:'pedestrian',colour:'#1d4ed8',speed:1.3,kind:'pedestrian',waits:true,path:pts([[94.6,355.2],[91.1,364.6],[90.6,366.5]])},
    {id:'high-road-car',name:'grey car',colour:'#555b63',speed:9,path:pts(HIGH_ROAD_CAR)},
    {id:'zebra-pedestrian',name:'pedestrian',colour:'#7c2d12',speed:1.3,kind:'pedestrian',waits:true,path:pts([[465.9,-238.5],[467.3,-248.5],[467.5,-250.5]])},
    // (Paced to come to the mini-roundabout as the car stops at the line, as a driver easing up to it would.)
    {id:'mini-car',name:'green car',colour:'#15803d',speed:9,waits:true,path:pts(MINI_CAR)}
  ],
  challenges:[
    {
      id:'leave-test-centre',
      turn:'right',
      title:'Leaving the test centre: mini-roundabout, right turn',
      where:'Selby Road and White Hart Lane, right at the Creighton Road mini-roundabout',
      instruction:'At the mini-roundabout, turn right, please.',
      instructAt:p(151.53,-481.78),
      // (Set going as the car comes down Selby Road, so it is there whatever held the car up on the way.)
      starts:[{actor:'whl-car',at:p(153.5,-380.8),delay:0}],
      endAt:p(110.1,-237.2),
      // The mini-roundabout, White Hart Lane to the right, where the orange car comes from, and Creighton Road.
      quiet:[{x:150,z:-248,radius:22},{x:100,z:-235,radius:30},{x:40,z:-228,radius:30},{x:200,z:-251,radius:25}],
      place:{
        approach:{pause:{kind:'moving',at:p(152.9,-288)},frame:{yaw:0,pitch:22},state:'Approaching the mini-roundabout at 20 mph.'},
        line:{pause:{kind:'stop',at:p(151.8,-259)},when:{actor:'whl-car',at:p(127.4,-240.9)},frame:{yaw:-60,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(151.8,-259)},when:{actor:'whl-car',at:p(185.4,-252.6)},frame:{yaw:-20,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left','speed-up'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right on the approach, so everyone at the mini-roundabout knows you are turning right.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up to the mini-roundabout',
              message:'Slow down for a mini-roundabout: the orange car was coming along White Hart Lane, on your right.'}}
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
              message:'Look right first: at a mini-roundabout you give way to traffic coming from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the orange car',
              message:'The orange car coming along White Hart Lane, on your right, was at the mini-roundabout, going on into Creighton Road across your way. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the orange car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the orange car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the orange car coming along White Hart Lane, on your right, was there first, going across in front of you.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the orange car went by. Look right again, along White Hart Lane, just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The orange car had gone on into Creighton Road and nothing more was coming: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the orange car had gone on into Creighton Road.'
        }
      ]
    },
    {
      id:'a10-lights',
      turn:'left',
      title:'Traffic lights, left turn over a crossing',
      where:'White Hart Lane at the A10 lights, left over the crossing on to the A10',
      instruction:'At the traffic lights, turn left, please.',
      instructAt:p(-250.2,-227.7),
      // (Set going as the car comes up to the lights, so they step on to the crossing as it is asked on the move, and are in the middle of
      // it as the car turns in, whatever held it up.)
      starts:[{actor:'a10-pedestrian',at:p(-314.7,-252.2),delay:0}],
      lights:p(-353.3,-270),lightsAll:true,
      endAt:p(-376.9,-228.5),
      // The junction, the crossing over the A10's southbound side, and the A10 just along it.
      quiet:[{x:-366,z:-270,radius:24},{x:-369,z:-258,radius:14},{x:-376,z:-232,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(-314.7,-252.2)},frame:{yaw:0,pitch:20},state:'Approaching the A10 lights on green.'},
        turn:{pause:{kind:'stop',at:p(-364.5,-270.2)},when:{actor:'a10-pedestrian',at:p(-366.8,-259.7)},frame:{yaw:25,pitch:32},
          state:'Turning left on to the A10. The lights are green.'},
        clear:{pause:{kind:'stop',at:p(-364.5,-270.2)},when:{actor:'a10-pedestrian',at:p(-364.2,-259.9)},frame:{yaw:25,pitch:32},
          state:'Waiting short of the crossing on the A10.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left in good time so the drivers behind and the people at the crossing know you are turning.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up into a turn',
              message:'Green means go if it is safe: turning, you need a speed you can stop from for anyone still on the crossing in the road you turn into.'}}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left'],['mirror-left','mirror-interior','signal-left']],
          next:{then:'turn'},
          explain:'Interior and left mirrors, then signal left.'
        },
        {
          id:'turn',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go','horn'],
          neutral:['look-right','mirror-interior'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-left'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking',
              message:'Look into the A10, the way you are turning, first, so you know who you are waiting for.'}},
            {kind:'unsafe',id:'pedestrian',action:'go',fault:{level:'dangerous',heading:'Pedestrian crossings',title:'Drove at someone still crossing',
              message:'Someone was still on the crossing over the A10, in your lane. Your green does not make them vanish: wait until they are clear. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:PED_HORN}
          ],
          accepted:[['look-left','give-way'],['mirror-interior','look-left','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: someone was still on the crossing over the A10, in your lane.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-left','give-way','go'],
          neutral:['look-right','mirror-left'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check before turning',
              message:'Before you go, look again along the crossing: is anyone else stepping out?'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited with the way clear',
              message:'The pedestrian was past your lane, at the kerb: this was the time to go.'}}
          ],
          accepted:[['look-left','go'],['look-right','look-left','go']],
          next:{go:'done'},
          explain:'Check the crossing again, then go: the pedestrian was past your lane.'
        }
      ]
    },
    {
      id:'roundway-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'The Roundway, past the A10 lights, short of Fryatt Road',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(-370.9,22.2),
      // (Set going as the car pulls in, so it comes past as the car stands, not before.)
      starts:[{actor:'cyclist',at:p(-351.4,29.9),delay:0}],
      endAt:p(-330,39.6),
      selfCancel:false,
      // The pull-up, and the mouth of Fryatt Road ahead.
      quiet:[{x:-330,z:40,radius:34},{x:-289,z:67,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(-351.4,29.9)},frame:{yaw:-15,pitch:28},state:'On The Roundway at 20 mph.'},
        stopped:{pause:{kind:'stop',at:p(-330,39.6)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
              message:'Choose where to stop before you pull in: on the straight past the lights, well short of Fryatt Road.'}},
            {kind:'distractor',id:'at-junction',action:'stop-at-junction',fault:{level:'serious',heading:'Normal stops',title:'Stopped at a junction',
              message:'Never stop within 10 metres of a junction: drivers turning into or out of Fryatt Road could not see past you.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A right signal says you are turning right: to pull in on the left, signal left.'}}
          ],
          accepted:[['mirror-interior','mirror-left','stop-past-junction','signal-left'],['stop-past-junction','mirror-interior','mirror-left','signal-left']],
          next:{then:'stopped'},
          explain:'Choose a place on the straight, clear of the lights and of Fryatt Road; mirrors, then signal left.'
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
      id:'roundway-move-off',
      turn:'right',
      title:'Moving off',
      where:'The Roundway, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(-330,39.6),
      // (Also here, for practising this challenge on its own.)
      starts:[{actor:'cyclist',at:p(-351.4,29.9),delay:0}],
      endAt:p(-269.5,82.9),
      quiet:[{x:-330,z:40,radius:50},{x:-289,z:67,radius:18}],
      place:{
        check:{pause:{kind:'stop',at:p(-330,39.6)},when:{actor:'cyclist',at:p(-346,32.2)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(-330,39.6)},when:{actor:'cyclist',at:p(-304.6,55.6)},frame:{yaw:-170,pitch:26},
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
              message:'The cyclist had gone by, on towards Fryatt Road, and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the cyclist had gone by.'
        }
      ]
    },
    {
      id:'roundway-crossing',
      title:'Pedestrian crossing at the traffic lights',
      where:'The Roundway, the signal crossing by Flexmere Road',
      instruction:'Follow the road ahead, please.',
      instructAt:p(25.3,331.2),
      // (Set going as the car comes up to the crossing, so they are on it as the car arrives, whatever held it up.)
      starts:[{actor:'roundway-pedestrian',at:p(25.3,331.2),delay:0}],
      lights:p(92.8,359.9),
      endAt:p(129.2,363.3),
      // (And the mouth of Brereton Road kept quiet until the car is in it: in traffic, a car waiting to come out was
      // close to the car turning in.)
      quietUntil:p(740.3,-35),
      // The crossing, the approach to it, and The Roundway just past it; the mouth of Brereton Road.
      quiet:[{x:92,z:360,radius:22},{x:60,z:346,radius:16},{x:130,z:363,radius:16},{x:745,z:76,radius:18},{x:741,z:45,radius:20}],
      place:{
        approach:{pause:{kind:'moving',at:p(63.6,347.5)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the crossing at 20 mph.'},
        line:{pause:{kind:'stop',at:p(84.8,355.3)},lights:'red',when:{actor:'roundway-pedestrian',at:p(93.4,358.3)},frame:{yaw:0,pitch:30},
          state:'Stopped at the crossing.'},
        clear:{pause:{kind:'stop',at:p(84.8,355.3)},lights:'red',when:{actor:'roundway-pedestrian',at:p(91.4,363.6)},frame:{yaw:0,pitch:30},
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
      id:'brereton-emerge',
      turn:'left',
      title:'Emerging, left turn',
      where:'Brereton Road, left on to the High Road',
      instruction:'At the end of the road, turn left, please.',
      instructAt:p(790.6,-40.5),
      // (Set going as the car comes up to the line, so it is there whatever traffic held the car up on the way.)
      starts:[{actor:'high-road-car',at:p(790.6,-40.5),delay:0}],
      // (The crossing just along the High Road held green while the challenge is in hand: the grey car goes on past.)
      lights:p(865.5,-78.9),
      // (Over past the crossing: held green to there.)
      endAt:p(863.3,-86),
      // The junction, the High Road to the right, where the grey car comes from, and to the left.
      quiet:[{x:862,z:-48,radius:20},{x:870,z:-10,radius:30},{x:864,z:-80,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(829.1,-44.3)},frame:{yaw:0,pitch:22},state:'Approaching the end of Brereton Road at 20 mph.'},
        line:{pause:{kind:'stop',at:p(859.5,-47.8)},when:{actor:'high-road-car',at:p(868.7,-25.8)},frame:{yaw:-70,pitch:26},state:'At the end of Brereton Road.'},
        clear:{pause:{kind:'stop',at:p(859.5,-47.8)},when:{actor:'high-road-car',at:p(864.2,-73)},frame:{yaw:-30,pitch:26},state:'Still at the end of Brereton Road.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left on the approach, so the traffic on the High Road knows where you are going.'}},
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
              message:'Look right first: the traffic in the near lane of the High Road, which you join, comes from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the grey car',
              message:'The grey car coming up the High Road from the right was close, in the lane you were joining. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the grey car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the grey car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the grey car coming up the High Road from the right was close, in the lane you join.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the grey car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: traffic coming down the High Road may be turning into Brereton Road, and someone may be crossing its end on foot.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The grey car had gone by and the High Road was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the grey car had gone by and the High Road was clear.'
        }
      ]
    },
    {
      id:'creighton-zebra',
      title:'Zebra crossing',
      where:'Creighton Road, the zebra crossing past the White Hart Lane mini-roundabout',
      instruction:'Follow the road ahead, please.',
      instructAt:p(512.8,-234),
      starts:[{actor:'zebra-pedestrian',at:p(512.8,-234),delay:0}],
      endAt:p(435.7,-246.1),
      // (And the Creighton Road mini-roundabout ahead and White Hart Lane north of it, kept clear from here on: with Skip
      // ahead, a car was found waiting in its north arm as the next challenge came.)
      quiet:[{x:466,z:-243,radius:24},{x:500,z:-237,radius:14},{x:150,z:-248,radius:22},{x:153,z:-290,radius:30}],
      place:{
        approach:{pause:{kind:'moving',at:p(492.4,-237.7)},frame:{yaw:0,pitch:22},state:'On Creighton Road at 20 mph, the zebra crossing ahead.'},
        zebra:{pause:{kind:'stop',at:p(475.3,-240.4)},when:{actor:'zebra-pedestrian',at:p(466.3,-241.6)},frame:{yaw:0,pitch:30},
          state:'Stopped at the zebra crossing.'},
        clear:{pause:{kind:'stop',at:p(475.3,-240.4)},when:{actor:'zebra-pedestrian',at:p(467.2,-247.8)},frame:{yaw:0,pitch:30},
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
              message:'The pedestrian was across your half and on to the far side: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look both ways along the crossing, then go: the pedestrian was past your half.'
        }
      ]
    },
    {
      id:'return-mini',
      turn:'right',
      title:'Mini-roundabout, right turn',
      where:'Creighton Road at the White Hart Lane mini-roundabout, right towards Selby Road',
      instruction:'At the mini-roundabout, turn right, please.',
      instructAt:p(210,-249.6),
      // (Set going as the car comes along Creighton Road, so it is there whatever traffic held the car up on the way.)
      starts:[{actor:'mini-car',at:p(283.8,-249.2),delay:0}],
      endAt:p(150.7,-300.8),
      // The mini-roundabout, White Hart Lane to the north, where the green car comes from, and to the west.
      quiet:[{x:150,z:-248,radius:22},{x:153,z:-290,radius:30},{x:156,z:-330,radius:16},{x:100,z:-235,radius:22}],
      place:{
        approach:{pause:{kind:'moving',at:p(190,-249.6)},frame:{yaw:0,pitch:22},state:'Approaching the mini-roundabout at 20 mph.'},
        line:{pause:{kind:'stop',at:p(161.5,-248)},when:{actor:'mini-car',at:p(152.5,-271.3)},frame:{yaw:-60,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(161.5,-248)},when:{actor:'mini-car',at:p(125.3,-237.1)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left','speed-up'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right on the approach, so everyone at the mini-roundabout knows you are turning right.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up to the mini-roundabout',
              message:'Slow down for a mini-roundabout: the green car was coming down White Hart Lane, on your right.'}}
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
              message:'Look right first: at a mini-roundabout you give way to traffic coming from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the green car',
              message:'The green car coming down White Hart Lane, on your right, was at the mini-roundabout, turning right round it across your way. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the green car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the green car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the green car coming down White Hart Lane, on your right, was there first, turning round in front of you.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the green car went round. Look right again, up White Hart Lane, just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The green car had gone on west along White Hart Lane and nothing more was coming: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the green car had gone on along White Hart Lane.'
        }
      ]
    }
  ]
},BEFORE));
