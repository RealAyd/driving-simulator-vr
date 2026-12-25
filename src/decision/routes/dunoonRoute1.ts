import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {CYCLIST,FERRY_PEDESTRIAN,FERRY_RIGHT_CAR,FIR_BRAE_RIGHT_CAR,HIGHLAND_INTO_CAR,HIGHLAND_RIGHT_CAR,RANKINS_RIGHT_CAR} from './dunoonRoute1Paths';

/**
 * Dunoon (Sandbank), High Road and Shore Road: eight challenges on a loop from the test centre at Sandbank Business Park: right on to the main road, pulling up and moving off on High Road, right into Rankin's Brae and right into Fir Brae across oncoming traffic, a pedestrian stepping out on Ferry Road, right on to the main road, and right into Highland Avenue. Chosen from the map and the published evidence (content/packs/dunoon/ROUTES.md). Scene dunoon-route-1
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
const NOT_TURNING:Fault={level:'serious',heading:'Signals - correctly',title:'Signal for a turn you are not making',
  message:'You were going ahead: a signal tells everyone waiting that you are turning, and they may pull out in front of you.'};
const PED_HORN:Fault={level:'serious',heading:'Use of horn',title:'Horn at a pedestrian',
  message:'Sounding the horn at someone crossing can startle them into a fall. Wait for them to cross.'};
void HORN;void WRONG_LEFT;void WRONG_RIGHT;void NOT_TURNING;void PED_HORN;

/** One decision before and one after at each challenge (the owner's rule, beforeAfter.ts). */
const BEFORE:Record<string,BeforeMerge>={
  'highland-right':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(113.4,190.1)},when:{actor:'highland-right-car',at:p(87.8,165.8)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the end of Highland Avenue, at the edge of the main road.'}},
  'rankins-right':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(-345.9,-539.5)},when:{actor:'rankins-right-car',at:p(-365.3,-572.0)},frame:{yaw:-10,pitch:40,shift:-4},
    state:'Waiting to turn right into Rankin\'s Brae.'}},
  'fir-brae-right':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(390.9,-484.0)},when:{actor:'fir-brae-right-car',at:p(428.3,-471.9)},frame:{yaw:-10,pitch:40,shift:-4},
    state:'Waiting to turn right into Fir Brae.'}},
  'ferry-right':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(451.8,656.1)},when:{actor:'ferry-right-car',at:p(429.0,632.4)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the end of Ferry Road, at the edge of the main road.'}},
  'highland-into':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(108.1,200.5)},when:{actor:'highland-into-car',at:p(89.0,167.6)},frame:{yaw:-10,pitch:40,shift:-4},
    state:'Waiting to turn right into Highland Avenue.'}}
};

export const DUNOON_ROUTE_1:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'dunoon-1',
  title:'Dunoon: Sandbank and Hunter\'s Quay',
  scene:'dunoon-route-1',
  briefing:'Dunoon: Sandbank and Hunter\'s Quay: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:387.1,z:108.2,headingDeg:318},
  through:pts([[200.1,115.2],[-118.2,-170.8],[-270,-439.2],[-302.3,-582.3],[6.7,-500.3],[447.7,-417.4],[529.3,-220.7],[542.9,-0.2],[512.8,453.6],[249.6,390.3],[180,130],[289.5,49.3]]),
  shifts:[{from:p(-97.8,-122.6),to:p(-108.7,-145.1),left:0.5}],
  actors:[
    {id:'highland-right-car',name:'white car',colour:'#e5e7eb',speed:9,path:pts(HIGHLAND_RIGHT_CAR)},
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    {id:'rankins-right-car',name:'grey car',colour:'#9ca3af',speed:9,path:pts(RANKINS_RIGHT_CAR)},
    {id:'fir-brae-right-car',name:'blue car',colour:'#1e3a8a',speed:9,path:pts(FIR_BRAE_RIGHT_CAR)},
    {id:'ferry-pedestrian',name:'pedestrian',colour:'#b45309',speed:1.3,kind:'pedestrian',path:pts(FERRY_PEDESTRIAN)},
    {id:'ferry-right-car',name:'red car',colour:'#b91c1c',speed:9,path:pts(FERRY_RIGHT_CAR)},
    {id:'highland-into-car',name:'black car',colour:'#1f2328',speed:9,path:pts(HIGHLAND_INTO_CAR)}
  ],
  challenges:[
    {
      id:'highland-right',
      turn:'right',
      title:'Emerging, right turn',
      where:'Leaving the test centre: the end of Highland Avenue, right on to the main road',
      instruction:'At the end of the road, turn right, please.',
      instructAt:p(187.5,123.7),
      starts:[{actor:'highland-right-car',at:p(187.5,123.7),delay:0}],
      endAt:p(74.9,153.6),
      quiet:[{x:113,z:189,radius:18},{x:88,z:166,radius:14},{x:173,z:134,radius:42},{x:229,z:94,radius:42}],
      place:{
        approach:{pause:{kind:'moving',at:p(124.5,175.6)},frame:{yaw:0,pitch:22},state:'On Highland Avenue, the main road ahead.'},
        line:{pause:{kind:'stop',at:p(113.4,190.1)},when:{actor:'highland-right-car',at:p(87.8,165.8)},frame:{yaw:-60,pitch:26},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(113.4,190.1)},when:{actor:'highland-right-car',at:p(119.6,210.2)},frame:{yaw:-10,pitch:26},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right as you come to the end, so the drivers on the main road know where you are going.'}},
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
              message:'Look right first: turning right, the traffic in the near lane, which you cross, comes along the main road from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the white car',
              message:'The white car coming along the main road from the right was close, in the lane you were crossing. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the white car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the white car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the white car coming along the main road from the right was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the white car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: you are turning into the far lane, where traffic comes from the left.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The white car had gone by and the main road was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the white car had gone by.'
        }
      ]
    },
    {
      id:'high-road-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'High Road, on the straight',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(-80.9,-86.3),
      starts:[{actor:'cyclist',at:p(-80.9,-86.3),delay:0}],
      endAt:p(-108.7,-145.1),
      selfCancel:false,
      quiet:[{x:-109,z:-145,radius:36},{x:-82,z:-88,radius:48}],
      place:{
        approach:{pause:{kind:'moving',at:p(-97.8,-122.6)},frame:{yaw:-15,pitch:28},state:'On High Road.'},
        stopped:{pause:{kind:'stop',at:p(-108.7,-145.1)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
              message:'Choose where to stop before you pull in: on the straight, well clear of the junctions.'}},
            {kind:'distractor',id:'at-junction',action:'stop-at-junction',fault:{level:'serious',heading:'Normal stops',title:'Stopped at a junction',
              message:'Never stop within 10 metres of a junction: drivers turning in and out of the side road could not see past you.'}},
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
      id:'high-road-move-off',
      turn:'right',
      title:'Moving off',
      where:'High Road, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(-108.7,-145.1),
      starts:[{actor:'cyclist',at:p(-80.9,-86.3),delay:0}],
      endAt:p(-122.9,-177.1),
      quietUntil:p(-139.3,-213.6),
      quiet:[{x:-109,z:-145,radius:42}],
      place:{
        check:{pause:{kind:'stop',at:p(-108.7,-145.1)},when:{actor:'cyclist',at:p(-98.3,-126.8)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(-108.7,-145.1)},when:{actor:'cyclist',at:p(-122.8,-177.0)},frame:{yaw:-170,pitch:26},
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
              message:'The cyclist had gone by and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the cyclist had gone by.'
        }
      ]
    },
    {
      id:'rankins-right',
      turn:'right',
      title:'Right turn across oncoming traffic',
      where:'High Road, right into Rankin\'s Brae',
      instruction:'Take the next road on the right, please.',
      instructAt:p(-283.6,-451.6),
      starts:[{actor:'rankins-right-car',at:p(-283.6,-451.6),delay:0}],
      endAt:p(-326.6,-563.1),
      quiet:[{x:-346,z:-540,radius:14},{x:-365,z:-572,radius:22},{x:-284,z:-452,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(-332.7,-519.5)},frame:{yaw:0,pitch:20},state:'On High Road.'},
        centre:{pause:{kind:'stop',at:p(-345.9,-539.5)},when:{actor:'rankins-right-car',at:p(-365.3,-572.0)},frame:{yaw:0,pitch:32},
          state:'Waiting to turn right into Rankin\'s Brae.'},
        clear:{pause:{kind:'stop',at:p(-345.9,-539.5)},when:{actor:'rankins-right-car',at:p(-331.5,-523.9)},frame:{yaw:40,pitch:32},
          state:'Still waiting to turn right.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right in good time, so the traffic behind knows you are slowing to turn.'}},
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
              message:'The grey car was coming along High Road towards you, close. Turning across it would have made it brake hard or hit you. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights only tells others you are there: never use it to ask for, or give, priority.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the grey car coming along High Road towards you has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Rankin\'s Brae',
              message:'Look into Rankin\'s Brae before you turn: someone may be walking across its mouth.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The grey car had gone by and nothing else was coming: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Check Rankin\'s Brae is clear, then turn: the grey car had gone by.'
        }
      ]
    },
    {
      id:'fir-brae-right',
      turn:'right',
      title:'Right turn across oncoming traffic',
      where:'Shore Road, right into Fir Brae',
      instruction:'Take the next road on the right, please.',
      instructAt:p(288.6,-517.9),
      starts:[{actor:'fir-brae-right-car',at:p(288.6,-517.9),delay:0}],
      endAt:p(408.3,-456.3),
      quiet:[{x:391,z:-484,radius:14},{x:428,z:-472,radius:22},{x:289,z:-518,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(368.6,-492.9)},frame:{yaw:0,pitch:20},state:'On Shore Road.'},
        centre:{pause:{kind:'stop',at:p(390.9,-484.0)},when:{actor:'fir-brae-right-car',at:p(428.3,-471.9)},frame:{yaw:0,pitch:32},
          state:'Waiting to turn right into Fir Brae.'},
        clear:{pause:{kind:'stop',at:p(390.9,-484.0)},when:{actor:'fir-brae-right-car',at:p(370.1,-488.4)},frame:{yaw:40,pitch:32},
          state:'Still waiting to turn right.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right in good time, so the traffic behind knows you are slowing to turn.'}},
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
              message:'The blue car was coming along Shore Road towards you, close. Turning across it would have made it brake hard or hit you. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights only tells others you are there: never use it to ask for, or give, priority.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the blue car coming along Shore Road towards you has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Fir Brae',
              message:'Look into Fir Brae before you turn: someone may be walking across its mouth.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The blue car had gone by and nothing else was coming: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Check Fir Brae is clear, then turn: the blue car had gone by.'
        }
      ]
    },
    {
      id:'ferry-pedestrian',
      title:'Pedestrian stepping out',
      where:'Ferry Road, someone stepping out',
      instruction:'Follow the road ahead, please.',
      instructAt:p(532.9,-189.1),
      starts:[{actor:'ferry-pedestrian',at:p(532.9,-189.1),delay:0}],
      endAt:p(539.3,-90.4),
      quiet:[{x:537.4,z:-126.9,radius:26},{x:529.2,z:-233.7,radius:42}],
      place:{
        approach:{pause:{kind:'moving',at:p(534.6,-172)},when:{actor:'ferry-pedestrian',at:p(537.4,-127.3)},frame:{yaw:0,pitch:28},
          state:'Approaching Ferry Road.'},
        held:{pause:{kind:'stop',at:p(536.7,-143.3)},when:{actor:'ferry-pedestrian',at:p(532.1,-127.3)},frame:{yaw:0,pitch:26},
          state:'Stopped short of where the pedestrian crossed.'}
      },
      stages:[
        {
          id:'approach',safe:'wait',go:'go',wait:'give-way',
          buttons:['mirror-interior','mirror-left','horn','flash-lights','give-way','go'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirror-before-waiting',action:'give-way',needs:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'Slowed before the mirror',
              message:'Check the interior mirror before you slow down: you need to know how close the traffic behind is.'}},
            {kind:'unsafe',id:'drove-at-pedestrian',action:'go',fault:{level:'dangerous',heading:'Awareness and planning',title:'Drove on at someone stepping out',
              message:'The pedestrian had stepped off the kerb into the road ahead. Slow down and stop for them. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:PED_HORN},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'serious',heading:'Response to signals - other road users',title:'Flashed headlights at the pedestrian',
              message:'Flashing your headlights means only "I am here": the pedestrian could take it as a signal to cross, or to stop in the road.'}}
          ],
          accepted:[['mirror-interior','give-way'],['mirror-interior','mirror-left','give-way']],
          next:{wait:'held',go:'held'},
          explain:'Interior mirror, then slow down and stop: someone was stepping off the kerb ahead.'
        },
        {
          id:'held',safe:'go',go:'go',wait:'give-way',
          buttons:['mirror-interior','mirror-left','horn','give-way','go'],
          neutral:['mirror-interior','mirror-left'],
          rules:[
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited with the way clear',
              message:'The pedestrian was across: this was the time to go on.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:PED_HORN}
          ],
          accepted:[['go'],['mirror-interior','go']],
          next:{go:'done'},
          explain:'Go on: the pedestrian was across.'
        }
      ]
    },
    {
      id:'ferry-right',
      turn:'right',
      title:'Emerging, right turn',
      where:'The end of Ferry Road, right on to the main road',
      instruction:'At the end of the road, turn right, please.',
      instructAt:p(484.1,560.4),
      starts:[{actor:'ferry-right-car',at:p(484.1,560.4),delay:0}],
      endAt:p(417.0,619.6),
      quiet:[{x:452,z:656,radius:18},{x:429,z:632,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(461.6,641.8)},frame:{yaw:0,pitch:22},state:'On Ferry Road, the main road ahead.'},
        line:{pause:{kind:'stop',at:p(451.8,656.1)},when:{actor:'ferry-right-car',at:p(429.0,632.4)},frame:{yaw:-60,pitch:26},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(451.8,656.1)},when:{actor:'ferry-right-car',at:p(459.2,677.9)},frame:{yaw:-10,pitch:26},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right as you come to the end, so the drivers on the main road know where you are going.'}},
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
              message:'Look right first: turning right, the traffic in the near lane, which you cross, comes along the main road from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the red car',
              message:'The red car coming along the main road from the right was close, in the lane you were crossing. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the red car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the red car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the red car coming along the main road from the right was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the red car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: you are turning into the far lane, where traffic comes from the left.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The red car had gone by and the main road was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the red car had gone by.'
        }
      ]
    },
    {
      id:'highland-into',
      turn:'right',
      title:'Right turn across oncoming traffic',
      where:'the main road, right into Highland Avenue',
      instruction:'Take the next road on the right, please.',
      instructAt:p(170.6,285.8),
      starts:[{actor:'highland-into-car',at:p(170.6,285.8),delay:0}],
      endAt:p(125.0,174.4),
      quiet:[{x:108,z:200,radius:14},{x:89,z:168,radius:22},{x:171,z:286,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(122.3,219.8)},frame:{yaw:0,pitch:20},state:'On the main road.'},
        centre:{pause:{kind:'stop',at:p(108.1,200.5)},when:{actor:'highland-into-car',at:p(89.0,167.6)},frame:{yaw:0,pitch:32},
          state:'Waiting to turn right into Highland Avenue.'},
        clear:{pause:{kind:'stop',at:p(108.1,200.5)},when:{actor:'highland-into-car',at:p(123.4,215.3)},frame:{yaw:40,pitch:32},
          state:'Still waiting to turn right.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right in good time, so the traffic behind knows you are slowing to turn.'}},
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
              message:'The black car was coming along the main road towards you, close. Turning across it would have made it brake hard or hit you. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights only tells others you are there: never use it to ask for, or give, priority.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the black car coming along the main road towards you has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Highland Avenue',
              message:'Look into Highland Avenue before you turn: someone may be walking across its mouth.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The black car had gone by and nothing else was coming: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Check Highland Avenue is clear, then turn: the black car had gone by.'
        }
      ]
    }
  ]
},BEFORE));
