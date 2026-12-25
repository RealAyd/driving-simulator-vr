import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {CYCLIST,GOODMAYES_PEDESTRIAN,GRANTON_CAR,HIGH_ROAD_PEDESTRIAN,HOME_CAR,KILDOWAN_CAR} from './goodmayesRoute1Paths';

/**
 * Goodmayes (London), High Road and Felbrigge Road: eight challenges from the test centre on Kildowan Road: out right on
 * to Kildowan Road, left at the High Road lights over the signal crossing on Goodmayes Road, ahead at the High Road
 * pedestrian crossing, left at the Seven Kings lights into Seven Kings Road, pulling up and moving off on Felbrigge Road,
 * left out of Felbrigge Road on to Granton Road, and right across oncoming traffic back into the test centre. Chosen
 * from the map and the published evidence (content/packs/goodmayes-london/ROUTES.md). Scene goodmayes-london-route-1
 * (OpenStreetMap), apart from the bundled Goodmayes free-drive place. A practice route, not a confirmed test route.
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
  'goodmayes-lights':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(481.9,-119.6)},lights:'red',when:{actor:'goodmayes-pedestrian',at:p(482,-146.2)},frame:{yaw:0,pitch:52,shift:-6},
    state:'Approaching the High Road lights on Goodmayes Road. They are red.'}},
  'high-road-crossing':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(207.9,-66.5)},lights:'red',when:{actor:'high-road-pedestrian',at:p(178.55,-54.4)},frame:{yaw:0,pitch:52,shift:-6},
    state:'Approaching the pedestrian crossing on High Road. The lights are red.'}},
  // (In the road: the oncoming car, not the map, sets when the car gets there.)
  'test-centre-turn':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(418.1,132.5)},when:{actor:'home-car',at:p(454.3,130.5)},frame:{yaw:0,pitch:40,shift:-4},
    state:'Waiting on Kildowan Road to turn right into the test centre.'}}
};

export const GOODMAYES_ROUTE_1:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'goodmayes-london-1',
  title:'Goodmayes (London): High Road and Felbrigge Road',
  scene:'goodmayes-london-route-1',
  briefing:'Goodmayes (London), High Road and Felbrigge Road: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:432.5,z:162,headingDeg:352},
  // The test centre's way out, Kildowan Road, Goodmayes Road, the High Road lights, High Road through Seven Kings, Seven
  // Kings Road, Felbrigge Road, Granton Road, Kildowan Road and back in.
  through:pts([[470,60],[300,-90],[-155,44],[-395,225],[0,224],[296,170],[380,140],[433,165]]),
  shifts:[
    // Left at the High Road lights: kept 0.4 m right round the corner (the car's body crossed the pavement's edge on the
    // inside of the turn).
    {from:p(485.1,-149.4),to:p(483,-157.9),left:-.4},
    // Pulled in to the kerb on Felbrigge Road, in the gap between the cars parked on that side (room for the cyclist to pass).
    {from:p(-269.6,257.3),to:p(-262.7,256.1),left:.5},
    // Waiting to turn right into the test centre: kept 0.5 m left (Kildowan Road is narrow; the black car coming the
    // other way keeps 0.6 m nearer its own kerb to pass).
    {from:p(388.8,137),to:p(410.5,133.7),left:.5}],
  actors:[
    {id:'kildowan-car',name:'white car',colour:'#e5e7eb',speed:8,path:pts(KILDOWAN_CAR)},
    // On the signal crossing at the High Road lights, from the left kerb across the car's lane, on the red.
    {id:'goodmayes-pedestrian',name:'pedestrian',colour:'#7c2d12',speed:1.3,kind:'pedestrian',waits:true,path:pts(GOODMAYES_PEDESTRIAN)},
    {id:'high-road-pedestrian',name:'pedestrian',colour:'#1e3a8a',speed:1.3,kind:'pedestrian',waits:true,path:pts(HIGH_ROAD_PEDESTRIAN)},
    // Behind the car along Felbrigge Road, past it at the kerb, and on.
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    {id:'granton-car',name:'red car',colour:'#b91c1c',speed:8,path:pts(GRANTON_CAR)},
    {id:'home-car',name:'black car',colour:'#1f2328',speed:8,path:pts(HOME_CAR)}
  ],
  challenges:[
    {
      id:'leave-test-centre',
      turn:'right',
      title:'Leaving the test centre',
      where:'The test centre\'s way out, right on to Kildowan Road',
      instruction:'When you\'re ready, drive out of the test centre and turn right, please.',
      instructAt:p(431.8,162.1),
      // (Set going as the car moves off, so it comes along Kildowan Road from Goodmayes Road as the car reaches the line.)
      starts:[{actor:'kildowan-car',at:p(431.8,162.1),delay:0}],
      endAt:p(441.4,130.5),
      // The end of the way out, Kildowan Road to the right, where the white car comes from, and to the left, where it goes.
      quiet:[{x:430,z:133,radius:14},{x:455,z:130,radius:16},{x:410,z:137,radius:16}],
      place:{
        line:{pause:{kind:'stop',at:p(430,140.2)},when:{actor:'kildowan-car',at:p(449.4,131.3)},frame:{yaw:-60,pitch:32},
          state:'At the end of the test centre\'s way out, at the edge of Kildowan Road.'},
        clear:{pause:{kind:'stop',at:p(430,140.2)},when:{actor:'kildowan-car',at:p(409.8,136.8)},frame:{yaw:20,pitch:32},
          state:'Still at the edge of Kildowan Road.'}
      },
      stages:[
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-right','signal-right','signal-left','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: turning right, you cross the near lane of Kildowan Road, and its traffic comes from the right.'}},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right so the drivers on Kildowan Road know what you are doing.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the white car',
              message:'The white car coming along Kildowan Road from the right was close, in the lane you were crossing. Wait for it to pass. The examiner had to stop the car.'}}
          ],
          accepted:[['look-right','signal-right','give-way'],['signal-right','look-right','give-way'],['look-right','look-left','signal-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Signal right and wait: the white car coming along Kildowan Road from the right was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go','horn'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the white car went by. Look right again just before you go.'}},
            {kind:'required',id:'fresh-look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: turning right, you join the far lane, and its traffic comes from the left.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The white car had gone by and Kildowan Road was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the white car had gone by and Kildowan Road was clear both ways.'
        }
      ]
    },
    {
      id:'goodmayes-lights',
      turn:'left',
      title:'Traffic lights and pedestrian crossing, left turn',
      where:'Goodmayes Road at the High Road lights, over the signal crossing and left on to High Road',
      instruction:'At the traffic lights, turn left, please.',
      instructAt:p(474.6,-47.0),
      // (Set going as the car comes up to the lights, so they are on the crossing as the car arrives, whatever held it up.)
      starts:[{actor:'goodmayes-pedestrian',at:p(481,-109.7),delay:0}],
      lights:p(484.4,-142.2),lightsAll:true,
      endAt:p(454.9,-147.6),
      // The crossing, the junction, High Road west, where the car goes, and High Road east.
      quiet:[{x:486,z:-146,radius:12},{x:489,z:-162,radius:18},{x:460,z:-150,radius:14},{x:515,z:-172,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(481.9,-119.6)},lights:'red',when:{actor:'goodmayes-pedestrian',at:p(482,-146.2)},frame:{yaw:0,pitch:30},
          state:'On Goodmayes Road, the High Road lights ahead. They are red.'},
        line:{pause:{kind:'stop',at:p(483.9,-138.5)},lights:'red',when:{actor:'goodmayes-pedestrian',at:p(483.5,-146.2)},frame:{yaw:0,pitch:30},
          state:'Stopped at the lights.'},
        clear:{pause:{kind:'stop',at:p(483.9,-138.5)},lights:'red',when:{actor:'goodmayes-pedestrian',at:p(488.5,-146.2)},frame:{yaw:-10,pitch:30},
          state:'At the stop line. The lights have turned green.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','slow-down','speed-up','signal-left','signal-right','horn'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left on the approach, so the drivers behind know you are turning on to High Road.'}},
            {kind:'before',id:'mirror-before-slowing',action:'slow-down',needs:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'Slowed before the mirror',
              message:'Check the interior mirror before you slow down: you need to know how close the traffic behind is.'}},
            {kind:'required',id:'no-slowing',anyOf:['slow-down','give-way'],fault:{level:'serious',heading:'Response to signals - traffic lights',title:'Did not slow for the red light',
              message:'The lights were red. Slow down in good time to stop at the line.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Sped up at a red light',
              message:'The lights were red with someone stepping on to the crossing. Speeding up to get through would put them at risk.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left','slow-down'],['mirror-left','mirror-interior','signal-left','slow-down']],
          next:{then:'line'},
          explain:'Interior and left mirrors, signal left, then slow down: the lights were red, with someone crossing.'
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
            {kind:'required',id:'check-junction',anyOf:['look-right','look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check before going',
              message:'Green means go only if the way is clear. Check the crossing for anyone late across, and High Road for anyone late through the lights, before you turn.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited at a green light',
              message:'The lights were green and the crossing was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Check the crossing and High Road, then go: the lights were green and the pedestrian was across.'
        }
      ]
    },
    {
      id:'high-road-crossing',
      title:'Pedestrian crossing at the traffic lights',
      where:'High Road at the signal crossing by Goodmayes Avenue, ahead',
      instruction:'At the traffic lights, follow the road ahead, please.',
      instructAt:p(241.2,-77.2),
      // (Set going as the car comes along High Road, so they are on the crossing as the car arrives, whatever held it up.)
      starts:[{actor:'high-road-pedestrian',at:p(241.2,-77.2),delay:0}],
      lights:p(186.8,-60.2),
      endAt:p(150.7,-48.2),
      // The crossing, and High Road both sides of it.
      quiet:[{x:179,z:-59,radius:14},{x:200,z:-65,radius:14},{x:160,z:-52,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(207.9,-66.5)},lights:'red',when:{actor:'high-road-pedestrian',at:p(178.55,-54.4)},frame:{yaw:0,pitch:30},
          state:'On High Road, the pedestrian crossing ahead. The lights are red.'},
        line:{pause:{kind:'stop',at:p(191.1,-61.5)},lights:'red',when:{actor:'high-road-pedestrian',at:p(178.45,-56)},frame:{yaw:0,pitch:30},
          state:'Stopped at the lights.'},
        clear:{pause:{kind:'stop',at:p(191.1,-61.5)},lights:'red',when:{actor:'high-road-pedestrian',at:p(178,-61.6)},frame:{yaw:0,pitch:30},
          state:'Still at the lights.'}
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
              message:'The lights were red. Slow down in good time to stop at the line.'}},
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
      id:'seven-kings-lights',
      turn:'left',
      title:'Traffic lights, left turn',
      where:'High Road at the Seven Kings lights, left into Seven Kings Road',
      instruction:'At the traffic lights, turn left, please.',
      instructAt:p(-325.7,102.3),
      starts:[],
      lights:p(-419.9,165.6),lightsAll:true,
      endAt:p(-410,197.2),
      // The lights and the crossings round them, and Seven Kings Road, the way on.
      quiet:[{x:-420,z:166,radius:16},{x:-412,z:190,radius:16},{x:-385,z:120,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(-409,148)},frame:{yaw:-10,pitch:30,shift:-2},
          state:'On High Road at Seven Kings, coming to the lights. They are green.'}
      },
      stages:[
        {
          id:'approach',safe:'go',go:'go',wait:'give-way',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','look-right','look-left','slow-down','give-way','go'],
          neutral:['mirror-right','look-right','slow-down'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left on the approach, so the drivers behind know you are turning into Seven Kings Road.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look into Seven Kings Road',
              message:'Look left into Seven Kings Road as you turn: someone may be crossing its mouth, and they have priority.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited at a green light',
              message:'The lights were green and no one was crossing Seven Kings Road: there was no one to give way to.'}}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left','look-left','go'],['mirror-left','mirror-interior','signal-left','look-left','go'],['mirror-interior','mirror-left','signal-left','look-right','look-left','go']],
          next:{go:'done'},
          explain:'Interior and left mirrors, signal left, look into Seven Kings Road, then turn without stopping: the lights were green and no one was crossing.'
        }
      ]
    },
    {
      id:'felbrigge-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Felbrigge Road, east of Seven Kings Road',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(-306.1,262.8),
      starts:[{actor:'cyclist',at:p(-306.1,262.8),delay:0}],
      endAt:p(-262.7,256.1),
      selfCancel:false,
      // The pull-up, and Felbrigge Road behind it.
      quiet:[{x:-273,z:257,radius:34},{x:-320,z:264,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(-277.6,258.5)},frame:{yaw:-15,pitch:28},state:'On Felbrigge Road at 30 mph.'},
        stopped:{pause:{kind:'stop',at:p(-262.7,256.1)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
              message:'Choose where to stop before you pull in: in the gap between the parked cars, well clear of the junctions on Felbrigge Road.'}},
            {kind:'distractor',id:'at-junction',action:'stop-at-junction',fault:{level:'serious',heading:'Normal stops',title:'Stopped at a junction',
              message:'Never stop within 10 metres of a junction: drivers turning in and out of the side road could not see past you.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A right signal says you are turning right: to pull in on the left, signal left.'}}
          ],
          accepted:[['mirror-interior','mirror-left','stop-past-junction','signal-left'],['stop-past-junction','mirror-interior','mirror-left','signal-left']],
          next:{then:'stopped'},
          explain:'Choose a place clear of the junctions; mirrors, then signal left.'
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
      id:'felbrigge-move-off',
      turn:'right',
      title:'Moving off',
      where:'Felbrigge Road, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(-262.7,256.1),
      // (Also here, for practising this challenge on its own.)
      starts:[{actor:'cyclist',at:p(-306.1,262.8),delay:0}],
      endAt:p(-239.9,252.5),
      quiet:[{x:-263,z:256,radius:40},{x:-320,z:264,radius:18}],
      place:{
        check:{pause:{kind:'stop',at:p(-262.7,256.1)},when:{actor:'cyclist',at:p(-274.2,259.2)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(-262.7,256.1)},when:{actor:'cyclist',at:p(-239,252.3)},frame:{yaw:-170,pitch:26},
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
              message:'The cyclist had gone by, on along Felbrigge Road, and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the cyclist had gone by.'
        }
      ]
    },
    {
      id:'granton-emerge',
      turn:'left',
      title:'Emerging, turn left',
      where:'The end of Felbrigge Road, left on to Granton Road',
      instruction:'At the end of the road, turn left, please.',
      instructAt:p(33.9,244.7),
      // (Set going as the direction is given, so it comes up Granton Road as the car reaches the line.)
      starts:[{actor:'granton-car',at:p(33.9,244.7),delay:0}],
      endAt:p(297.7,176.4),
      // The junction, Granton Road to the south, where the red car comes from, and to the north, where it goes. (And
      // Felbrigge Road on the way, narrowed by the cars parked at its kerb: a car coming the other way squeezed past the
      // car there.)
      quiet:[{x:95,z:238,radius:30},{x:150,z:225,radius:30},{x:265,z:194,radius:22},{x:299,z:185,radius:14},{x:305,z:210,radius:18},{x:295,z:160,radius:16}],
      place:{
        line:{pause:{kind:'stop',at:p(292,185.6)},when:{actor:'granton-car',at:p(303.6,204.5)},frame:{yaw:-60,pitch:32},
          state:'At the end of Felbrigge Road, at the edge of Granton Road.'},
        clear:{pause:{kind:'stop',at:p(292,185.6)},when:{actor:'granton-car',at:p(295.2,165.4)},frame:{yaw:20,pitch:32},
          state:'Still at the edge of Granton Road.'}
      },
      stages:[
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-left','signal-left','signal-right','give-way','go'],
          neutral:['look-left','mirror-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: turning left, you join the near lane of Granton Road, and its traffic comes from the right.'}},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left so the drivers on Granton Road know what you are doing.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the red car',
              message:'The red car coming up Granton Road from the right was close, in the lane you were joining. Wait for it to pass. The examiner had to stop the car.'}}
          ],
          accepted:[['look-right','signal-left','give-way'],['signal-left','look-right','give-way'],['look-right','look-left','signal-left','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Signal left and wait: the red car coming up Granton Road from the right was close, in the lane you join.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go','horn'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the red car went by. Look right again just before you go.'}},
            {kind:'required',id:'fresh-look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: someone may be walking across the end of the road, or coming down Granton Road on the far side.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The red car had gone by and Granton Road was clear both ways: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the red car had gone by and Granton Road was clear.'
        }
      ]
    },
    {
      id:'test-centre-turn',
      turn:'right',
      title:'Right turn across oncoming traffic',
      where:'Kildowan Road, right into the test centre',
      instruction:'Turn right into the test centre, please.',
      instructAt:p(314.1,147.4),
      // (Set going as the direction is given, so it comes along Kildowan Road from Goodmayes Road as the car comes up to wait.)
      starts:[{actor:'home-car',at:p(295.2,153),delay:0}],
      endAt:p(431,140.9),
      // The way in, Kildowan Road to the east, where the black car comes from, and the lane beside the car, where it goes.
      quiet:[{x:430,z:135,radius:14},{x:455,z:130,radius:18},{x:398,z:139,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(383.8,137.5)},frame:{yaw:0,pitch:20},state:'On Kildowan Road at 20 mph.'},
        centre:{pause:{kind:'stop',at:p(418.1,132.5)},when:{actor:'home-car',at:p(454.3,130.5)},frame:{yaw:0,pitch:32},
          state:'Waiting to turn right into the test centre.'},
        clear:{pause:{kind:'stop',at:p(418.1,132.5)},when:{actor:'home-car',at:p(390,139.6)},frame:{yaw:40,pitch:32},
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
          explain:'Interior and right mirrors, signal right, then position just left of the middle of the road.'
        },
        {
          id:'centre',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-right','give-way','go','flash-lights'],
          neutral:['look-right','look-left','mirror-right'],
          rules:[
            {kind:'unsafe',id:'turned-across',action:'go',fault:{level:'dangerous',heading:'Judgement - crossing',title:'Turned across the oncoming car',
              message:'The black car coming along Kildowan Road towards you was a few seconds away, and turning right you give way to it. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights means only "I am here". Others may read it as an invitation, and nobody should act on it.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the black car coming along Kildowan Road towards you has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into the way in',
              message:'Before you turn, look into the way you are turning into (on your right): someone may be walking across its mouth.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The black car had gone by and nothing more was coming: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Check the way in is clear to turn into, then go: the black car had gone by.'
        }
      ]
    }
  ]
},BEFORE));
