import type {Vec2} from '../../contracts';
import type {Fault} from '../assess';
import type {DecisionRoute} from '../route';
import {withTurnButtons} from '../turnButtons';
import {withBeforeAfter,type BeforeMerge} from '../beforeAfter';
import {CLAYLANDS_CAR,CYCLIST,JAMES_CAR,RAYMOTH_CAR} from './worksopRoute3Paths';

/**
Worksop, Raymoth Lane and Valley Road: eight challenges from the test centre on Coach Road: Shireoaks Common, ahead at
 * the A57 roundabout, Claylands Avenue east, left on to Gateford Road, right at the Raymoth Lane lights, Raymoth Lane, right
 * into Valley Road (pulling up and moving off, then its zebra crossing), Stanley Street, James Street, right out on to
 * Gateford Road, left into Claylands Avenue, and back by the A57 roundabout, Shireoaks Common and Coach Road. Chosen from the
 * map and the published evidence (content/packs/worksop/ROUTES.md). Scene worksop-route-3 (OpenStreetMap). A practice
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
  // (At the line: the houses on the corner hide Gateford Road to the right until there.)
  'claylands-end-left':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(748.1,291.5)},when:{actor:'claylands-car',at:p(765,314.2)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the end of Claylands Avenue.'}},
  'raymoth-lights':{first:'approach',second:'line',place:{pause:{kind:'moving',at:p(657.6,-333.2)},lights:'red',frame:{yaw:0,pitch:44,shift:-4},
    state:'On Gateford Road, the Raymoth Lane lights ahead. They are red.'}},
  // (In the road: the oncoming grey car, not the map, sets when the car gets there.)
  'valley-road-right':{first:'approach',second:'centre',place:{pause:{kind:'stop',at:p(978.7,-413.4)},when:{actor:'raymoth-car',at:p(1012.8,-413.2)},frame:{yaw:0,pitch:40,shift:-4},
    state:'Just left of the middle of Raymoth Lane, waiting to turn right into Valley Road.'}},
  'valley-road-zebra':{first:'approach',second:'zebra',place:{pause:{kind:'moving',at:p(1126.3,391.8)},when:{actor:'zebra-pedestrian',at:p(1122.5,428.6)},panel:'right',frame:{yaw:0,pitch:44,shift:4},
    state:'On Valley Road, the zebra crossing just ahead.'}},
  // (At the line: the houses on the corner hide Gateford Road to the right until there.)
  'james-street-right':{first:'approach',second:'line',place:{pause:{kind:'stop',at:p(916.9,777.9)},when:{actor:'james-car',at:p(882.7,774.2)},frame:{yaw:-60,pitch:40,shift:-4},
    state:'At the end of James Street.'}},
  // (Where the car waits to turn: the person walking, not the map, sets when it gets there.)
  'claylands-left':{first:'approach',second:'give',place:{pause:{kind:'stop',at:p(763.4,306.2)},when:{actor:'claylands-walker',at:p(750.1,292.8)},frame:{yaw:-20,pitch:40,shift:-4},
    state:'On Gateford Road, turning left into Claylands Avenue.'}}
};

export const WORKSOP_ROUTE_3:DecisionRoute=withTurnButtons(withBeforeAfter({
  id:'worksop-3',
  title:'Worksop: Raymoth Lane and Valley Road',
  scene:'worksop-route-3',
  briefing:'Worksop, Raymoth Lane and Valley Road: decisions only\n\nThe car drives itself. At each challenge the scene stops: choose your observations and actions, in order, then confirm. Faults are marked as you go; the result and coaching come at the end.\n\nPractice route built from OpenStreetMap data; not a confirmed test route. The app\'s assessment, not a DVSA result.',
  start:{x:-1055.3,z:-174,headingDeg:298.8},
  // Coach Road, Shireoaks Common, Claylands Avenue, Gateford Road, Raymoth Lane, Valley Road, Stanley Street, James
  // Street, Gateford Road, Claylands Avenue, Shireoaks Common and Coach Road.
  through:pts([[-899,-427],[-826,-257],[-302,-133],[-215,193],[285,224],[629,314],[710,-15],[655,-345],[800,-412],[987,-412],[999,-49],[1116,227],[1088,642],
    [1075,742],[990,782],[806,675],[786,458],[629,314],[285,224],[-215,193],[-302,-133],[-642,-229],[-725,-217],[-781,-215],[-826,-257],[-899,-427],
    [-1024.5,-310.3],[-1074.5,-186.3]]),
  shifts:[
    // Pulled in to the kerb on Valley Road (room for the cyclist to pass).
    {from:p(992,-196.6),to:p(991.6,-136.6),left:0.4}],
  actors:[
    {id:'claylands-car',name:'white car',colour:'#e5e7eb',speed:8,path:pts(CLAYLANDS_CAR)},
    {id:'raymoth-car',name:'grey car',colour:'#6b7280',speed:8,path:pts(RAYMOTH_CAR)},
    // Behind the car along Valley Road, past it at the kerb, and on south.
    {id:'cyclist',name:'cyclist',colour:'#15803d',speed:6.5,kind:'cyclist',path:pts(CYCLIST)},
    // On the zebra on Valley Road, from the pavement on the car's side across to the far one.
    {id:'zebra-pedestrian',name:'pedestrian',colour:'#4b5563',speed:1.3,kind:'pedestrian',waits:true,path:pts([[1126.5,429.1],[1125.5,429],[1124.5,428.9],[1123.5,428.7],[1122.5,428.6],[1121.5,428.5],[1120.5,428.4],[1119.5,428.3],[1118.5,428.1],[1117.5,428],[1116.5,427.9]])},
    {id:'james-car',name:'blue car',colour:'#2563eb',speed:8,path:pts(JAMES_CAR)},
    // Along the footway on the car's side of Gateford Road, across the mouth of Claylands Avenue.
    {id:'claylands-walker',name:'pedestrian',colour:'#7c2d12',speed:1.3,kind:'pedestrian',waits:true,path:pts([[749,286.9],[749.2,288.1],[749.4,289.3],[749.7,290.4],[749.9,291.6],[750.1,292.8],[750.3,294],[750.5,295.2],[750.8,296.3],[751,297.5],[751.2,298.7]])}
  ],
  challenges:[
    {
      id:'claylands-end-left',
      turn:'left',
      title:'Emerging, left turn',
      where:'The end of Claylands Avenue, left on to Gateford Road',
      instruction:'At the end of the road, turn left, please.',
      instructAt:p(654.5,307.7),
      // (Set going as the direction is given: paced to come as the car reaches the line, whatever held the car up on the way.)
      starts:[{actor:'claylands-car',at:p(654.5,307.7),delay:0}],
      endAt:p(750.8,195.9),
      // Claylands Avenue behind the car only (nothing held in Gateford Road, where traffic would wait for the car and the car for it).
      quiet:[{x:723.5,z:295.5,radius:10}],
      place:{
        approach:{pause:{kind:'moving',at:p(723.5,295.5)},frame:{yaw:0,pitch:22},state:'Approaching the end of Claylands Avenue.'},
        line:{pause:{kind:'stop',at:p(748.1,291.5)},when:{actor:'claylands-car',at:p(765,314.2)},frame:{yaw:-60,pitch:30},state:'At the end of Claylands Avenue.'},
        clear:{pause:{kind:'stop',at:p(748.1,291.5)},when:{actor:'claylands-car',at:p(758.1,272.8)},frame:{yaw:-20,pitch:30},state:'Still at the end of Claylands Avenue.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-right'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-left',needs:['mirror-interior','mirror-left'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-left'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the left turn',
              message:'Signal left on the approach, so the traffic on Gateford Road knows where you are going.'}},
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
              message:'Look right first: the white car coming up Gateford Road from the right, in the lane you were joining was coming.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the white car',
              message:'The white car coming up Gateford Road from the right, in the lane you were joining was close, in the lane you were joining. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the white car\'s way',
              message:'Edging out put the car\'s nose into the white car\'s way. Wait behind the line until it has gone by.'}}
          ],
          accepted:[['look-right','look-left','give-way'],['look-left','look-right','give-way'],['look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the white car coming up Gateford Road from the right, in the lane you were joining was close.'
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
              message:'The white car had gone by and Gateford Road was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look both ways again, then go: the white car had gone by and Gateford Road was clear.'
        }
      ]
    },
    {
      id:'raymoth-lights',
      turn:'right',
      title:'Traffic lights, right turn',
      where:'Gateford Road, right at the Raymoth Lane lights into Raymoth Lane',
      instruction:'At the traffic lights, turn right, please.',
      instructAt:p(673.3,-275.7),
      starts:[],
      lights:p(642.3,-370.1),lightsAll:true,
      endAt:p(683,-420.1),
      // The junction, Gateford Road beyond it, whose traffic comes towards the car, and Raymoth Lane, where the car goes.
      quiet:[{x:641,z:-399,radius:20},{x:615,z:-430,radius:18},{x:683,z:-420.1,radius:16}],
      place:{
        approach:{pause:{kind:'moving',at:p(657.6,-333.2)},lights:'red',frame:{yaw:0,pitch:22},state:'On Gateford Road, the Raymoth Lane lights ahead.'},
        line:{pause:{kind:'stop',at:p(644.2,-366.5)},lights:'red',frame:{yaw:0,pitch:28},state:'Stopped at the stop line.'},
        clear:{pause:{kind:'stop',at:p(644.2,-366.5)},lights:'red',frame:{yaw:-20,pitch:30},state:'At the stop line. The lights have turned green.'}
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
              message:'The lights were red, with Raymoth Lane traffic crossing in front. The examiner had to stop the car.'}}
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
              message:'Green means go only if the way is clear. Look ahead along Gateford Road for anyone coming the other way, and at the crossing in Raymoth Lane, before you turn.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Waited at a green light',
              message:'The lights were green and the way was clear: this was the time to go.'}}
          ],
          accepted:[['look-left','look-right','go'],['look-right','look-left','go'],['look-left','look-right','mirror-right','go']],
          next:{go:'done'},
          explain:'Look ahead and into Raymoth Lane, then turn right: the lights were green and the way was clear.'
        }
      ]
    },
    {
      id:'valley-road-right',
      turn:'right',
      title:'Right turn across oncoming traffic',
      where:'Raymoth Lane, right into Valley Road',
      instruction:'Take the next road on the right, please.',
      instructAt:p(892.7,-414.5),
      // (Set going as the direction is given: paced to come as the car reaches the line, whatever held the car up on the way.)
      starts:[{actor:'raymoth-car',at:p(892.7,-414.5),delay:0}],
      endAt:p(990.1,-326.5),
      // The mouth of Valley Road, where the car goes (not Raymoth Lane ahead, where the grey car comes from).
      quiet:[{x:988.8,z:-386.5,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(947.7,-412.6)},frame:{yaw:0,pitch:20},state:'On Raymoth Lane, Valley Road coming up on the right.'},
        centre:{pause:{kind:'stop',at:p(978.7,-413.4)},when:{actor:'raymoth-car',at:p(1012.8,-413.2)},frame:{yaw:0,pitch:32},
          state:'Waiting to turn right into Valley Road.'},
        clear:{pause:{kind:'stop',at:p(978.7,-413.4)},when:{actor:'raymoth-car',at:p(973,-409.8)},frame:{yaw:40,pitch:32},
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
            {kind:'unsafe',id:'turned-across',action:'go',fault:{level:'dangerous',heading:'Judgement - crossing',title:'Turned across the oncoming grey car',
              message:'The grey car coming along Raymoth Lane the other way was a few seconds away, and turning right you give way to it. The examiner had to stop the car.'}},
            {kind:'distractor',id:'flash',action:'flash-lights',fault:{level:'minor',heading:'Response to signals - other road users',title:'Flashing headlights',
              message:'Flashing your headlights means only "I am here". Others may read it as an invitation, and nobody should act on it.'}}
          ],
          accepted:[['give-way'],['look-right','give-way'],['mirror-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: the grey car coming along Raymoth Lane the other way has priority over you turning right.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-right','give-way','go'],
          neutral:['look-left','mirror-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check into Valley Road',
              message:'Before you turn, look into the road you are turning into (on your right): someone may be crossing its mouth.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The grey car had gone by and nothing more was coming: this was the time to turn.'}}
          ],
          accepted:[['look-right','go'],['look-left','look-right','go']],
          next:{go:'done'},
          explain:'Check Valley Road is clear to turn into, then go: the grey car had gone by.'
        }
      ]
    },
    {
      id:'valley-pull-up',
      turn:'left',
      title:'Pulling up on the left',
      where:'Valley Road, between Nene Walk and Raines Avenue',
      instruction:'Pull up on the left at a convenient place, please.',
      instructAt:p(992,-196.6),
      // (Set going as the direction is given, behind the car.)
      starts:[{actor:'cyclist',at:p(992,-196.6),delay:0}],
      endAt:p(991.6,-136.6),
      selfCancel:false,
      // The pull-up, and the road behind it.
      quiet:[{x:991.6,z:-136.6,radius:34},{x:992,z:-196.6,radius:20}],
      place:{
        approach:{pause:{kind:'moving',at:p(991.7,-156.6)},frame:{yaw:-15,pitch:28},state:'On Valley Road at 30 mph.'},
        stopped:{pause:{kind:'stop',at:p(991.6,-136.6)},frame:{yaw:20,pitch:30},state:'Stopped at the kerb.'}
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
      id:'valley-move-off',
      turn:'right',
      title:'Moving off',
      where:'Valley Road, from the kerb',
      instruction:'Move off when you\'re ready, please.',
      instructAt:p(991.6,-136.6),
      // (Also here, for practising this challenge on its own.)
      starts:[{actor:'cyclist',at:p(992,-196.6),delay:0}],
      endAt:p(997.1,-62),
      quiet:[{x:991.6,z:-136.6,radius:40},{x:997.1,z:-62,radius:18}],
      place:{
        check:{pause:{kind:'stop',at:p(991.6,-136.6)},when:{actor:'cyclist',at:p(989.8,-144.8)},frame:{yaw:-155,pitch:26},
          state:'Stopped at the kerb, handbrake on.'},
        clear:{pause:{kind:'stop',at:p(991.6,-136.6)},when:{actor:'cyclist',at:p(992.5,-91.9)},frame:{yaw:-170,pitch:26},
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
              message:'The cyclist had gone by, on along Valley Road, and nothing else was coming: this was the time to move off.'}}
          ],
          accepted:[['mirror-right','blind-spot-right','go'],['mirror-interior','mirror-right','blind-spot-right','go'],['mirror-right','blind-spot-right','signal-right','go']],
          next:{go:'done'},
          explain:'Right mirror and blind spot again, then move off: the cyclist had gone by.'
        }
      ]
    },
    {
      id:'valley-road-zebra',
      title:'Zebra crossing',
      where:'Valley Road, the zebra crossing by Raines Avenue',
      instruction:'Follow the road ahead, please.',
      instructAt:p(1128.1,287.1),
      // (Set going from close in, as the car comes to the zebra: on foot, someone set going early walks on past the moment depicted if traffic holds the car up.)
      starts:[{actor:'zebra-pedestrian',at:p(1126.7,386.9),delay:0}],
      endAt:p(1117.9,471.4),
      // The zebra and the approach the car comes along.
      quiet:[{x:1121,z:428,radius:18}],
      place:{
        approach:{pause:{kind:'moving',at:p(1126.3,391.8)},frame:{yaw:0,pitch:22},state:'On Valley Road, the zebra crossing ahead.'},
        zebra:{pause:{kind:'stop',at:p(1123.9,421.8)},when:{actor:'zebra-pedestrian',at:p(1122.5,428.6)},frame:{yaw:0,pitch:30},
          state:'Stopped at the zebra crossing.'},
        clear:{pause:{kind:'stop',at:p(1123.9,421.8)},when:{actor:'zebra-pedestrian',at:p(1117.5,428)},frame:{yaw:0,pitch:30},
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
      id:'james-street-right',
      turn:'right',
      title:'Emerging, right turn',
      where:'The end of James Street, right on to Gateford Road',
      instruction:'At the end of the road, turn right, please.',
      instructAt:p(1027.2,785.8),
      // (Set going as the direction is given: paced to come as the car reaches the line, whatever held the car up on the way.)
      starts:[{actor:'james-car',at:p(1027.2,785.8),delay:0}],
      endAt:p(849,738.4),
      // James Street behind the car only (nothing held in Gateford Road, where traffic would wait for the car and the car for it).
      quiet:[{x:947.6,z:777.6,radius:10}],
      place:{
        approach:{pause:{kind:'moving',at:p(947.6,777.6)},frame:{yaw:0,pitch:22},state:'Approaching the end of James Street.'},
        line:{pause:{kind:'stop',at:p(916.9,777.9)},when:{actor:'james-car',at:p(882.7,774.2)},frame:{yaw:-60,pitch:30},state:'At the end of James Street.'},
        clear:{pause:{kind:'stop',at:p(916.9,777.9)},when:{actor:'james-car',at:p(911.2,807.8)},frame:{yaw:-20,pitch:30},state:'Still at the end of James Street.'}
      },
      stages:[
        {
          id:'approach',safe:'approach',
          buttons:['mirror-interior','mirror-left','mirror-right','signal-left','signal-right'],
          neutral:['mirror-left'],
          rules:[
            {kind:'before',id:'mirrors-before-signal',action:'signal-right',needs:['mirror-interior','mirror-right'],fault:MIRRORS_FIRST},
            {kind:'required',id:'no-signal',anyOf:['signal-right'],fault:{level:'minor',heading:'Signals - necessary',title:'No signal for the right turn',
              message:'Signal right on the approach, so the traffic on Gateford Road knows where you are going.'}},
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
              message:'Look right first: the blue car coming down Gateford Road from the right, in the near lane was coming.'}},
            {kind:'unsafe',id:'pulled-out',action:'go',fault:{level:'dangerous',heading:'Junctions - observation',title:'Pulled out in front of the blue car',
              message:'The blue car coming down Gateford Road from the right, in the near lane was close, in the near lane, the one you cross. The examiner had to stop the car.'}},
            {kind:'distractor',id:'creep',action:'creep',fault:{level:'serious',heading:'Junctions - observation',title:'Crept out into the blue car\'s way',
              message:'Edging out put the car\'s nose into the blue car\'s way. Wait behind the line until it has gone by.'}}
          ],
          accepted:[['look-right','look-left','give-way'],['look-left','look-right','give-way'],['look-right','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Give way: the blue car coming down Gateford Road from the right, in the near lane was close.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-right','look-left','mirror-interior','give-way','go','horn'],
          neutral:['mirror-interior'],
          rules:[
            {kind:'required',id:'fresh-look-right',anyOf:['look-right'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'Out-of-date look right',
              message:'Your last look right was before the blue car went by. Look right again just before you go.'}},
            {kind:'required',id:'look-left',anyOf:['look-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No look left',
              message:'Look left too before you go: traffic, or someone crossing, can come from that side as well.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:HORN},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe gap',
              message:'The blue car had gone by and Gateford Road was clear: this was the time to go.'}}
          ],
          accepted:[['look-right','look-left','go'],['look-left','look-right','go'],['look-right','look-left','look-right','go']],
          next:{go:'done'},
          explain:'Look both ways again, then go: the blue car had gone by and Gateford Road was clear.'
        }
      ]
    },
    {
      id:'claylands-left',
      turn:'left',
      title:'Turning left into Claylands Avenue',
      where:'Gateford Road, left into Claylands Avenue',
      instruction:'Take the next road on the left, please.',
      instructAt:p(773.2,354.0),
      // (Set going as the direction is given: paced to come to the mouth of Claylands Avenue as the car gets there.)
      starts:[{actor:'claylands-walker',at:p(773.2,354.0),delay:0}],
      endAt:p(692.5,303.4),
      // Gateford Road up to Claylands Avenue, its mouth, the footway across it, and Claylands Avenue.
      quiet:[{x:767,z:323.8,radius:14},{x:750.1,z:292.8,radius:14},{x:692.5,z:303.4,radius:14}],
      place:{
        approach:{pause:{kind:'moving',at:p(768,328.7)},frame:{yaw:0,pitch:20},state:'On Gateford Road, Claylands Avenue coming up on the left.'},
        give:{pause:{kind:'stop',at:p(763.4,306.2)},when:{actor:'claylands-walker',at:p(750.1,292.8)},frame:{yaw:-30,pitch:32},state:'Turning left into Claylands Avenue.'},
        clear:{pause:{kind:'stop',at:p(763.4,306.2)},when:{actor:'claylands-walker',at:p(750.8,296.3)},frame:{yaw:-40,pitch:32},state:'Still waiting to turn left.'}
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
              message:'Someone was walking across the mouth of Claylands Avenue. People crossing a road you turn into have priority. The examiner had to stop the car.'}},
            {kind:'distractor',id:'horn',action:'horn',fault:PED_HORN}
          ],
          accepted:[['give-way'],['look-left','give-way'],['mirror-left','give-way']],
          next:{wait:'clear',go:'clear'},
          explain:'Wait: someone was walking across the mouth of Claylands Avenue, and they have priority over you turning in.'
        },
        {
          id:'clear',safe:'go',go:'go',wait:'give-way',
          buttons:['look-left','look-right','mirror-left','give-way','go'],
          neutral:['look-right'],
          rules:[
            {kind:'required',id:'check-turn',anyOf:['look-left','mirror-left'],when:'go',fault:{level:'minor',heading:'Junctions - observation',title:'No check before turning',
              message:'Check Claylands Avenue and your left mirror before you turn: a cyclist can come up on your left.'}},
            {kind:'hesitation',id:'hesitation',fault:{level:'minor',heading:'Progress - undue hesitation',title:'Missed a safe chance to turn',
              message:'The pedestrian was across Claylands Avenue and nothing else was in it: this was the time to turn.'}}
          ],
          accepted:[['look-left','mirror-left','go'],['mirror-left','look-left','go'],['look-left','go']],
          next:{go:'done'},
          explain:'Check Claylands Avenue and your left mirror, then turn: the pedestrian was across.'
        }
      ]
    }
  ]
},BEFORE));
