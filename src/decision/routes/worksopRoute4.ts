import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {COMMON_CAR,CYCLIST,RB1_CAR,RB2_CAR,RB3_CAR,THORPE_CAR} from './worksopRoute4Paths';

/**
Worksop, Shireoaks Row and Rhodesia: eight challenges from the test centre on Coach Road: left out on to Shireoaks Common,
 * Shireoaks Row, left on to Shireoaks Road, east under the A57 through Rhodesia (pulling up and moving off), the Shireoaks
 * Road roundabout, the A57 roundabout at Sandy Lane, the A57 north, the A57 roundabout at Shireoaks Common, and left into
 * Coach Road. Chosen from the map and the published evidence (content/packs/worksop/ROUTES.md). Scene worksop-route-4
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
  // (At the line: the hedges on the corner hide Shireoaks Common to the right until there.)
  'coach-road-left':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-90.7,-789)},when:{actor:'common-car',at:p(-66.3,-778)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the end of Coach Road.'}},
  // (At the line: the walls on the corner hide Thorpe Lane to the right until there.)
  'shireoaks-row-left':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(-994.6,-483.9)},when:{actor:'thorpe-car',at:p(-1027,-451)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the end of Shireoaks Row.'}},
  // (At the line: the roundabout's traffic from the right is in view only there.)
  'shireoaks-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(959.9,709)},when:{actor:'rb1-car',at:p(970.7,721.8)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line of the Shireoaks Road roundabout.'}},
  // (At the line: the roundabout's traffic from the right is in view only there.)
  'a57-sandy-lane-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(905.4,843.8)},when:{actor:'rb2-car',at:p(898.9,844.5)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line of the A57 roundabout at Sandy Lane.'}},
  // (At the line: the roundabout's traffic from the right is in view only there.)
  'a57-common-roundabout':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(55.2,-570.1)},when:{actor:'rb3-car',at:p(79,-577.7)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the give way line of the A57 roundabout at Shireoaks Common.'}},
  // (Where the car waits to turn: the person walking, not the map, sets when it gets there.)
  'coach-road-in':{first:'approach',second:'give',place:{pause:{kind:'stop',at:p(-67.2,-781.6)},when:{actor:'coach-walker',at:p(-89.4,-789.9)},frame:{yaw:-20,pitch:40,shift:-4},
    state:'On Shireoaks Common, turning left into Coach Road.'}}
};

export const WORKSOP_ROUTE_4:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'worksop-4',
  title:'Worksop: Shireoaks Row and Rhodesia',
  scene:'worksop-route-4',
  briefing:'Worksop, Shireoaks Row and Rhodesia: decisions only\n\nThe car drives itself. At each challenge the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:-237.5,z:-545.8,headingDeg:298.8},
  // Coach Road, Shireoaks Common, Shireoaks Row, Shireoaks Road, the Shireoaks Road roundabout, Sandy Lane, the A57,
  // Shireoaks Common and Coach Road.
  through:pts([[-209,-666],[-162,-883],[-285,-953],[-591,-901],[-705,-813],[-822,-675],[-868,-624],[-954,-353],[-808,-233],[-529,-182],[-337,-32],[-94,155],
    [257,203],[422,291],[585,574],[831,699],[930,796],[904,853],[786,799],[702,726],[123,-364],[77,-544],[-8,-628],[-81,-798],[-209,-666],[-257,-558]]),
  shifts:[
    // Pulled in to the kerb on Shireoaks Road in Rhodesia (room for the cyclist to pass).
    {from:p(480.3,386.6),to:p(503.1,442),left:0.4}],
  actors:[
    {id:'common-car',name:'white car',colour:'#e5e7eb',speed:9,path:pts(COMMON_CAR)},
    {id:'thorpe-car',name:'grey car',colour:'#6b7280',speed:9,path:pts(THORPE_CAR)},
    // Behind the car along Shireoaks Road, past it at the kerb, and on east.
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    {id:'rb1-car',name:'blue car',colour:'#2563eb',speed:7,path:pts(RB1_CAR)},
    {id:'rb2-car',name:'red car',colour:'#dc2626',speed:8,path:pts(RB2_CAR)},
    {id:'rb3-car',name:'black car',colour:'#1f2328',speed:8,path:pts(RB3_CAR)},
    // Along the footway on the car's side of Shireoaks Common, across the mouth of Coach Road.
    {id:'coach-walker',name:'pedestrian',colour:'#7c2d12',speed:1.3,kind:'pedestrian',waits:true,path:pts([[-85.1,-785.7],[-85.9,-786.6],[-86.8,-787.4],[-87.7,-788.2],[-88.5,-789.1],[-89.4,-789.9],[-90.3,-790.7],[-91.1,-791.6],[-92,-792.4],[-92.9,-793.2],[-93.7,-794.1]])}
  ],
  challenges:[
    {
      id:'coach-road-left',
      turn:'left',
      title:'Emerging, left turn',
      where:'The end of Coach Road, left on to Shireoaks Common',
      instruction:'At the end of the road, turn left, please.',
      instructAt:p(-198.7,-676.5),
      // (Set going as the direction is given: paced to come as the car reaches the line, whatever held the car up on the way.)
      starts:[{actor:'common-car',at:p(-198.7,-676.5),delay:0}],
      endAt:p(-154.4,-872.3),
      // Coach Road behind the car and its mouth (with traffic, pattern 4, a car turned in from Shireoaks Common and met the car face to face at the line), and Shireoaks Common from 25 m north-west of the junction (traffic from the village held clear of the turn). Nothing held on Shireoaks Common to the right, where traffic would wait for the car and the car for it.
      quiet:[{x:-108.6,z:-770.1,radius:10},{x:-90,z:-787,radius:9},{x:-108.1,z:-826.4,radius:15},{x:-129,z:-847.9,radius:15}],
      place:{
        approach:{pause:{kind:'moving',at:p(-108.6,-770.1)},frame:{yaw:0,pitch:22},state:'Approaching the end of Coach Road.'},
        line:{pause:{kind:'stop',at:p(-90.7,-789)},when:{actor:'common-car',at:p(-66.3,-778)},frame:{yaw:-60,pitch:30},state:'At the end of Coach Road.'},
        clear:{pause:{kind:'stop',at:p(-90.7,-789)},when:{actor:'common-car',at:p(-94,-809.6)},frame:{yaw:-20,pitch:30},state:'Still at the end of Coach Road.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left on the approach, so the traffic on Shireoaks Common knows where you are going.'}},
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
              message:'Look right first: the white car coming along Shireoaks Common from the right, in the lane you were joining was coming.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the white car',
              message:'The white car coming along Shireoaks Common from the right, in the lane you were joining was close, in the lane you were joining. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the white car\'s way',
              message:'Edging out put the car\'s nose into the white car\'s way. Wait behind the line until it has gone by.'}}
          ],
          accepted:[['look-right','look-left','give-way'],['look-left','look-right','give-way'],['look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the white car coming along Shireoaks Common from the right, in the lane you were joining was close.'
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
              message:'The white car had gone by and Shireoaks Common was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look both ways again, then go: the white car had gone by and Shireoaks Common was clear.'
        }
      ]
    },
    {
      id:'shireoaks-row-left',
      turn:'left',
      title:'Emerging, left turn',
      where:'The end of Shireoaks Row, left on to Shireoaks Road',
      instruction:'At the end of the road, turn left, please.',
      instructAt:p(-912,-573.7),
      // (Set going as the direction is given: paced to come as the car reaches the line, whatever held the car up on the way.)
      starts:[{actor:'thorpe-car',at:p(-912,-573.7),delay:0}],
      endAt:p(-955.3,-359.8),
      // Shireoaks Row behind the car only (nothing held on Thorpe Lane or Shireoaks Road, where traffic would wait for the car and the car for it).
      quiet:[{x:-976.2,z:-503.6,radius:10}],
      place:{
        approach:{pause:{kind:'moving',at:p(-976.2,-503.6)},frame:{yaw:0,pitch:22},state:'Approaching the end of Shireoaks Row.'},
        line:{pause:{kind:'stop',at:p(-994.6,-483.9)},when:{actor:'thorpe-car',at:p(-1027,-451)},frame:{yaw:-60,pitch:30},state:'At the end of Shireoaks Row.'},
        clear:{pause:{kind:'stop',at:p(-994.6,-483.9)},when:{actor:'thorpe-car',at:p(-998.4,-448)},frame:{yaw:-20,pitch:30},state:'Still at the end of Shireoaks Row.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left on the approach, so the traffic on Shireoaks Road knows where you are going.'}},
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
              message:'Look right first: the grey car coming along Thorpe Lane from the right, on into Shireoaks Road in the lane you were joining was coming.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the grey car',
              message:'The grey car coming along Thorpe Lane from the right, on into Shireoaks Road in the lane you were joining was close, in the lane you were joining. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the grey car\'s way',
              message:'Edging out put the car\'s nose into the grey car\'s way. Wait behind the line until it has gone by.'}}
          ],
          accepted:[['look-right','look-left','give-way'],['look-left','look-right','give-way'],['look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the grey car coming along Thorpe Lane from the right, on into Shireoaks Road in the lane you were joining was close.'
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
              message:'The grey car had gone by and the road was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look both ways again, then go: the grey car had gone by and the road was clear.'
        }
      ]
    },
    {
      id:'rhodesia-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Shireoaks Road in Rhodesia, past Dormer Drive',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(320.8,205.5),
      // (Set going as the direction is given, behind the car.)
      starts:[{actor:'cyclist',at:p(480.3,386.6),delay:0}],
      endAt:p(503.1,442),
      selfCancel:false,
      // The kerb and the road behind it, and Shireoaks Road from the A57 bridge past Tranker Lane and Woodhouse Close (with traffic, pattern 4, a queue there held the car 55 s).
      quiet:[{x:503.1,z:442,radius:34},{x:480.3,z:386.6,radius:20},{x:271,z:202,radius:20},{x:320.8,z:205.5,radius:20},{x:365.4,z:224.4,radius:20}],
      place:{
        approach:{pause:{kind:'moving',at:p(496,423.3)},frame:{yaw:-15,pitch:28},state:'On Shireoaks Road at 30 mph.'},
        stopped:{pause:{kind:'stop',at:p(503.1,442)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
              message:'Choose where to stop before you pull in: on the straight, clear of the side roads.'}},
            {kind:'distractor',id:'at-junction',action:'stop-at-junction',fault:{level:'serious',heading:'Normal stops',title:'Stopped at a junction',
              message:'Never stop within 10 metres of a junction: drivers coming out of the side roads could not see past you.'}},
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
      id:'rhodesia-move-off',
      turn:'right',
      title:'Moving off',
      where:'Shireoaks Road, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(503.1,442),
      // (Also here, for practising this challenge on its own.)
      starts:[{actor:'cyclist',at:p(480.3,386.6),delay:0}],
      endAt:p(536.8,508.9),
      quiet:[{x:503.1,z:442,radius:40},{x:536.8,z:508.9,radius:18}],
      place:{
        check:{pause:{kind:'stop',at:p(503.1,442)},when:{actor:'cyclist',at:p(498.6,435.3)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(503.1,442)},when:{actor:'cyclist',at:p(522.1,482.6)},frame:{yaw:-170,pitch:26},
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
              message:'The cyclist had gone by, on along Shireoaks Road, and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the cyclist had gone by.'
        }
      ]
    },
    {
      id:'shireoaks-roundabout',
      turn:'right',
      title:'Roundabout, third exit',
      where:'Shireoaks Road at its roundabout with Sandy Lane and Vesuvius Way, third exit, on to Sandy Lane towards the A57',
      instruction:'At the roundabout, take the third exit, please.',
      instructAt:p(720.3,646.5),
      // (Set going as the direction is given: paced to come as the car reaches the line, whatever held the car up on the way.)
      starts:[{actor:'rb1-car',at:p(720.3,646.5),delay:0}],
      endAt:p(992.1,735.2),
      // The entry from Shireoaks Road (not the roundabout, where the blue car comes round).
      quiet:[{x:939.3,z:716.1,radius:10}],
      place:{
        approach:{pause:{kind:'moving',at:p(939.3,716.1)},frame:{yaw:0,pitch:22},state:'Approaching the roundabout on Shireoaks Road.'},
        line:{pause:{kind:'stop',at:p(959.9,709)},when:{actor:'rb1-car',at:p(970.7,721.8)},frame:{yaw:-60,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(959.9,709)},when:{actor:'rb1-car',at:p(968.9,668.8)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left','speed-up'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Turning right, signal right on the approach, so the traffic round it knows you are not leaving by an earlier exit.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up into the roundabout',
              message:'Approach a roundabout at a speed you can stop from at the line: traffic was coming from the right.'}}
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
              message:'Look right first: at a roundabout you give way to traffic from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the blue car',
              message:'The blue car coming round from Sandy Lane, on your right, was close and crossing your way in. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the blue car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the blue car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the blue car coming round from Sandy Lane, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the blue car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The blue car had gone off up Vesuvius Way and nothing more was coming: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the blue car had gone off up Vesuvius Way.'
        }
      ]
    },
    {
      id:'a57-sandy-lane-roundabout',
      turn:'right',
      title:'Roundabout, third exit',
      where:'Sandy Lane at the A57 roundabout, third exit, on to the A57 north',
      instruction:'At the roundabout, take the third exit, please.',
      instructAt:p(992.1,735.2),
      // (Set going as the direction is given: paced to come as the car reaches the line, whatever held the car up on the way.)
      starts:[{actor:'rb2-car',at:p(992.1,735.2),delay:0}],
      endAt:p(824,849.4),
      // The entry from Sandy Lane (not the roundabout, where the red car comes round).
      quiet:[{x:912.4,z:824.2,radius:10}],
      place:{
        approach:{pause:{kind:'moving',at:p(912.4,824.2)},frame:{yaw:0,pitch:22},state:'Approaching the A57 roundabout on Sandy Lane.'},
        line:{pause:{kind:'stop',at:p(905.4,843.8)},when:{actor:'rb2-car',at:p(898.9,844.5)},frame:{yaw:-60,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(905.4,843.8)},when:{actor:'rb2-car',at:p(836.2,910.7)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-right','mirror-left','signal-right','signal-left','speed-up'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Turning right, signal right on the approach, so the traffic round it knows you are not leaving by an earlier exit.'}},
            {kind:'distractor',id:'signal-left',action:'signal-left',fault:WRONG_RIGHT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up into the roundabout',
              message:'Approach a roundabout at a speed you can stop from at the line: traffic was coming from the right.'}}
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
              message:'Look right first: at a roundabout you give way to traffic from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the red car',
              message:'The red car coming round from the A57 north, on your right, was close and crossing your way in. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the red car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the red car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the red car coming round from the A57 north, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the red car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The red car had gone off into High Grounds Road and nothing more was coming: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the red car had gone off into High Grounds Road.'
        }
      ]
    },
    {
      id:'a57-common-roundabout',
      turn:'left',
      title:'Roundabout, first exit',
      where:'The A57 at its roundabout with Shireoaks Common and Claylands Avenue, first exit, on to Shireoaks Common',
      instruction:'At the roundabout, take the first exit, please.',
      instructAt:p(117.4,-383.5),
      // (Set going as the direction is given: paced to come as the car reaches the line, whatever held the car up on the way.)
      starts:[{actor:'rb3-car',at:p(117.4,-383.5),delay:0}],
      endAt:p(-15.1,-639.5),
      // The entry from the A57 (not the roundabout, where the black car comes round).
      quiet:[{x:72.6,z:-552.3,radius:10}],
      place:{
        approach:{pause:{kind:'moving',at:p(72.6,-552.3)},frame:{yaw:0,pitch:22},state:'Approaching the roundabout on the A57.'},
        line:{pause:{kind:'stop',at:p(55.2,-570.1)},when:{actor:'rb3-car',at:p(79,-577.7)},frame:{yaw:-60,pitch:28},state:'At the give way line.'},
        clear:{pause:{kind:'stop',at:p(55.2,-570.1)},when:{actor:'rb3-car',at:p(2.5,-613.2)},frame:{yaw:-10,pitch:28},state:'Still at the give way line.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right','speed-up'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the first exit',
              message:'Signal left on the approach, so everyone at the roundabout knows you are leaving on to Shireoaks Common.'}},
            {kind:'distractor',id:'signal-right',action:'signal-right',fault:WRONG_LEFT},
            {kind:'distractor',id:'speed-up',action:'speed-up',fault:{level:'serious',heading:'Junctions - approach speed',title:'Sped up into the roundabout',
              message:'Approach a roundabout at a speed you can stop from at the line: traffic was coming from the right.'}}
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
              message:'Look right first: at a roundabout you give way to traffic from the right.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the black car',
              message:'The black car coming round from Claylands Avenue, on your right, was close and crossing your way in. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the black car\'s way',
              message:'The view right was already clear: creeping forward only puts the front of the car into the black car\'s way.'}}
          ],
          accepted:[['look-right','give-way'],['look-right','look-left','give-way'],['look-left','look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the black car coming round from Claylands Avenue, on your right, was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the black car went by. Look right again just before you go.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The black car had gone off on to Shireoaks Common ahead and nothing more was coming: this was the time to go.'}}
          ],
          accepted:[['look-right','go'],['look-right','look-left','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look right again, then go: the black car had gone off on to Shireoaks Common ahead.'
        }
      ]
    },
    {
      id:'coach-road-in',
      turn:'left',
      title:'Turning left into Coach Road',
      where:'Shireoaks Common, left into Coach Road',
      instruction:'Take the next road on the left, please.',
      instructAt:p(-31.6,-686.5),
      // (Set going as the direction is given: paced to come to the mouth of Coach Road as the car gets there.)
      starts:[{actor:'coach-walker',at:p(-31.6,-686.5),delay:0}],
      endAt:p(-140.2,-735.2),
      // Shireoaks Common up to Coach Road, its mouth, the footway across it, and Coach Road.
      quiet:[{x:-61.1,z:-771.3,radius:14},{x:-89.4,z:-789.9,radius:14},{x:-126.3,z:-749.6,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(-56.1,-762.6)},frame:{yaw:0,pitch:20},state:'On Shireoaks Common, Coach Road coming up on the left.'},
        give:{pause:{kind:'stop',at:p(-67.2,-781.6)},when:{actor:'coach-walker',at:p(-89.4,-789.9)},frame:{yaw:-30,pitch:32},state:'Turning left into Coach Road.'},
        clear:{pause:{kind:'stop',at:p(-67.2,-781.6)},when:{actor:'coach-walker',at:p(-92,-792.4)},frame:{yaw:-40,pitch:32},state:'Still waiting to turn left.'}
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
              message:'Someone was walking across the mouth of Coach Road. People crossing a road you turn into have priority. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:PED_HORN}
          ],
          accepted:[['give-way'],['look-left','give-way'],['mirror-left','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: someone was walking across the mouth of Coach Road, and they have priority over you turning in.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-left','give-way','go'],
          neutral:['look-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-left','mirror-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check before turning',
              message:'Check Coach Road and your left mirror before you turn: a cyclist can come up on your left.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe chance to turn',
              message:'The pedestrian was across Coach Road and nothing else was in it: this was the time to turn.'}}
          ],
          accepted:[['look-left','mirror-left','go'],['mirror-left','look-left','go'],['look-left','go']],
          next:{go:'done'},
          explain:'Check Coach Road and your left mirror, then turn: the pedestrian was across.'
        }
      ]
    }
  ]
},BEFORE));
