import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {CYCLIST,POCKET_CAR} from './stHelensRoute3Paths';

/**
 * St Helens, Park Road and Boardmans Lane: eight challenges from the test centre on Navigation Road: left at the end of
 * Navigation Road on to Pocket Nook Street, Park Road north-east over its toucan crossing by Blackhorse Street, right at
 * the Blackbrook Road lights, Boardmans Lane (pulling up and moving off), right at the Delves Close lights on to Chancery
 * Lane, Parr Stocks Road, Ashcroft Street and Parr Street west, right at the Atlas Street lights, Atlas Street, right at
 * the Standish Street lights on to Pocket Nook Street and left into Navigation Road. Chosen from the map and the published
 * evidence (content/packs/st-helens-liverpool/ROUTES.md). Scene st-helens-liverpool-route-3 (OpenStreetMap). A practice
 * route, not a confirmed test route.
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
  // (At the line: the buildings on the corner hide Pocket Nook Street to the right until there.)
  'navigation-emerge':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-604.7,-19.4)},when:{actor:'pocket-car',at:p(-623.6,-19)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the edge of Pocket Nook Street.'}},
  'park-road-crossing':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(-127.2,-2.8)},lights:'red',when:{actor:'crossing-pedestrian',at:p(-87.4,-18.8)},frame:{yaw:0,pitch:52,shift:-6},
    state:'Approaching the crossing on Park Road. The lights are red.'}},
  'blackbrook-lights':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(371.7,-256.6)},lights:'red',frame:{yaw:0,pitch:44,shift:-4},
    state:'On Park Road, the Blackbrook Road lights ahead. They are red.'}},
  'delves-lights':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(655.5,229)},lights:'red',frame:{yaw:0,pitch:44,shift:-4},
    state:'On Boardmans Lane, the Chancery Lane lights ahead. They are red.'}},
  'atlas-lights':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(-600.4,318.6)},lights:'red',frame:{yaw:0,pitch:44,shift:-4},
    state:'In the right-turn lane on Parr Street, the Atlas Street lights ahead. They are red.'}},
  // (Where the car waits to turn: the person walking, not the map, sets when it gets there.)
  'navigation-left':{first:'approach',second:'give',place:{pause:{kind:'stop',at:p(-620,-18.1)},when:{actor:'navigation-walker',at:p(-607,-24)},frame:{yaw:-20,pitch:40,shift:-4},
    state:'On Pocket Nook Street, turning left into Navigation Road.'}}
};

export const ST_HELENS_ROUTE_3:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'st-helens-liverpool-3',
  title:'St Helens: Park Road and Boardmans Lane',
  scene:'st-helens-liverpool-route-3',
  briefing:'St Helens, Park Road and Boardmans Lane: decisions only\n\nThe car drives itself. At each challenge the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:-602.6,z:-86.3,headingDeg:117},
  // Navigation Road to Pocket Nook Street, east to Park Road, Park Road north-east to the Blackbrook Road lights, Boardmans
  // Lane, Chancery Lane, Parr Stocks Road, Ashcroft Street, Parr Street west, Atlas Street, Pocket Nook Street and Navigation Road.
  through:pts([[-608,-14],[-461,36],[-329,108],[-276,91],[-221,51],[-89,-22],[43,-88],[211,-170],[311,-220],[395,-272],[417,-311],[506,-286],[620,-253],[640,-175],
    [642,-93],[647,64],[655,240],[660,258],[625,288],[438,474],[348,549],[178,573],[25,548],[-108,488],[-153,454],[-250,351],[-400,317],[-555,320],
    [-640,322],[-656,290],[-649,238],[-642,130],[-659,24],[-672,-20],[-640,-18],[-608,-14],[-604,-60]]),
  shifts:[
    // Pulled in to the kerb on Boardmans Lane (room for the cyclist to pass).
    {from:p(643.2,-164.5),to:p(646.2,-124.7),left:0.4}],
  actors:[
    {id:'pocket-car',name:'white car',colour:'#e5e7eb',speed:8,path:pts(POCKET_CAR)},
    // On the toucan crossing on Park Road, from the far kerb across the car's lane, on the red.
    {id:'crossing-pedestrian',name:'pedestrian',colour:'#7c2d12',speed:1.3,kind:'pedestrian',waits:true,path:pts([[-86.4,-17.1],[-87.4,-18.8],[-88.3,-20.6],[-89.3,-22.3],[-90.1,-23.8],[-91,-25.4],[-92.2,-27.6]])},
    // Behind the car along Boardmans Lane, past it at the kerb, and on towards Seath Avenue.
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    // Along the footway on the car's side of Pocket Nook Street, across the mouth of Navigation Road.
    {id:'navigation-walker',name:'pedestrian',colour:'#4b5563',speed:1.3,kind:'pedestrian',waits:true,path:pts([[-615,-24],[-613,-24],[-611,-24],[-609,-24],[-607,-24],[-605,-24],[-603,-24],[-601,-24],[-599,-24],[-597,-24]])}
  ],
  challenges:[
    {
      id:'navigation-emerge',
      turn:'left',
      title:'Emerging, left turn',
      where:'The end of Navigation Road, left on to Pocket Nook Street',
      instruction:'When you\'re ready, drive out of the test centre and turn right, then at the end of the road, turn left, please.',
      instructAt:p(-602.6,-86.3),
      // (Set going as the car comes down Navigation Road, so it comes along Pocket Nook Street as the car reaches the end.)
      starts:[{actor:'pocket-car',at:p(-587.3,-45.6),delay:0}],
      endAt:p(-543.1,-1.8),
      // The end of Navigation Road, Pocket Nook Street to the right, where the white car comes from, and to the left, where it and the car go.
      quiet:[{x:-606,z:-16,radius:14},{x:-638,z:-20,radius:22},{x:-573,z:-8,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(-593.5,-39.2)},frame:{yaw:0,pitch:22},state:'On Navigation Road, Pocket Nook Street ahead.'},
        line:{pause:{kind:'stop',at:p(-604.7,-19.4)},when:{actor:'pocket-car',at:p(-623.6,-19)},frame:{yaw:-60,pitch:30},state:'At the edge of Pocket Nook Street.'},
        clear:{pause:{kind:'stop',at:p(-604.7,-19.4)},when:{actor:'pocket-car',at:p(-589.3,-11.8)},frame:{yaw:-20,pitch:30},state:'Still at the edge of Pocket Nook Street.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left on the approach, so the traffic on Pocket Nook Street knows where you are going.'}},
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
              message:'Look right first: the white car coming along Pocket Nook Street from the right, in the lane you were joining was coming.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the white car',
              message:'The white car coming along Pocket Nook Street from the right, in the lane you were joining was close, in the lane you were joining. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the white car\'s way',
              message:'Edging out put the car\'s nose into the white car\'s way. Wait behind the line until it has gone by.'}}
          ],
          accepted:[['look-right','look-left','give-way'],['look-left','look-right','give-way'],['look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the white car coming along Pocket Nook Street from the right, in the lane you were joining was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go','horn'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the white car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: traffic, or someone crossing, can come from that side as well.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The white car had gone by and Pocket Nook Street was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look both ways again, then go: the white car had gone by and Pocket Nook Street was clear.'
        }
      ]
    },
    {
      id:'park-road-crossing',
      title:'Pedestrian crossing at the traffic lights',
      where:'Park Road, the toucan crossing by Blackhorse Street',
      instruction:'Follow the road ahead, please.',
      instructAt:p(-169.3,24),
      // (Set going as the car comes up to the crossing, so they are on it as the car arrives, whatever held it up.)
      starts:[{actor:'crossing-pedestrian',at:p(-169.3,24),delay:0}],
      lights:p(-92.5,-20.5),
      endAt:p(-57.4,-41.9),
      // The crossing, the approach to it, and Park Road beyond it.
      quiet:[{x:-92,z:-21,radius:20},{x:-127,z:-3,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(-127.2,-2.8)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the crossing on Park Road.'},
        line:{pause:{kind:'stop',at:p(-100.4,-18.2)},lights:'red',when:{actor:'crossing-pedestrian',at:p(-90.1,-23.8)},frame:{yaw:0,pitch:30},
          state:'Stopped at the crossing.'},
        clear:{pause:{kind:'stop',at:p(-100.4,-18.2)},lights:'red',when:{actor:'crossing-pedestrian',at:p(-92.2,-27.6)},frame:{yaw:0,pitch:30},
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
      id:'blackbrook-lights',
      turn:'right',
      title:'Traffic lights, right turn',
      where:'Park Road, right at the Blackbrook Road lights on to Park Road east',
      instruction:'At the traffic lights, turn right, please.',
      instructAt:p(328.7,-231.1),
      starts:[],
      lights:p(408.2,-290.5),lightsAll:true,
      endAt:p(472.1,-294.2),
      // The junction, Blackbrook Road ahead, whose traffic comes through, and Park Road east, where the car goes.
      quiet:[{x:420,z:-305,radius:22},{x:430,z:-335,radius:20},{x:465,z:-296,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(371.7,-256.6)},lights:'red',frame:{yaw:0,pitch:22},state:'On Park Road, the Blackbrook Road lights ahead.'},
        line:{pause:{kind:'stop',at:p(404.3,-286.8)},lights:'red',frame:{yaw:0,pitch:28},state:'Stopped at the stop line.'},
        clear:{pause:{kind:'stop',at:p(404.3,-286.8)},lights:'red',frame:{yaw:-20,pitch:30},state:'At the stop line. The lights have turned green.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left','speed-up'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right on the approach to the lights, so the traffic behind knows where you are going.'}},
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
              message:'The lights were red, with traffic coming through from Blackbrook Road. The examiner had to stop the car.'}}
          ],
          accepted:[['give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait at the line: the lights were red.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['mirror-right'],
          rules:[
            {kind:'required',id:'check-junction',anyOf:['look-left','look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check before going',
              message:'Green means go only if the way is clear. Look for anything coming down Blackbrook Road, and into Park Road east, before you turn.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited at a green light',
              message:'The lights were green and the way was clear: this was the time to go.'}}
          ],
          accepted:[['look-left','look-right','go'],['look-right','look-left','go'],['look-left','look-right','mirror-right','go']],
          next:{go:'done'},
          explain:'Look down Blackbrook Road and into Park Road east, then turn right: the lights were green and the way was clear.'
        }
      ]
    },
    {
      id:'boardmans-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Boardmans Lane, between the toucan crossing and Deerfield Close',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(643.2,-164.5),
      // (Set going as the direction is given, behind the car.)
      starts:[{actor:'cyclist',at:p(643.2,-164.5),delay:0}],
      endAt:p(646.2,-124.7),
      selfCancel:false,
      // The pull-up, and the road behind it.
      quiet:[{x:646,z:-125,radius:34},{x:643,z:-164,radius:20}],
      place:{
        approach:{pause:{kind:'moving',at:p(646.3,-140)},frame:{yaw:-15,pitch:28},state:'On Boardmans Lane at 30 mph.'},
        stopped:{pause:{kind:'stop',at:p(646.2,-124.7)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
              message:'Choose where to stop before you pull in: on the straight, clear of Deerfield Close ahead.'}},
            {kind:'distractor',id:'at-junction',action:'stop-at-junction',fault:{level:'serious',heading:'Normal stops',title:'Stopped at a junction',
              message:'Never stop within 10 metres of a junction: drivers coming out of Deerfield Close ahead could not see past you.'}},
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
      id:'boardmans-move-off',
      turn:'right',
      title:'Moving off',
      where:'Boardmans Lane, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(646.2,-124.7),
      // (Also here, for practising this challenge on its own.)
      starts:[{actor:'cyclist',at:p(643.2,-164.5),delay:0}],
      endAt:p(639.7,-45),
      quiet:[{x:646,z:-125,radius:40},{x:640,z:-45,radius:18}],
      place:{
        check:{pause:{kind:'stop',at:p(646.2,-124.7)},when:{actor:'cyclist',at:p(644.3,-134.2)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(646.2,-124.7)},when:{actor:'cyclist',at:p(642.4,-81.3)},frame:{yaw:-170,pitch:26},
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
              message:'The cyclist had gone by, on along Boardmans Lane, and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the cyclist had gone by.'
        }
      ]
    },
    {
      id:'delves-lights',
      turn:'right',
      title:'Traffic lights, right turn',
      where:'Boardmans Lane, right at the Delves Close lights on to Chancery Lane',
      instruction:'At the traffic lights, turn right, please.',
      instructAt:p(653.8,179.1),
      starts:[],
      lights:p(657.5,250.4),lightsAll:true,
      endAt:p(622.3,293.7),
      // The junction, Chancery Lane both ways, and Chancery Lane south-west, where the car goes.
      quiet:[{x:660,z:255,radius:20},{x:640,z:275,radius:18},{x:682,z:254,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(655.5,229)},lights:'red',frame:{yaw:0,pitch:22},state:'On Boardmans Lane, the Chancery Lane lights ahead.'},
        line:{pause:{kind:'stop',at:p(656.4,239)},lights:'red',frame:{yaw:0,pitch:28},state:'Stopped at the stop line.'},
        clear:{pause:{kind:'stop',at:p(656.4,239)},lights:'red',frame:{yaw:-20,pitch:30},state:'At the stop line. The lights have turned green.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left','speed-up'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right on the approach to the lights, so the traffic behind knows where you are going.'}},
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
              message:'The lights were red, with Chancery Lane traffic crossing in front. The examiner had to stop the car.'}}
          ],
          accepted:[['give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait at the line: the lights were red.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['mirror-right'],
          rules:[
            {kind:'required',id:'check-junction',anyOf:['look-left','look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check before going',
              message:'Green means go only if the way is clear. Look both ways along Chancery Lane for anyone late through the lights, and at the crossings, before you turn.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited at a green light',
              message:'The lights were green and the way was clear: this was the time to go.'}}
          ],
          accepted:[['look-left','look-right','go'],['look-right','look-left','go'],['look-left','look-right','mirror-right','go']],
          next:{go:'done'},
          explain:'Look both ways along Chancery Lane, then turn right: the lights were green and the way was clear.'
        }
      ]
    },
    {
      id:'atlas-lights',
      turn:'right',
      title:'Traffic lights, right turn',
      where:'Parr Street, right at the Atlas Street lights into Atlas Street',
      instruction:'At the traffic lights, turn right, please.',
      instructAt:p(-560.4,319.9),
      starts:[],
      lights:p(-639,314.6),lightsAll:true,
      endAt:p(-647.5,212),
      // The junction, Parr Street's other carriageway, which the car crosses, and Atlas Street, where it goes.
      quiet:[{x:-648,z:312,radius:22},{x:-657,z:292,radius:16},{x:-648,z:240,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(-600.4,318.6)},lights:'red',frame:{yaw:0,pitch:22},state:'In the right-turn lane on Parr Street, the Atlas Street lights ahead.'},
        line:{pause:{kind:'stop',at:p(-633,315)},lights:'red',frame:{yaw:0,pitch:28},state:'Stopped at the stop line.'},
        clear:{pause:{kind:'stop',at:p(-633,315)},lights:'red',frame:{yaw:-20,pitch:30},state:'At the stop line. The lights have turned green.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left','speed-up'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right on the approach to the lights, so the traffic behind knows where you are going.'}},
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
              message:'The lights were red, with Parr Street traffic coming the other way. The examiner had to stop the car.'}}
          ],
          accepted:[['give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait at the line: the lights were red.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['mirror-right'],
          rules:[
            {kind:'required',id:'check-junction',anyOf:['look-left','look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check before going',
              message:'Green means go only if the way is clear. Look both ways along Parr Street for anyone late through the lights, and at the crossing into Atlas Street, before you turn.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited at a green light',
              message:'The lights were green and the way was clear: this was the time to go.'}}
          ],
          accepted:[['look-left','look-right','go'],['look-right','look-left','go'],['look-left','look-right','mirror-right','go']],
          next:{go:'done'},
          explain:'Look both ways along Parr Street and at the crossing, then turn right: the lights were green and the way was clear.'
        }
      ]
    },
    {
      id:'navigation-left',
      turn:'left',
      title:'Turning left into Navigation Road',
      where:'Pocket Nook Street, left into Navigation Road',
      instruction:'Take the next road on the left, please.',
      instructAt:p(-646.6,-22.6),
      // (Set going as the direction is given: paced to come to the mouth of Navigation Road as the car gets there.)
      starts:[{actor:'navigation-walker',at:p(-646.6,-22.6),delay:0}],
      endAt:p(-592,-42.9),
      // Pocket Nook Street up to Navigation Road, its mouth, the footway across it, and Navigation Road.
      quiet:[{x:-614,z:-17,radius:14},{x:-606,z:-26,radius:12}],
      place:{
        approach:{pause:{kind:'moving',at:p(-636.7,-21.1)},frame:{yaw:0,pitch:20},state:'On Pocket Nook Street, past the Standish Street lights.'},
        give:{pause:{kind:'stop',at:p(-620,-18.1)},when:{actor:'navigation-walker',at:p(-607,-24)},frame:{yaw:-30,pitch:32},state:'Turning left into Navigation Road.'},
        clear:{pause:{kind:'stop',at:p(-620,-18.1)},when:{actor:'navigation-walker',at:p(-599,-24)},frame:{yaw:-40,pitch:32},state:'Still waiting to turn left.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left in good time, so the traffic behind knows you are slowing to turn.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT}
          ],
          accepted:[['mirror-interior','mirror-left','signal-left'],['mirror-left','mirror-interior','signal-left']],
          next:{then:'give'},
          explain:'Interior and left mirrors, then signal left.'
        },
        {
          id:'give',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-left','give-way','go','horn'],
          neutral:['look-left','look-right','mirror-left'],
          rules:[
            {kind:'unsafe',id:'turned-into-walker',action:'go',fault:{level:'dangerous',heading:'Junctions - turning left',title:'Turned in across the pedestrian',
              message:'Someone was walking across the mouth of Navigation Road. People crossing a road you turn into have priority. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:PED_HORN}
          ],
          accepted:[['give-way'],['look-left','give-way'],['mirror-left','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: someone was walking across the mouth of Navigation Road, and they have priority over you turning in.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-left','give-way','go'],
          neutral:['look-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-left','mirror-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check before turning',
              message:'Check Navigation Road and your left mirror before you turn: a cyclist can come up on your left.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe chance to turn',
              message:'The pedestrian was across Navigation Road and nothing else was in it: this was the time to turn.'}}
          ],
          accepted:[['look-left','mirror-left','go'],['mirror-left','look-left','go'],['look-left','go']],
          next:{go:'done'},
          explain:'Check Navigation Road and your left mirror, then turn: the pedestrian was across.'
        }
      ]
    }
  ]
},BEFORE));
