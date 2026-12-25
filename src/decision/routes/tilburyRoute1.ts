import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {CALCUTTA_CAR,CHADWELL_CAR,DOCK_CYCLIST,RUSSELL_CAR,STEPHENSON_CAR,TPW_CAR} from './tilburyRoute1Paths';

/**
 * Tilbury, Calcutta Road and Marshfoot Road: eight challenges from the test centre at Montana House, Russell Road: moving off
 * from the kerb on Dock Road beside the centre, ahead at the Calcutta Road mini-roundabout, left at the St Chad's Road lights over
 * a crossing, ahead at the South View Avenue mini-roundabout, the zebra crossing on St Chad's Road, the first exit at the
 * Chadwell Hill roundabout, the second exit at the Thurrock Park Way Roundabout and ahead at the Russell Road mini-roundabout.
 * Chosen from the map and the published evidence (content/packs/tilbury/ROUTES.md). Scene tilbury-route-1 (OpenStreetMap).
 * A practice route, not a confirmed test route.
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
const SPEED_UP={kind:'distractor' as const,id:'speed-up',action:'speed-up',fault:{level:'serious' as const,heading:'Junctions - approach speed',title:'Sped up into the roundabout',
  message:'Approach a roundabout at a speed you can stop from at the line: traffic was coming round from the right.'}};
void PED_HORN;void HORN;void WRONG_LEFT;void WRONG_RIGHT;void SPEED_UP;void MIRRORS_FIRST;

/** One decision before and one after at each challenge (the owner's rule, beforeAfter.ts), taken where the junction and
 * what is coming are both in view. */
const BEFORE:Record<string,BeforeMerge>={
  'calcutta-mini':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-85.3,1038.1)},when:{actor:'calcutta-car',at:p(-81.3,1041.6)},frame:{yaw:-40,pitch:40,shift:-4},
    state:'At the give way line of the Calcutta Road mini-roundabout.'}},
  'st-chads-lights':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(423.1,1092.7)},lights:'red',when:{actor:'st-chads-pedestrian',at:p(459.1,1087.3)},frame:{yaw:0,pitch:52,shift:-6},
    state:'On Calcutta Road, the St Chad\'s Road lights just ahead, at red.'}},
  'st-chads-mini':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(461.7,764.9)},when:{actor:'stephenson-car',at:p(466.3,756.3)},frame:{yaw:-40,pitch:40,shift:-4},
    state:'At the give way line of the South View Avenue mini-roundabout.'}},
  'st-chads-zebra':{first:'approach',second:'zebra',place:{pause:{kind:'moving',at:p(511.9,393.2)},when:{actor:'zebra-pedestrian',at:p(513.9,370.8)},frame:{yaw:0,pitch:52,shift:-6},
    state:'On St Chad\'s Road, someone stepping on to the zebra crossing ahead.'}},
  'chadwell-hill-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(686.4,-568.7)},when:{actor:'chadwell-car',at:p(697.6,-574.7)},frame:{yaw:-45,pitch:40,shift:-4},
    state:'At the give way line of the Chadwell Hill roundabout.'}},
  'thurrock-park-way-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-552.1,283.8)},when:{actor:'tpw-car',at:p(-565.2,277.2)},frame:{yaw:-45,pitch:40,shift:-4},
    state:'At the give way line of the Thurrock Park Way Roundabout.'}},
  'russell-mini':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-416.8,794.5)},when:{actor:'russell-car',at:p(-411.9,803.3)},frame:{yaw:-20,pitch:40,shift:-4},
    state:'At the give way line of the Russell Road mini-roundabout.'}}
};

export const TILBURY_ROUTE_1:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'tilbury-1',
  title:'Tilbury: Calcutta Road and Marshfoot Road',
  scene:'tilbury-route-1',
  briefing:'Tilbury, Calcutta Road and Marshfoot Road: decisions only\n\nThe car drives itself. At each challenge the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:-379.71,z:827.47,headingDeg:131.92},
  // Moving off on Dock Road beside the test centre, the Calcutta Road mini-roundabout, Calcutta Road east, left at the St Chad's Road lights, St Chad's Road north through Chadwell St Mary, the Chadwell Hill roundabout, Marshfoot Road west, Dock Approach Road (the A1089) south, the Thurrock Park Way Roundabout, Dock Road, the Russell Road mini-roundabout and back to the test centre.
  through:pts([[-250,925],[100,1075],[452,1000],[455,700],[517,369],[665,-14],[651,-300],[596,-614],[169,-691],[-152,-760],[-260,-748],[-491,-715],[-596,-300],[-526,437],[-505,700],[-330,866]]),
  shifts:[{from:p(651.8,-379.1),to:p(652.6,-399.1),left:0.5},{from:p(638.8,-408.2),to:p(658.1,-437.8),left:-0.6},{from:p(-527.5,528.6),to:p(-516.2,545.0),left:-1.0}],
  actors:[
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(DOCK_CYCLIST)},
    {id:'calcutta-car',name:'red car',colour:'#b91c1c',speed:7,path:pts(CALCUTTA_CAR)},
    {id:'st-chads-pedestrian',name:'pedestrian',colour:'#4b5563',speed:1.3,kind:'pedestrian',waits:true,path:pts([[452.5,1087.0],[454.7,1087.1],[456.9,1087.2],[459.1,1087.3],[461.3,1087.5],[463.5,1087.6]])},
    {id:'stephenson-car',name:'blue car',colour:'#1e3a8a',speed:7,path:pts(STEPHENSON_CAR)},
    {id:'zebra-pedestrian',name:'pedestrian',colour:'#7c3aed',speed:1.3,kind:'pedestrian',waits:true,path:pts([[520.9,371.6],[519.9,371.5],[517.9,371.3],[515.9,371.0],[513.9,370.8],[511.9,370.6],[510.0,370.3]])},
    {id:'chadwell-car',name:'grey car',colour:'#6b7280',speed:8,path:pts(CHADWELL_CAR)},
    {id:'tpw-car',name:'white car',colour:'#e5e7eb',speed:9,path:pts(TPW_CAR)},
    {id:'russell-car',name:'orange car',colour:'#ea580c',speed:7,path:pts(RUSSELL_CAR)}
  ],
  challenges:[
    {
      id:'dock-road-move-off',
      turn:'right',
      title:'Moving off',
      where:'Dock Road, from the kerb beside the test centre',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(-380.6,827.0),
      // (Set going as the car stops at the kerb, from well behind it.)
      starts:[{actor:'cyclist',at:p(-380.6,827.0),delay:0}],
      endAt:p(-357.1,847.2),
      quiet:[{x:-380,z:828,radius:40},{x:-413,z:796,radius:30}],
      place:{
        check:{pause:{kind:'stop',at:p(-379.9,827.6)},when:{actor:'cyclist',at:p(-393.6,817.7)},frame:{yaw:-155,pitch:26},state:'At the kerb on Dock Road beside the test centre, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(-379.9,827.6)},when:{actor:'cyclist',at:p(-369.1,839.5)},frame:{yaw:-170,pitch:26},state:'Still at the kerb.'}
      },
      stages:[
        {
          id:'check',safe:'wait',go:'go',wait:'give-way',
          buttons:['mirror-interior','mirror-right','blind-spot-right','signal-right','signal-left','give-way','go'],
          neutral:['signal-right'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['mirror-right','blind-spot-right'],any:true,fault:{level:'minor',heading:'Move off - safety',title:'Waited without looking',
              message:'Waiting was right, but check the mirror and blind spot first so you know what you are waiting for.'}},
            {kind:'unsafe',id:'pulled-into',action:'go',fault:{level:'dangerous',heading:'Move off - safety',title:'Moved off into the cyclist',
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
              message:'The cyclist had gone by, on along Dock Road, and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the cyclist had gone by.'
        }
      ]
    },
    {
      id:'calcutta-mini',
      title:'Mini-roundabout, ahead',
      where:'Calcutta Road at the Dock Road mini-roundabout, ahead on Calcutta Road',
      instruction:'At the mini-roundabout, follow the road ahead, please.',
      instructAt:p(-145.6,1021.3),
      // (Set going as the examiner speaks, so it comes whatever held the car up.)
      starts:[{actor:'calcutta-car',at:p(-145.6,1021.3),delay:0}],
      endAt:p(-47.7,1043.5),
      quiet:[{x:-77,z:1043,radius:16},{x:-67,z:1058,radius:18},{x:-48,z:1044,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(-109.7,1029.3)},frame:{yaw:0,pitch:22},state:'Approaching the Calcutta Road mini-roundabout at 30 mph.'},
        line:{pause:{kind:'stop',at:p(-85.3,1038.1)},when:{actor:'calcutta-car',at:p(-81.3,1041.6)},frame:{yaw:-40,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-85.3,1038.1)},when:{actor:'calcutta-car',at:p(-60.6,1040.2)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-left','mirror-right'],
          rules:[
            {kind:'required',id:'mirror',anyOf:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'No mirror on the approach',
              message:'Check the interior mirror as you slow for the mini-roundabout: you need to know how close the traffic behind is.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'minor',heading:'Signals - correctly',title:'Signal for a turn you are not making',
              message:'You are going straight on along Calcutta Road: a left signal tells others you are turning off.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for a turn you are not making',
              message:'You are going straight on: a right signal says you are turning right, down Dock Road.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up to the mini-roundabout',
              message:'Slow down for a mini-roundabout: the red car was already coming to it from the right.'}}
          ],
          accepted:[['mirror-interior'],['mirror-interior','mirror-left']],
          next:{then:'line'},
          explain:'Interior mirror and no signal: you were going straight on.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a mini-roundabout you give way to traffic coming round from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the red car',
              message:'The red car coming up Dock Road, on your right, was going round the mini-roundabout into Calcutta Road, across your way. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the red car\'s way',
              message:'The red car was already coming round: creeping forward only puts the front of the car into its way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the red car coming up Dock Road, on your right, was going round the mini-roundabout.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['look-left','mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the red car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The red car had gone off along Calcutta Road ahead of you and nothing more was coming from the right: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the red car had gone round and off along Calcutta Road.'
        }
      ]
    },
    {
      id:'st-chads-lights',
      turn:'left',
      title:'Pedestrian crossing at the lights, left turn',
      where:'Calcutta Road at the St Chad\'s Road lights, left into St Chad\'s Road',
      instruction:'At the traffic lights, turn left, please.',
      instructAt:p(269.4,1084.7),
      // (Set going from close in, as the car comes to the crossing: on foot, someone set going early walks on past the
      // moment depicted if traffic holds the car up.)
      starts:[{actor:'st-chads-pedestrian',at:p(399.2,1091.6),delay:0}],
      lights:p(444.1,1095.3),lightsAll:true,
      endAt:p(459.3,1060.6),
      quiet:[{x:458,z:1087,radius:16},{x:411,z:1092,radius:18},{x:459,z:1061,radius:18},{x:452,z:1093,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(411.2,1092.3)},lights:'red',frame:{yaw:0,pitch:24},state:'Approaching the St Chad\'s Road lights on Calcutta Road at 30 mph.'},
        line:{pause:{kind:'stop',at:p(439.1,1093.7)},lights:'red',when:{actor:'st-chads-pedestrian',at:p(459.1,1087.3)},frame:{yaw:0,pitch:30},state:'Stopped at the crossing.'},
        clear:{pause:{kind:'stop',at:p(439.1,1093.7)},lights:'red',when:{actor:'st-chads-pedestrian',at:p(463.5,1087.6)},frame:{yaw:0,pitch:30},state:'Still at the crossing.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','slow-down','speed-up','horn'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left on the approach to the lights, so the drivers behind and the people crossing know where you are going.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT},
            {kind:'before',id:'mirror-before-slowing',action:'slow-down',needs:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'Slowed before the mirror',
              message:'Check the interior mirror before you slow down: you need to know how close the traffic behind is.'}},
            {kind:'before',id:'mirror-before-stopping',action:'give-way',needs:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'Stopped before the mirror',
              message:'Check the interior mirror before you slow down to stop: you need to know how close the traffic behind is.'}},
            {kind:'required',id:'no-slowing',anyOf:['slow-down','give-way'],fault:{level:'serious',heading:'Response to signals - traffic lights',title:'Did not slow for the red light',
              message:'The lights at St Chad\'s Road were red. Slow down in good time to stop at the line.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'dangerous',heading:'Response to signals - traffic lights',title:'Sped up at a red light',
              message:'The lights were red with someone stepping on to the crossing. Speeding up to get through would put them at risk.'}},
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
          buttons:['look-right','look-left','mirror-interior','mirror-left','give-way','go'],
          neutral:['mirror-interior','mirror-left'],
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
      id:'st-chads-mini',
      title:'Mini-roundabout, ahead',
      where:'St Chad\'s Road at the South View Avenue mini-roundabout, ahead on St Chad\'s Road',
      instruction:'At the mini-roundabout, follow the road ahead, please.',
      instructAt:p(465.4,933.8),
      // (Set going as the examiner speaks, so it comes whatever held the car up.)
      starts:[{actor:'stephenson-car',at:p(465.4,933.8),delay:0}],
      endAt:p(453.5,728.5),
      quiet:[{x:461,z:755,radius:16},{x:489,z:755,radius:18},{x:453,z:728,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(467.7,790.3)},frame:{yaw:0,pitch:22},state:'Approaching the South View Avenue mini-roundabout at 30 mph.'},
        line:{pause:{kind:'stop',at:p(461.7,764.9)},when:{actor:'stephenson-car',at:p(466.3,756.3)},frame:{yaw:-40,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(461.7,764.9)},when:{actor:'stephenson-car',at:p(445.1,756.1)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-left','mirror-right'],
          rules:[
            {kind:'required',id:'mirror',anyOf:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'No mirror on the approach',
              message:'Check the interior mirror as you slow for the mini-roundabout: you need to know how close the traffic behind is.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'minor',heading:'Signals - correctly',title:'Signal for a turn you are not making',
              message:'You are going straight on along St Chad\'s Road: a left signal says you are turning into South View Avenue.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for a turn you are not making',
              message:'You are going straight on: a right signal says you are turning into Stephenson Avenue.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up to the mini-roundabout',
              message:'Slow down for a mini-roundabout: the blue car was already coming to it from the right.'}}
          ],
          accepted:[['mirror-interior'],['mirror-interior','mirror-left']],
          next:{then:'line'},
          explain:'Interior mirror and no signal: you were going straight on.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a mini-roundabout you give way to traffic coming round from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the blue car',
              message:'The blue car coming out of Stephenson Avenue, on your right, was already crossing the mini-roundabout into South View Avenue, across your way. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the blue car\'s way',
              message:'The blue car was already coming round: creeping forward only puts the front of the car into its way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the blue car from Stephenson Avenue, on your right, was already crossing the mini-roundabout.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['look-left','mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the blue car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The blue car had gone off along South View Avenue and nothing more was coming from the right: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the blue car had crossed and gone off along South View Avenue.'
        }
      ]
    },
    {
      id:'st-chads-zebra',
      title:'Zebra crossing',
      where:'St Chad\'s Road, the zebra crossing north of Mulberry Way',
      instruction:'Follow the road ahead, please.',
      instructAt:p(476.4,542.9),
      // (Set going from close in, as the car comes to the crossing: on foot, someone set going early walks on past the
      // moment depicted if traffic holds the car up.)
      starts:[{actor:'zebra-pedestrian',at:p(508.0,416.9),delay:0}],
      endAt:p(518.8,342.3),
      quiet:[{x:515,z:371,radius:16},{x:510,z:405,radius:18},{x:519,z:342,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(509.9,405.0)},frame:{yaw:0,pitch:24},state:'On St Chad\'s Road, the zebra crossing ahead.'},
        zebra:{pause:{kind:'stop',at:p(514.1,377.4)},when:{actor:'zebra-pedestrian',at:p(513.9,370.8)},frame:{yaw:0,pitch:30},state:'Stopped at the crossing.'},
        clear:{pause:{kind:'stop',at:p(514.1,377.4)},when:{actor:'zebra-pedestrian',at:p(510.0,370.3)},frame:{yaw:0,pitch:30},state:'Still at the crossing.'}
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
      id:'chadwell-hill-roundabout',
      turn:'left',
      title:'Roundabout, left turn',
      where:'St Chad\'s Road at the Chadwell Hill roundabout, first exit, on to Marshfoot Road',
      instruction:'At the roundabout, take the first exit, please.',
      instructAt:p(659.1,-438.5),
      // (Set going as the examiner speaks, so it comes whatever held the car up.)
      starts:[{actor:'chadwell-car',at:p(637.8,-428.4),delay:0}],
      endAt:p(653.7,-582.4),
      // (Kept to until the car is on the slip road down to the A1089: with traffic, pattern 4, the car stood 72 s where Marshfoot Road's link meets the slip roads, in a knot of cars backing for each other.)
      quietUntil:p(-388.1,-738.8),
      quiet:[{x:691,z:-582,radius:22},{x:-346,z:-736,radius:40},{x:-152,z:-778,radius:26},{x:-250,z:-750,radius:30},{x:714,z:-588,radius:18},{x:654,z:-582,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(693.5,-544.0)},frame:{yaw:0,pitch:22},state:'On St Chad\'s Road, the Chadwell Hill roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(686.4,-568.7)},when:{actor:'chadwell-car',at:p(697.6,-574.7)},frame:{yaw:-45,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(686.4,-568.7)},when:{actor:'chadwell-car',at:p(671.0,-576.9)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the first exit',
              message:'Signal left on the way in: you are taking the first exit, Marshfoot Road.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT},
            SPEED_UP
          ],
          accepted:[['mirror-interior','mirror-left','signal-left'],['mirror-left','mirror-interior','signal-left']],
          next:{then:'line'},
          explain:'Interior and left mirrors, then signal left: the first exit is Marshfoot Road.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a roundabout you give way to traffic coming round from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the grey car',
              message:'The grey car coming round the Chadwell Hill roundabout from Chadwell Hill, on your right, was close, crossing your way in to Marshfoot Road. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the grey car\'s way',
              message:'The grey car was already coming round: creeping forward only puts the front of the car into its way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the grey car coming round from Chadwell Hill, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['look-left','mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the grey car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The grey car had gone off along Marshfoot Road and nothing more was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the grey car had gone off along Marshfoot Road, the way you are going.'
        }
      ]
    },
    {
      id:'thurrock-park-way-roundabout',
      title:'Roundabout, ahead',
      where:'Dock Approach Road at the Thurrock Park Way Roundabout, second exit, on to Dock Road',
      instruction:'At the roundabout, take the second exit, please.',
      instructAt:p(-585.1,41.5),
      // (Set going as the examiner speaks, so it comes whatever held the car up.)
      starts:[{actor:'tpw-car',at:p(-585.1,41.5),delay:0}],
      endAt:p(-537.8,373.0),
      quiet:[{x:-590,z:323,radius:58},{x:-581,z:272,radius:18},{x:-538,z:373,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(-563.4,260.4)},frame:{yaw:0,pitch:22},state:'On Dock Approach Road, the Thurrock Park Way Roundabout ahead.'},
        line:{pause:{kind:'stop',at:p(-552.1,283.8)},when:{actor:'tpw-car',at:p(-565.2,277.2)},frame:{yaw:-45,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-552.1,283.8)},when:{actor:'tpw-car',at:p(-540.7,300.0)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-left','mirror-right'],
          rules:[
            {kind:'required',id:'mirror',anyOf:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'No mirror on the approach',
              message:'Check the interior mirror as you slow for the roundabout: you need to know how close the traffic behind is.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'minor',heading:'Signals - correctly',title:'Signal for a turn you are not making',
              message:'You are taking the second exit, Dock Road: a left signal on the approach says you are taking the first, Windrush Road.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for a turn you are not making',
              message:'You are taking the second exit: a right signal says you are going on round past it.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up to the roundabout',
              message:'Approach a roundabout at a speed you can stop from at the line: the white car was coming round from the right.'}}
          ],
          accepted:[['mirror-interior'],['mirror-interior','mirror-left']],
          next:{then:'line'},
          explain:'Interior mirror and no signal on the approach: the second exit, Dock Road, is the way ahead.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a roundabout you give way to traffic coming round from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the white car',
              message:'The white car coming round the Thurrock Park Way Roundabout from Thurrock Park Way, on your right, was close, crossing your way in. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the white car\'s way',
              message:'The white car was already coming round: creeping forward only puts the front of the car into its way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the white car coming round from Thurrock Park Way, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['look-left','mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the white car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The white car had gone off along Windrush Road and nothing more was coming round: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the white car had gone off along Windrush Road.'
        }
      ]
    },
    {
      id:'russell-mini',
      title:'Mini-roundabout, ahead',
      where:'Dock Road at the Russell Road mini-roundabout, ahead on Dock Road, back to the test centre',
      instruction:'At the mini-roundabout, follow the road ahead, please.',
      instructAt:p(-516.8,662.7),
      // (Set going as the examiner speaks, so it comes whatever held the car up.)
      starts:[{actor:'russell-car',at:p(-516.8,662.7),delay:0}],
      endAt:p(-399.9,809.0),
      quiet:[{x:-409,z:800,radius:16},{x:-394,z:819,radius:18},{x:-400,z:809,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(-437.1,778.4)},frame:{yaw:0,pitch:22},state:'Approaching the Russell Road mini-roundabout at 30 mph.'},
        line:{pause:{kind:'stop',at:p(-416.8,794.5)},when:{actor:'russell-car',at:p(-411.9,803.3)},frame:{yaw:-20,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(-416.8,794.5)},when:{actor:'russell-car',at:p(-402.0,790.6)},frame:{yaw:0,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-left','mirror-right'],
          rules:[
            {kind:'required',id:'mirror',anyOf:['mirror-interior'],fault:{level:'minor',heading:'Use of mirrors - change speed',title:'No mirror on the approach',
              message:'Check the interior mirror as you slow for the mini-roundabout: you need to know how close the traffic behind is.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:{level:'minor',heading:'Signals - correctly',title:'Signal for a turn you are not making',
              message:'You are going straight on along Dock Road: a left signal says you are turning into Russell Road.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:{level:'serious',heading:'Signals - correctly',title:'Signal for a turn you are not making',
              message:'You are going straight on: a right signal says you are going round the mini-roundabout.'}},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up to the mini-roundabout',
              message:'Slow down for a mini-roundabout: the orange car was already turning across it.'}}
          ],
          accepted:[['mirror-interior'],['mirror-interior','mirror-left']],
          next:{then:'line'},
          explain:'Interior mirror and no signal: you were going straight on.'
        },
        {
          id:'line',safe:'wait',go:'go',wait:'give-way',
          buttons:['look-right','look-left','creep','give-way','go'],
          neutral:['look-left'],
          rules:[
            {kind:'before',id:'look-before-waiting',action:'give-way',needs:['look-right'],fault:{level:'minor',heading:'Junctions - observation',title:'Waited without looking right',
              message:'Look right first: at a mini-roundabout you give way to traffic coming round from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the orange car',
              message:'The orange car coming along Dock Road towards you was turning right into Russell Road, round the mini-roundabout across your way. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the orange car\'s way',
              message:'The orange car was already coming round: creeping forward only puts the front of the car into its way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the orange car coming towards you was turning right round the mini-roundabout into Russell Road.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['look-left','mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the orange car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The orange car had turned off into Russell Road and nothing more was coming: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the orange car had turned off into Russell Road.'
        }
      ]
    }
  ]
},BEFORE));
