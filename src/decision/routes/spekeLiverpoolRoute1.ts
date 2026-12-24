import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {BANKS_CAR,CYCLIST,MINI_CAR,ONCOMING_CAR,WINDOW_CAR,YORK_MOUTH_PEDESTRIAN,YORK_PEDESTRIAN} from './spekeLiverpoolRoute1Paths';

/**
 * Speke (Liverpool), Banks Road and Window Lane: eight challenges on a loop from Skyhawk Avenue by the test centre: left out of Skyhawk Avenue on to Banks Road, pulling up and moving off on Banks Road, right off Windfield Road into York Street with someone crossing its mouth, someone stepping out on York Street, right out of Window Lane on to Banks Road, ahead at the Banks Lane mini-roundabout, and right into Skyhawk Avenue across oncoming traffic. Chosen from the map and the published evidence (content/packs/speke-liverpool/ROUTES.md). Scene speke-liverpool-route-1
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
  message:'Sounding the horn at someone crossing can startle them into a fall. Wait for them to cross.'};

/** One decision before and one after at each challenge (the owner's rule, beforeAfter.ts). */
const BEFORE:Record<string,BeforeMerge>={
  'skyhawk-left':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(360.1,-54.5)},when:{actor:'banks-car',at:p(379.1,-80.8)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the end of Skyhawk Avenue, at the edge of Banks Road.'}},
  'york-right':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(-170.8,313.7)},when:{actor:'york-mouth-pedestrian',at:p(-185.1,313.2)},frame:{yaw:-20,pitch:40,shift:-4},
    state:'Waiting on Windfield Road to turn right into York Street.'}},
  'window-right':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-319.6,-160.7)},when:{actor:'window-car',at:p(-285.4,-139.7)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the end of Window Lane, at the edge of Banks Road.'}},
  'banks-mini':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(28.9,94.7)},when:{actor:'mini-car',at:p(37.1,112.7)},frame:{yaw:-40,pitch:40,shift:-4},
    state:'At the give way line of the mini-roundabout.'}},
  'skyhawk-right':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(347.6,-56.3)},when:{actor:'oncoming-car',at:p(388.0,-88.8)},frame:{yaw:-10,pitch:40,shift:-4},
    state:'Waiting on Banks Road to turn right into Skyhawk Avenue.'}}
};

export const SPEKE_LIVERPOOL_ROUTE_1:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'speke-liverpool-1',
  title:'Speke (Liverpool): Banks Road and Window Lane',
  scene:'speke-liverpool-route-1',
  briefing:'Speke (Liverpool), Banks Road and Window Lane: scenarios\n\nThe car drives itself. At each scenario the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:417.6,z:10.1,headingDeg:317.7},
  through:pts([[262.0,25.0],[77.0,103.0],[-72.0,229.0],[-348.0,205.0],[-469.0,126.0],[-420.0,0.0],[-338.0,-130.0],[-183.0,-62.0],[77.0,103.0],[262.0,25.0],[399.0,-12.0]]),
  shifts:[{from:p(134.4,97.9),to:p(106.7,101.3),left:.75}],
  actors:[
    {id:'banks-car',name:'white car',colour:'#f1f5f9',speed:8,path:pts(BANKS_CAR)},
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    {id:'york-mouth-pedestrian',name:'pedestrian',colour:'#1e3a8a',speed:1.3,kind:'pedestrian',waits:true,path:pts(YORK_MOUTH_PEDESTRIAN)},
    {id:'york-pedestrian',name:'pedestrian',colour:'#b45309',speed:1.3,kind:'pedestrian',path:pts(YORK_PEDESTRIAN)},
    {id:'window-car',name:'blue car',colour:'#1e3a8a',speed:9,path:pts(WINDOW_CAR)},
    {id:'mini-car',name:'grey car',colour:'#6b7280',speed:8,path:pts(MINI_CAR)},
    {id:'oncoming-car',name:'red car',colour:'#b91c1c',speed:10,path:pts(ONCOMING_CAR)}
  ],
  challenges:[
    {
      id:'skyhawk-left',
      turn:'left',
      title:'Emerging, left turn',
      where:'The end of Skyhawk Avenue, left on to Banks Road',
      instruction:'At the end of the road, turn left, please.',
      instructAt:p(412.1,4.3),
      starts:[{actor:'banks-car',at:p(411.1,3.2),delay:0}],
      endAt:p(332.1,-37.9),
      // (Until past Logfield Drive, where a car coming the other way turned across the car.)
      quietUntil:p(246,42.9),
      quiet:[{x:356,z:-62,radius:22},{x:381,z:-82,radius:16},{x:335,z:-40,radius:14},{x:258,z:27,radius:22}],
      place:{
        approach:{pause:{kind:'moving',at:p(377.8,-34.1)},frame:{yaw:0,pitch:22},state:'On Skyhawk Avenue, Banks Road ahead.'},
        line:{pause:{kind:'stop',at:p(360.1,-54.5)},when:{actor:'banks-car',at:p(379.1,-80.8)},frame:{yaw:-60,pitch:26},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(360.1,-54.5)},when:{actor:'banks-car',at:p(338.7,-43.5)},frame:{yaw:10,pitch:26},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left as you come to the end, so the drivers on Banks Road know where you are going.'}},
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
              message:'Look right first: turning left, you join the lane of the traffic coming along Banks Road from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the white car',
              message:'The white car coming along Banks Road from the right was close, in the lane you were joining. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the white car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the white car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the white car coming along Banks Road from the right was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the white car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: for anyone crossing, and traffic slowing ahead.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The white car had gone by and Banks Road was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the white car had gone by.'
        }
      ]
    },
    {
      id:'banks-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Banks Road, past Blackburne Street',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(166.4,108.4),
      starts:[{actor:'cyclist',at:p(166.4,108.4),delay:0}],
      endAt:p(106.7,101.3),
      selfCancel:false,
      quiet:[{x:121,z:100,radius:40}],
      place:{
        approach:{pause:{kind:'moving',at:p(134.4,97.9)},frame:{yaw:-15,pitch:28},state:'On Banks Road.'},
        stopped:{pause:{kind:'stop',at:p(106.7,101.3)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
      id:'banks-move-off',
      turn:'right',
      title:'Moving off',
      where:'Banks Road, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(106.7,101.3),
      starts:[{actor:'cyclist',at:p(166.4,108.4),delay:0}],
      endAt:p(81.9,103.7),
      quiet:[{x:121,z:100,radius:46}],
      place:{
        check:{pause:{kind:'stop',at:p(106.7,101.3)},when:{actor:'cyclist',at:p(124.3,97.6)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(106.7,101.3)},when:{actor:'cyclist',at:p(76.8,104.1)},frame:{yaw:-170,pitch:26},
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
      id:'york-right',
      turn:'right',
      title:'Right turn, someone crossing the side road',
      where:'Windfield Road, right into York Street',
      instruction:'Take the next road on the right, please.',
      instructAt:p(-120.3,269.0),
      starts:[{actor:'york-mouth-pedestrian',at:p(-120.3,269.0),delay:0}],
      endAt:p(-205.2,299.3),
      // (And Windfield Road before it, past the parked cars: no room to meet a car.)
      quiet:[{x:-176,z:316,radius:22},{x:-196,z:303,radius:14},{x:-154,z:299,radius:14},{x:-190,z:328,radius:14},{x:-45,z:206,radius:28},{x:-75,z:232,radius:28}],
      place:{
        approach:{pause:{kind:'moving',at:p(-150.4,296.0)},frame:{yaw:0,pitch:20},state:'On Windfield Road.'},
        centre:{pause:{kind:'stop',at:p(-170.8,313.7)},when:{actor:'york-mouth-pedestrian',at:p(-185.1,313.2)},frame:{yaw:-20,pitch:32},
          state:'Waiting to turn right into York Street. Someone is crossing its mouth.'},
        clear:{pause:{kind:'stop',at:p(-170.8,313.7)},when:{actor:'york-mouth-pedestrian',at:p(-180.6,306.4)},frame:{yaw:-20,pitch:32},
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
          buttons:['look-right','look-left','mirror-right','give-way','go','horn'],
          neutral:['look-right','look-left','mirror-right'],
          rules:[
            {kind:'unsafe',id:'turned-into-pedestrian',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Turned into the person crossing',
              message:'Someone crossing the road you are turning into has priority over you. They were in the mouth of York Street, in your way. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:PED_HORN}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: someone crossing the road you are turning into has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into York Street',
              message:'Before you turn, look into York Street again: someone else may be stepping off the kerb.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The pedestrian was across and nothing was coming along Windfield Road: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look into York Street again, then turn: the pedestrian was across and nothing was coming.'
        }
      ]
    },
    {
      id:'york-pedestrian',
      title:'Pedestrian stepping out',
      where:'York Street, someone stepping out',
      instruction:'Follow the road ahead, please.',
      instructAt:p(-396.6,174.4),
      starts:[{actor:'york-pedestrian',at:p(-396.6,174.4),delay:0}],
      endAt:p(-445.4,143.1),
      quiet:[{x:-433,z:149,radius:30}],
      place:{
        approach:{pause:{kind:'moving',at:p(-406.6,167.8)},when:{actor:'york-pedestrian',at:p(-435.9,154.3)},frame:{yaw:0,pitch:28},
          state:'On York Street.'},
        held:{pause:{kind:'stop',at:p(-416.6,161.2)},when:{actor:'york-pedestrian',at:p(-429.9,144.6)},frame:{yaw:0,pitch:26},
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
      id:'window-right',
      turn:'right',
      title:'Emerging, right turn',
      where:'The end of Window Lane, right on to Banks Road',
      instruction:'At the end of the road, turn right, please.',
      instructAt:p(-373.0,-78.0),
      starts:[{actor:'window-car',at:p(-373.0,-78.0),delay:0}],
      endAt:p(-283.7,-141.6),
      // The junction and Banks Road both ways; and Window Lane on the way to it, where cars parked on the right bring
      // oncoming traffic round them into the car's lane (pattern 4: one stood 0.36 m from the car by Canterbury Street).
      quiet:[{x:-315,z:-166,radius:22},{x:-289,z:-143,radius:16},{x:-339,z:-184,radius:16},{x:-438,z:23,radius:35},{x:-406,z:-28,radius:35},{x:-373,z:-78,radius:35},{x:-346,z:-120,radius:30}],
      place:{
        approach:{pause:{kind:'moving',at:p(-334.1,-137.9)},frame:{yaw:0,pitch:22},state:'On Window Lane, Banks Road ahead.'},
        line:{pause:{kind:'stop',at:p(-319.6,-160.7)},when:{actor:'window-car',at:p(-285.4,-139.7)},frame:{yaw:-60,pitch:26},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-319.6,-160.7)},when:{actor:'window-car',at:p(-337.2,-182.2)},frame:{yaw:-10,pitch:26},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right as you come to the end, so the drivers on Banks Road know where you are going.'}},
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
              message:'Look right first: turning right, the traffic in the near lane, which you cross, comes along Banks Road from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the blue car',
              message:'The blue car coming along Banks Road from the right was close, in the lane you were crossing. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the blue car\'s way',
              message:'The view right was already clear enough to see it coming: creeping forward only puts the front of the car into the blue car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the blue car coming along Banks Road from the right was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the blue car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: you are turning into the far lane, where traffic comes from the left.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The blue car had gone by and Banks Road was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right and left again, then go: the blue car had gone by.'
        }
      ]
    },
    {
      id:'banks-mini',
      title:'Mini-roundabout, ahead',
      where:'Banks Road at the Banks Lane mini-roundabout, ahead along Banks Road',
      instruction:'At the mini-roundabout, follow the road ahead, please.',
      instructAt:p(-158.9,-45.8),
      // (Set going 85 m before the give way line, later than the direction: the grey car's run up Banks Lane is 100 m.)
      starts:[{actor:'mini-car',at:p(-38.5,43.6),delay:0}],
      endAt:p(70.3,103.6),
      // The mini-roundabout, Banks Lane, where the grey car comes from, and Banks Road east, where it and the car go; and
      // Banks Road on the way to it, from Aston Street on, past the ends of Priory Street, Vesuvian Drive and Brunswick
      // Street. Cars parked on the left there leave no room to meet traffic (pattern 4: a car creeping past came within
      // 0.17 m by Vesuvian Drive); and with the circles starting later, a background car ahead of the car led it on to
      // the mini-roundabout and met the grey car there (pattern 4, the second drive).
      // (Not kept to east of the mini-roundabout: with circles reaching nearly to Blackburne Street the car stood 135 s in
      // that junction, pattern 14, the third drive; why was not found, and without them it does not.)
      quiet:[{x:38,z:103,radius:14},{x:41,z:124,radius:24},{x:64,z:104,radius:20},{x:-263,z:-126,radius:35},{x:-217,z:-88,radius:35},{x:-169,z:-52,radius:35},{x:-120,z:-17,radius:35},{x:-73,z:19,radius:38},{x:-28,z:52,radius:35},{x:4,z:76,radius:30}],
      place:{
        approach:{pause:{kind:'moving',at:p(5.0,76.6)},frame:{yaw:0,pitch:20},state:'Approaching the mini-roundabout.'},
        line:{pause:{kind:'stop',at:p(28.9,94.7)},when:{actor:'mini-car',at:p(37.1,112.7)},frame:{yaw:-40,pitch:34},
          state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(28.9,94.7)},when:{actor:'mini-car',at:p(64.2,103.7)},frame:{yaw:-5,pitch:36},
          state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-left','mirror-right'],
          rules:[
            {kind:'required',id:'mirror',anyOf:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'No mirror on the approach',
              message:'Check the interior mirror as you slow for the mini-roundabout: you need to know how close the traffic behind is.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'minor',heading:'Signals - correctly',title:'Signal not needed',
              message:'Banks Road goes on ahead and there is no road to the left: a left signal would tell the driver in Banks Lane you were turning off.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for the wrong way',
              message:'A right signal says you are turning right into Banks Lane: you are following the road ahead.'}}
          ],
          accepted:[['mirror-interior'],['mirror-interior','mirror-left']],
          next:{then:'line'},
          explain:'Interior mirror and no signal on the approach: Banks Road goes on ahead.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','give-way','go','horn'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a mini-roundabout you give way to traffic from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the grey car',
              message:'The grey car coming out of Banks Lane, on your right, was going round the mini-roundabout ahead of you, across your way. Give way to it. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['look-right','look-left','give-way'],['look-right','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the grey car from Banks Lane, on your right, was coming round the mini-roundabout.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go','horn'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the grey car went round. Look right again, up Banks Lane, just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The grey car had gone on along Banks Road and nothing more was coming out of Banks Lane: this was the time to go.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN}
          ],
          accepted:[['look-right','look-left','go'],['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the grey car had gone on along Banks Road ahead of you.'
        }
      ]
    },
    {
      id:'skyhawk-right',
      turn:'right',
      title:'Right turn across oncoming traffic',
      where:'Banks Road, right into Skyhawk Avenue',
      instruction:'Take the next road on the right, please.',
      instructAt:p(312.3,-20.9),
      starts:[{actor:'oncoming-car',at:p(312.3,-20.9),delay:0}],
      endAt:p(377.1,-39.2),
      quiet:[{x:350,z:-58,radius:22},{x:384,z:-85,radius:16},{x:330,z:-39,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(331.8,-40.9)},frame:{yaw:0,pitch:20},state:'On Banks Road.'},
        centre:{pause:{kind:'stop',at:p(347.6,-56.3)},when:{actor:'oncoming-car',at:p(388.0,-88.8)},frame:{yaw:0,pitch:32},
          state:'Waiting to turn right into Skyhawk Avenue.'},
        clear:{pause:{kind:'stop',at:p(347.6,-56.3)},when:{actor:'oncoming-car',at:p(338.0,-42.8)},frame:{yaw:40,pitch:32},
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
            {kind:'unsafe',id:'turned-across',action:'go',fault:{level:'dangerous',heading:'Judgement - crossing',title:'Turned across the oncoming red car',
              message:'The red car was coming along Banks Road towards you, close. Turning across it would have made it brake hard or hit you. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights only tells others you are there: never use it to ask for, or give, priority.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the red car coming along Banks Road towards you has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Skyhawk Avenue',
              message:'Look into Skyhawk Avenue before you turn: someone may be walking across its mouth.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The red car had gone by and nothing else was coming: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Check Skyhawk Avenue is clear, then turn: the red car had gone by.'
        }
      ]
    }
  ]
},BEFORE));
